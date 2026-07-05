import {useState, useEffect, FormEvent} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {
  BookOpen, 
  Plus, 
  Trash2, 
  Edit2, 
  Check, 
  X, 
  Image as ImageIcon, 
  DollarSign, 
  Search, 
  RefreshCw,
  School,
  Layout,
  ExternalLink,
  MoreVertical
} from 'lucide-react';
import CourseContentEditor from './CourseContentEditor';
import StudentPreview from './StudentPreview';

interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  classId: string;
  schoolId: string;
  isPaid: boolean;
  price: number | null;
  thumbnail: string | null;
}

interface SchoolItem {
  id: string;
  name: string;
}

interface ClassItem {
  id: string;
  name: string;
  schoolId: string;
}

export default function CourseBuilderTab() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [schools, setSchools] = useState<SchoolItem[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [activeCourseForContent, setActiveCourseForContent] = useState<Course | null>(null);
  const [activeCourseForPreview, setActiveCourseForPreview] = useState<Course | null>(null);
  
  // Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [isPaid, setIsPaid] = useState(false);
  const [price, setPrice] = useState<string>('');
  const [thumbnail, setThumbnail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
    
    const handleClickOutside = () => setActiveMenuId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [coursesRes, schoolsRes, classesRes] = await Promise.all([
        fetch('/api/admin/courses').then(r => r.json()),
        fetch('/api/admin/schools').then(r => r.json()),
        fetch('/api/admin/classes').then(r => r.json())
      ]);
      setCourses(coursesRes);
      setSchools(schoolsRes);
      setClasses(classesRes);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.category?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredClasses = classes.filter(c => c.schoolId === selectedSchoolId);

  const handleOpenNew = () => {
    setEditingCourse(null);
    setTitle('');
    setDescription('');
    setCategory('General');
    setSelectedSchoolId(schools.length > 0 ? schools[0].id : '');
    setSelectedClassId('');
    setIsPaid(false);
    setPrice('');
    setThumbnail('');
    setShowModal(true);
  };

  const handleOpenEdit = (c: Course) => {
    setEditingCourse(c);
    setTitle(c.title);
    setDescription(c.description || '');
    setCategory(c.category || 'General');
    setSelectedSchoolId(c.schoolId || '');
    setSelectedClassId(c.classId || '');
    setIsPaid(c.isPaid);
    setPrice(c.price?.toString() || '');
    setThumbnail(c.thumbnail || '');
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you certain you wish to delete this course? This action cannot be undone.")) return;
    try {
      await fetch(`/api/admin/courses/${id}`, { method: 'DELETE' });
      setCourses(courses.filter(c => c.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    const payload = {
      title,
      description,
      category,
      schoolId: selectedSchoolId,
      classId: selectedClassId,
      isPaid,
      price: isPaid ? Number(price) : null,
      thumbnail
    };

    try {
      const url = editingCourse ? `/api/admin/courses/${editingCourse.id}` : '/api/admin/courses';
      const method = editingCourse ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        const result = await res.json();
        if (editingCourse) {
          setCourses(courses.map(c => c.id === result.id ? result : c));
        } else {
          setCourses([result, ...courses]);
        }
        setShowModal(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const getSchoolName = (id: string) => schools.find(s => s.id === id)?.name || 'Unassigned Institution';
  const getClassName = (id: string) => classes.find(c => c.id === id)?.name || 'Unassigned Class';

  if (activeCourseForContent) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
      >
        <CourseContentEditor course={activeCourseForContent} onBack={() => setActiveCourseForContent(null)} />
      </motion.div>
    );
  }

  if (activeCourseForPreview) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="fixed inset-0 z-[200] bg-white overflow-y-auto"
      >
        <StudentPreview course={activeCourseForPreview} onBack={() => setActiveCourseForPreview(null)} />
      </motion.div>
    );
  }

  return (
    <div className="space-y-8 p-1 md:p-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">COURSE MANAGEMENT</h2>
          <p className="text-slate-500 text-sm mt-2 max-w-lg">Design and organize academic curriculum for registered schools and student classes.</p>
        </div>
        <button
          onClick={handleOpenNew}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-2xl transition-all shadow-xl shadow-blue-500/20 flex items-center justify-center gap-3 text-xs uppercase tracking-widest active:scale-95"
        >
          <Plus size={20} /> Create New Course
        </button>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by course title or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 text-sm font-semibold transition-all"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-24 text-center flex flex-col items-center justify-center space-y-4">
          <RefreshCw className="animate-spin text-blue-600" size={40} />
          <p className="text-slate-400 font-bold tracking-widest text-xs uppercase">Synchronizing Catalog...</p>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="py-32 text-center bg-white rounded-3xl border-2 border-dashed border-slate-100">
          <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <BookOpen size={40} className="text-slate-300" />
          </div>
          <h3 className="text-xl font-black text-slate-900">No Courses Available</h3>
          <p className="text-slate-500 text-sm mt-3 max-w-xs mx-auto">The course registry is currently empty. Begin by adding your first academic program.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map((course) => (
            <motion.div
              layout
              key={course.id}
              initial={{opacity: 0, y: 30}}
              animate={{opacity: 1, y: 0}}
              className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden group hover:shadow-2xl hover:shadow-slate-200/60 transition-all duration-500"
            >
              <div className="relative h-56 bg-slate-100 overflow-hidden">
                {course.thumbnail ? (
                  <img 
                    src={course.thumbnail} 
                    alt={course.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-200 bg-gradient-to-br from-slate-50 to-slate-100">
                    <ImageIcon size={64} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute top-5 left-5 flex flex-wrap gap-2">
                  <span className="bg-white/95 backdrop-blur-md text-slate-900 text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest shadow-lg">
                    {course.category}
                  </span>
                  {course.isPaid ? (
                    <span className="bg-emerald-500 text-white text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest shadow-lg">
                      ${course.price}
                    </span>
                  ) : (
                    <span className="bg-blue-600 text-white text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest shadow-lg">
                      Complimentary
                    </span>
                  )}
                </div>
              </div>
              
              <div className="p-7 space-y-5 relative">
                <div>
                  <h3 className="text-xl font-black text-slate-900 line-clamp-1 leading-tight">{course.title}</h3>
                  <p className="text-slate-500 text-xs mt-2 line-clamp-2 leading-relaxed font-medium">
                    {course.description || "No formal description provided for this curriculum."}
                  </p>
                </div>
                
                <div className="pt-5 border-t border-slate-50 space-y-3">
                  <div className="flex items-center gap-3 text-slate-600">
                    <div className="w-6 h-6 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                      <School size={12} />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wide">{getSchoolName(course.schoolId)}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600">
                    <div className="w-6 h-6 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                      <Layout size={12} />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wide">{getClassName(course.classId)}</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Academic Record</span>
                  
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuId(activeMenuId === course.id ? null : course.id);
                      }}
                      className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-full transition-all cursor-pointer"
                    >
                      <MoreVertical size={20} />
                    </button>

                    <AnimatePresence>
                      {activeMenuId === course.id && (
                        <motion.div
                          initial={{opacity: 0, scale: 0.9, y: 10}}
                          animate={{opacity: 1, scale: 1, y: 0}}
                          exit={{opacity: 0, scale: 0.9, y: 10}}
                          className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-20 py-2"
                        >
                          <button
                            onClick={(e) => { e.stopPropagation(); setActiveCourseForPreview(course); setActiveMenuId(null); }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all text-left"
                          >
                            <Layout size={14} /> View as Student
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleOpenEdit(course); setActiveMenuId(null); }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-all text-left"
                          >
                            <Edit2 size={14} /> Edit Course
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); setActiveCourseForContent(course); setActiveMenuId(null); }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all text-left"
                          >
                            <ExternalLink size={14} /> Build Content
                          </button>
                          <div className="h-px bg-slate-50 my-1" />
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(course.id); setActiveMenuId(null); }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-red-500 hover:bg-red-50 transition-all text-left"
                          >
                            <Trash2 size={14} /> Remove Course
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-6 lg:justify-end lg:p-0">
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-slate-900/70 backdrop-blur-md"
            />
            <motion.div
              initial={{x: '100%', opacity: 0.5}}
              animate={{x: 0, opacity: 1}}
              exit={{x: '100%', opacity: 0.5}}
              transition={{type: 'spring', damping: 30, stiffness: 300}}
              className="relative w-full max-w-2xl h-full bg-white shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3 uppercase tracking-tighter">
                    <BookOpen size={24} className="text-blue-600" />
                    {editingCourse ? 'Modify Course' : 'Create Course'}
                  </h3>
                  <p className="text-slate-400 text-xs font-bold mt-1 uppercase tracking-widest">Formal Curriculum Setup</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-white hover:shadow-sm rounded-2xl transition-all cursor-pointer border border-transparent hover:border-slate-100"
                >
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 md:p-10 space-y-8 scrollbar-hide">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-slate-400 text-[10px] font-black tracking-[0.2em] uppercase">Course Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Advanced Theoretical Mathematics"
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      className="w-full p-5 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm font-bold transition-all placeholder:text-slate-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-slate-400 text-[10px] font-black tracking-[0.2em] uppercase">Comprehensive Description</label>
                    <textarea
                      rows={4}
                      placeholder="Detail the educational objectives and scope of this curriculum..."
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      className="w-full p-5 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm font-medium transition-all resize-none placeholder:text-slate-300"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-slate-400 text-[10px] font-black tracking-[0.2em] uppercase">Discipline Category</label>
                      <select
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                        className="w-full p-5 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-bold transition-all cursor-pointer"
                      >
                        <option value="General">General Education</option>
                        <option value="Languages">Linguistics</option>
                        <option value="Science">Natural Sciences</option>
                        <option value="Technology">Technology & Engineering</option>
                        <option value="Arts">Fine Arts</option>
                        <option value="Islamic">Islamic Studies</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-slate-400 text-[10px] font-black tracking-[0.2em] uppercase">Enrollment Model</label>
                      <div className="flex p-1.5 bg-slate-100 rounded-[1.25rem] gap-1.5">
                        <button
                          type="button"
                          onClick={() => setIsPaid(false)}
                          className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all ${!isPaid ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                          Complimentary
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsPaid(true)}
                          className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all ${isPaid ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                          Tuition Based
                        </button>
                      </div>
                    </div>
                  </div>

                  {isPaid && (
                    <motion.div
                      initial={{opacity: 0, y: -10}}
                      animate={{opacity: 1, y: 0}}
                      className="space-y-2"
                    >
                      <label className="text-slate-400 text-[10px] font-black tracking-[0.2em] uppercase">Tuition Fee (USD)</label>
                      <div className="relative">
                        <DollarSign size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" />
                        <input
                          type="number"
                          required={isPaid}
                          placeholder="0.00"
                          value={price}
                          onChange={e => setPrice(e.target.value)}
                          className="w-full pl-14 pr-6 py-5 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm font-black transition-all"
                        />
                      </div>
                    </motion.div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-slate-400 text-[10px] font-black tracking-[0.2em] uppercase">Assigned Institution</label>
                      <select
                        required
                        value={selectedSchoolId}
                        onChange={e => setSelectedSchoolId(e.target.value)}
                        className="w-full p-5 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-bold transition-all cursor-pointer"
                      >
                        <option value="">Select Institution</option>
                        {schools.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-slate-400 text-[10px] font-black tracking-[0.2em] uppercase">Target Class Level</label>
                      <select
                        required
                        value={selectedClassId}
                        onChange={e => setSelectedClassId(e.target.value)}
                        className="w-full p-5 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-bold transition-all cursor-pointer"
                      >
                        <option value="">Select Level</option>
                        {filteredClasses.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-slate-400 text-[10px] font-black tracking-[0.2em] uppercase">Course Imagery (URL Reference)</label>
                    <div className="relative">
                      <ImageIcon size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" />
                      <input
                        type="url"
                        placeholder="https://images.service.com/course-cover.jpg"
                        value={thumbnail}
                        onChange={e => setThumbnail(e.target.value)}
                        className="w-full pl-14 pr-6 py-5 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm font-medium transition-all"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold mt-2 ml-1">Provide a high-resolution image link for the course thumbnail.</p>
                  </div>
                </div>
              </form>

              <div className="p-8 md:p-10 border-t border-slate-100 flex flex-col md:flex-row gap-4 bg-slate-50/30">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-900 border border-slate-200 font-black py-5 rounded-2xl transition-all cursor-pointer text-[11px] uppercase tracking-widest active:scale-95 shadow-sm"
                >
                  Discard Changes
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-blue-500/20 cursor-pointer flex items-center justify-center gap-3 text-[11px] uppercase tracking-widest active:scale-95"
                >
                  {submitting ? <RefreshCw size={18} className="animate-spin" /> : <Check size={18} />}
                  {editingCourse ? 'Save Academic Record' : 'Finalize Course Creation'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
