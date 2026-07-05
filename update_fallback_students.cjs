const fs = require('fs');

let content = fs.readFileSync('db_fallback.ts', 'utf8');

content = content.replace('users: [], schools: [], classes: []', 'users: [], schools: [], classes: [], students: []');

const insertPoint = 'schools: [';
const insertString = `students: [],
      ` + insertPoint;
if (content.indexOf('students: [],') === -1) {
    content = content.replace(insertPoint, insertString);
}

fs.writeFileSync('db_fallback.ts', content);
