import re

with open('src/components/dashboard/CourseBuilderTab.tsx', 'r') as f:
    content = f.read()

# Add classId to Course interface
content = re.sub(r"interface Course \{[\s\S]*?modules: Module\[\];\n\}", """interface Course {
  id: string;
  title: string;
  category: string;
  level: string;
  classId?: string;
  modules: Module[];
}

interface ClassItem {
  id: string;
  name: string;
}""", content)

# Add state and useEffect for fetching classes
import_react = r"import \{useState, FormEvent, MouseEvent\} from 'react';"
new_import_react = "import {useState, useEffect, FormEvent, MouseEvent} from 'react';"
content = content.replace(import_react, new_import_react)

state_declaration = r"const \[courses, setCourses\] = useState<Course\[\]>\(\["
new_state_declaration = """  const [classesList, setClassesList] = useState<ClassItem[]>([]);
  const [newClassId, setNewClassId] = useState('');

  useEffect(() => {
    fetch('/api/admin/classes')
      .then(res => res.json())
      .then(data => setClassesList(data))
      .catch(err => console.error(err));
  }, []);

  const [courses, setCourses] = useState<Course[]>(["""
content = content.replace(state_declaration, new_state_declaration)

# Update handleCreateCourse
handle_create = r"const newCourse: Course = \{[\s\S]*?modules: \[\]\n    \};"
new_handle_create = """const newCourse: Course = {
      id: Date.now().toString(),
      title: newTitle,
      category: newCategory,
      level: newLevel,
      classId: newClassId,
      modules: []
    };"""
content = re.sub(handle_create, new_handle_create, content)

# Update handleCreateCourse reset
content = content.replace("setNewTitle('');", "setNewTitle('');\n    setNewClassId('');")

# Add class dropdown in the UI form
form_pattern = r"<div className=\"grid grid-cols-2 gap-4\">\n[\s\S]*?<div>\n[\s\S]*?<label className=\"text-slate-500 text-xs font-bold tracking-wide uppercase\">Category</label>[\s\S]*?</div>\n[\s\S]*?<div>\n[\s\S]*?<label className=\"text-slate-500 text-xs font-bold tracking-wide uppercase\">Level</label>[\s\S]*?</div>\n[\s\S]*?</div>"

# Wait, let's just locate the modal body
modal_body_pattern = r"(<div className=\"space-y-2\">\n[\s\S]*?<label className=\"text-slate-500 text-xs font-bold tracking-wide uppercase\">Course Title</label>[\s\S]*?</div>\n[\s\S]*?<div className=\"grid grid-cols-2 gap-4\">\n[\s\S]*?</div>)"

new_modal_body = r"""\1
                  <div className="space-y-2">
                    <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Fasalka (Class)</label>
                    <select
                      value={newClassId}
                      onChange={e => setNewClassId(e.target.value)}
                      required
                      className="w-full p-3.5 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                    >
                      <option value="">-- Dooro Fasal --</option>
                      {classesList.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>"""
content = re.sub(modal_body_pattern, new_modal_body, content)

with open('src/components/dashboard/CourseBuilderTab.tsx', 'w') as f:
    f.write(content)

