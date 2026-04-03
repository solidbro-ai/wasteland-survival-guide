function hasColumn(db, table, col) {
  const rows = db.prepare(`pragma table_info(${table})`).all();
  return rows.some(r => r.name === col);
}

function hasUniqueIndexOn(db, table, cols) {
  try {
    const idxs = db.prepare(`pragma index_list(${table})`).all();
    for (const idx of idxs) {
      // pragma index_list columns: name, unique (0/1), origin, partial
      if (!idx.unique) continue;
      const info = db.prepare(`pragma index_info(${idx.name})`).all();
      const names = info.map(r => r.name);
      if (names.length === cols.length && names.every((n, i) => n === cols[i])) return true;
    }
  } catch (_e) {
    // ignore
  }
  return false;
}

function migrate(db) {
  // par_levels.aliases
  try {
    if (!hasColumn(db, 'par_levels', 'aliases')) {
      db.exec("alter table par_levels add column aliases text not null default '[]'");
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[migrate] par_levels.aliases failed', e);
  }

  // skill_progress unique(pathId, stepId) for ON CONFLICT upserts
  try {
    const cols = ['pathId', 'stepId'];
    if (!hasUniqueIndexOn(db, 'skill_progress', cols)) {
      // If old DB has dupes, keep the latest row for each pair.
      db.exec(`
        delete from skill_progress
        where rowid not in (
          select max(rowid) from skill_progress group by pathId, stepId
        );
      `);
      db.exec('create unique index if not exists idx_skill_progress_path_step on skill_progress(pathId, stepId)');
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[migrate] skill_progress unique index failed', e);
  }

  // map_markers.type (marker classification)
  try {
    if (!hasColumn(db, 'map_markers', 'type')) {
      db.exec("alter table map_markers add column type text not null default 'general'");
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[migrate] map_markers.type failed', e);
  }

  // forage_logs.mapMarkerId (link forage entries to map markers)
  try {
    if (!hasColumn(db, 'forage_logs', 'mapMarkerId')) {
      db.exec('alter table forage_logs add column mapMarkerId integer');
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[migrate] forage_logs.mapMarkerId failed', e);
  }

  // recipes.fuelUnit (so fuel estimates can match the Fuel inventory)
  try {
    if (!hasColumn(db, 'recipes', 'fuelUnit')) {
      db.exec("alter table recipes add column fuelUnit text not null default 'unit'");
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[migrate] recipes.fuelUnit failed', e);
  }
}

module.exports = migrate;
