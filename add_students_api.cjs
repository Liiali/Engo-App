const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const studentApis = `
  // --- STUDENTS API ---
  app.get("/api/admin/students", async (req, res) => {
    try {
        const students = await getPrisma().student.findMany({
            orderBy: {createdAt: 'desc'}
        });
        res.json(students);
    } catch (e) {
        res.json(getFallbackDb().students || []);
    }
  });

  app.post("/api/admin/students", async (req, res) => {
    const {studentId, name, phone, email, schoolId, classId} = req.body;
    try {
        const newStudent = await getPrisma().student.create({
            data: {studentId, name, phone, email, schoolId, classId}
        });
        res.json(newStudent);
    } catch (e) {
        const newStudent = {
            id: \`student-\${Date.now()}\`,
            studentId, name, phone, email, schoolId, classId,
            createdAt: new Date().toISOString()
        };
        const db = getFallbackDb();
        if (!db.students) db.students = [];
        db.students.unshift(newStudent);
        saveFallbackDb(db);
        res.json(newStudent);
    }
  });

  app.put("/api/admin/students/:id", async (req, res) => {
    const {id} = req.params;
    const {studentId, name, phone, email, schoolId, classId} = req.body;
    try {
        const updated = await getPrisma().student.update({
            where: {id},
            data: {studentId, name, phone, email, schoolId, classId}
        });
        res.json(updated);
    } catch (e) {
        const db = getFallbackDb();
        if (!db.students) db.students = [];
        const idx = db.students.findIndex(s => s.id === id);
        if (idx !== -1) {
            db.students[idx] = { ...db.students[idx], studentId, name, phone, email, schoolId, classId };
            saveFallbackDb(db);
            res.json(db.students[idx]);
        } else {
            res.status(404).json({error: "Student not found"});
        }
    }
  });

  app.delete("/api/admin/students/:id", async (req, res) => {
    const {id} = req.params;
    try {
        await getPrisma().student.delete({where: {id}});
        res.json({success: true});
    } catch (e) {
        const db = getFallbackDb();
        if (!db.students) db.students = [];
        const idx = db.students.findIndex(s => s.id === id);
        if (idx !== -1) {
            db.students.splice(idx, 1);
            saveFallbackDb(db);
            res.json({success: true});
        } else {
            res.status(404).json({error: "Student not found"});
        }
    }
  });
`;

if (content.indexOf('/api/admin/students') === -1) {
  content = content.replace('  // Vite middleware for development', studentApis + '\n  // Vite middleware for development');
  fs.writeFileSync('server.ts', content, 'utf8');
}
