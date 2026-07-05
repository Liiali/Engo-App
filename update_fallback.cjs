const fs = require('fs');

let content = fs.readFileSync('db_fallback.ts', 'utf8');

content = content.replace('users: [], schools: []', 'users: [], schools: [], classes: []');

const insertPoint = 'schools: [';
const insertString = `classes: [],
      ` + insertPoint;
content = content.replace(insertPoint, insertString);

fs.writeFileSync('db_fallback.ts', content);
