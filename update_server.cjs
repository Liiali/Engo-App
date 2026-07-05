const fs = require('fs');

let serverCode = fs.readFileSync('server.ts', 'utf8');

const replacement = `
// JSON File-based fallbacks for offline/DB-less mode
import fs from 'fs';
const DB_FILE = path.join(process.cwd(), 'fallback_db.json');

function getFallbackDb() {
  if (fs.existsSync(DB_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
    } catch(e) {}
  }
  return {
    fallbackUsers: [
      {
        id: "admin-1",
        email: "admin@ilesy.com",
        password: "password123",
        name: "Admin Ali",
        role: "ADMIN",
        createdAt: new Date().toISOString()
      }
    ],
    fallbackSchools: [
      {
        id: "school-1",
        name: "Ileys Academy (Main)",
        domain: "ileys.com",
        location: "Mogadishu, Somalia",
        contactEmail: "info@ileys.com",
        studentCount: 150,
        createdAt: new Date().toISOString()
      },
      {
        id: "school-2",
        name: "Mogadishu Primary School",
        domain: "mps.edu.so",
        location: "Mogadishu, Somalia",
        contactEmail: "admin@mps.edu.so",
        studentCount: 320,
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "school-3",
        name: "Hargeisa Modern School",
        domain: "hms.edu.so",
        location: "Hargeisa, Somaliland",
        contactEmail: "hargeisa@modernschool.so",
        studentCount: 240,
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]
  };
}

function saveFallbackDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}
`;

serverCode = serverCode.replace(/import { getFallbackDb, saveFallbackDb } from "\.\/db_fallback";\n\/\/ let fallbackUsers = \[\s*\{[\s\S]*?\];/g, replacement);

serverCode = serverCode.replace(/let fallbackSchools = \[\s*\{[\s\S]*?\];/g, '');

// Now replace usages of fallbackUsers
serverCode = serverCode.replace(/fallbackUsers\.find/g, 'getFallbackDb().fallbackUsers.find');
serverCode = serverCode.replace(/fallbackUsers\.push\(([\s\S]*?)\);/g, `const db = getFallbackDb();
        db.fallbackUsers.push($1);
        saveFallbackDb(db);`);
serverCode = serverCode.replace(/fallbackUsers\.unshift\(([\s\S]*?)\);/g, `const db = getFallbackDb();
        db.fallbackUsers.unshift($1);
        saveFallbackDb(db);`);
serverCode = serverCode.replace(/fallbackUsers\.findIndex/g, 'getFallbackDb().fallbackUsers.findIndex');
serverCode = serverCode.replace(/fallbackUsers\[idx\] = ([\s\S]*?);/g, `const db = getFallbackDb();
            db.fallbackUsers[idx] = $1;
            saveFallbackDb(db);`);
serverCode = serverCode.replace(/fallbackUsers\.splice\(([\s\S]*?)\);/g, `const db = getFallbackDb();
            db.fallbackUsers.splice($1);
            saveFallbackDb(db);`);
serverCode = serverCode.replace(/res\.json\(fallbackUsers\[idx\]\);/g, `res.json(getFallbackDb().fallbackUsers[idx]);`);
serverCode = serverCode.replace(/res\.json\(fallbackUsers\);/g, `res.json(getFallbackDb().fallbackUsers);`);

// And schools
serverCode = serverCode.replace(/fallbackSchools\.find/g, 'getFallbackDb().fallbackSchools.find');
serverCode = serverCode.replace(/fallbackSchools\.push\(([\s\S]*?)\);/g, `const db = getFallbackDb();
        db.fallbackSchools.push($1);
        saveFallbackDb(db);`);
serverCode = serverCode.replace(/fallbackSchools\.unshift\(([\s\S]*?)\);/g, `const db = getFallbackDb();
        db.fallbackSchools.unshift($1);
        saveFallbackDb(db);`);
serverCode = serverCode.replace(/fallbackSchools\.findIndex/g, 'getFallbackDb().fallbackSchools.findIndex');
serverCode = serverCode.replace(/fallbackSchools\[idx\] = ([\s\S]*?);/g, `const db = getFallbackDb();
            db.fallbackSchools[idx] = $1;
            saveFallbackDb(db);`);
serverCode = serverCode.replace(/fallbackSchools\.splice\(([\s\S]*?)\);/g, `const db = getFallbackDb();
            db.fallbackSchools.splice($1);
            saveFallbackDb(db);`);
serverCode = serverCode.replace(/res\.json\(fallbackSchools\[idx\]\);/g, `res.json(getFallbackDb().fallbackSchools[idx]);`);
serverCode = serverCode.replace(/res\.json\(fallbackSchools\);/g, `res.json(getFallbackDb().fallbackSchools);`);
serverCode = serverCode.replace(/fallbackSchools\[idx\]\./g, `getFallbackDb().fallbackSchools[idx].`);


fs.writeFileSync('server.ts', serverCode, 'utf8');
