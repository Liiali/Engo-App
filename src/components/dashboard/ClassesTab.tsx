import {useState, useEffect, FormEvent} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {Search, Edit3, Trash2, Check, X, RefreshCw, BookOpen} from 'lucide-react';

interface ClassItem {
  id: string;
  name: string;
  schoolId: string;
  capacity: number;
}

interface School {
  id: string;
  name: string;
}

export default function ClassesTab() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  
  const [formName, setFormName] = useState('');
  const [formSchoolId, setFormSchoolId] = useState('');
  const [formCapacity, setFormCapacity] = useState<number>(50);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/classes').then(r => r.json()),
      fetch('/api/admin/schools').then(r => r.json())
    ]).then(([classesData, schoolsData]) => {
      setClasses(classesData);
      setSchools(schoolsData);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const filteredClasses = classes.filter(c => 
    c.name?.toLowerCase().includes(search.toLowerCase())
  );

  const getSchoolName = (id: string) => {
    const school = schools.find(s => s.id === id);
    return school ? school.name : 'Unknown Institution';
  };

  const handleOpenNew = () => {
    setEditingClass(null);
    setFormName('');
    setFormSchoolId(schools.length > 0 ? schools[0].id : '');
    setFormCapacity(50);
    setShowModal(true);
  };

  const handleOpenEdit = (c: ClassItem) => {
    setEditingClass(c);
    setFormName(c.name || '');
    setFormSchoolId(c.schoolId || '');
    setFormCapacity(c.capacity || 50);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you certain you wish to delete this class?")) return;
    try {
      await fetch(`/api/admin/classes/${id}`, { method: 'DELETE' });
      setClasses(classes.filter(c => c.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    const payload = {
      name: formName,
      schoolId: formSchoolId,
      capacity: formCapacity
    };

    try {
      if (editingClass) {
        const res = await fetch(`/api/admin/classes/${editingClass.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const updated = await res.json();
          setClasses(classes.map(c => c.id === updated.id ? updated : c));
          setShowModal(false);
        }
      } else {
        const res = await fetch('/api/admin/classes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const created = await res.json();
          setClasses([created, ...classes]);
          setShowModal(false);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Classes</h2>
          <p className="text-slate-500 text-sm mt-1">Configure and organize academic classes for your institutions (e.g., Grade 1, Grade 2).</p>
        </div>
        <button
          onClick={handleOpenNew}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-5 rounded-2xl transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 text-sm"
        >
          <BookOpen size={18} /> Add New Class
        </button>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by class name..."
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
            <p className="font-semibold text-sm">Loading class records...</p>
          </div>
        ) : filteredClasses.length === 0 ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4">
              <BookOpen size={28} className="text-slate-300" />
            </div>
            <p className="font-bold text-slate-600">No classes found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-widest">Class Level</th>
                  <th className="py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-widest">Institution</th>
                  <th className="py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-widest">Capacity (Students)</th>
                  <th className="py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredClasses.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="py-4 px-6">
                      <p className="font-semibold text-slate-800">{c.name}</p>
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-600 font-medium">
                      {getSchoolName(c.schoolId)}
                    </td>
                    <td className="py-4 px-6 text-sm font-bold text-slate-600">
                      {c.capacity || 50}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(c)}
                        className="p-2 text-slate-400 hover:text-blue-600 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer inline-block"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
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
                    <BookOpen size={20} className="text-blue-600" />
                    {editingClass ? 'Modify Class' : 'Register New Class'}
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
                    <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Class Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Grade 1"
                      value={formName}
                      onChange={e => setFormName(e.target.value)}
                      className="w-full p-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
                    />
                  </div>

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
                    <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Capacity (Student Count)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="50"
                      value={formCapacity}
                      onChange={e => setFormCapacity(Number(e.target.value))}
                      className="w-full p-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
                    />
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
                      {editingClass ? 'Save Changes' : 'Create'}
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
