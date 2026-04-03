const path = require('path');
const Database = require('better-sqlite3');
const migrate = require('./migrate.cjs');

function createDb(app) {
  const dbPath = path.join(app.getPath('userData'), 'wsg.sqlite3');
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  db.exec(`
    create table if not exists inventory (
      id integer primary key autoincrement,
      name text not null,
      category text not null,
      qty real not null default 1,
      unit text not null default 'each',
      location text not null default '',
      expiresAt text,
      notes text not null default '',
      updatedAt text not null
    );

    -- Pack builder (kits built from inventory)
    create table if not exists packs (
      id integer primary key autoincrement,
      name text not null,
      notes text not null default '',
      createdAt text not null,
      updatedAt text not null
    );
    create table if not exists pack_items (
      id integer primary key autoincrement,
      packId integer not null,
      inventoryId integer,
      name text not null,
      qty real not null default 1,
      unit text not null default 'each',
      notes text not null default '',
      createdAt text not null,
      updatedAt text not null,
      foreign key (packId) references packs(id) on delete cascade
    );

    -- Batch cooking planner: recipes + ingredients
    create table if not exists recipes (
      id integer primary key autoincrement,
      name text not null,
      baseServings real not null default 1,
      fuelType text not null default '',
      fuelUnits real not null default 0,
      fuelUnit text not null default 'unit',
      cookMinutes integer,
      notes text not null default '',
      createdAt text not null,
      updatedAt text not null
    );
    create table if not exists recipe_ingredients (
      id integer primary key autoincrement,
      recipeId integer not null,
      inventoryId integer,
      name text not null,
      qty real not null default 1,
      unit text not null default 'each',
      optional integer not null default 0,
      notes text not null default '',
      createdAt text not null,
      updatedAt text not null,
      foreign key (recipeId) references recipes(id) on delete cascade
    );

    create table if not exists notes (
      id integer primary key autoincrement,
      title text not null,
      body text not null,
      tags text not null default '[]',
      updatedAt text not null
    );

    create table if not exists checklists (
      id integer primary key autoincrement,
      name text not null,
      createdAt text not null
    );

    create table if not exists checklist_items (
      id integer primary key autoincrement,
      checklistId integer not null,
      text text not null,
      done integer not null default 0,
      createdAt text not null,
      updatedAt text not null,
      foreign key (checklistId) references checklists(id) on delete cascade
    );

    create table if not exists map_packs (
      id integer primary key autoincrement,
      name text not null,
      type text not null, -- 'pmtiles'
      filePath text not null,
      createdAt text not null
    );

    -- Water ops
    create table if not exists water_containers (
      id integer primary key autoincrement,
      name text not null,
      volumeLiters real not null,
      location text not null default '',
      lastSanitizedAt text,
      notes text not null default '',
      updatedAt text not null
    );

    create table if not exists water_batches (
      id integer primary key autoincrement,
      liters real not null,
      source text not null,
      method text not null, -- boil/filter/chemical/combined/unknown
      containerId integer,
      treatedAt text not null,
      notes text not null default '',
      foreign key (containerId) references water_containers(id) on delete set null
    );

    -- Fuel registry
    create table if not exists fuel_stores (
      id integer primary key autoincrement,
      type text not null, -- propane/wood/charcoal/kerosene/gasoline/other
      qty real not null,
      unit text not null, -- lb/gal/L/cord/etc
      location text not null default '',
      notes text not null default '',
      updatedAt text not null
    );

    -- Par levels / minimums
    create table if not exists par_levels (
      id integer primary key autoincrement,
      name text not null,
      category text not null default 'General',
      minQty real not null,
      unit text not null default 'each',
      aliases text not null default '[]',
      notes text not null default '',
      updatedAt text not null
    );

    -- Pantry rotation (FIFO lots)
    create table if not exists pantry_lots (
      id integer primary key autoincrement,
      name text not null,
      category text not null default 'Food',
      qty real not null,
      unit text not null default 'each',
      acquiredAt text not null,
      expiresAt text,
      location text not null default '',
      notes text not null default '',
      updatedAt text not null
    );

    -- Tool maintenance log
    create table if not exists maintenance_events (
      id integer primary key autoincrement,
      tool text not null,
      action text not null,
      performedAt text not null,
      notes text not null default ''
    );

    -- Radio logbook
    create table if not exists radio_logs (
      id integer primary key autoincrement,
      channel text not null default '',
      direction text not null default 'out', -- out/in
      party text not null default '',
      message text not null,
      loggedAt text not null
    );

    -- Power planner
    create table if not exists power_profiles (
      id integer primary key autoincrement,
      name text not null,
      batteryWh real not null,
      inverterEfficiency real not null default 0.85,
      createdAt text not null,
      updatedAt text not null
    );
    create table if not exists power_loads (
      id integer primary key autoincrement,
      profileId integer not null,
      name text not null,
      watts real not null,
      hoursPerDay real not null default 24,
      priority integer not null default 3,
      enabled integer not null default 1,
      foreign key (profileId) references power_profiles(id) on delete cascade
    );

    -- Full-text search (FTS5)
    create virtual table if not exists articles_fts using fts5(
      slug UNINDEXED,
      title,
      category,
      tags,
      body,
      tokenize='porter'
    );

    -- PDF vault
    create table if not exists pdfs (
      id integer primary key autoincrement,
      title text not null,
      filePath text not null,
      tags text not null default '[]',
      addedAt text not null
    );

    -- Article annotations/highlights (quote-based v1)
    create table if not exists highlights (
      id integer primary key autoincrement,
      slug text not null,
      quote text not null,
      note text not null default '',
      createdAt text not null
    );

    -- Flashcards (SM-2)
    create table if not exists flashcards (
      id integer primary key autoincrement,
      deck text not null,
      front text not null,
      back text not null,
      ease real not null default 2.5,
      intervalDays integer not null default 0,
      repetitions integer not null default 0,
      dueAt text not null,
      createdAt text not null,
      updatedAt text not null
    );

    -- Skill paths
    create table if not exists skill_paths (
      id integer primary key autoincrement,
      slug text not null unique,
      title text not null,
      description text not null default ''
    );
    create table if not exists skill_steps (
      id integer primary key autoincrement,
      pathId integer not null,
      stepIndex integer not null,
      title text not null,
      articleSlug text,
      minutes integer,
      materials text not null default '[]',
      foreign key (pathId) references skill_paths(id) on delete cascade
    );
    create table if not exists skill_progress (
      id integer primary key autoincrement,
      pathId integer not null,
      stepId integer not null,
      done integer not null default 0,
      doneAt text,
      foreign key (pathId) references skill_paths(id) on delete cascade,
      foreign key (stepId) references skill_steps(id) on delete cascade,
      unique(pathId, stepId)
    );

    -- Content version log
    create table if not exists content_versions (
      id integer primary key autoincrement,
      version text not null,
      source text not null, -- 'bundled' or 'import'
      createdAt text not null,
      unique(version, source)
    );

    -- Garden: planting planner (profiles + selected crops)
    create table if not exists planting_profiles (
      id integer primary key autoincrement,
      name text not null,
      lastFrost text,
      firstFrost text,
      createdAt text not null,
      updatedAt text not null
    );
    create table if not exists planting_selected (
      id integer primary key autoincrement,
      profileId integer not null,
      cropKey text not null,
      overrides text not null default '{}',
      createdAt text not null,
      updatedAt text not null,
      foreign key (profileId) references planting_profiles(id) on delete cascade,
      unique(profileId, cropKey)
    );

    -- Offline frost-date dataset (user-manageable)
    create table if not exists frost_presets (
      id integer primary key autoincrement,
      label text not null,
      lastFrost text not null,
      firstFrost text not null,
      createdAt text not null
    );

    -- Garden bed mapping (simple grid)
    create table if not exists bed_plans (
      id integer primary key autoincrement,
      profileId integer not null,
      name text not null default 'Main beds',
      rows integer not null default 4,
      cols integer not null default 4,
      createdAt text not null,
      updatedAt text not null,
      foreign key (profileId) references planting_profiles(id) on delete cascade,
      unique(profileId)
    );
    create table if not exists bed_cells (
      id integer primary key autoincrement,
      profileId integer not null,
      r integer not null,
      c integer not null,
      cropKey text,
      note text not null default '',
      updatedAt text not null,
      foreign key (profileId) references planting_profiles(id) on delete cascade,
      unique(profileId, r, c)
    );

    -- Forage logbook
    create table if not exists forage_logs (
      id integer primary key autoincrement,
      name text not null,
      category text not null default 'Plant',
      location text not null default '',
      lat real,
      lon real,
      mapMarkerId integer,
      date text not null,
      season text not null default '',
      qty real,
      unit text not null default '',
      notes text not null default '',
      createdAt text not null
    );

    -- Livestock registry (basic)
    create table if not exists livestock_groups (
      id integer primary key autoincrement,
      species text not null,
      breed text not null default '',
      count integer not null default 1,
      location text not null default '',
      lat real,
      lon real,
      mapMarkerId integer,
      acquiredAt text not null,
      avgAgeDays integer,
      notes text not null default '',
      updatedAt text not null
    );

    -- Persistent map markers (replaces localStorage markers)
    create table if not exists map_markers (
      id integer primary key autoincrement,
      name text not null,
      type text not null default 'general',
      note text not null default '',
      lat real not null,
      lon real not null,
      tags text not null default '[]',
      createdAt text not null
    );

    -- Simple key/value app settings
    create table if not exists app_settings (
      key text primary key,
      value text not null,
      updatedAt text not null
    );

    -- Wifi credentials log
    create table if not exists wifi_credentials (
      id integer primary key autoincrement,
      ssid text not null,
      password text not null default '',
      security text not null default '',
      location text not null default '',
      notes text not null default '',
      createdAt text not null,
      updatedAt text not null
    );

    -- Illness outbreak tracker
    create table if not exists illness_cases (
      id integer primary key autoincrement,
      personName text not null,
      ageGroup text not null default 'adult',
      condition text not null default '',
      onsetDate text not null,
      status text not null default 'suspected',
      isolationStart text,
      isolationEnd text,
      isolationLocation text not null default '',
      notes text not null default '',
      createdAt text not null,
      updatedAt text not null
    );

    create table if not exists illness_events (
      id integer primary key autoincrement,
      caseId integer not null,
      eventType text not null default 'symptom',
      description text not null,
      severity text not null default 'moderate',
      observedAt text not null,
      notes text not null default '',
      createdAt text not null,
      foreign key (caseId) references illness_cases(id) on delete cascade
    );

    create table if not exists illness_tasks (
      id integer primary key autoincrement,
      caseId integer not null,
      task text not null,
      done integer not null default 0,
      completedAt text,
      createdAt text not null,
      foreign key (caseId) references illness_cases(id) on delete cascade
    );

    -- Repair parts catalog (critical spares)
    create table if not exists repair_parts (
      id integer primary key autoincrement,
      name text not null,
      category text not null default 'other',
      qty real not null default 0,
      minQty real not null default 0,
      partNumber text not null default '',
      compatibleWith text not null default '',
      location text not null default '',
      priority text not null default 'normal',
      notes text not null default '',
      updatedAt text not null
    );
  `);

  // ---- Lightweight migrations (ALTER TABLE) ----
  // create table if not exists does NOT add new columns; we patch older DBs here.
  migrate(db);

  const now = () => new Date().toISOString();

  // ---- Inventory ----
  const invList = db.prepare('select * from inventory order by category, name');
  const invGet = db.prepare('select * from inventory where id=?');
  const invInsert = db.prepare(`
    insert into inventory (name, category, qty, unit, location, expiresAt, notes, updatedAt)
    values (@name, @category, @qty, @unit, @location, @expiresAt, @notes, @updatedAt)
  `);
  const invUpdate = db.prepare(`
    update inventory
    set name=@name, category=@category, qty=@qty, unit=@unit, location=@location, expiresAt=@expiresAt, notes=@notes, updatedAt=@updatedAt
    where id=@id
  `);
  const invRemove = db.prepare('delete from inventory where id = ?');

  // ---- Packs (kits) ----
  const packList = db.prepare('select * from packs order by updatedAt desc');
  const packInsert = db.prepare('insert into packs (name, notes, createdAt, updatedAt) values (?, ?, ?, ?)');
  const packUpdate = db.prepare('update packs set name=?, notes=?, updatedAt=? where id=?');
  const packRemove = db.prepare('delete from packs where id=?');

  const packItems = db.prepare('select * from pack_items where packId=? order by name asc');
  const packItemInsert = db.prepare('insert into pack_items (packId, inventoryId, name, qty, unit, notes, createdAt, updatedAt) values (?, ?, ?, ?, ?, ?, ?, ?)');
  const packItemUpdate = db.prepare('update pack_items set inventoryId=?, name=?, qty=?, unit=?, notes=?, updatedAt=? where id=?');
  const packItemRemove = db.prepare('delete from pack_items where id=?');

  // ---- Cooking: recipes ----
  const recipeList = db.prepare('select * from recipes order by updatedAt desc');
  const recipeInsert = db.prepare('insert into recipes (name, baseServings, fuelType, fuelUnits, fuelUnit, cookMinutes, notes, createdAt, updatedAt) values (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const recipeUpdate = db.prepare('update recipes set name=?, baseServings=?, fuelType=?, fuelUnits=?, fuelUnit=?, cookMinutes=?, notes=?, updatedAt=? where id=?');
  const recipeRemove = db.prepare('delete from recipes where id=?');

  const riList = db.prepare('select * from recipe_ingredients where recipeId=? order by name asc');
  const riInsert = db.prepare('insert into recipe_ingredients (recipeId, inventoryId, name, qty, unit, optional, notes, createdAt, updatedAt) values (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const riUpdate = db.prepare('update recipe_ingredients set inventoryId=?, name=?, qty=?, unit=?, optional=?, notes=?, updatedAt=? where id=?');
  const riRemove = db.prepare('delete from recipe_ingredients where id=?');

  // ---- Water ops ----
  const wcList = db.prepare('select * from water_containers order by name');
  const wcInsert = db.prepare('insert into water_containers (name, volumeLiters, location, lastSanitizedAt, notes, updatedAt) values (@name, @volumeLiters, @location, @lastSanitizedAt, @notes, @updatedAt)');
  const wcUpdate = db.prepare('update water_containers set name=@name, volumeLiters=@volumeLiters, location=@location, lastSanitizedAt=@lastSanitizedAt, notes=@notes, updatedAt=@updatedAt where id=@id');
  const wcRemove = db.prepare('delete from water_containers where id = ?');

  const wbList = db.prepare(`
    select b.*, c.name as containerName
    from water_batches b
    left join water_containers c on c.id = b.containerId
    order by treatedAt desc
    limit 200
  `);
  const wbInsert = db.prepare('insert into water_batches (liters, source, method, containerId, treatedAt, notes) values (@liters, @source, @method, @containerId, @treatedAt, @notes)');
  const wbRemove = db.prepare('delete from water_batches where id = ?');

  // ---- Fuel ----
  const fuelList = db.prepare('select * from fuel_stores order by type');
  const fuelInsert = db.prepare('insert into fuel_stores (type, qty, unit, location, notes, updatedAt) values (@type, @qty, @unit, @location, @notes, @updatedAt)');
  const fuelUpdate = db.prepare('update fuel_stores set type=@type, qty=@qty, unit=@unit, location=@location, notes=@notes, updatedAt=@updatedAt where id=@id');
  const fuelRemove = db.prepare('delete from fuel_stores where id = ?');

  // ---- Par levels ----
  const parList = db.prepare('select * from par_levels order by category, name');
  const parInsert = db.prepare('insert into par_levels (name, category, minQty, unit, aliases, notes, updatedAt) values (@name, @category, @minQty, @unit, @aliases, @notes, @updatedAt)');
  const parUpdate = db.prepare('update par_levels set name=@name, category=@category, minQty=@minQty, unit=@unit, aliases=@aliases, notes=@notes, updatedAt=@updatedAt where id=@id');
  const parRemove = db.prepare('delete from par_levels where id = ?');

  // ---- Pantry lots ----
  const plList = db.prepare("select * from pantry_lots order by coalesce(expiresAt, '9999-12-31'), acquiredAt");
  const plInsert = db.prepare('insert into pantry_lots (name, category, qty, unit, acquiredAt, expiresAt, location, notes, updatedAt) values (@name, @category, @qty, @unit, @acquiredAt, @expiresAt, @location, @notes, @updatedAt)');
  const plUpdate = db.prepare('update pantry_lots set name=@name, category=@category, qty=@qty, unit=@unit, acquiredAt=@acquiredAt, expiresAt=@expiresAt, location=@location, notes=@notes, updatedAt=@updatedAt where id=@id');
  const plRemove = db.prepare('delete from pantry_lots where id = ?');
  const plUseNext = db.prepare("select * from pantry_lots order by coalesce(expiresAt, '9999-12-31'), acquiredAt limit ?");

  // ---- Maintenance ----
  const meList = db.prepare('select * from maintenance_events order by performedAt desc limit 200');
  const meInsert = db.prepare('insert into maintenance_events (tool, action, performedAt, notes) values (@tool, @action, @performedAt, @notes)');
  const meRemove = db.prepare('delete from maintenance_events where id = ?');

  // ---- Radio ----
  const rlList = db.prepare('select * from radio_logs order by loggedAt desc limit 400');
  const rlInsert = db.prepare('insert into radio_logs (channel, direction, party, message, loggedAt) values (@channel, @direction, @party, @message, @loggedAt)');
  const rlRemove = db.prepare('delete from radio_logs where id = ?');

  // ---- Power planner ----
  const ppCount = db.prepare('select count(*) as n from power_profiles');
  const ppList = db.prepare('select * from power_profiles order by createdAt desc');
  const ppInsert = db.prepare('insert into power_profiles (name, batteryWh, inverterEfficiency, createdAt, updatedAt) values (?, ?, ?, ?, ?)');
  const ppUpdate = db.prepare('update power_profiles set name=?, batteryWh=?, inverterEfficiency=?, updatedAt=? where id=?');
  const ppRemove = db.prepare('delete from power_profiles where id=?');
  const powLoadList = db.prepare('select * from power_loads where profileId=? order by priority asc, name asc');
  const powLoadInsert = db.prepare('insert into power_loads (profileId, name, watts, hoursPerDay, priority, enabled) values (?, ?, ?, ?, ?, ?)');
  const powLoadUpdate = db.prepare('update power_loads set name=?, watts=?, hoursPerDay=?, priority=?, enabled=? where id=?');
  const powLoadRemove = db.prepare('delete from power_loads where id=?');

  // ---- Notes ----
  const notesList = db.prepare('select * from notes order by updatedAt desc');
  const notesInsert = db.prepare('insert into notes (title, body, tags, updatedAt) values (@title, @body, @tags, @updatedAt)');
  const notesUpdate = db.prepare('update notes set title=@title, body=@body, tags=@tags, updatedAt=@updatedAt where id=@id');
  const notesRemove = db.prepare('delete from notes where id = ?');

  // ---- Search (FTS) ----
  const ftsClear = db.prepare('delete from articles_fts');
  const ftsInsert = db.prepare('insert into articles_fts (slug, title, category, tags, body) values (?, ?, ?, ?, ?)');

  const ftsQuery = db.prepare(`
    select slug, title, category,
      snippet(articles_fts, 4, '[', ']', '…', 12) as snippet,
      bm25(articles_fts, 1.0, 0.6, 0.4, 0.4) as score
    from articles_fts
    where articles_fts match ?
    order by score
    limit ?
  `);

  const ftsBrowse = db.prepare(`
    select slug, title, category,
      substr(body, 1, 220) as snippet,
      9999 as score
    from articles_fts
    where (? is null or category = ?)
    order by rowid desc
    limit ?
  `);

  // ---- PDF vault ----
  const pdfList = db.prepare('select * from pdfs order by addedAt desc');
  const pdfGet = db.prepare('select * from pdfs where id = ?');
  const pdfInsert = db.prepare('insert into pdfs (title, filePath, tags, addedAt) values (?, ?, ?, ?)');
  const pdfUpdateTags = db.prepare('update pdfs set tags = ? where id = ?');
  const pdfRemove = db.prepare('delete from pdfs where id = ?');

  // ---- Highlights / annotations ----
  const hlListBySlug = db.prepare('select * from highlights where slug = ? order by createdAt desc');
  const hlInsert = db.prepare('insert into highlights (slug, quote, note, createdAt) values (?, ?, ?, ?)');
  const hlRemove = db.prepare('delete from highlights where id = ?');

  // ---- Content versions ----
  const cvList = db.prepare('select * from content_versions order by createdAt desc');
  const cvLatest = db.prepare('select * from content_versions order by createdAt desc limit 1');
  const cvInsert = db.prepare('insert or ignore into content_versions (version, source, createdAt) values (?, ?, ?)');

  // ---- Flashcards (SM-2) ----
  const fcCount = db.prepare('select count(*) as n from flashcards');
  const fcDecks = db.prepare('select deck, count(*) as count, sum(case when dueAt <= ? then 1 else 0 end) as due from flashcards group by deck order by deck');
  const fcDue = db.prepare('select * from flashcards where deck = ? and dueAt <= ? order by dueAt asc limit 50');
  const fcInsert = db.prepare('insert into flashcards (deck, front, back, ease, intervalDays, repetitions, dueAt, createdAt, updatedAt) values (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const fcUpdate = db.prepare('update flashcards set ease=?, intervalDays=?, repetitions=?, dueAt=?, updatedAt=? where id=?');

  // ---- Skill paths ----
  const spCount = db.prepare('select count(*) as n from skill_paths');
  const spList = db.prepare('select * from skill_paths order by id asc');
  const spGet = db.prepare('select * from skill_paths where id = ?');
  const spGetBySlug = db.prepare('select * from skill_paths where slug = ?');
  const spSteps = db.prepare('select * from skill_steps where pathId = ? order by stepIndex asc');
  const spProgress = db.prepare('select stepId, done, doneAt from skill_progress where pathId = ?');
  const spSetProgress = db.prepare('insert into skill_progress (pathId, stepId, done, doneAt) values (?, ?, ?, ?)\n    on conflict(pathId, stepId) do update set done=excluded.done, doneAt=excluded.doneAt');

  const spInsert = db.prepare('insert into skill_paths (slug, title, description) values (?, ?, ?)');
  const spStepInsert = db.prepare('insert into skill_steps (pathId, stepIndex, title, articleSlug, minutes, materials) values (?, ?, ?, ?, ?, ?)');

  // ---- Maps ----
  const mapList = db.prepare('select * from map_packs order by createdAt desc');
  const mapGet = db.prepare('select * from map_packs where id = ?');
  const mapAdd = db.prepare('insert into map_packs (name, type, filePath, createdAt) values (?, ?, ?, ?)');
  const mapRemove = db.prepare('delete from map_packs where id = ?');

  // ---- Checklists ----
  const clList = db.prepare(`
    select c.id, c.name, c.createdAt,
      json_group_array(
        json_object('id', i.id, 'text', i.text, 'done', i.done, 'createdAt', i.createdAt, 'updatedAt', i.updatedAt)
      ) as items
    from checklists c
    left join checklist_items i on i.checklistId = c.id
    group by c.id
    order by c.createdAt desc
  `);
  const clCreate = db.prepare('insert into checklists (name, createdAt) values (?, ?)');
  const clRename = db.prepare('update checklists set name = ? where id = ?');
  const clAddItem = db.prepare('insert into checklist_items (checklistId, text, done, createdAt, updatedAt) values (?, ?, 0, ?, ?)');
  const clToggle = db.prepare('update checklist_items set done = ?, updatedAt = ? where id = ?');
  const clRemoveItem = db.prepare('delete from checklist_items where id = ?');

  // ---- Garden: planting planner ----
  const plantProfilesList = db.prepare('select * from planting_profiles order by updatedAt desc');
  const plantProfilesInsert = db.prepare('insert into planting_profiles (name, lastFrost, firstFrost, createdAt, updatedAt) values (?, ?, ?, ?, ?)');
  const plantProfilesUpdate = db.prepare('update planting_profiles set name=?, lastFrost=?, firstFrost=?, updatedAt=? where id=?');
  const plantProfilesRemove = db.prepare('delete from planting_profiles where id=?');

  const plantSelectedList = db.prepare('select * from planting_selected where profileId=? order by cropKey asc');
  const plantSelectedUpsert = db.prepare(`
    insert into planting_selected (profileId, cropKey, overrides, createdAt, updatedAt)
    values (?, ?, ?, ?, ?)
    on conflict(profileId, cropKey) do update set overrides=excluded.overrides, updatedAt=excluded.updatedAt
  `);
  const plantSelectedRemove = db.prepare('delete from planting_selected where profileId=? and cropKey=?');

  // Frost presets (user-manageable offline dataset)
  const frostList = db.prepare("select * from frost_presets where (?1 is null or label like '%'||?1||'%') order by label asc limit 200");
  const frostInsert = db.prepare('insert into frost_presets (label, lastFrost, firstFrost, createdAt) values (?, ?, ?, ?)');
  const frostRemove = db.prepare('delete from frost_presets where id=?');

  // Bed plans + cells
  const bedPlanGet = db.prepare('select * from bed_plans where profileId=?');
  const bedPlanUpsert = db.prepare(`
    insert into bed_plans (profileId, name, rows, cols, createdAt, updatedAt)
    values (?, ?, ?, ?, ?, ?)
    on conflict(profileId) do update set name=excluded.name, rows=excluded.rows, cols=excluded.cols, updatedAt=excluded.updatedAt
  `);
  const bedCellsList = db.prepare('select * from bed_cells where profileId=? order by r asc, c asc');
  const bedCellUpsert = db.prepare(`
    insert into bed_cells (profileId, r, c, cropKey, note, updatedAt)
    values (?, ?, ?, ?, ?, ?)
    on conflict(profileId, r, c) do update set cropKey=excluded.cropKey, note=excluded.note, updatedAt=excluded.updatedAt
  `);
  const bedCellsClear = db.prepare('delete from bed_cells where profileId=?');

  // Forage logbook
  const forageList = db.prepare('select * from forage_logs order by date desc, id desc limit 500');
  const forageInsert = db.prepare(`
    insert into forage_logs (name, category, location, lat, lon, mapMarkerId, date, season, qty, unit, notes, createdAt)
    values (@name, @category, @location, @lat, @lon, @mapMarkerId, @date, @season, @qty, @unit, @notes, @createdAt)
  `);
  const forageRemove = db.prepare('delete from forage_logs where id=?');

  // Livestock registry
  const lgList = db.prepare('select * from livestock_groups order by updatedAt desc limit 500');
  const lgInsert = db.prepare(`
    insert into livestock_groups (species, breed, count, location, lat, lon, mapMarkerId, acquiredAt, avgAgeDays, notes, updatedAt)
    values (@species, @breed, @count, @location, @lat, @lon, @mapMarkerId, @acquiredAt, @avgAgeDays, @notes, @updatedAt)
  `);
  const lgUpdate = db.prepare(`
    update livestock_groups
    set species=@species, breed=@breed, count=@count, location=@location, lat=@lat, lon=@lon, mapMarkerId=@mapMarkerId,
        acquiredAt=@acquiredAt, avgAgeDays=@avgAgeDays, notes=@notes, updatedAt=@updatedAt
    where id=@id
  `);
  const lgRemove = db.prepare('delete from livestock_groups where id=?');

  // Map markers (persistent)
  const mmList = db.prepare('select * from map_markers order by createdAt desc limit 500');
  const mmByType = db.prepare('select * from map_markers where type=? order by createdAt desc');
  const mmInsert = db.prepare('insert into map_markers (name, type, note, lat, lon, tags, createdAt) values (@name, @type, @note, @lat, @lon, @tags, @createdAt)');
  const mmRemove = db.prepare('delete from map_markers where id=?');
  const mmRemoveByType = db.prepare('delete from map_markers where type=?');

  // App settings
  const setGet = db.prepare('select value from app_settings where key=?');
  const setUpsert = db.prepare('insert into app_settings (key, value, updatedAt) values (?, ?, ?) on conflict(key) do update set value=excluded.value, updatedAt=excluded.updatedAt');

  // Wifi credentials
  const wifiList = db.prepare('select * from wifi_credentials order by updatedAt desc');
  const wifiInsert = db.prepare(`
    insert into wifi_credentials (ssid, password, security, location, notes, createdAt, updatedAt)
    values (@ssid, @password, @security, @location, @notes, @createdAt, @updatedAt)
  `);
  const wifiUpdate = db.prepare(`
    update wifi_credentials
    set ssid=@ssid, password=@password, security=@security, location=@location, notes=@notes, updatedAt=@updatedAt
    where id=@id
  `);
  const wifiRemove = db.prepare('delete from wifi_credentials where id=?');

  // Illness outbreak tracker
  const icList = db.prepare('select * from illness_cases order by onsetDate desc, id desc');
  const icGet = db.prepare('select * from illness_cases where id=?');
  const icInsert = db.prepare(`
    insert into illness_cases (personName, ageGroup, condition, onsetDate, status, isolationStart, isolationEnd, isolationLocation, notes, createdAt, updatedAt)
    values (@personName, @ageGroup, @condition, @onsetDate, @status, @isolationStart, @isolationEnd, @isolationLocation, @notes, @createdAt, @updatedAt)
  `);
  const icUpdate = db.prepare(`
    update illness_cases
    set personName=@personName, ageGroup=@ageGroup, condition=@condition, onsetDate=@onsetDate, status=@status,
        isolationStart=@isolationStart, isolationEnd=@isolationEnd, isolationLocation=@isolationLocation, notes=@notes, updatedAt=@updatedAt
    where id=@id
  `);
  const icRemove = db.prepare('delete from illness_cases where id=?');

  const ieList = db.prepare('select * from illness_events where caseId=? order by observedAt desc, id desc');
  const ieInsert = db.prepare(`
    insert into illness_events (caseId, eventType, description, severity, observedAt, notes, createdAt)
    values (@caseId, @eventType, @description, @severity, @observedAt, @notes, @createdAt)
  `);
  const ieRemove = db.prepare('delete from illness_events where id=?');

  const itList = db.prepare('select * from illness_tasks where caseId=? order by createdAt asc');
  const itInsert = db.prepare('insert into illness_tasks (caseId, task, done, completedAt, createdAt) values (?, ?, 0, null, ?)');
  const itToggle = db.prepare('update illness_tasks set done=?, completedAt=? where id=?');
  const itRemove = db.prepare('delete from illness_tasks where id=?');

  // Repair parts catalog
  const rpList = db.prepare('select * from repair_parts order by category, name');
  const rpInsert = db.prepare(`
    insert into repair_parts (name, category, qty, minQty, partNumber, compatibleWith, location, priority, notes, updatedAt)
    values (@name, @category, @qty, @minQty, @partNumber, @compatibleWith, @location, @priority, @notes, @updatedAt)
  `);
  const rpUpdate = db.prepare(`
    update repair_parts
    set name=@name, category=@category, qty=@qty, minQty=@minQty, partNumber=@partNumber, compatibleWith=@compatibleWith, location=@location, priority=@priority, notes=@notes, updatedAt=@updatedAt
    where id=@id
  `);
  const rpRemove = db.prepare('delete from repair_parts where id=?');

  return {
    // ---- Search ----
    searchReindex: (articles) => {
      const tx = db.transaction((rows) => {
        ftsClear.run();
        for (const a of rows) {
          const tags = Array.isArray(a.tags) ? a.tags.join(' ') : String(a.tags || '');
          ftsInsert.run(a.slug, a.title || '', a.category || '', tags, a.body || '');
        }
      });
      tx(articles || []);
      return true;
    },
    searchQuery: ({ q, limit, category, tags }) => {
      // FTS query syntax: treat plain text as AND terms.
      const safe = String(q).trim().split(/\s+/).map(t => t.replace(/[^\w\-]/g, '')).filter(Boolean).join(' ');
      const match = safe || String(q).trim();
      const rows = ftsQuery.all(match, limit);
      // Optional post-filter by category/tags (simple v0)
      return rows.filter(r => {
        if (category && r.category !== category) return false;
        if (tags && tags.length) {
          // tags stored in FTS but not returned; keep v0 simple
          return true;
        }
        return true;
      });
    },
    searchBrowse: ({ limit, category, tags }) => {
      // Use non-numbered placeholders to avoid binding edge-cases.
      const rows = ftsBrowse.all(category, category, limit);
      return rows;
    },

    // ---- PDF vault ----
    pdfList: () => pdfList.all().map(p => ({ ...p, tags: safeJsonArray(p.tags) })),
    pdfGet: (id) => {
      const p = pdfGet.get(id);
      return p ? { ...p, tags: safeJsonArray(p.tags) } : null;
    },
    pdfAdd: ({ title, filePath, tags }) => {
      const t = (title || '').trim() || 'Untitled PDF';
      const fp = String(filePath || '').trim();
      if (!fp) throw new Error('filePath required');
      const tg = JSON.stringify(Array.isArray(tags) ? tags : safeJsonArray(tags));
      const addedAt = now();
      const info = pdfInsert.run(t, fp, tg, addedAt);
      return { id: info.lastInsertRowid, title: t, filePath: fp, tags: safeJsonArray(tg), addedAt };
    },
    pdfSetTags: ({ id, tags }) => {
      const tg = JSON.stringify(Array.isArray(tags) ? tags : safeJsonArray(tags));
      pdfUpdateTags.run(tg, id);
      return { id, tags: safeJsonArray(tg) };
    },
    pdfRemove: (id) => pdfRemove.run(id),

    // ---- Highlights ----
    highlightsList: (slug) => hlListBySlug.all(slug),
    highlightsAdd: ({ slug, quote, note }) => {
      const s = String(slug || '').trim();
      const q = String(quote || '').trim();
      if (!s) throw new Error('slug required');
      if (!q) throw new Error('quote required');
      const n = String(note || '').trim();
      const createdAt = now();
      const info = hlInsert.run(s, q, n, createdAt);
      return { id: info.lastInsertRowid, slug: s, quote: q, note: n, createdAt };
    },
    highlightsRemove: (id) => hlRemove.run(id),

    // ---- Content versions ----
    contentVersionsList: () => cvList.all(),
    contentVersionsLatest: () => cvLatest.get() || null,
    contentVersionsAdd: ({ version, source }) => {
      const v = String(version || '').trim();
      const s = String(source || 'bundled').trim();
      if (!v) throw new Error('version required');
      cvInsert.run(v, s, now());
      return { ok: true };
    },

    // ---- Flashcards ----
    flashcardsSeedIfEmpty: () => {
      const n = fcCount.get().n;
      if (n > 0) return false;
      const ts = now();
      const deck = 'Critical Rules';
      const seed = [
        { front: 'Water rule of thumb?', back: 'If you can\'t explain why it\'s safe: treat it.' },
        { front: 'First 72 hours priority stack?', back: 'People → Water → Shelter/Heat → Sanitation → Information → Food.' },
        { front: 'Fuel saver for cooking?', back: 'Use lids, block wind, simmer, insulate pots.' },
        { front: 'Hypothermia first move?', back: 'Get out of wind/wet; insulate from ground; warm core gradually.' },
      ];
      const tx = db.transaction(() => {
        for (const c of seed) {
          fcInsert.run(deck, c.front, c.back, 2.5, 0, 0, ts, ts, ts);
        }
      });
      tx();
      return true;
    },
    flashcardsDecks: () => fcDecks.all(now()),
    flashcardsDue: (deck) => fcDue.all(String(deck), now()),
    flashcardsAdd: ({ deck, front, back }) => {
      const d = String(deck || '').trim() || 'General';
      const f = String(front || '').trim();
      const b = String(back || '').trim();
      if (!f || !b) throw new Error('front/back required');
      const ts = now();
      const info = fcInsert.run(d, f, b, 2.5, 0, 0, ts, ts, ts);
      return { id: info.lastInsertRowid, deck: d, front: f, back: b, dueAt: ts };
    },
    flashcardsReview: ({ id, grade }) => {
      // grade: 0-5 (Again..Easy)
      const card = db.prepare('select * from flashcards where id = ?').get(id);
      if (!card) throw new Error('card not found');

      const g = Math.max(0, Math.min(5, Number(grade)));
      let ease = Number(card.ease || 2.5);
      let reps = Number(card.repetitions || 0);
      let interval = Number(card.intervalDays || 0);

      // SM-2-ish
      if (g < 3) {
        reps = 0;
        interval = 0;
      } else {
        reps += 1;
        if (reps === 1) interval = 1;
        else if (reps === 2) interval = 6;
        else interval = Math.round(interval * ease);
      }

      ease = ease + (0.1 - (5 - g) * (0.08 + (5 - g) * 0.02));
      if (ease < 1.3) ease = 1.3;

      const due = new Date(Date.now() + interval * 24 * 60 * 60 * 1000).toISOString();
      const ts = now();
      fcUpdate.run(ease, interval, reps, due, ts, id);
      return { id, ease, intervalDays: interval, repetitions: reps, dueAt: due };
    },

    // ---- Skill paths ----
    skillPathsSeedIfEmpty: () => {
      const n = spCount.get().n;
      if (n > 0) return false;

      const tx = db.transaction(() => {
        const info = spInsert.run(
          'grow-30-percent-6-months',
          'Skill Path: Grow 30% of calories in 6 months',
          'A realistic progression: stabilize calories, build soil, start fast crops, then expand into staples + preservation.'
        );
        const pathId = info.lastInsertRowid;

        const steps = [
          { title: 'Week 0: Baseline inventory + calorie math', slug: 'first-72-hours', minutes: 45, materials: ['notebook', 'scale (optional)'] },
          { title: 'Week 1: Choose garden site + sunlight map', slug: 'food-production-overview', minutes: 60, materials: ['tape measure', 'stakes'] },
          { title: 'Week 1: Compost setup (minimum viable)', slug: 'food-production-overview', minutes: 45, materials: ['bin/pile area', 'browns/greens'] },
          { title: 'Week 2: Start fast greens + herbs', slug: 'food-production-overview', minutes: 60, materials: ['seeds', 'containers/bed'] },
          { title: 'Month 1: Build 2 beds + irrigation plan', slug: 'water-purification', minutes: 120, materials: ['wood/blocks', 'hose/containers'] },
          { title: 'Month 2: Add calorie crops (potatoes/beans)', slug: 'food-production-overview', minutes: 120, materials: ['seed potatoes/beans'] },
          { title: 'Month 3: Storage + preservation basics', slug: 'feature-roadmap', minutes: 90, materials: ['jars/dehydrator (optional)'] },
          { title: 'Month 4–6: Iterate + expand + document', slug: 'sanitation', minutes: 60, materials: ['logbook'] },
        ];

        steps.forEach((s, idx) => {
          spStepInsert.run(
            pathId,
            idx + 1,
            s.title,
            s.slug,
            s.minutes,
            JSON.stringify(s.materials || [])
          );
        });
      });

      tx();
      return true;
    },
    skillPathsList: () => spList.all(),
    skillPathGet: (idOrSlug) => {
      const path = typeof idOrSlug === 'number' ? spGet.get(idOrSlug) : spGetBySlug.get(String(idOrSlug));
      if (!path) return null;
      const steps = spSteps.all(path.id);
      const prog = spProgress.all(path.id);
      const progMap = new Map(prog.map(p => [p.stepId, p]));
      return {
        ...path,
        steps: steps.map(st => ({
          ...st,
          materials: safeJsonArray(st.materials),
          progress: progMap.get(st.id) || { done: 0, doneAt: null },
        })),
      };
    },
    skillStepSetDone: ({ pathId, stepId, done }) => {
      const ts = done ? now() : null;
      spSetProgress.run(pathId, stepId, done ? 1 : 0, ts);
      return { pathId, stepId, done: done ? 1 : 0, doneAt: ts };
    },

    // ---- Map packs ----
    mapPacksList: () => mapList.all(),
    mapPacksGet: (id) => mapGet.get(id),
    mapPacksAdd: (pack) => {
      const name = (pack.name || '').trim() || 'Map Pack';
      const type = (pack.type || '').trim() || 'pmtiles';
      const filePath = String(pack.filePath || '').trim();
      if (!filePath) throw new Error('filePath required');
      const createdAt = now();
      const info = mapAdd.run(name, type, filePath, createdAt);
      return { id: info.lastInsertRowid, name, type, filePath, createdAt };
    },
    mapPacksRemove: (id) => mapRemove.run(id),

    // ---- Water ops ----
    waterContainersList: () => wcList.all(),
    waterContainersUpsert: (c) => {
      const row = {
        id: c.id,
        name: (c.name || '').trim(),
        volumeLiters: Number(c.volumeLiters || 0),
        location: (c.location || '').trim(),
        lastSanitizedAt: c.lastSanitizedAt || null,
        notes: (c.notes || '').trim(),
        updatedAt: now(),
      };
      if (!row.name) throw new Error('name required');
      if (!(row.volumeLiters > 0)) throw new Error('volumeLiters required');
      if (row.id) { wcUpdate.run(row); return row; }
      const info = wcInsert.run(row);
      return { ...row, id: info.lastInsertRowid };
    },
    waterContainersRemove: (id) => wcRemove.run(id),

    waterBatchesList: () => wbList.all(),
    waterBatchesAdd: (b) => {
      const row = {
        liters: Number(b.liters || 0),
        source: (b.source || '').trim() || 'Unknown',
        method: (b.method || '').trim() || 'unknown',
        containerId: b.containerId || null,
        treatedAt: b.treatedAt || now(),
        notes: (b.notes || '').trim(),
      };
      if (!(row.liters > 0)) throw new Error('liters required');
      const info = wbInsert.run(row);
      return { id: info.lastInsertRowid, ...row };
    },
    waterBatchesRemove: (id) => wbRemove.run(id),

    // ---- Fuel ----
    fuelList: () => fuelList.all(),
    fuelUpsert: (f) => {
      const row = {
        id: f.id,
        type: (f.type || 'propane').trim(),
        qty: Number(f.qty || 0),
        unit: (f.unit || 'lb').trim(),
        location: (f.location || '').trim(),
        notes: (f.notes || '').trim(),
        updatedAt: now(),
      };
      if (!(row.qty >= 0)) throw new Error('qty required');
      if (row.id) { fuelUpdate.run(row); return row; }
      const info = fuelInsert.run(row);
      return { ...row, id: info.lastInsertRowid };
    },
    fuelRemove: (id) => fuelRemove.run(id),

    // ---- Par levels ----
    parLevelsList: () => parList.all().map(p => ({ ...p, aliases: safeJsonArray(p.aliases) })),
    parLevelsUpsert: (p) => {
      const row = {
        id: p.id,
        name: (p.name || '').trim(),
        category: (p.category || 'General').trim(),
        minQty: Number(p.minQty || 0),
        unit: (p.unit || 'each').trim(),
        aliases: JSON.stringify(Array.isArray(p.aliases) ? p.aliases : safeJsonArray(p.aliases)),
        notes: (p.notes || '').trim(),
        updatedAt: now(),
      };
      if (!row.name) throw new Error('name required');
      const info = row.id ? (parUpdate.run(row), { lastInsertRowid: row.id }) : parInsert.run(row);
      return { ...row, id: row.id || info.lastInsertRowid, aliases: safeJsonArray(row.aliases) };
    },
    parLevelsRemove: (id) => parRemove.run(id),

    // ---- Pantry ----
    pantryLotsList: () => plList.all(),
    pantryLotsUpsert: (p) => {
      const row = {
        id: p.id,
        name: (p.name || '').trim(),
        category: (p.category || 'Food').trim(),
        qty: Number(p.qty || 0),
        unit: (p.unit || 'each').trim(),
        acquiredAt: p.acquiredAt || now(),
        expiresAt: p.expiresAt || null,
        location: (p.location || '').trim(),
        notes: (p.notes || '').trim(),
        updatedAt: now(),
      };
      if (!row.name) throw new Error('name required');
      if (!(row.qty > 0)) throw new Error('qty required');
      if (row.id) { plUpdate.run(row); return row; }
      const info = plInsert.run(row);
      return { ...row, id: info.lastInsertRowid };
    },
    pantryLotsRemove: (id) => plRemove.run(id),
    pantryUseNext: (limit) => plUseNext.all(Math.max(1, Math.min(200, Number(limit || 40)))),

    // ---- Maintenance ----
    maintenanceList: () => meList.all(),
    maintenanceAdd: (e) => {
      const row = {
        tool: (e.tool || '').trim() || 'Unknown tool',
        action: (e.action || '').trim() || 'maintenance',
        performedAt: e.performedAt || now(),
        notes: (e.notes || '').trim(),
      };
      const info = meInsert.run(row);
      return { id: info.lastInsertRowid, ...row };
    },
    maintenanceRemove: (id) => meRemove.run(id),

    // ---- Power planner ----
    powerSeedIfEmpty: () => {
      const n = ppCount.get().n;
      if (n > 0) return false;
      const ts = now();
      const info = ppInsert.run('Base Load', 1200, 0.85, ts, ts);
      const profileId = info.lastInsertRowid;
      const loads = [
        { name: 'LED Lights', watts: 10, hoursPerDay: 6, priority: 1, enabled: 1 },
        { name: 'Phone Charging', watts: 8, hoursPerDay: 2, priority: 1, enabled: 1 },
        { name: 'Laptop', watts: 60, hoursPerDay: 2, priority: 2, enabled: 1 },
        { name: 'Small Fridge (avg)', watts: 60, hoursPerDay: 24, priority: 3, enabled: 0 },
      ];
      const tx = db.transaction(() => {
        for (const l of loads) {
          powLoadInsert.run(profileId, l.name, l.watts, l.hoursPerDay, l.priority, l.enabled);
        }
      });
      tx();
      return true;
    },
    powerProfilesList: () => ppList.all(),
    powerProfilesUpsert: (p) => {
      const ts = now();
      const name = (p.name || '').trim() || 'Power Profile';
      const batteryWh = Number(p.batteryWh || 0);
      const inverterEfficiency = Number(p.inverterEfficiency || 0.85);
      if (!(batteryWh > 0)) throw new Error('batteryWh required');
      if (!(inverterEfficiency > 0 && inverterEfficiency <= 1)) throw new Error('inverterEfficiency must be 0-1');
      if (p.id) {
        ppUpdate.run(name, batteryWh, inverterEfficiency, ts, p.id);
        return { id: p.id, name, batteryWh, inverterEfficiency, updatedAt: ts };
      }
      const info = ppInsert.run(name, batteryWh, inverterEfficiency, ts, ts);
      return { id: info.lastInsertRowid, name, batteryWh, inverterEfficiency, createdAt: ts, updatedAt: ts };
    },
    powerProfilesRemove: (id) => ppRemove.run(id),
    powerLoadsList: (profileId) => powLoadList.all(profileId),
    powerLoadsUpsert: (l) => {
      const profileId = Number(l.profileId);
      const name = (l.name || '').trim() || 'Load';
      const watts = Number(l.watts || 0);
      const hoursPerDay = Number(l.hoursPerDay ?? 24);
      const priority = Math.max(1, Math.min(5, Number(l.priority || 3)));
      const enabled = l.enabled ? 1 : 0;
      if (!(profileId > 0)) throw new Error('profileId required');
      if (!(watts >= 0)) throw new Error('watts required');
      if (!(hoursPerDay >= 0 && hoursPerDay <= 24)) throw new Error('hoursPerDay 0-24');
      if (l.id) {
        powLoadUpdate.run(name, watts, hoursPerDay, priority, enabled, l.id);
        return { id: l.id, profileId, name, watts, hoursPerDay, priority, enabled };
      }
      const info = powLoadInsert.run(profileId, name, watts, hoursPerDay, priority, enabled);
      return { id: info.lastInsertRowid, profileId, name, watts, hoursPerDay, priority, enabled };
    },
    powerLoadsRemove: (id) => powLoadRemove.run(id),

    // ---- Radio ----
    radioList: () => rlList.all(),
    radioAdd: (r) => {
      const row = {
        channel: (r.channel || '').trim(),
        direction: (r.direction || 'out').trim(),
        party: (r.party || '').trim(),
        message: (r.message || '').trim(),
        loggedAt: r.loggedAt || now(),
      };
      if (!row.message) throw new Error('message required');
      const info = rlInsert.run(row);
      return { id: info.lastInsertRowid, ...row };
    },
    radioRemove: (id) => rlRemove.run(id),

    // ---- Alerts ----
    alertsGet: () => {
      // Par level alerts: compare to inventory totals by name+category.
      const inv = invList.all();
      const pars = parList.all();

      const norm = (s) => String(s || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
      const key = (category, name) => `${norm(category)}::${norm(name)}`;

      // Totals by normalized key AND by category bucket
      const totals = new Map();
      for (const it of inv) {
        const k = key(it.category, it.name);
        totals.set(k, (totals.get(k) || 0) + Number(it.qty || 0));
      }

      // Match: primary name OR any alias (within same category)
      const parAlerts = pars.map(p => {
        const pName = norm(p.name);
        const aliases = safeJsonArray(p.aliases).map(norm).filter(Boolean);
        const candidates = [pName, ...aliases];

        let have = 0;
        for (const c of candidates) {
          have = Math.max(have, totals.get(key(p.category, c)) || 0);
        }

        const min = Number(p.minQty || 0);

        // Unit sanity: if units differ, we can’t safely compare; mark as warning
        const unit = String(p.unit || 'each');
        const unitOk = inv.some(it => norm(it.category) === norm(p.category) && candidates.includes(norm(it.name)) && String(it.unit || '') === unit);

        return { id: p.id, name: p.name, category: p.category, have, minQty: min, unit, ok: unitOk && have >= min, unitOk };
      }).filter(a => !a.ok);

      // Expiration alerts: next 30 days
      const soon = inv.filter(it => it.expiresAt).map(it => ({ ...it, expiresAt: String(it.expiresAt) }))
        .filter(it => {
          const t = Date.parse(it.expiresAt);
          return Number.isFinite(t) && t <= Date.now() + 30 * 24 * 3600 * 1000;
        })
        .sort((a,b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt));

      return { parAlerts, expiringSoon: soon };
    },

    inventoryList: () => invList.all(),
    inventoryUpsert: (item) => {
      const row = {
        id: item.id,
        name: (item.name || '').trim(),
        category: (item.category || 'General').trim(),
        qty: Number.isFinite(item.qty) ? item.qty : Number(item.qty || 1),
        unit: (item.unit || 'each').trim(),
        location: (item.location || '').trim(),
        expiresAt: item.expiresAt || null,
        notes: (item.notes || '').trim(),
        updatedAt: now(),
      };
      if (!row.name) throw new Error('Name required');
      if (row.id) {
        invUpdate.run(row);
        return row;
      }
      const info = invInsert.run(row);
      return { ...row, id: info.lastInsertRowid };
    },
    inventoryRemove: (id) => invRemove.run(id),

    // ---- Packs (kits) ----
    packsList: () => packList.all(),
    packsUpsert: (p) => {
      const ts = now();
      const name = (p?.name || '').trim() || 'New Pack';
      const notes = (p?.notes || '').trim();
      if (p?.id) {
        packUpdate.run(name, notes, ts, p.id);
        return { id: p.id, name, notes, updatedAt: ts };
      }
      const createdAt = ts;
      const info = packInsert.run(name, notes, createdAt, ts);
      return { id: info.lastInsertRowid, name, notes, createdAt, updatedAt: ts };
    },
    packsRemove: (id) => { packRemove.run(id); return { id }; },
    packsItems: (packId) => packItems.all(packId),
    packsItemAdd: ({ packId, inventoryId, name, qty, unit, notes }) => {
      const ts = now();
      let inv = null;
      if (inventoryId) inv = invGet.get(inventoryId);
      const nm = (name || inv?.name || '').trim();
      if (!nm) throw new Error('name required');
      const q = Number(qty ?? 1);
      const un = (unit || inv?.unit || 'each').trim();
      const nt = (notes || '').trim();
      const info = packItemInsert.run(packId, inventoryId || null, nm, q, un, nt, ts, ts);
      return { id: info.lastInsertRowid, packId, inventoryId: inventoryId || null, name: nm, qty: q, unit: un, notes: nt, createdAt: ts, updatedAt: ts };
    },
    packsItemUpdate: ({ id, inventoryId, name, qty, unit, notes }) => {
      const ts = now();
      const nm = (name || '').trim();
      if (!nm) throw new Error('name required');
      const q = Number(qty ?? 1);
      const un = (unit || 'each').trim();
      const nt = (notes || '').trim();
      packItemUpdate.run(inventoryId || null, nm, q, un, nt, ts, id);
      return { id, inventoryId: inventoryId || null, name: nm, qty: q, unit: un, notes: nt, updatedAt: ts };
    },
    packsItemRemove: (id) => { packItemRemove.run(id); return { id }; },

    // ---- Cooking: recipes ----
    recipesList: () => recipeList.all(),
    recipesUpsert: (r) => {
      const ts = now();
      const name = (r?.name || '').trim();
      if (!name) throw new Error('name required');
      const baseServings = Number(r?.baseServings ?? 1) || 1;
      const fuelType = (r?.fuelType || '').trim();
      const fuelUnits = Number(r?.fuelUnits ?? 0) || 0;
      const fuelUnit = (r?.fuelUnit || 'unit').trim() || 'unit';
      const cookMinutes = r?.cookMinutes == null || r?.cookMinutes === '' ? null : Math.max(0, Math.floor(Number(r.cookMinutes)));
      const notes = (r?.notes || '').trim();
      if (r?.id) {
        recipeUpdate.run(name, baseServings, fuelType, fuelUnits, fuelUnit, cookMinutes, notes, ts, r.id);
        return { id: r.id, name, baseServings, fuelType, fuelUnits, fuelUnit, cookMinutes, notes, updatedAt: ts };
      }
      const createdAt = ts;
      const info = recipeInsert.run(name, baseServings, fuelType, fuelUnits, fuelUnit, cookMinutes, notes, createdAt, ts);
      return { id: info.lastInsertRowid, name, baseServings, fuelType, fuelUnits, fuelUnit, cookMinutes, notes, createdAt, updatedAt: ts };
    },
    recipesRemove: (id) => { recipeRemove.run(id); return { id }; },

    recipeIngredients: (recipeId) => riList.all(recipeId),
    recipeIngredientAdd: ({ recipeId, inventoryId, name, qty, unit, optional, notes }) => {
      const ts = now();
      let inv = null;
      if (inventoryId) inv = invGet.get(inventoryId);
      const nm = (name || inv?.name || '').trim();
      if (!nm) throw new Error('name required');
      const q = Number(qty ?? 1);
      const un = (unit || inv?.unit || 'each').trim();
      const opt = optional ? 1 : 0;
      const nt = (notes || '').trim();
      const info = riInsert.run(recipeId, inventoryId || null, nm, q, un, opt, nt, ts, ts);
      return { id: info.lastInsertRowid, recipeId, inventoryId: inventoryId || null, name: nm, qty: q, unit: un, optional: opt, notes: nt, createdAt: ts, updatedAt: ts };
    },
    recipeIngredientUpdate: ({ id, inventoryId, name, qty, unit, optional, notes }) => {
      const ts = now();
      const nm = (name || '').trim();
      if (!nm) throw new Error('name required');
      const q = Number(qty ?? 1);
      const un = (unit || 'each').trim();
      const opt = optional ? 1 : 0;
      const nt = (notes || '').trim();
      riUpdate.run(inventoryId || null, nm, q, un, opt, nt, ts, id);
      return { id, inventoryId: inventoryId || null, name: nm, qty: q, unit: un, optional: opt, notes: nt, updatedAt: ts };
    },
    recipeIngredientRemove: (id) => { riRemove.run(id); return { id }; },

    // ---- Garden: planting planner ----
    plantingProfilesList: () => plantProfilesList.all(),
    plantingProfilesUpsert: (p) => {
      const ts = now();
      const name = (p?.name || '').trim() || 'Home';
      const lastFrost = p?.lastFrost ? String(p.lastFrost) : null;
      const firstFrost = p?.firstFrost ? String(p.firstFrost) : null;
      if (p?.id) {
        plantProfilesUpdate.run(name, lastFrost, firstFrost, ts, p.id);
        return { id: p.id, name, lastFrost, firstFrost, updatedAt: ts };
      }
      const createdAt = ts;
      const info = plantProfilesInsert.run(name, lastFrost, firstFrost, createdAt, ts);
      return { id: info.lastInsertRowid, name, lastFrost, firstFrost, createdAt, updatedAt: ts };
    },
    plantingProfilesRemove: (id) => plantProfilesRemove.run(id),

    plantingSelectedList: (profileId) => plantSelectedList.all(profileId).map(r => ({
      ...r,
      overrides: (() => { try { return JSON.parse(r.overrides || '{}'); } catch { return {}; } })(),
    })),
    plantingSelectedSet: ({ profileId, cropKey, overrides }) => {
      const ts = now();
      const ov = JSON.stringify(overrides || {});
      plantSelectedUpsert.run(profileId, String(cropKey), ov, ts, ts);
      return { profileId, cropKey: String(cropKey), overrides: overrides || {}, updatedAt: ts };
    },
    plantingSelectedRemove: ({ profileId, cropKey }) => {
      plantSelectedRemove.run(profileId, String(cropKey));
      return { profileId, cropKey: String(cropKey) };
    },

    frostPresetsList: (q) => frostList.all((q || null) ? String(q) : null),
    frostPresetsAdd: ({ label, lastFrost, firstFrost }) => {
      const ts = now();
      const l = (label || '').trim();
      if (!l) throw new Error('label required');
      const lf = String(lastFrost || '').slice(0, 10);
      const ff = String(firstFrost || '').slice(0, 10);
      if (!lf || !ff) throw new Error('lastFrost/firstFrost required');
      const info = frostInsert.run(l, lf, ff, ts);
      return { id: info.lastInsertRowid, label: l, lastFrost: lf, firstFrost: ff, createdAt: ts };
    },
    frostPresetsRemove: (id) => frostRemove.run(id),

    bedPlanGet: (profileId) => bedPlanGet.get(profileId) || null,
    bedPlanUpsert: ({ profileId, name, rows, cols }) => {
      const ts = now();
      const nm = (name || '').trim() || 'Main beds';
      const r = Math.max(1, Math.min(20, Number(rows || 4)));
      const c = Math.max(1, Math.min(20, Number(cols || 4)));
      bedPlanUpsert.run(profileId, nm, r, c, ts, ts);
      return { profileId, name: nm, rows: r, cols: c, updatedAt: ts };
    },
    bedCellsList: (profileId) => bedCellsList.all(profileId),
    bedCellSet: ({ profileId, r, c, cropKey, note }) => {
      const ts = now();
      bedCellUpsert.run(profileId, Number(r), Number(c), cropKey ? String(cropKey) : null, (note || '').trim(), ts);
      return { profileId, r: Number(r), c: Number(c), cropKey: cropKey ? String(cropKey) : null, note: (note || '').trim(), updatedAt: ts };
    },
    bedCellsClear: (profileId) => { bedCellsClear.run(profileId); return { profileId }; },

    forageList: () => forageList.all(),
    forageAdd: (payload) => {
      const row = {
        name: (payload?.name || '').trim(),
        category: (payload?.category || 'Plant').trim() || 'Plant',
        location: (payload?.location || '').trim(),
        lat: payload?.lat === '' || payload?.lat == null ? null : Number(payload.lat),
        lon: payload?.lon === '' || payload?.lon == null ? null : Number(payload.lon),
        mapMarkerId: payload?.mapMarkerId == null ? null : Number(payload.mapMarkerId),
        date: String(payload?.date || '').slice(0, 10) || now().slice(0, 10),
        season: (payload?.season || '').trim(),
        qty: payload?.qty === '' || payload?.qty == null ? null : Number(payload.qty),
        unit: (payload?.unit || '').trim(),
        notes: (payload?.notes || '').trim(),
        createdAt: now(),
      };
      if (!row.name) throw new Error('name required');
      const info = forageInsert.run(row);
      return { ...row, id: info.lastInsertRowid };
    },
    forageRemove: (id) => { forageRemove.run(id); return { id }; },

    livestockList: () => lgList.all(),
    livestockUpsert: (payload) => {
      const row = {
        id: payload?.id,
        species: (payload?.species || '').trim(),
        breed: (payload?.breed || '').trim(),
        count: Math.max(0, Math.floor(Number(payload?.count ?? 1))),
        location: (payload?.location || '').trim(),
        lat: payload?.lat === '' || payload?.lat == null ? null : Number(payload.lat),
        lon: payload?.lon === '' || payload?.lon == null ? null : Number(payload.lon),
        mapMarkerId: payload?.mapMarkerId == null ? null : Number(payload.mapMarkerId),
        acquiredAt: String(payload?.acquiredAt || '').slice(0, 10) || now().slice(0, 10),
        avgAgeDays: payload?.avgAgeDays === '' || payload?.avgAgeDays == null ? null : Math.max(0, Math.floor(Number(payload.avgAgeDays))),
        notes: (payload?.notes || '').trim(),
        updatedAt: now(),
      };
      if (!row.species) throw new Error('species required');
      if (row.id) {
        lgUpdate.run(row);
        return row;
      }
      const info = lgInsert.run(row);
      return { ...row, id: info.lastInsertRowid };
    },
    livestockRemove: (id) => { lgRemove.run(id); return { id }; },

    mapMarkersList: () => mmList.all().map(r => ({ ...r, type: r.type || 'general', tags: safeJsonArray(r.tags) })),
    mapMarkersAdd: (payload) => {
      const row = {
        name: (payload?.name || '').trim(),
        type: (payload?.type || 'general').trim() || 'general',
        note: (payload?.note || '').trim(),
        lat: Number(payload?.lat),
        lon: Number(payload?.lon),
        tags: JSON.stringify(Array.isArray(payload?.tags) ? payload.tags : safeJsonArray(payload?.tags)),
        createdAt: now(),
      };
      if (!row.name) throw new Error('name required');
      if (!Number.isFinite(row.lat) || !Number.isFinite(row.lon)) throw new Error('lat/lon required');
      const info = mmInsert.run(row);
      return { ...row, id: info.lastInsertRowid, tags: safeJsonArray(row.tags) };
    },
    mapMarkersRemove: (id) => { mmRemove.run(id); return { id }; },
    mapMarkersSetHome: ({ name, note, lat, lon }) => {
      const row = {
        name: (name || '').trim() || 'Home',
        type: 'home',
        note: (note || '').trim(),
        lat: Number(lat),
        lon: Number(lon),
        tags: JSON.stringify(['home']),
        createdAt: now(),
      };
      if (!Number.isFinite(row.lat) || !Number.isFinite(row.lon)) throw new Error('lat/lon required');
      const tx = db.transaction(() => {
        mmRemoveByType.run('home');
        const info = mmInsert.run(row);
        return info.lastInsertRowid;
      });
      const id = tx();
      return { ...row, id, tags: ['home'] };
    },

    settingsGet: (key) => {
      const r = setGet.get(String(key));
      if (!r) return null;
      try { return JSON.parse(r.value); } catch { return r.value; }
    },
    settingsSet: ({ key, value }) => {
      const k = String(key);
      const v = (typeof value === 'string') ? value : JSON.stringify(value ?? null);
      const ts = now();
      setUpsert.run(k, v, ts);
      return { key: k, updatedAt: ts };
    },

    notesList: () => notesList.all(),
    notesUpsert: (note) => {
      const row = {
        id: note.id,
        title: (note.title || '').trim() || 'Untitled',
        body: (note.body || '').trim(),
        tags: typeof note.tags === 'string' ? note.tags : JSON.stringify(note.tags || []),
        updatedAt: now(),
      };
      if (row.id) {
        notesUpdate.run(row);
        return row;
      }
      const info = notesInsert.run(row);
      return { ...row, id: info.lastInsertRowid };
    },
    notesRemove: (id) => notesRemove.run(id),

    checklistsList: () => clList.all().map(r => ({
      ...r,
      items: safeJsonArray(r.items).filter(x => x && x.id !== null),
    })),
    checklistsCreate: (name) => {
      const nm = (name || '').trim() || 'New Checklist';
      const createdAt = now();
      const info = clCreate.run(nm, createdAt);
      return { id: info.lastInsertRowid, name: nm, createdAt, items: [] };
    },
    checklistsRename: ({ checklistId, name }) => {
      const nm = (name || '').trim();
      if (!nm) throw new Error('Checklist name required');
      clRename.run(nm, checklistId);
      return { checklistId, name: nm };
    },
    checklistsAddItem: ({ checklistId, text }) => {
      const t = (text || '').trim();
      if (!t) throw new Error('Item text required');
      const ts = now();
      const info = clAddItem.run(checklistId, t, ts, ts);
      return { id: info.lastInsertRowid, checklistId, text: t, done: 0, createdAt: ts, updatedAt: ts };
    },
    checklistsToggleItem: ({ itemId, done }) => {
      const ts = now();
      clToggle.run(done ? 1 : 0, ts, itemId);
      return { itemId, done: done ? 1 : 0, updatedAt: ts };
    },
    checklistsRemoveItem: ({ itemId }) => {
      clRemoveItem.run(itemId);
      return { itemId };
    },

    // ---- Repair parts catalog ----
    repairPartsList: () => rpList.all(),
    repairPartsUpsert: (p) => {
      const row = {
        id: p?.id,
        name: (p?.name || '').trim(),
        category: (p?.category || 'other').trim(),
        qty: Number(p?.qty ?? 0),
        minQty: Number(p?.minQty ?? 0),
        partNumber: (p?.partNumber || '').trim(),
        compatibleWith: (p?.compatibleWith || '').trim(),
        location: (p?.location || '').trim(),
        priority: (p?.priority || 'normal').trim(),
        notes: (p?.notes || '').trim(),
        updatedAt: now(),
      };
      if (!row.name) throw new Error('name required');
      if (!['mechanical', 'electrical', 'digital', 'other'].includes(row.category)) {
        row.category = 'other';
      }
      if (!['critical', 'important', 'normal', 'low'].includes(row.priority)) {
        row.priority = 'normal';
      }
      if (row.id) {
        rpUpdate.run(row);
        return row;
      }
      const info = rpInsert.run(row);
      return { ...row, id: info.lastInsertRowid };
    },
    repairPartsRemove: (id) => { rpRemove.run(id); return { id }; },

    // ---- Wifi credentials ----
    wifiCredentialsList: () => wifiList.all(),
    wifiCredentialsUpsert: (w) => {
      const ts = now();
      const row = {
        id: w?.id,
        ssid: (w?.ssid || '').trim(),
        password: (w?.password || '').trim(),
        security: (w?.security || '').trim(),
        location: (w?.location || '').trim(),
        notes: (w?.notes || '').trim(),
        createdAt: ts,
        updatedAt: ts,
      };
      if (!row.ssid) throw new Error('ssid required');
      if (row.id) {
        row.createdAt = undefined;
        wifiUpdate.run({ ...row, updatedAt: ts });
        return { ...row, updatedAt: ts };
      }
      const info = wifiInsert.run(row);
      return { ...row, id: info.lastInsertRowid };
    },
    wifiCredentialsRemove: (id) => { wifiRemove.run(id); return { id }; },

    // ---- Illness outbreak tracker ----
    illnessCasesList: () => icList.all(),
    illnessCasesGet: (id) => icGet.get(id) || null,
    illnessCasesUpsert: (c) => {
      const ts = now();
      const row = {
        id: c?.id,
        personName: (c?.personName || '').trim(),
        ageGroup: (c?.ageGroup || 'adult').trim(),
        condition: (c?.condition || '').trim(),
        onsetDate: String(c?.onsetDate || '').slice(0, 10) || ts.slice(0, 10),
        status: (c?.status || 'suspected').trim(),
        isolationStart: c?.isolationStart ? String(c.isolationStart).slice(0, 10) : null,
        isolationEnd: c?.isolationEnd ? String(c.isolationEnd).slice(0, 10) : null,
        isolationLocation: (c?.isolationLocation || '').trim(),
        notes: (c?.notes || '').trim(),
        createdAt: ts,
        updatedAt: ts,
      };
      if (!row.personName) throw new Error('personName required');
      if (!['suspected', 'confirmed', 'recovered', 'deceased'].includes(row.status)) {
        row.status = 'suspected';
      }
      if (!['child', 'adult', 'elderly'].includes(row.ageGroup)) {
        row.ageGroup = 'adult';
      }
      if (row.id) {
        row.createdAt = undefined; // don't overwrite
        icUpdate.run({ ...row, updatedAt: ts });
        return { ...row, updatedAt: ts };
      }
      const info = icInsert.run(row);
      return { ...row, id: info.lastInsertRowid };
    },
    illnessCasesRemove: (id) => { icRemove.run(id); return { id }; },

    illnessEventsList: (caseId) => ieList.all(caseId),
    illnessEventsAdd: (e) => {
      const ts = now();
      const row = {
        caseId: Number(e?.caseId),
        eventType: (e?.eventType || 'symptom').trim(),
        description: (e?.description || '').trim(),
        severity: (e?.severity || 'moderate').trim(),
        observedAt: e?.observedAt ? String(e.observedAt).slice(0, 16).replace('T', ' ') : ts.slice(0, 16).replace('T', ' '),
        notes: (e?.notes || '').trim(),
        createdAt: ts,
      };
      if (!row.caseId) throw new Error('caseId required');
      if (!row.description) throw new Error('description required');
      if (!['symptom', 'observation', 'treatment', 'test', 'other'].includes(row.eventType)) {
        row.eventType = 'symptom';
      }
      if (!['mild', 'moderate', 'severe', 'critical'].includes(row.severity)) {
        row.severity = 'moderate';
      }
      const info = ieInsert.run(row);
      return { ...row, id: info.lastInsertRowid };
    },
    illnessEventsRemove: (id) => { ieRemove.run(id); return { id }; },

    illnessTasksList: (caseId) => itList.all(caseId),
    illnessTasksAdd: ({ caseId, task }) => {
      const ts = now();
      const t = (task || '').trim();
      if (!t) throw new Error('task required');
      const info = itInsert.run(caseId, t, ts);
      return { id: info.lastInsertRowid, caseId, task: t, done: 0, completedAt: null, createdAt: ts };
    },
    illnessTasksToggle: ({ id, done }) => {
      const ts = done ? now() : null;
      itToggle.run(done ? 1 : 0, ts, id);
      return { id, done: done ? 1 : 0, completedAt: ts };
    },
    illnessTasksRemove: (id) => { itRemove.run(id); return { id }; },

    illnessTasksSeedDefaults: (caseId) => {
      // Seed default isolation checklist tasks
      const ts = now();
      const defaults = [
        'Designate isolation area (separate room if possible)',
        'Set up dedicated bathroom or sanitation supplies',
        'Assign one caregiver (minimize contact rotation)',
        'Establish symptom check schedule (2x daily minimum)',
        'Prepare hydration supplies (water, electrolytes)',
        'Stock PPE for caregiver (mask, gloves if available)',
        'Set up waste disposal protocol (double-bag, separate)',
        'Prepare cleaning supplies for high-touch surfaces',
        'Establish communication method (walkie, bell, etc.)',
        'Document all symptoms and interventions',
      ];
      const tx = db.transaction(() => {
        for (const task of defaults) {
          itInsert.run(caseId, task, ts);
        }
      });
      tx();
      return { caseId, count: defaults.length };
    },
  };
}

function safeJsonArray(s) {
  try {
    const v = JSON.parse(s || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

module.exports = createDb;
