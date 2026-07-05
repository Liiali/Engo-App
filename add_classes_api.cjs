const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const classApis = `
  app.get("/api/admin/classes", async (req, res) => {
    try {
        const classes = await getPrisma().class.findMany({
            orderBy: {createdAt: 'desc'}
        });
        res.json(classes);
    } catch (e) {
        res.json(getFallbackDb().classes || []);
    }
  });

  app.post("/api/admin/classes", async (req, res) => {
    const {subject, schoolId, room, time, date, lecturerName} = req.body;
    try {
        const newClass = await getPrisma().class.create({
            data: {subject, schoolId, room, time, date, lecturerName}
        });
        res.json(newClass);
    } catch (e) {
        const newClass = {
            id: \`class-\${Date.now()}\`,
            subject, schoolId, room, time, date, lecturerName,
            status: 'UPCOMING', enrolled: 0, capacity: 30,
            createdAt: new Date().toISOString()
        };
        const db = getFallbackDb();
        if (!db.classes) db.classes = [];
        db.classes.unshift(newClass);
        saveFallbackDb(db);
        res.json(newClass);
    }
  });

  app.put("/api/admin/classes/:id/status", async (req, res) => {
    const {id} = req.params;
    const {status} = req.body;
    try {
        const updated = await getPrisma().class.update({
            where: {id},
            data: {status}
        });
        res.json(updated);
    } catch (e) {
        const db = getFallbackDb();
        if (!db.classes) db.classes = [];
        const idx = db.classes.findIndex(c => c.id === id);
        if (idx !== -1) {
            db.classes[idx].status = status;
            saveFallbackDb(db);
            res.json(db.classes[idx]);
        } else {
            res.status(404).json({error: "Class not found"});
        }
    }
  });
`;

content = content.replace('  // Vite middleware for development', classApis + '\n  // Vite middleware for development');
fs.writeFileSync('server.ts', content, 'utf8');
