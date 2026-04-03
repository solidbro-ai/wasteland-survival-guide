// SQLite FTS-backed offline search over bundled Markdown articles.
// Uses FTS5 (available in modern SQLite builds).

function createSearch(dbApi, content) {
  // dbApi is our wrapper from services/db.cjs
  // We’ll add FTS tables + queries there, but keep orchestration here.

  async function reindex() {
    const articles = content.getAllArticles();
    dbApi.searchReindex(articles);
    return { ok: true, count: articles.length };
  }

  async function query(q, opts = {}) {
    const limit = Math.max(1, Math.min(50, Number(opts.limit || 30)));
    const category = opts.category || null;
    const tags = Array.isArray(opts.tags) ? opts.tags : null;

    // If query is empty, return recent / featured
    if (!q || !String(q).trim()) {
      return dbApi.searchBrowse({ limit, category, tags });
    }

    return dbApi.searchQuery({ q: String(q), limit, category, tags });
  }

  return { reindex, query };
}

module.exports = createSearch;
