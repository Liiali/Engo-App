import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'fallback_db.json');

let dbCache: any = null;

export function getFallbackDb() {
  if (dbCache) return dbCache;
  
  if (fs.existsSync(DB_PATH)) {
    try {
      dbCache = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
    } catch (e) {
      dbCache = { 
        users: [], 
        classes: [],
        students: [],
        schools: [] 
      };
    }
  } else {
    dbCache = {
      users: [
        {
          id: "admin-1",
          email: "admin@ilesy.com",
          password: "password123",
          name: "Admin Ali",
          role: "ADMIN",
          createdAt: new Date().toISOString()
        }
      ],
      schools: [
        { id: "s1", name: "Ileys Academy (Main)", address: "Mogadishu", phone: "252610000000", email: "info@ileys.edu.so" },
        { id: "s2", name: "Hargeisa Modern School", address: "Hargeisa", phone: "252630000000", email: "hargeisa@ileys.edu.so" },
      ]
    };
    saveFallbackDb();
  }
  return dbCache;
}

export function saveFallbackDb() {
  if (dbCache) {
    fs.writeFileSync(DB_PATH, JSON.stringify(dbCache, null, 2), 'utf-8');
  }
}
