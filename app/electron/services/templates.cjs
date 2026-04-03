const fs = require('fs');
const path = require('path');

function createTemplates(app) {
  const templatesPath = path.join(app.getAppPath(), 'content', 'checklist-templates.json');
  return {
    listChecklistTemplates: () => {
      const raw = fs.readFileSync(templatesPath, 'utf-8');
      return JSON.parse(raw);
    },
  };
}

module.exports = createTemplates;
