import re

with open('server.ts', 'r') as f:
    content = f.read()

# Fix Class APIs
old_class_post = r"app\.post\(\"/api/admin/classes\"[\s\S]*?\}\n  \}\);"
new_class_post = """app.post("/api/admin/classes", async (req, res) => {
    const {name, schoolId, capacity} = req.body;
    try {
        const newClass = await getPrisma().class.create({
            data: {name, schoolId, capacity: Number(capacity) || 50}
        });
        res.json(newClass);
    } catch (e) {
        const newClass = {
            id: `class-${Date.now()}`,
            name, schoolId, capacity: Number(capacity) || 50,
            createdAt: new Date().toISOString()
        };
        const db = getFallbackDb();
        if (!db.classes) db.classes = [];
        db.classes.unshift(newClass);
        saveFallbackDb(db);
        res.json(newClass);
    }
  });"""
content = re.sub(old_class_post, new_class_post, content)

old_class_put = r"app\.put\(\"/api/admin/classes/:id/status\"[\s\S]*?\}\n  \}\);"
new_class_put = """app.put("/api/admin/classes/:id", async (req, res) => {
    const {id} = req.params;
    const {name, schoolId, capacity} = req.body;
    try {
        const updated = await getPrisma().class.update({
            where: {id},
            data: {name, schoolId, capacity: Number(capacity) || 50}
        });
        res.json(updated);
    } catch (e) {
        const db = getFallbackDb();
        if (!db.classes) db.classes = [];
        const idx = db.classes.findIndex((c: any) => c.id === id);
        if (idx !== -1) {
            db.classes[idx] = { ...db.classes[idx], name, schoolId, capacity: Number(capacity) || 50 };
            saveFallbackDb(db);
            res.json(db.classes[idx]);
        } else {
            res.status(404).json({error: "Class not found"});
        }
    }
  });

  app.delete("/api/admin/classes/:id", async (req, res) => {
    const {id} = req.params;
    try {
        await getPrisma().class.delete({where: {id}});
        res.json({success: true});
    } catch (e) {
        const db = getFallbackDb();
        if (!db.classes) db.classes = [];
        const idx = db.classes.findIndex((c: any) => c.id === id);
        if (idx !== -1) {
            db.classes.splice(idx, 1);
            saveFallbackDb(db);
            res.json({success: true});
        } else {
            res.status(404).json({error: "Class not found"});
        }
    }
  });"""
content = re.sub(old_class_put, new_class_put, content)

with open('server.ts', 'w') as f:
    f.write(content)
