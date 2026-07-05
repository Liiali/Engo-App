import {useState, useEffect, FormEvent} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {Search, UserPlus, Trash2, Edit3, Check, X, Users, RefreshCw, GraduationCap} from 'lucide-react';

interface Student {
  id: string;
  studentId: string;
  name: string;
  phone: string;
  email: string;
  schoolId: string;
  classId: string;
}

interface School {
  id: string;
  name: string;
}

interface ClassItem {
  id: string;
  name: string;
  subject: string;
  room?: string;
  schoolId?: string;
}

export default function StudentsTab() {
  const [students, setStudents] = useState<Student[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  
  // Form State
  const [formStudentId, setFormStudentId] = useState('');
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formSchoolId, setFormSchoolId] = useState('');
  const [formClassId, setFormClassId] = useState('');
  
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/students').then(r => r.json()),
      fetch('/api/admin/schools').then(r => r.json()),
      fetch('/api/admin/classes').then(r => r.json())
    ]).then(([studentsData, schoolsData, classesData]) => {
      setStudents(studentsData);
      setSchools(schoolsData);
      setClasses(classesData);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const filteredStudents = students.filter(s => 
    (s.name.toLowerCase().includes(search.toLowerCase()) || 
     s.studentId.toLowerCase().includes(search.toLowerCase()) ||
     s.email.toLowerCase().includes(search.toLowerCase()))
  );

  const handleOpenNew = () => {
    setEditingStudent(null);
    setFormStudentId('');
    setFormName('');
    setFormPhone('');
    setFormEmail('');
    setFormSchoolId(schools.length > 0 ? schools[0].id : '');
    setFormClassId('');
    setShowModal(true);
  };

  const handleOpenEdit = (student: Student) => {
    setEditingStudent(student);
    setFormStudentId(student.studentId || '');
    setFormName(student.name || '');
    setFormPhone(student.phone || '');
    setFormEmail(student.email || '');
    setFormSchoolId(student.schoolId || '');
    setFormClassId(student.classId || '');
    setShowModal(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    const payload = {
      studentId: formStudentId,
      name: formName,
      phone: formPhone,
      email: formEmail,
      schoolId: formSchoolId,
      classId: formClassId
    };

    try {
      if (editingStudent) {
        const res = await fetch(`/api/admin/students/${editingStudent.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const updated = await res.json();
          setStudents(students.map(s => s.id === updated.id ? updated : s));
          setShowModal(false);
        }
      } else {
        const res = await fetch('/api/admin/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const created = await res.json();
          setStudents([created, ...students]);
          setShowModal(false);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this student record?")) return;
    try {
      await fetch(`/api/admin/students/${id}`, { method: 'DELETE' });
      setStudents(students.filter(s => s.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const getSchoolName = (id: string) => schools.find(s => s.id === id)?.name || 'Unknown Institution';
  const getClassName = (id: string) => {
    const cls = classes.find((c: any) => c.id === id);
    if (!cls) return 'Unknown Class';
    return cls.name;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Student Administration</h2>
          <p className="text-slate-500 text-sm mt-1">Register and manage comprehensive student information records.</p>
        </div>
        <button
          onClick={handleOpenNew}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-5 rounded-2xl transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 text-sm"
        >
          <UserPlus size={18} /> Add New Student
        </button>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search students by name, ID, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 text-sm font-medium transition-all"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center">
            <RefreshCw className="animate-spin mb-3" size={24} />
            <p className="font-semibold text-sm">Fetching student directory...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4">
              <Users size={28} className="text-slate-300" />
            </div>
            <p className="font-bold text-slate-600">No students found</p>
            <p className="text-sm mt-1">Please refine your search criteria</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-widest">Student</th>
                  <th className="py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-widest">ID / Contact</th>
                  <th className="py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-widest">School & Class</th>
                  <th className="py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-50 text-blue-600 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border border-blue-200/50">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 line-clamp-1">{student.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-sm">
                        <p className="font-mono font-bold text-slate-700">{student.studentId}</p>
                        <p className="text-slate-400 text-xs mt-0.5">{student.email} • {student.phone}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-sm">
                        <p className="font-semibold text-slate-700">{getSchoolName(student.schoolId)}</p>
                        <p className="text-slate-500 text-xs mt-0.5">{getClassName(student.classId)}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(student)}
                        className="p-2 text-slate-400 hover:text-blue-600 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer inline-block"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(student.id)}
                        className="p-2 text-slate-400 hover:text-red-600 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer inline-block"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-end">
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{x: '100%'}}
              animate={{x: 0}}
              exit={{x: '100%'}}
              transition={{type: 'spring', damping: 25, stiffness: 200}}
              className="relative w-full max-w-md h-full bg-white shadow-2xl flex flex-col justify-between"
            >
              <div className="p-8 overflow-y-auto flex-1">
                <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-5">
                  <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                    {editingStudent ? <Edit3 size={20} className="text-blue-600" /> : <GraduationCap size={20} className="text-blue-600" />}
                    {editingStudent ? 'Edit Student Record' : 'Enroll New Student'}
                  </h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                  >
                    <X size={20} />
                  </button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Institution</label>
                    <select
                      value={formSchoolId}
                      onChange={e => setFormSchoolId(e.target.value)}
                      required
                      className="w-full p-3.5 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                    >
                      <option value="">-- Select Institution --</option>
                      {schools.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Class</label>
                    <select
                      value={formClassId}
                      onChange={e => setFormClassId(e.target.value)}
                      required
                      className="w-full p-3.5 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                    >
                      <option value="">-- Select Class --</option>
                      {classes.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Student ID</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. STU-2026-001"
                      value={formStudentId}
                      onChange={e => setFormStudentId(e.target.value)}
                      className="w-full p-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ahmed Ali"
                      value={formName}
                      onChange={e => setFormName(e.target.value)}
                      className="w-full p-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Phone</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 061XXXXXXX"
                        value={formPhone}
                        onChange={e => setFormPhone(e.target.value)}
                        className="w-full p-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Email</label>
                      <input
                        type="email"
                        required
                        placeholder="email@example.com"
                        value={formEmail}
                        onChange={e => setFormEmail(e.target.value)}
                        className="w-full p-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex gap-4 mt-6">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold py-3.5 rounded-2xl transition-all cursor-pointer text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-2xl transition-all shadow-md shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-2 text-sm"
                    >
                      {submitting ? <RefreshCw size={16} className="animate-spin" /> : <Check size={16} />}
                      {editingStudent ? 'Save Changes' : 'Enroll'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
