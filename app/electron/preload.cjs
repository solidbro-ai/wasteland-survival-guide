const { contextBridge, ipcRenderer } = require('electron');

const api = {
  getVersion: () => ipcRenderer.invoke('app:getVersion'),

  content: {
    listArticles: () => ipcRenderer.invoke('content:listArticles'),
    getArticle: (slug) => ipcRenderer.invoke('content:getArticle', slug),
  },

  search: {
    query: (q, opts) => ipcRenderer.invoke('search:query', q, opts),
    reindex: () => ipcRenderer.invoke('search:reindex'),
  },

  maps: {
    status: () => ipcRenderer.invoke('maps:status'),
    listPacks: () => ipcRenderer.invoke('maps:listPacks'),
    addPack: (pack) => ipcRenderer.invoke('maps:addPack', pack),
    removePack: (id) => ipcRenderer.invoke('maps:removePack', id),

    markersList: () => ipcRenderer.invoke('maps:markersList'),
    markersAdd: (payload) => ipcRenderer.invoke('maps:markersAdd', payload),
    markersRemove: (id) => ipcRenderer.invoke('maps:markersRemove', id),
    markersSetHome: (payload) => ipcRenderer.invoke('maps:markersSetHome', payload),
  },

  settings: {
    get: (key) => ipcRenderer.invoke('settings:get', key),
    set: (payload) => ipcRenderer.invoke('settings:set', payload),
  },

  templates: {
    checklists: () => ipcRenderer.invoke('templates:checklists'),
  },
  quickIndex: {
    list: () => ipcRenderer.invoke('quickIndex:list'),
  },

  highlights: {
    list: (slug) => ipcRenderer.invoke('highlights:list', slug),
    add: (payload) => ipcRenderer.invoke('highlights:add', payload),
    remove: (id) => ipcRenderer.invoke('highlights:remove', id),
  },

  flashcards: {
    decks: () => ipcRenderer.invoke('flashcards:decks'),
    due: (deck) => ipcRenderer.invoke('flashcards:due', deck),
    add: (payload) => ipcRenderer.invoke('flashcards:add', payload),
    review: (payload) => ipcRenderer.invoke('flashcards:review', payload),
  },

  contentVersions: {
    list: () => ipcRenderer.invoke('contentVersions:list'),
    latest: () => ipcRenderer.invoke('contentVersions:latest'),
  },

  pdfs: {
    list: () => ipcRenderer.invoke('pdfs:list'),
    import: () => ipcRenderer.invoke('pdfs:import'),
    setTags: (payload) => ipcRenderer.invoke('pdfs:setTags', payload),
    remove: (id) => ipcRenderer.invoke('pdfs:remove', id),
  },

  paths: {
    list: () => ipcRenderer.invoke('paths:list'),
    get: (idOrSlug) => ipcRenderer.invoke('paths:get', idOrSlug),
    setDone: (payload) => ipcRenderer.invoke('paths:setDone', payload),
  },

  water: {
    containersList: () => ipcRenderer.invoke('water:containersList'),
    containersUpsert: (c) => ipcRenderer.invoke('water:containersUpsert', c),
    containersRemove: (id) => ipcRenderer.invoke('water:containersRemove', id),
    batchesList: () => ipcRenderer.invoke('water:batchesList'),
    batchesAdd: (b) => ipcRenderer.invoke('water:batchesAdd', b),
    batchesRemove: (id) => ipcRenderer.invoke('water:batchesRemove', id),
  },
  fuel: {
    list: () => ipcRenderer.invoke('fuel:list'),
    upsert: (f) => ipcRenderer.invoke('fuel:upsert', f),
    remove: (id) => ipcRenderer.invoke('fuel:remove', id),
  },
  par: {
    list: () => ipcRenderer.invoke('par:list'),
    upsert: (p) => ipcRenderer.invoke('par:upsert', p),
    remove: (id) => ipcRenderer.invoke('par:remove', id),
  },
  alerts: {
    get: () => ipcRenderer.invoke('alerts:get'),
  },
  pantry: {
    list: () => ipcRenderer.invoke('pantry:list'),
    upsert: (p) => ipcRenderer.invoke('pantry:upsert', p),
    remove: (id) => ipcRenderer.invoke('pantry:remove', id),
    useNext: (limit) => ipcRenderer.invoke('pantry:useNext', limit),
  },
  maintenance: {
    list: () => ipcRenderer.invoke('maintenance:list'),
    add: (payload) => ipcRenderer.invoke('maintenance:add', payload),
    remove: (id) => ipcRenderer.invoke('maintenance:remove', id),
  },
  radio: {
    list: () => ipcRenderer.invoke('radio:list'),
    add: (payload) => ipcRenderer.invoke('radio:add', payload),
    remove: (id) => ipcRenderer.invoke('radio:remove', id),
  },

  power: {
    profilesList: () => ipcRenderer.invoke('power:profilesList'),
    profilesUpsert: (p) => ipcRenderer.invoke('power:profilesUpsert', p),
    profilesRemove: (id) => ipcRenderer.invoke('power:profilesRemove', id),
    loadsList: (profileId) => ipcRenderer.invoke('power:loadsList', profileId),
    loadsUpsert: (l) => ipcRenderer.invoke('power:loadsUpsert', l),
    loadsRemove: (id) => ipcRenderer.invoke('power:loadsRemove', id),
  },

  inventory: {
    list: () => ipcRenderer.invoke('inventory:list'),
    upsert: (item) => ipcRenderer.invoke('inventory:upsert', item),
    remove: (id) => ipcRenderer.invoke('inventory:remove', id),
  },

  packs: {
    list: () => ipcRenderer.invoke('packs:list'),
    upsert: (payload) => ipcRenderer.invoke('packs:upsert', payload),
    remove: (id) => ipcRenderer.invoke('packs:remove', id),
    items: (packId) => ipcRenderer.invoke('packs:items', packId),
    itemAdd: (payload) => ipcRenderer.invoke('packs:itemAdd', payload),
    itemUpdate: (payload) => ipcRenderer.invoke('packs:itemUpdate', payload),
    itemRemove: (id) => ipcRenderer.invoke('packs:itemRemove', id),
  },

  recipes: {
    list: () => ipcRenderer.invoke('recipes:list'),
    upsert: (payload) => ipcRenderer.invoke('recipes:upsert', payload),
    remove: (id) => ipcRenderer.invoke('recipes:remove', id),
    ingredients: (recipeId) => ipcRenderer.invoke('recipes:ingredients', recipeId),
    ingredientAdd: (payload) => ipcRenderer.invoke('recipes:ingredientAdd', payload),
    ingredientUpdate: (payload) => ipcRenderer.invoke('recipes:ingredientUpdate', payload),
    ingredientRemove: (id) => ipcRenderer.invoke('recipes:ingredientRemove', id),
  },

  planting: {
    profilesList: () => ipcRenderer.invoke('planting:profilesList'),
    profilesUpsert: (p) => ipcRenderer.invoke('planting:profilesUpsert', p),
    profilesRemove: (id) => ipcRenderer.invoke('planting:profilesRemove', id),
    selectedList: (profileId) => ipcRenderer.invoke('planting:selectedList', profileId),
    selectedSet: (payload) => ipcRenderer.invoke('planting:selectedSet', payload),
    selectedRemove: (payload) => ipcRenderer.invoke('planting:selectedRemove', payload),

    frostPresetsList: (q) => ipcRenderer.invoke('planting:frostPresetsList', q),
    frostPresetsAdd: (payload) => ipcRenderer.invoke('planting:frostPresetsAdd', payload),
    frostPresetsRemove: (id) => ipcRenderer.invoke('planting:frostPresetsRemove', id),

    bedPlanGet: (profileId) => ipcRenderer.invoke('planting:bedPlanGet', profileId),
    bedPlanUpsert: (payload) => ipcRenderer.invoke('planting:bedPlanUpsert', payload),
    bedCellsList: (profileId) => ipcRenderer.invoke('planting:bedCellsList', profileId),
    bedCellSet: (payload) => ipcRenderer.invoke('planting:bedCellSet', payload),
    bedCellsClear: (profileId) => ipcRenderer.invoke('planting:bedCellsClear', profileId),
  },

  checklists: {
    list: () => ipcRenderer.invoke('checklists:list'),
    create: (name) => ipcRenderer.invoke('checklists:create', name),
    rename: (payload) => ipcRenderer.invoke('checklists:rename', payload),
    addItem: (payload) => ipcRenderer.invoke('checklists:addItem', payload),
    toggleItem: (payload) => ipcRenderer.invoke('checklists:toggleItem', payload),
    removeItem: (payload) => ipcRenderer.invoke('checklists:removeItem', payload),
  },

  forage: {
    list: () => ipcRenderer.invoke('forage:list'),
    add: (payload) => ipcRenderer.invoke('forage:add', payload),
    remove: (id) => ipcRenderer.invoke('forage:remove', id),
  },

  livestock: {
    list: () => ipcRenderer.invoke('livestock:list'),
    upsert: (payload) => ipcRenderer.invoke('livestock:upsert', payload),
    remove: (id) => ipcRenderer.invoke('livestock:remove', id),
  },

  notes: {
    list: () => ipcRenderer.invoke('notes:list'),
    upsert: (note) => ipcRenderer.invoke('notes:upsert', note),
    remove: (id) => ipcRenderer.invoke('notes:remove', id),
  },

  repairParts: {
    list: () => ipcRenderer.invoke('repairParts:list'),
    upsert: (payload) => ipcRenderer.invoke('repairParts:upsert', payload),
    remove: (id) => ipcRenderer.invoke('repairParts:remove', id),
  },

  wifi: {
    credentialsList: () => ipcRenderer.invoke('wifi:credentialsList'),
    credentialsUpsert: (payload) => ipcRenderer.invoke('wifi:credentialsUpsert', payload),
    credentialsRemove: (id) => ipcRenderer.invoke('wifi:credentialsRemove', id),
    scan: () => ipcRenderer.invoke('wifi:scan'),
  },

  illness: {
    casesList: () => ipcRenderer.invoke('illness:casesList'),
    casesGet: (id) => ipcRenderer.invoke('illness:casesGet', id),
    casesUpsert: (payload) => ipcRenderer.invoke('illness:casesUpsert', payload),
    casesRemove: (id) => ipcRenderer.invoke('illness:casesRemove', id),
    eventsList: (caseId) => ipcRenderer.invoke('illness:eventsList', caseId),
    eventsAdd: (payload) => ipcRenderer.invoke('illness:eventsAdd', payload),
    eventsRemove: (id) => ipcRenderer.invoke('illness:eventsRemove', id),
    tasksList: (caseId) => ipcRenderer.invoke('illness:tasksList', caseId),
    tasksAdd: (payload) => ipcRenderer.invoke('illness:tasksAdd', payload),
    tasksToggle: (payload) => ipcRenderer.invoke('illness:tasksToggle', payload),
    tasksRemove: (id) => ipcRenderer.invoke('illness:tasksRemove', id),
    tasksSeedDefaults: (caseId) => ipcRenderer.invoke('illness:tasksSeedDefaults', caseId),
  },
};

contextBridge.exposeInMainWorld('wsg', api);
