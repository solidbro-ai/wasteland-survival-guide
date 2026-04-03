const fs = require('fs');
const path = require('path');

function createContent(app) {
  // Content is shipped with the app in a top-level `content/` folder (included in electron-builder files).
  const baseDir = path.join(app.getAppPath(), 'content');
  const indexPath = path.join(baseDir, 'index.json');

  function readIndex() {
    const raw = fs.readFileSync(indexPath, 'utf-8');
    return JSON.parse(raw);
  }

  return {
    baseDir,
    listArticles: () => readIndex(),
    getArticle: (slug) => {
      const idx = readIndex();
      const meta = idx.find((a) => a.slug === slug);
      if (!meta) return null;
      const mdPath = path.join(baseDir, meta.path);
      const body = fs.readFileSync(mdPath, 'utf-8');
      return { ...meta, body };
    },
    getAllArticles: () => {
      const idx = readIndex();
      return idx.map((meta) => {
        const mdPath = path.join(baseDir, meta.path);
        const body = fs.readFileSync(mdPath, 'utf-8');
        return { ...meta, body };
      });
    },
  };
}

module.exports = createContent;
