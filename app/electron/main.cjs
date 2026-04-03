const { app, BrowserWindow, ipcMain, nativeTheme, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execFile } = require('child_process');

// ---- IPC: Content + data storage ----
const createDb = require('./services/db.cjs');
const createContent = require('./services/content.cjs');
const createSearch = require('./services/search.cjs');
const createMapsServer = require('./services/mapsServer.cjs');
const createTemplates = require('./services/templates.cjs');
const createQuickIndex = require('./services/quickIndex.cjs');

let db;
let content;
let search;
let mapsServer;
let templates;
let quickIndex;

// Keep a single instance (nice for a “guide” app)
if (!app.requestSingleInstanceLock()) {
  app.quit();
}

const isDev = !!process.env.VITE_DEV_SERVER_URL;

function createWindow() {
  const win = new BrowserWindow({
    width: 1180,
    height: 760,
    backgroundColor: '#050b08',
    title: 'Wasteland Survival Guide',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
    win.webContents.openDevTools({ mode: 'detach' });
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  return win;
}

app.whenReady().then(() => {
  // Force dark UI; the app is Pip-Boy green-on-black anyway.
  nativeTheme.themeSource = 'dark';

  // Init services BEFORE renderer loads (prevents IPC race conditions)
  db = createDb(app);
  content = createContent(app);
  search = createSearch(db, content);

  // Build (or refresh) the offline search index at startup.
  try { db.searchReindex(content.getAllArticles()); } catch (e) { console.error('[search] reindex failed', e); }

  // Seed skill paths
  try { db.skillPathsSeedIfEmpty(); } catch (e) { console.error('[skillPaths] seed failed', e); }

  // Seed flashcards
  try { db.flashcardsSeedIfEmpty(); } catch (e) { console.error('[flashcards] seed failed', e); }

  // Seed power planner
  try { db.powerSeedIfEmpty(); } catch (e) { console.error('[power] seed failed', e); }

  // Record bundled content version (hash of content index)
  try {
    const idxPath = path.join(app.getAppPath(), 'content', 'index.json');
    const raw = fs.readFileSync(idxPath);
    const hash = crypto.createHash('sha256').update(raw).digest('hex').slice(0, 12);
    db.contentVersionsAdd({ version: `bundled-${hash}`, source: 'bundled' });
  } catch (e) {
    console.error('[contentVersions] failed', e);
  }

  // Local HTTP server for offline map packs + PDF serving.
  mapsServer = createMapsServer(app, db);
  templates = createTemplates(app);
  quickIndex = createQuickIndex(app);

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('app:getVersion', () => app.getVersion());

ipcMain.handle('content:listArticles', () => content.listArticles());
ipcMain.handle('content:getArticle', (_e, slug) => content.getArticle(slug));

ipcMain.handle('search:query', (_e, q, opts) => search.query(q, opts));
ipcMain.handle('search:reindex', () => search.reindex());

ipcMain.handle('maps:status', () => mapsServer.status());
ipcMain.handle('maps:listPacks', () => db.mapPacksList());
ipcMain.handle('maps:addPack', (_e, pack) => db.mapPacksAdd(pack));
ipcMain.handle('maps:removePack', (_e, id) => db.mapPacksRemove(id));

ipcMain.handle('maps:markersList', () => db.mapMarkersList());
ipcMain.handle('maps:markersAdd', (_e, payload) => db.mapMarkersAdd(payload));
ipcMain.handle('maps:markersRemove', (_e, id) => db.mapMarkersRemove(id));
ipcMain.handle('maps:markersSetHome', (_e, payload) => db.mapMarkersSetHome(payload));

ipcMain.handle('settings:get', (_e, key) => db.settingsGet(key));
ipcMain.handle('settings:set', (_e, payload) => db.settingsSet(payload));

ipcMain.handle('templates:checklists', () => templates.listChecklistTemplates());
ipcMain.handle('quickIndex:list', () => quickIndex.list());

// ---- Highlights ----
ipcMain.handle('highlights:list', (_e, slug) => db.highlightsList(slug));
ipcMain.handle('highlights:add', (_e, payload) => db.highlightsAdd(payload));
ipcMain.handle('highlights:remove', (_e, id) => db.highlightsRemove(id));

// ---- Flashcards ----
ipcMain.handle('flashcards:decks', () => db.flashcardsDecks());
ipcMain.handle('flashcards:due', (_e, deck) => db.flashcardsDue(deck));
ipcMain.handle('flashcards:add', (_e, payload) => db.flashcardsAdd(payload));
ipcMain.handle('flashcards:review', (_e, payload) => db.flashcardsReview(payload));

// ---- Content versions ----
ipcMain.handle('contentVersions:list', () => db.contentVersionsList());
ipcMain.handle('contentVersions:latest', () => db.contentVersionsLatest());

// ---- PDF Vault ----
ipcMain.handle('pdfs:list', () => db.pdfList());
ipcMain.handle('pdfs:setTags', (_e, payload) => db.pdfSetTags(payload));
ipcMain.handle('pdfs:remove', (_e, id) => {
  const p = db.pdfGet(id);
  if (p?.filePath && fs.existsSync(p.filePath)) {
    try { fs.unlinkSync(p.filePath); } catch {}
  }
  return db.pdfRemove(id);
});
ipcMain.handle('pdfs:import', async () => {
  const win = BrowserWindow.getFocusedWindow();
  const result = await dialog.showOpenDialog(win, {
    title: 'Import PDF into Vault',
    properties: ['openFile'],
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  });
  if (result.canceled || !result.filePaths?.length) return null;

  const src = result.filePaths[0];
  const base = path.basename(src);
  const safeBase = base.replace(/[^a-zA-Z0-9._-]/g, '_');

  const dir = path.join(app.getPath('userData'), 'pdf-vault');
  fs.mkdirSync(dir, { recursive: true });

  const dest = path.join(dir, `${Date.now()}_${safeBase}`);
  fs.copyFileSync(src, dest);

  const title = safeBase.replace(/\.pdf$/i, '');
  return db.pdfAdd({ title, filePath: dest, tags: [] });
});

ipcMain.handle('paths:list', () => db.skillPathsList());
ipcMain.handle('paths:get', (_e, idOrSlug) => db.skillPathGet(idOrSlug));
ipcMain.handle('paths:setDone', (_e, payload) => db.skillStepSetDone(payload));

// ---- Water ops ----
ipcMain.handle('water:containersList', () => db.waterContainersList());
ipcMain.handle('water:containersUpsert', (_e, c) => db.waterContainersUpsert(c));
ipcMain.handle('water:containersRemove', (_e, id) => db.waterContainersRemove(id));
ipcMain.handle('water:batchesList', () => db.waterBatchesList());
ipcMain.handle('water:batchesAdd', (_e, b) => db.waterBatchesAdd(b));
ipcMain.handle('water:batchesRemove', (_e, id) => db.waterBatchesRemove(id));

// ---- Fuel ----
ipcMain.handle('fuel:list', () => db.fuelList());
ipcMain.handle('fuel:upsert', (_e, f) => db.fuelUpsert(f));
ipcMain.handle('fuel:remove', (_e, id) => db.fuelRemove(id));

// ---- Par levels + Alerts ----
ipcMain.handle('par:list', () => db.parLevelsList());
ipcMain.handle('par:upsert', (_e, p) => db.parLevelsUpsert(p));
ipcMain.handle('par:remove', (_e, id) => db.parLevelsRemove(id));
ipcMain.handle('alerts:get', () => db.alertsGet());

// ---- Pantry ----
ipcMain.handle('pantry:list', () => db.pantryLotsList());
ipcMain.handle('pantry:upsert', (_e, p) => db.pantryLotsUpsert(p));
ipcMain.handle('pantry:remove', (_e, id) => db.pantryLotsRemove(id));
ipcMain.handle('pantry:useNext', (_e, limit) => db.pantryUseNext(limit));

// ---- Maintenance ----
ipcMain.handle('maintenance:list', () => db.maintenanceList());
ipcMain.handle('maintenance:add', (_e, payload) => db.maintenanceAdd(payload));
ipcMain.handle('maintenance:remove', (_e, id) => db.maintenanceRemove(id));

// ---- Radio ----
ipcMain.handle('radio:list', () => db.radioList());
ipcMain.handle('radio:add', (_e, payload) => db.radioAdd(payload));
ipcMain.handle('radio:remove', (_e, id) => db.radioRemove(id));

// ---- Power planner ----
ipcMain.handle('power:profilesList', () => db.powerProfilesList());
ipcMain.handle('power:profilesUpsert', (_e, p) => db.powerProfilesUpsert(p));
ipcMain.handle('power:profilesRemove', (_e, id) => db.powerProfilesRemove(id));
ipcMain.handle('power:loadsList', (_e, profileId) => db.powerLoadsList(profileId));
ipcMain.handle('power:loadsUpsert', (_e, l) => db.powerLoadsUpsert(l));
ipcMain.handle('power:loadsRemove', (_e, id) => db.powerLoadsRemove(id));

ipcMain.handle('inventory:list', () => db.inventoryList());
ipcMain.handle('inventory:upsert', (_e, item) => db.inventoryUpsert(item));
ipcMain.handle('inventory:remove', (_e, id) => db.inventoryRemove(id));

ipcMain.handle('packs:list', () => db.packsList());
ipcMain.handle('packs:upsert', (_e, payload) => db.packsUpsert(payload));
ipcMain.handle('packs:remove', (_e, id) => db.packsRemove(id));
ipcMain.handle('packs:items', (_e, packId) => db.packsItems(packId));
ipcMain.handle('packs:itemAdd', (_e, payload) => db.packsItemAdd(payload));
ipcMain.handle('packs:itemUpdate', (_e, payload) => db.packsItemUpdate(payload));
ipcMain.handle('packs:itemRemove', (_e, id) => db.packsItemRemove(id));

ipcMain.handle('recipes:list', () => db.recipesList());
ipcMain.handle('recipes:upsert', (_e, payload) => db.recipesUpsert(payload));
ipcMain.handle('recipes:remove', (_e, id) => db.recipesRemove(id));
ipcMain.handle('recipes:ingredients', (_e, recipeId) => db.recipeIngredients(recipeId));
ipcMain.handle('recipes:ingredientAdd', (_e, payload) => db.recipeIngredientAdd(payload));
ipcMain.handle('recipes:ingredientUpdate', (_e, payload) => db.recipeIngredientUpdate(payload));
ipcMain.handle('recipes:ingredientRemove', (_e, id) => db.recipeIngredientRemove(id));

ipcMain.handle('planting:profilesList', () => db.plantingProfilesList());
ipcMain.handle('planting:profilesUpsert', (_e, p) => db.plantingProfilesUpsert(p));
ipcMain.handle('planting:profilesRemove', (_e, id) => db.plantingProfilesRemove(id));
ipcMain.handle('planting:selectedList', (_e, profileId) => db.plantingSelectedList(profileId));
ipcMain.handle('planting:selectedSet', (_e, payload) => db.plantingSelectedSet(payload));
ipcMain.handle('planting:selectedRemove', (_e, payload) => db.plantingSelectedRemove(payload));

ipcMain.handle('planting:frostPresetsList', (_e, q) => db.frostPresetsList(q));
ipcMain.handle('planting:frostPresetsAdd', (_e, payload) => db.frostPresetsAdd(payload));
ipcMain.handle('planting:frostPresetsRemove', (_e, id) => db.frostPresetsRemove(id));

ipcMain.handle('planting:bedPlanGet', (_e, profileId) => db.bedPlanGet(profileId));
ipcMain.handle('planting:bedPlanUpsert', (_e, payload) => db.bedPlanUpsert(payload));
ipcMain.handle('planting:bedCellsList', (_e, profileId) => db.bedCellsList(profileId));
ipcMain.handle('planting:bedCellSet', (_e, payload) => db.bedCellSet(payload));
ipcMain.handle('planting:bedCellsClear', (_e, profileId) => db.bedCellsClear(profileId));

ipcMain.handle('checklists:list', () => db.checklistsList());
ipcMain.handle('checklists:create', (_e, name) => db.checklistsCreate(name));
ipcMain.handle('checklists:rename', (_e, payload) => db.checklistsRename(payload));
ipcMain.handle('checklists:toggleItem', (_e, payload) => db.checklistsToggleItem(payload));
ipcMain.handle('checklists:removeItem', (_e, payload) => db.checklistsRemoveItem(payload));
ipcMain.handle('checklists:addItem', (_e, payload) => db.checklistsAddItem(payload));

ipcMain.handle('forage:list', () => db.forageList());
ipcMain.handle('forage:add', (_e, payload) => db.forageAdd(payload));
ipcMain.handle('forage:remove', (_e, id) => db.forageRemove(id));

ipcMain.handle('livestock:list', () => db.livestockList());
ipcMain.handle('livestock:upsert', (_e, payload) => db.livestockUpsert(payload));
ipcMain.handle('livestock:remove', (_e, id) => db.livestockRemove(id));

ipcMain.handle('notes:list', () => db.notesList());
ipcMain.handle('notes:upsert', (_e, note) => db.notesUpsert(note));
ipcMain.handle('notes:remove', (_e, id) => db.notesRemove(id));

// ---- Repair parts ----
ipcMain.handle('repairParts:list', () => db.repairPartsList());
ipcMain.handle('repairParts:upsert', (_e, payload) => db.repairPartsUpsert(payload));
ipcMain.handle('repairParts:remove', (_e, id) => db.repairPartsRemove(id));

// ---- Illness outbreak tracker ----
ipcMain.handle('illness:casesList', () => db.illnessCasesList());
ipcMain.handle('illness:casesGet', (_e, id) => db.illnessCasesGet(id));
ipcMain.handle('illness:casesUpsert', (_e, payload) => db.illnessCasesUpsert(payload));
ipcMain.handle('illness:casesRemove', (_e, id) => db.illnessCasesRemove(id));
ipcMain.handle('illness:eventsList', (_e, caseId) => db.illnessEventsList(caseId));
ipcMain.handle('illness:eventsAdd', (_e, payload) => db.illnessEventsAdd(payload));
ipcMain.handle('illness:eventsRemove', (_e, id) => db.illnessEventsRemove(id));
ipcMain.handle('illness:tasksList', (_e, caseId) => db.illnessTasksList(caseId));
ipcMain.handle('illness:tasksAdd', (_e, payload) => db.illnessTasksAdd(payload));
ipcMain.handle('illness:tasksToggle', (_e, payload) => db.illnessTasksToggle(payload));
ipcMain.handle('illness:tasksRemove', (_e, id) => db.illnessTasksRemove(id));
ipcMain.handle('illness:tasksSeedDefaults', (_e, caseId) => db.illnessTasksSeedDefaults(caseId));

// ---- Wifi log ----
ipcMain.handle('wifi:credentialsList', () => db.wifiCredentialsList());
ipcMain.handle('wifi:credentialsUpsert', (_e, payload) => db.wifiCredentialsUpsert(payload));
ipcMain.handle('wifi:credentialsRemove', (_e, id) => db.wifiCredentialsRemove(id));
ipcMain.handle('wifi:scan', async () => {
  // Use native Swift/CoreWLAN for macOS wifi scanning (node-wifi is broken on modern macOS)
  const swiftScript = path.join(__dirname, 'services', 'wifi-scan.swift');
  
  return new Promise((resolve) => {
    execFile('swift', [swiftScript], { timeout: 30000 }, (err, stdout, stderr) => {
      if (err) {
        console.error('[wifi:scan] error', err, stderr);
        resolve({ error: String(err.message || err) });
        return;
      }
      try {
        const networks = JSON.parse(stdout.trim());
        // Map to expected format
        resolve(networks.map(n => ({
          ssid: n.ssid || '(Hidden)',
          bssid: n.bssid || '',
          mac: n.bssid || '',
          channel: n.channel || 0,
          frequency: n.frequency || 0,
          signal_level: n.rssi || 0,
          quality: Math.min(100, Math.max(0, (n.rssi + 100) * 2)), // Convert RSSI to quality %
          security: n.security || 'Unknown',
          mode: '',
        })));
      } catch (parseErr) {
        console.error('[wifi:scan] parse error', parseErr, stdout);
        resolve({ error: 'Failed to parse scan results' });
      }
    });
  });
});
