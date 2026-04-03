const fs = require('fs');
const path = require('path');

function createQuickIndex(app) {
  const p = path.join(app.getAppPath(), 'content', 'quick-index.json');
  return {
    list: () => JSON.parse(fs.readFileSync(p, 'utf-8')),
  };
}

module.exports = createQuickIndex;
