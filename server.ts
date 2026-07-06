import fs from 'fs';
import "dotenv/config";
import express from "express";
import path from "path";
import {createServer as createViteServer} from "vite";
import {fileURLToPath} from "url";
import {getPrisma} from "./src/lib/prisma";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API routes
  app.use(express.json());
  
  app.get("/api/health", (req, res) => {
    res.json({status: "ok"});
  });

  // AI Lesson Generator using DeepSeek API
  app.post("/api/ai/generate-lesson", async (req, res) => {
    const { title, format } = req.body;
    const apiKey = process.env.DEEPSEEK_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "DeepSeek API key is not configured" });
    }

    try {
      const prompt = `Generate a comprehensive and engaging lesson content in markdown format for a student.
      Lesson Title: ${title}
      Format: ${format || 'General text'}
      Include clear headings, bullet points, and a concluding summary.
      Keep it educational and structured.`;

      const response = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [
            { role: "system", content: "You are an expert educator and content creator." },
            { role: "user", content: prompt }
          ],
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("DeepSeek API Error:", errorData);
        return res.status(response.status).json({ error: "Failed to generate content from AI" });
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      res.json({ content });
    } catch (error) {
      console.error("Server AI Error:", error);
      res.status(500).json({ error: "Internal server error during AI generation" });
    }
  });

  // In-memory fallback users for offline/DB-less mode
  
// JSON File-based fallbacks for offline/DB-less mode
const DB_FILE = path.join(process.cwd(), 'fallback_db.json');

function getFallbackDb() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      console.log("Using local JSON database fallback.");
      // Ensure all required keys exist to prevent data loss or crashes
      return {
        fallbackUsers: data.fallbackUsers || [],
        fallbackSchools: data.fallbackSchools || [],
        classes: data.classes || [],
        students: data.students || [],
        courses: data.courses || [],
        units: data.units || [],
        lessons: data.lessons || [],
        ...data
      };
    } catch(e) {
      console.error("Error parsing fallback DB:", e);
    }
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
      }
    ],
    classes: [],
    students: [],
    courses: [],
    units: [],
    lessons: []
  };
}

function saveFallbackDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}


  app.post("/api/signup", async (req, res) => {
    const {email, password, name, role} = req.body;
    console.log("Signup attempt for:", email);
    try {
        const existingUser = await getPrisma().user.findUnique({where: {email}});
        if (existingUser) {
            console.log("Signup failed: User already exists in DB");
            return res.status(400).json({error: "User already exists"});
        }
        await getPrisma().user.create({data: {email, password, name, role}});
        console.log("Signup successful in DB");
        res.status(201).json({message: "User created successfully"});
    } catch (e) {
        console.error("Signup DB error, falling back to JSON:", e);
        const existing = getFallbackDb().fallbackUsers.find(u => u.email === email);
        if (existing) {
             console.log("Signup failed: User already exists in Fallback DB");
             return res.status(400).json({error: "User already exists"});
        }
        const db = getFallbackDb();
        db.fallbackUsers.push({
            id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
            email,
            password,
            name,
            role,
            createdAt: new Date().toISOString()
        });
        saveFallbackDb(db);
        console.log("Signup successful in Fallback DB");
        res.status(201).json({message: "User created successfully"});
    }
  });

  app.post("/api/login", async (req, res) => {
    const {email, password} = req.body;
    try {
        const user = await getPrisma().user.findUnique({where: {email}});
        if (!user || user.password !== password) {
            // Check fallback database as a secondary backup to prevent login issues
            const fallbackUser = getFallbackDb().fallbackUsers.find(u => u.email === email);
            if (fallbackUser && fallbackUser.password === password) {
                return res.json({user: {id: fallbackUser.id, email: fallbackUser.email, name: fallbackUser.name, role: fallbackUser.role}});
            }
            return res.status(401).json({error: "Invalid email or password"});
        }
        res.json({user: {id: user.id, email: user.email, name: user.name, role: user.role}});
    } catch (e) {
        const user = getFallbackDb().fallbackUsers.find(u => u.email === email);
        if (!user || user.password !== password) {
            return res.status(401).json({error: "Invalid email or password"});
        }
        res.json({user: {id: user.id, email: user.email, name: user.name, role: user.role}});
    }
  });

  // Admin API routes for managing users
  app.get("/api/admin/users", async (req, res) => {
    try {
        const users = await getPrisma().user.findMany({
            orderBy: {createdAt: 'desc'}
        });
        res.json(users);
    } catch (e) {
        res.json(getFallbackDb().fallbackUsers);
    }
  });

  app.post("/api/admin/users", async (req, res) => {
    const {email, password, name, role} = req.body;
    try {
        const existing = await getPrisma().user.findUnique({where: {email}});
        if (existing) {
            return res.status(400).json({error: "Email is already taken"});
        }
        const user = await getPrisma().user.create({
            data: {email, password: password || "password123", name, role}
        });
        res.json(user);
    } catch (e) {
        const existing = getFallbackDb().fallbackUsers.find(u => u.email === email);
        if (existing) {
            return res.status(400).json({error: "Email is already taken"});
        }
        const newUser = {
            id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
            email,
            password: password || "password123",
            name,
            role,
            createdAt: new Date().toISOString()
        };
        const db = getFallbackDb();
        db.fallbackUsers.unshift(newUser);
        saveFallbackDb(db);
        res.json(newUser);
    }
  });

  app.put("/api/admin/users/:id", async (req, res) => {
    const {id} = req.params;
    const {email, name, role} = req.body;
    try {
        const user = await getPrisma().user.update({
            where: {id},
            data: {email, name, role}
        });
        res.json(user);
    } catch (e) {
        const idx = getFallbackDb().fallbackUsers.findIndex(u => u.id === id);
        if (idx !== -1) {
            const db = getFallbackDb();
            db.fallbackUsers[idx] = { ...getFallbackDb().fallbackUsers[idx], email, name, role };
            saveFallbackDb(db);
            res.json(getFallbackDb().fallbackUsers[idx]);
        } else {
            res.status(404).json({error: "User not found"});
        }
    }
  });

  app.delete("/api/admin/users/:id", async (req, res) => {
    const {id} = req.params;
    try {
        await getPrisma().user.delete({where: {id}});
        res.json({success: true});
    } catch (e) {
        const idx = getFallbackDb().fallbackUsers.findIndex(u => u.id === id);
        if (idx !== -1) {
            const db = getFallbackDb();
            db.fallbackUsers.splice(idx, 1);
            saveFallbackDb(db);
            res.json({success: true});
        } else {
            res.status(404).json({error: "User not found"});
        }
    }
  });

  // Fallback schools in memory to make sure app runs perfectly when database is unreachable
  

  // Admin API routes for managing schools
  app.get("/api/admin/schools", async (req, res) => {
    try {
        const schools = await getPrisma().school.findMany({
            orderBy: {createdAt: 'desc'}
        });
        res.json(schools);
    } catch (e) {
        res.json(getFallbackDb().fallbackSchools);
    }
  });

  app.post("/api/admin/schools", async (req, res) => {
    const {name, domain, location, contactEmail, studentCount} = req.body;
    try {
        const school = await getPrisma().school.create({
            data: {
                name,
                domain: domain || "",
                location: location || "",
                contactEmail: contactEmail || "",
                studentCount: Number(studentCount) || 0
            }
        });
        res.json(school);
    } catch (e) {
        const newSchool = {
            id: `school-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
            name,
            domain: domain || "",
            location: location || "",
            contactEmail: contactEmail || "",
            studentCount: Number(studentCount) || 0,
            createdAt: new Date().toISOString()
        };
        const db = getFallbackDb();
        db.fallbackSchools.unshift(newSchool);
        saveFallbackDb(db);
        res.json(newSchool);
    }
  });

  app.put("/api/admin/schools/:id", async (req, res) => {
    const {id} = req.params;
    const {name, domain, location, contactEmail, studentCount} = req.body;
    try {
        const school = await getPrisma().school.update({
            where: {id},
            data: {
                name,
                domain,
                location,
                contactEmail,
                studentCount: Number(studentCount) || 0
            }
        });
        res.json(school);
    } catch (e) {
        const idx = getFallbackDb().fallbackSchools.findIndex(s => s.id === id);
        if (idx !== -1) {
            const db = getFallbackDb();
            db.fallbackSchools[idx] = {
                ...getFallbackDb().fallbackSchools[idx],
                name,
                domain: domain !== undefined ? domain : getFallbackDb().fallbackSchools[idx].domain,
                location: location !== undefined ? location : getFallbackDb().fallbackSchools[idx].location,
                contactEmail: contactEmail !== undefined ? contactEmail : getFallbackDb().fallbackSchools[idx].contactEmail,
                studentCount: studentCount !== undefined ? Number(studentCount) : getFallbackDb().fallbackSchools[idx].studentCount
            };
            saveFallbackDb(db);
            res.json(getFallbackDb().fallbackSchools[idx]);
        } else {
            res.status(404).json({error: "School not found"});
        }
    }
  });

  app.delete("/api/admin/schools/:id", async (req, res) => {
    const {id} = req.params;
    try {
        await getPrisma().school.delete({where: {id}});
        res.json({success: true});
    } catch (e) {
        const idx = getFallbackDb().fallbackSchools.findIndex(s => s.id === id);
        if (idx !== -1) {
            const db = getFallbackDb();
            db.fallbackSchools.splice(idx, 1);
            saveFallbackDb(db);
            res.json({success: true});
        } else {
            res.status(404).json({error: "School not found"});
        }
    }
  });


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
    const {name, schoolId, capacity} = req.body;
    try {
        const newClass = await getPrisma().class.create({
            data: {name, schoolId, capacity: Number(capacity) || 50}
        });
        res.json(newClass);
    } catch (e) {
        const newClass = {
            id: `class-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
            name, schoolId, capacity: Number(capacity) || 50,
            createdAt: new Date().toISOString()
        };
        const db = getFallbackDb();
        if (!db.classes) db.classes = [];
        db.classes.unshift(newClass);
        saveFallbackDb(db);
        res.json(newClass);
    }
  });

  app.put("/api/admin/classes/:id", async (req, res) => {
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
  });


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
            id: `student-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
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

  // --- COURSES API ---
  app.get("/api/admin/courses", async (req, res) => {
    try {
        const courses = await getPrisma().course.findMany({
            orderBy: {createdAt: 'desc'}
        });
        res.json(courses);
    } catch (e) {
        res.json(getFallbackDb().courses || []);
    }
  });

  app.post("/api/admin/courses", async (req, res) => {
    const {title, description, category, classId, schoolId, isPaid, price, thumbnail} = req.body;
    try {
        const newCourse = await getPrisma().course.create({
            data: {
              title, 
              description, 
              category, 
              classId, 
              schoolId, 
              isPaid: !!isPaid, 
              price: price ? Number(price) : null, 
              thumbnail
            }
        });
        res.json(newCourse);
    } catch (e) {
        const newCourse = {
            id: `course-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
            title, description, category, classId, schoolId, 
            isPaid: !!isPaid, 
            price: price ? Number(price) : null, 
            thumbnail,
            createdAt: new Date().toISOString()
        };
        const db = getFallbackDb();
        if (!db.courses) db.courses = [];
        db.courses.unshift(newCourse);
        saveFallbackDb(db);
        res.json(newCourse);
    }
  });

  app.put("/api/admin/courses/:id", async (req, res) => {
    const {id} = req.params;
    const {title, description, category, classId, schoolId, isPaid, price, thumbnail} = req.body;
    try {
        const updated = await getPrisma().course.update({
            where: {id},
            data: {
              title, 
              description, 
              category, 
              classId, 
              schoolId, 
              isPaid: !!isPaid, 
              price: price ? Number(price) : null, 
              thumbnail
            }
        });
        res.json(updated);
    } catch (e) {
        const db = getFallbackDb();
        if (!db.courses) db.courses = [];
        const idx = db.courses.findIndex((c: any) => c.id === id);
        if (idx !== -1) {
            db.courses[idx] = { 
              ...db.courses[idx], 
              title, description, category, classId, schoolId, 
              isPaid: !!isPaid, 
              price: price ? Number(price) : null, 
              thumbnail 
            };
            saveFallbackDb(db);
            res.json(db.courses[idx]);
        } else {
            res.status(404).json({error: "Course not found"});
        }
    }
  });

  app.delete("/api/admin/courses/:id", async (req, res) => {
    const {id} = req.params;
    try {
        await getPrisma().course.delete({where: {id}});
        res.json({success: true});
    } catch (e) {
        const db = getFallbackDb();
        if (!db.courses) db.courses = [];
        const idx = db.courses.findIndex((c: any) => c.id === id);
        if (idx !== -1) {
            db.courses.splice(idx, 1);
            saveFallbackDb(db);
            res.json({success: true});
        } else {
            res.status(404).json({error: "Course not found"});
        }
    }
  });

  // --- UNITS & LESSONS API ---
  app.get("/api/admin/courses/:courseId/units", async (req, res) => {
    const {courseId} = req.params;
    try {
      const units = await getPrisma().unit.findMany({
        where: {courseId},
        include: {lessons: { orderBy: { order: 'asc' } }},
        orderBy: {order: 'asc'}
      });
      res.json(units);
    } catch (e) {
      const db = getFallbackDb();
      const units = (db.units || []).filter((u: any) => u.courseId === courseId)
        .map((u: any) => ({
          ...u,
          lessons: (db.lessons || []).filter((l: any) => l.unitId === u.id).sort((a: any, b: any) => a.order - b.order)
        }))
        .sort((a: any, b: any) => a.order - b.order);
      res.json(units);
    }
  });

  app.post("/api/admin/courses/:courseId/units", async (req, res) => {
    const {courseId} = req.params;
    const {title, order} = req.body;
    try {
      const unit = await getPrisma().unit.create({
        data: {title, courseId, order: order || 0}
      });
      res.json(unit);
    } catch (e) {
      const db = getFallbackDb();
      if (!db.units) db.units = [];
      const newUnit = {
        id: `unit-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
        title, courseId, order: order || 0,
        createdAt: new Date().toISOString()
      };
      db.units.push(newUnit);
      saveFallbackDb(db);
      res.json(newUnit);
    }
  });

  app.delete("/api/admin/units/:id", async (req, res) => {
    const {id} = req.params;
    try {
      await getPrisma().unit.delete({where: {id}});
      res.json({success: true});
    } catch (e) {
      const db = getFallbackDb();
      if (!db.units) db.units = [];
      const idx = db.units.findIndex((u: any) => u.id === id);
      if (idx !== -1) {
        db.units.splice(idx, 1);
        saveFallbackDb(db);
        res.json({success: true});
      } else {
        res.status(404).json({error: "Unit not found"});
      }
    }
  });

  app.put("/api/admin/units/:id", async (req, res) => {
    const {id} = req.params;
    const {title, order} = req.body;
    try {
      const unit = await getPrisma().unit.update({
        where: {id},
        data: {title, order}
      });
      res.json(unit);
    } catch (e) {
      const db = getFallbackDb();
      if (!db.units) db.units = [];
      const idx = db.units.findIndex((u: any) => u.id === id);
      if (idx !== -1) {
        db.units[idx] = { ...db.units[idx], title, order };
        saveFallbackDb(db);
        res.json(db.units[idx]);
      } else {
        res.status(404).json({error: "Unit not found"});
      }
    }
  });

  app.post("/api/admin/units/:unitId/lessons", async (req, res) => {
    const {unitId} = req.params;
    const {title, content, type, order, duration, videoUrl} = req.body;
    try {
      const lesson = await getPrisma().lesson.create({
        data: {title, content, type, unitId, order: order || 0, duration, videoUrl}
      });
      res.json(lesson);
    } catch (e) {
      const db = getFallbackDb();
      if (!db.lessons) db.lessons = [];
      const newLesson = {
        id: `lesson-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
        title, content, type, unitId, order: order || 0, duration, videoUrl,
        createdAt: new Date().toISOString()
      };
      db.lessons.push(newLesson);
      saveFallbackDb(db);
      res.json(newLesson);
    }
  });

  app.put("/api/admin/lessons/:id", async (req, res) => {
    const {id} = req.params;
    const {title, content, type, order, duration, videoUrl} = req.body;
    try {
      const lesson = await getPrisma().lesson.update({
        where: {id},
        data: {title, content, type, order, duration, videoUrl}
      });
      res.json(lesson);
    } catch (e) {
      const db = getFallbackDb();
      if (!db.lessons) db.lessons = [];
      const idx = db.lessons.findIndex((l: any) => l.id === id);
      if (idx !== -1) {
        db.lessons[idx] = { ...db.lessons[idx], title, content, type, order, duration, videoUrl };
        saveFallbackDb(db);
        res.json(db.lessons[idx]);
      } else {
        res.status(404).json({error: "Lesson not found"});
      }
    }
  });

  app.delete("/api/admin/lessons/:id", async (req, res) => {
    const {id} = req.params;
    try {
      await getPrisma().lesson.delete({where: {id}});
      res.json({success: true});
    } catch (e) {
      const db = getFallbackDb();
      if (!db.lessons) db.lessons = [];
      const idx = db.lessons.findIndex((l: any) => l.id === id);
      if (idx !== -1) {
        db.lessons.splice(idx, 1);
        saveFallbackDb(db);
        res.json({success: true});
      } else {
        res.status(404).json({error: "Lesson not found"});
      }
    }
  });

  // --- STUDENT PORTAL DATABASE / FALLBACK SYSTEM ---

  function getStudentDb() {
    const db = getFallbackDb();
    if (!db.enrollments) db.enrollments = [];
    if (!db.progress) db.progress = [];
    if (!db.forumPosts) {
      db.forumPosts = [
        {
          id: "post-1",
          title: "How to improve English grammar speaking skills?",
          content: "Hi everyone! I am looking for study partners or tips on how to build confidence while speaking English. What strategies do you use daily?",
          category: "Languages",
          authorName: "Amina Yusuf",
          authorEmail: "amina@ilesy.com",
          createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
          repliesCount: 2
        },
        {
          id: "post-2",
          title: "Important: Grade 1 Exam Schedule Updates",
          content: "The upcoming mid-term evaluation quizzes will be opened next Monday. Please review Chapter 1 units and complete all quiz exercises.",
          category: "Announcements",
          authorName: "Teacher Farah",
          authorEmail: "farah@ilesy.com",
          createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
          repliesCount: 1
        }
      ];
    }
    if (!db.forumReplies) {
      db.forumReplies = [
        {
          id: "reply-1",
          postId: "post-1",
          content: "I recommend recording yourself speaking and reading along with English audiobooks!",
          authorName: "Ali G.",
          authorEmail: "ali@ilesy.com",
          createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
        },
        {
          id: "reply-2",
          postId: "post-1",
          content: "Let's form a speaking club on Saturdays! We can practice via Live Arena.",
          authorName: "Fatima Hirsi",
          authorEmail: "fatima@ilesy.com",
          createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
        },
        {
          id: "reply-3",
          postId: "post-2",
          content: "Understood, thank you for the update!",
          authorName: "Abdi Bashir",
          authorEmail: "abdi@ilesy.com",
          createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
        }
      ];
    }
    if (!db.liveMessages) {
      db.liveMessages = [
        { id: "msg-1", text: "Welcome to the Live Arena! Ask your questions here.", username: "System Bot", email: "system@ilesy.com", timestamp: new Date(Date.now() - 3600000 * 2).toISOString() },
        { id: "msg-2", text: "Is the English Lesson 1 video working for everyone?", username: "Mustafa", email: "mustafa@gmail.com", timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString() },
        { id: "msg-3", text: "Yes, it is very clear! I love how responsive the video frame is now.", username: "Zahra", email: "zahra@gmail.com", timestamp: new Date(Date.now() - 600000).toISOString() }
      ];
    }
    return db;
  }

  // GET ENROLLMENTS
  app.get("/api/student/enrollments", async (req, res) => {
    const { email } = req.query;
    if (!email) return res.status(400).json({ error: "Email is required" });
    try {
      const db = getStudentDb();
      const userEnrollments = db.enrollments
        .filter((e: any) => e.email === email)
        .map((e: any) => e.courseId);
      res.json(userEnrollments);
    } catch (e) {
      res.json([]);
    }
  });

  // POST ENROLLMENT (Enroll in course)
  app.post("/api/student/enrollments", async (req, res) => {
    const { email, courseId } = req.body;
    if (!email || !courseId) return res.status(400).json({ error: "Email and courseId are required" });
    try {
      const db = getStudentDb();
      const exists = db.enrollments.some((e: any) => e.email === email && e.courseId === courseId);
      if (!exists) {
        db.enrollments.push({
          id: `enroll-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          email,
          courseId,
          enrolledAt: new Date().toISOString()
        });
        saveFallbackDb(db);
      }
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to enroll" });
    }
  });

  // GET PROGRESS
  app.get("/api/student/progress", async (req, res) => {
    const { email } = req.query;
    if (!email) return res.status(400).json({ error: "Email is required" });
    try {
      const db = getStudentDb();
      const userProgress = db.progress
        .filter((p: any) => p.email === email)
        .map((p: any) => p.lessonId);
      res.json(userProgress);
    } catch (e) {
      res.json([]);
    }
  });

  // POST TOGGLE PROGRESS
  app.post("/api/student/progress/toggle", async (req, res) => {
    const { email, lessonId } = req.body;
    if (!email || !lessonId) return res.status(400).json({ error: "Email and lessonId are required" });
    try {
      const db = getStudentDb();
      const idx = db.progress.findIndex((p: any) => p.email === email && p.lessonId === lessonId);
      let completed = false;
      if (idx !== -1) {
        db.progress.splice(idx, 1);
      } else {
        db.progress.push({
          email,
          lessonId,
          completedAt: new Date().toISOString()
        });
        completed = true;
      }
      saveFallbackDb(db);
      res.json({ success: true, completed });
    } catch (e) {
      res.status(500).json({ error: "Failed to toggle progress" });
    }
  });

  // GET FORUM POSTS
  app.get("/api/student/forum", async (req, res) => {
    try {
      const db = getStudentDb();
      res.json(db.forumPosts);
    } catch (e) {
      res.json([]);
    }
  });

  // POST FORUM POST
  app.post("/api/student/forum", async (req, res) => {
    const { title, content, category, authorName, authorEmail } = req.body;
    if (!title || !content || !authorEmail) {
      return res.status(400).json({ error: "Title, content, and author email are required" });
    }
    try {
      const db = getStudentDb();
      const newPost = {
        id: `post-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        title,
        content,
        category: category || "General",
        authorName: authorName || authorEmail.split('@')[0],
        authorEmail,
        createdAt: new Date().toISOString(),
        repliesCount: 0
      };
      db.forumPosts.unshift(newPost);
      saveFallbackDb(db);
      res.status(201).json(newPost);
    } catch (e) {
      res.status(500).json({ error: "Failed to save post" });
    }
  });

  // GET POST REPLIES
  app.get("/api/student/forum/:postId/replies", async (req, res) => {
    const { postId } = req.params;
    try {
      const db = getStudentDb();
      const replies = db.forumReplies.filter((r: any) => r.postId === postId);
      res.json(replies);
    } catch (e) {
      res.json([]);
    }
  });

  // POST REPLY
  app.post("/api/student/forum/:postId/replies", async (req, res) => {
    const { postId } = req.params;
    const { content, authorName, authorEmail } = req.body;
    if (!content || !authorEmail) {
      return res.status(400).json({ error: "Content and authorEmail are required" });
    }
    try {
      const db = getStudentDb();
      const newReply = {
        id: `reply-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        postId,
        content,
        authorName: authorName || authorEmail.split('@')[0],
        authorEmail,
        createdAt: new Date().toISOString()
      };
      db.forumReplies.push(newReply);
      
      // Update repliesCount on post
      const post = db.forumPosts.find((p: any) => p.id === postId);
      if (post) {
        post.repliesCount = (post.repliesCount || 0) + 1;
      }
      
      saveFallbackDb(db);
      res.status(201).json(newReply);
    } catch (e) {
      res.status(500).json({ error: "Failed to save reply" });
    }
  });

  // GET LIVE ARENA MESSAGES
  app.get("/api/student/live-arena", async (req, res) => {
    try {
      const db = getStudentDb();
      res.json(db.liveMessages);
    } catch (e) {
      res.json([]);
    }
  });

  // --- LIVE ARENA MATCHES API ---
  app.get("/api/student/live-matches", (req, res) => {
    try {
      const db = getFallbackDb();
      if (!db.liveMatches) db.liveMatches = [];
      res.json(db.liveMatches);
    } catch (e) {
      res.json([]);
    }
  });

  app.post("/api/student/live-matches", (req, res) => {
    const { courseId, courseTitle, unitId, unitTitle, lessonId, lessonTitle, creatorName, creatorEmail, questions } = req.body;
    try {
      const db = getFallbackDb();
      if (!db.liveMatches) db.liveMatches = [];
      
      const newMatch = {
        id: `match-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        courseId,
        courseTitle,
        unitId,
        unitTitle,
        lessonId,
        lessonTitle,
        creatorName,
        creatorEmail,
        questions: questions || [],
        status: 'upcoming',
        createdAt: new Date().toISOString(),
        participants: []
      };
      
      db.liveMatches.unshift(newMatch);
      saveFallbackDb(db);
      res.status(201).json(newMatch);
    } catch (e) {
      res.status(500).json({ error: "Failed to create live match" });
    }
  });

  app.post("/api/student/live-matches/:matchId/start", (req, res) => {
    const { matchId } = req.params;
    try {
      const db = getFallbackDb();
      if (!db.liveMatches) db.liveMatches = [];
      const match = db.liveMatches.find((m: any) => m.id === matchId);
      if (match) {
        match.status = 'active';
        match.startedAt = new Date().toISOString();
        saveFallbackDb(db);
        res.json(match);
      } else {
        res.status(404).json({ error: "Match not found" });
      }
    } catch (e) {
      res.status(500).json({ error: "Failed to start match" });
    }
  });

  app.post("/api/student/live-matches/:matchId/end", (req, res) => {
    const { matchId } = req.params;
    try {
      const db = getFallbackDb();
      if (!db.liveMatches) db.liveMatches = [];
      const match = db.liveMatches.find((m: any) => m.id === matchId);
      if (match) {
        match.status = 'completed';
        match.completedAt = new Date().toISOString();
        if (match.participants) {
          match.participants.sort((a: any, b: any) => {
            if ((b.score || 0) !== (a.score || 0)) {
              return (b.score || 0) - (a.score || 0);
            }
            return new Date(a.completedAt || 0).getTime() - new Date(b.completedAt || 0).getTime();
          });
          match.participants.forEach((p: any, idx: number) => {
            p.rank = idx + 1;
          });
        }
        saveFallbackDb(db);
        res.json(match);
      } else {
        res.status(404).json({ error: "Match not found" });
      }
    } catch (e) {
      res.status(500).json({ error: "Failed to end match" });
    }
  });

  app.post("/api/student/live-matches/:matchId/join", (req, res) => {
    const { matchId } = req.params;
    const { name, email } = req.body;
    try {
      const db = getFallbackDb();
      if (!db.liveMatches) db.liveMatches = [];
      const match = db.liveMatches.find((m: any) => m.id === matchId);
      if (match) {
        if (!match.participants) match.participants = [];
        const exists = match.participants.some((p: any) => p.email === email);
        if (!exists) {
          match.participants.push({
            name,
            email,
            joinedAt: new Date().toISOString()
          });
          saveFallbackDb(db);
        }
        res.json(match);
      } else {
        res.status(404).json({ error: "Match not found" });
      }
    } catch (e) {
      res.status(500).json({ error: "Failed to join match" });
    }
  });

  app.post("/api/student/live-matches/:matchId/submit", (req, res) => {
    const { matchId } = req.params;
    const { email, name, score } = req.body;
    try {
      const db = getFallbackDb();
      if (!db.liveMatches) db.liveMatches = [];
      const match = db.liveMatches.find((m: any) => m.id === matchId);
      if (match) {
        if (!match.participants) match.participants = [];
        let participant = match.participants.find((p: any) => p.email === email);
        if (participant) {
          participant.score = Number(score);
          participant.completedAt = new Date().toISOString();
        } else {
          participant = {
            email,
            name: name || email.split('@')[0],
            score: Number(score),
            completedAt: new Date().toISOString()
          };
          match.participants.push(participant);
        }
        
        const completedParticipants = match.participants.filter((p: any) => p.score !== undefined);
        completedParticipants.sort((a: any, b: any) => {
          if ((b.score || 0) !== (a.score || 0)) {
            return (b.score || 0) - (a.score || 0);
          }
          return new Date(a.completedAt || 0).getTime() - new Date(b.completedAt || 0).getTime();
        });
        
        match.participants.forEach((p: any) => {
          const compIdx = completedParticipants.findIndex((cp: any) => cp.email === p.email);
          if (compIdx !== -1) {
            p.rank = compIdx + 1;
          }
        });

        saveFallbackDb(db);
        res.json(match);
      } else {
        res.status(404).json({ error: "Match not found" });
      }
    } catch (e) {
      res.status(500).json({ error: "Failed to submit score" });
    }
  });

  // POST LIVE ARENA MESSAGE
  app.post("/api/student/live-arena", async (req, res) => {
    const { text, username, email } = req.body;
    if (!text || !email) return res.status(400).json({ error: "Text and email are required" });
    try {
      const db = getStudentDb();
      const newMsg = {
        id: `msg-${Date.now()}`,
        text,
        username: username || email.split('@')[0],
        email,
        timestamp: new Date().toISOString()
      };
      db.liveMessages.push(newMsg);
      // Keep only last 100 messages to prevent JSON bloat
      if (db.liveMessages.length > 100) {
        db.liveMessages = db.liveMessages.slice(-100);
      }
      saveFallbackDb(db);
      res.status(201).json(newMsg);
    } catch (e) {
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // GET LEADERBOARD
  app.get("/api/student/leaderboard", async (req, res) => {
    try {
      const db = getStudentDb();
      const users = db.fallbackUsers || [];
      
      const leaderboard = users.map((u: any, idx: number) => {
        const completedCount = db.progress ? db.progress.filter((p: any) => p.email === u.email).length : 0;
        const postsCount = db.forumPosts ? db.forumPosts.filter((p: any) => p.authorEmail === u.email).length : 0;
        const repliesCount = db.forumReplies ? db.forumReplies.filter((r: any) => r.authorEmail === u.email).length : 0;
        
        const basePoints = (completedCount * 15) + (postsCount * 40) + (repliesCount * 20) + (120 - idx * 10);
        return {
          id: u.id,
          name: u.name || u.email.split('@')[0],
          email: u.email,
          role: u.role,
          completedLessons: completedCount,
          points: Math.max(50, basePoints)
        };
      })
      .filter((u: any) => u.role === 'STUDENT' || u.role === 'USER')
      .sort((a: any, b: any) => b.points - a.points);
      
      // Ensure we have some items in leaderboard
      if (leaderboard.length < 5) {
        const dummyNames = ["Abdi Rahman", "Fartun Mohamed", "Hussein Salad", "Ayan Hashi", "Deqo Omar"];
        dummyNames.forEach((name, i) => {
          leaderboard.push({
            id: `dummy-${i}`,
            name,
            email: `${name.toLowerCase().replace(' ', '')}@ilesy.com`,
            role: "STUDENT",
            completedLessons: 12 - i,
            points: 250 - i * 35
          });
        });
      }
      
      res.json(leaderboard.sort((a: any, b: any) => b.points - a.points));
    } catch (e) {
      res.json([]);
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
