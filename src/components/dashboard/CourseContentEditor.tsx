import {useState, useEffect} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {
  ChevronLeft,
  Plus,
  Trash2,
  Edit2,
  GripVertical,
  Calendar,
  Video,
  FileText,
  HelpCircle,
  MoreVertical,
  Check,
  X,
  Save,
  Clock,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Loader2,
  CheckCircle2,
  ListChecks,
  ToggleRight,
  Type,
  Link2,
  Headphones,
  MinusSquare,
  MousePointer2,
  Variable as FunctionSquare,
  Mic
} from 'lucide-react';

interface QuizQuestion {
  id: string;
  type: string;
  question: string;
  options?: string[];
  correctAnswer?: string | string[];
  pairs?: {left: string, right: string}[];
}

interface Lesson {
  id: string;
  title: string;
  content: string | null;
  type: string;
  unitId: string;
  order: number;
  duration: string | null;
  videoUrl: string | null;
}

interface Unit {
  id: string;
  title: string;
  courseId: string;
  order: number;
  lessons: Lesson[];
}

interface Course {
  id: string;
  title: string;
}

interface CourseContentEditorProps {
  course: Course;
  onBack: () => void;
}

export default function CourseContentEditor({ course, onBack }: CourseContentEditorProps) {
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Menu States
  const [activeUnitMenuId, setActiveUnitMenuId] = useState<string | null>(null);
  const [activeLessonMenuId, setActiveLessonMenuId] = useState<string | null>(null);

  // Modals / States
  const [showUnitModal, setShowUnitModal] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [unitTitle, setUnitTitle] = useState('');
  
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  
  // Lesson Form
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonType, setLessonType] = useState('TEXT');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonDuration, setLessonDuration] = useState('');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  
  // AI Generator States
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [showAIMenu, setShowAIMenu] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Quiz Builder States
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [showQuestionTypeMenu, setShowQuestionTypeMenu] = useState(false);

  useEffect(() => {
    fetchUnits();

    const handleClickOutside = () => {
      setActiveUnitMenuId(null);
      setActiveLessonMenuId(null);
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, [course.id]);

  useEffect(() => {
    if (lessonType === 'QUIZ') {
      try {
        const parsed = JSON.parse(lessonContent);
        if (Array.isArray(parsed)) setQuizQuestions(parsed);
        else setQuizQuestions([]);
      } catch (e) {
        setQuizQuestions([]);
      }
    }
  }, [lessonContent, lessonType]);

  const updateQuizContent = (questions: QuizQuestion[]) => {
    setQuizQuestions(questions);
    setLessonContent(JSON.stringify(questions));
  };

  const addQuestion = (type: string) => {
    const newQuestion: QuizQuestion = {
      id: `q-${Date.now()}`,
      type,
      question: '',
      options: type === 'mcq' || type === 'multi' ? ['', '', '', ''] : undefined,
      pairs: type === 'match' ? [{left: '', right: ''}] : undefined
    };
    updateQuizContent([...quizQuestions, newQuestion]);
    setShowQuestionTypeMenu(false);
  };

  const deleteQuestion = (id: string) => {
    updateQuizContent(quizQuestions.filter(q => q.id !== id));
  };

  const updateQuestionData = (id: string, data: Partial<QuizQuestion>) => {
    updateQuizContent(quizQuestions.map(q => q.id === id ? { ...q, ...data } : q));
  };

  const fetchUnits = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}/units`);
      if (res.ok) {
        const data = await res.json();
        setUnits(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenUnitModal = (unit?: Unit) => {
    if (unit) {
      setEditingUnit(unit);
      setUnitTitle(unit.title);
    } else {
      setEditingUnit(null);
      setUnitTitle('');
    }
    setShowUnitModal(true);
  };

  const handleSaveUnit = async () => {
    if (!unitTitle.trim()) return;
    try {
      const url = editingUnit ? `/api/admin/units/${editingUnit.id}` : `/api/admin/courses/${course.id}/units`;
      const method = editingUnit ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title: unitTitle, 
          order: editingUnit ? editingUnit.order : units.length 
        })
      });
      if (res.ok) {
        fetchUnits();
        setShowUnitModal(false);
        setUnitTitle('');
        setEditingUnit(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUnit = async (id: string) => {
    if (!window.confirm("Are you certain you wish to remove this academic section and all associated contents?")) return;
    try {
      const res = await fetch(`/api/admin/units/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchUnits();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMoveUnit = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= units.length) return;

    const newUnits = [...units];
    const temp = newUnits[index];
    newUnits[index] = newUnits[targetIndex];
    newUnits[targetIndex] = temp;

    try {
      // Re-index all units to ensure clean, unique, and sequential orders
      await Promise.all(newUnits.map((u, i) => 
        fetch(`/api/admin/units/${u.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...u, order: i })
        })
      ));
      fetchUnits();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMoveLesson = async (unitId: string, index: number, direction: 'up' | 'down') => {
    const unit = units.find(u => u.id === unitId);
    if (!unit) return;
    
    const lessons = [...unit.lessons];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= lessons.length) return;

    const temp = lessons[index];
    lessons[index] = lessons[targetIndex];
    lessons[targetIndex] = temp;

    try {
      // Re-index all lessons in this unit
      await Promise.all(lessons.map((l, i) => 
        fetch(`/api/admin/lessons/${l.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...l, order: i })
        })
      ));
      fetchUnits();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveLesson = async () => {
    if (!lessonTitle.trim() || !activeUnitId || isSaving) return;
    setIsSaving(true);
    const unit = units.find(u => u.id === activeUnitId);
    const nextOrder = unit ? unit.lessons.length : 0;

    const payload = {
      title: lessonTitle,
      type: lessonType,
      content: lessonContent,
      duration: lessonDuration,
      videoUrl: lessonVideoUrl,
      order: editingLesson ? editingLesson.order : nextOrder
    };

    try {
      const url = editingLesson ? `/api/admin/lessons/${editingLesson.id}` : `/api/admin/units/${activeUnitId}/lessons`;
      const method = editingLesson ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        fetchUnits();
        setShowLessonModal(false);
        setEditingLesson(null);
        setLessonTitle('');
        setLessonContent('');
        setLessonDuration('');
        setLessonVideoUrl('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteLesson = async (id: string) => {
    if (!window.confirm("Delete this lesson?")) return;
    try {
      const res = await fetch(`/api/admin/lessons/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchUnits();
      }
    } catch (err) {
      console.error(err);
    }
  };
  
  const handleGenerateAILesson = async () => {
    if (!lessonTitle.trim()) {
      alert("Please provide a lesson title first to guide the AI.");
      return;
    }
    
    setIsGeneratingAI(true);
    setShowAIMenu(false);
    
    try {
      const res = await fetch('/api/ai/generate-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: lessonTitle, format: lessonType })
      });
      
      if (res.ok) {
        const data = await res.json();
        setLessonContent(data.content);
      } else {
        const error = await res.json();
        alert(error.error || "Failed to generate lesson content.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while connecting to the AI service.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const openLessonModal = (unitId: string, lesson?: Lesson) => {
    setActiveUnitId(unitId);
    if (lesson) {
      setEditingLesson(lesson);
      setLessonTitle(lesson.title);
      setLessonType(lesson.type);
      setLessonContent(lesson.content || '');
      setLessonDuration(lesson.duration || '');
      setLessonVideoUrl(lesson.videoUrl || '');
    } else {
      setEditingLesson(null);
      setLessonTitle('');
      setLessonType('TEXT');
      setLessonContent('');
      setLessonDuration('');
      setLessonVideoUrl('');
    }
    setShowLessonModal(true);
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'VIDEO': return <Video size={16} className="text-red-500" />;
      case 'CALENDAR': return <Calendar size={16} className="text-emerald-500" />;
      case 'QUIZ': return <HelpCircle size={16} className="text-amber-500" />;
      default: return <FileText size={16} className="text-blue-500" />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="w-10 h-10 flex items-center justify-center bg-white border border-slate-100 rounded-xl hover:bg-slate-50 transition-all shadow-sm"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Curriculum Designer</span>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-none mt-1">{course.title}</h2>
          </div>
        </div>
        <button
          onClick={() => setShowUnitModal(true)}
          className="bg-slate-900 text-white font-bold py-3 px-6 rounded-2xl flex items-center gap-2 text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-95"
        >
          <Plus size={16} /> Add Section
        </button>
      </div>

      {loading ? (
        <div className="py-24 text-center">
          <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Assembling Structure...</p>
        </div>
      ) : units.length === 0 ? (
        <div className="py-32 text-center bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100">
          <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Plus size={40} className="text-slate-200" />
          </div>
          <h3 className="text-xl font-black text-slate-900">No Curriculum Defined</h3>
          <p className="text-slate-500 text-sm mt-3 max-w-xs mx-auto">Create sections and lessons to populate this academic program.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {units.map((unit, uIdx) => (
            <motion.div
              layout
              key={unit.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white rounded-[2rem] border border-slate-100 shadow-sm relative ${
                activeUnitMenuId === unit.id || unit.lessons.some(l => l.id === activeLessonMenuId) ? 'z-40' : 'z-0'
              }`}
            >
              <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between rounded-t-[2rem]">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 font-black text-xs shadow-sm">
                    {uIdx + 1}
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900">{unit.title}</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                      {unit.lessons.length} LESSONS DEFINED
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openLessonModal(unit.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:border-blue-600 transition-all active:scale-95 shadow-sm"
                  >
                    <Plus size={14} /> New Lesson
                  </button>
                  
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveUnitMenuId(activeUnitMenuId === unit.id ? null : unit.id);
                        setActiveLessonMenuId(null);
                      }}
                      className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-white rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-100"
                    >
                      <MoreVertical size={18} />
                    </button>

                    <AnimatePresence>
                      {activeUnitMenuId === unit.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: 10 }}
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 py-2"
                        >
                          <button
                            onClick={(e) => { e.stopPropagation(); handleOpenUnitModal(unit); setActiveUnitMenuId(null); }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-all text-left"
                          >
                            <Edit2 size={14} /> Rename Section
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleMoveUnit(uIdx, 'up'); setActiveUnitMenuId(null); }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all text-left disabled:opacity-30"
                            disabled={uIdx === 0}
                          >
                            <ArrowUp size={14} /> Move Up
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleMoveUnit(uIdx, 'down'); setActiveUnitMenuId(null); }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all text-left disabled:opacity-30"
                            disabled={uIdx === units.length - 1}
                          >
                            <ArrowDown size={14} /> Move Down
                          </button>
                          <div className="h-px bg-slate-50 my-1" />
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteUnit(unit.id); setActiveUnitMenuId(null); }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-red-500 hover:bg-red-50 transition-all text-left"
                          >
                            <Trash2 size={14} /> Delete Section
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-50">
                {unit.lessons.map((lesson, lIdx) => (
                  <div key={lesson.id} className="p-4 pl-8 hover:bg-slate-50/80 transition-all group flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="text-slate-300">
                        <GripVertical size={18} />
                      </div>
                      <div className="w-8 h-8 bg-white border border-slate-100 rounded-lg flex items-center justify-center text-slate-400 font-bold text-[10px] shadow-sm">
                        {lIdx + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          {getIconForType(lesson.type)}
                          <h4 className="text-sm font-bold text-slate-700">{lesson.title}</h4>
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          {lesson.duration && (
                            <span className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                              <Clock size={10} /> {lesson.duration}
                            </span>
                          )}
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                            Format: {lesson.type}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveLessonMenuId(activeLessonMenuId === lesson.id ? null : lesson.id);
                          setActiveUnitMenuId(null);
                        }}
                        className="w-9 h-9 flex items-center justify-center text-slate-300 hover:text-slate-900 hover:bg-white rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-100"
                      >
                        <MoreVertical size={16} />
                      </button>

                      <AnimatePresence>
                        {activeLessonMenuId === lesson.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-0 top-full mt-1 w-44 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 py-2"
                          >
                            <button
                              onClick={(e) => { e.stopPropagation(); openLessonModal(unit.id, lesson); setActiveLessonMenuId(null); }}
                              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-all text-left"
                            >
                              <Edit2 size={14} /> Edit Lesson
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleMoveLesson(unit.id, lIdx, 'up'); setActiveLessonMenuId(null); }}
                              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all text-left disabled:opacity-30"
                              disabled={lIdx === 0}
                            >
                              <ArrowUp size={14} /> Reorder Up
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleMoveLesson(unit.id, lIdx, 'down'); setActiveLessonMenuId(null); }}
                              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all text-left disabled:opacity-30"
                              disabled={lIdx === unit.lessons.length - 1}
                            >
                              <ArrowDown size={14} /> Reorder Down
                            </button>
                            <div className="h-px bg-slate-50 my-1" />
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteLesson(lesson.id); setActiveLessonMenuId(null); }}
                              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-red-500 hover:bg-red-50 transition-all text-left"
                            >
                              <Trash2 size={14} /> Remove
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Unit Modal */}
      <AnimatePresence>
        {showUnitModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowUnitModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden p-8"
            >
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-6">
                {editingUnit ? 'Modify Academic Section' : 'New Curriculum Section'}
              </h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Section Designation</label>
                  <input
                    type="text"
                    autoFocus
                    placeholder="e.g. Fundamental Principles"
                    value={unitTitle}
                    onChange={e => setUnitTitle(e.target.value)}
                    className="w-full p-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm font-bold transition-all"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowUnitModal(false)}
                    className="flex-1 py-4 bg-slate-50 text-slate-400 font-black rounded-2xl uppercase text-[10px] tracking-widest hover:bg-slate-100 transition-all"
                  >
                    Discard
                  </button>
                  <button
                    onClick={handleSaveUnit}
                    className="flex-[2] py-4 bg-blue-600 text-white font-black rounded-2xl uppercase text-[10px] tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
                  >
                    {editingUnit ? 'Apply Changes' : 'Initialize Section'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Lesson Modal (The Builder) */}
      <AnimatePresence>
        {showLessonModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLessonModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-2xl h-full bg-white shadow-2xl flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">
                    {editingLesson ? 'Refine Lesson' : 'Compose New Lesson'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Interactive Content Builder</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <button
                      onClick={(e) => { e.stopPropagation(); setShowAIMenu(!showAIMenu); }}
                      className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all border ${
                        showAIMenu ? 'bg-blue-50 border-blue-100 text-blue-600' : 'text-slate-400 hover:text-slate-900 hover:bg-white border-transparent hover:border-slate-100'
                      }`}
                    >
                      {isGeneratingAI ? <Loader2 size={20} className="animate-spin" /> : <MoreVertical size={20} />}
                    </button>
                    
                    <AnimatePresence>
                      {showAIMenu && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: 10 }}
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 z-[120] py-2"
                        >
                          <button
                            onClick={handleGenerateAILesson}
                            disabled={isGeneratingAI}
                            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-all text-left disabled:opacity-50"
                          >
                            <Sparkles size={14} className="text-blue-500" /> 
                            <span>AI Lesson Generator</span>
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <button
                    onClick={() => setShowLessonModal(false)}
                    className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-100"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Lesson Designation</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Introduction to Abstract Concepts"
                      value={lessonTitle}
                      onChange={e => setLessonTitle(e.target.value)}
                      className="w-full p-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm font-bold transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Content Format</label>
                      <select
                        value={lessonType}
                        onChange={e => setLessonType(e.target.value)}
                        className="w-full p-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-bold transition-all"
                      >
                        <option value="TEXT">Documentary / Text</option>
                        <option value="VIDEO">Video Lecture</option>
                        <option value="QUIZ">Evaluation Quiz</option>
                        <option value="CALENDAR">Calendar Activity</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Approx. Duration</label>
                      <div className="relative">
                        <Clock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          placeholder="e.g. 45 Minutes"
                          value={lessonDuration}
                          onChange={e => setLessonDuration(e.target.value)}
                          className="w-full pl-11 pr-4 py-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-bold transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {lessonType === 'VIDEO' && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-2"
                    >
                      <label className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Video Endpoint (URL)</label>
                      <input
                        type="url"
                        placeholder="https://vimeo.com/..."
                        value={lessonVideoUrl}
                        onChange={e => setLessonVideoUrl(e.target.value)}
                        className="w-full p-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium transition-all"
                      />
                    </motion.div>
                  )}

                  {lessonType === 'QUIZ' ? (
                    <div className="space-y-8">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                            <ListChecks size={20} />
                          </div>
                          <div>
                            <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">Quiz Questions</h4>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{quizQuestions.length} Total Assessments</p>
                          </div>
                        </div>
                        
                        <div className="relative">
                          <button
                            onClick={() => setShowQuestionTypeMenu(!showQuestionTypeMenu)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-indigo-500/20 flex items-center gap-2"
                          >
                            <Plus size={14} /> Add Question
                          </button>
                          
                          <AnimatePresence>
                            {showQuestionTypeMenu && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                className="absolute right-0 top-full mt-3 w-72 bg-white rounded-3xl shadow-2xl border border-slate-100 z-[110] overflow-hidden py-2"
                              >
                                <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 mb-2">
                                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">Select Interactive Type</span>
                                </div>
                                <div className="grid grid-cols-1 gap-1 px-2">
                                  {[
                                    { id: 'mcq', label: 'Multiple Choice', icon: CheckCircle2, desc: 'Single correct answer' },
                                    { id: 'multi', label: 'Multiple Answers', icon: ListChecks, desc: 'Multiple correct choices' },
                                    { id: 'tf', label: 'True or False', icon: ToggleRight, desc: 'Binary choice' },
                                    { id: 'short', label: 'Short Answer', icon: Type, desc: 'Quick text response' },
                                    { id: 'essay', label: 'Long Essay', icon: FileText, desc: 'Detailed composition' },
                                    { id: 'match', label: 'Matching Pairs', icon: Link2, desc: 'Connect related items' },
                                    { id: 'listen', label: 'Listen & Write', icon: Headphones, desc: 'Audio-based assessment' },
                                    { id: 'fill', label: 'Fill Blanks', icon: MinusSquare, desc: 'Contextual completion' },
                                    { id: 'drag', label: 'Drag & Drop', icon: MousePointer2, desc: 'Interactive sorting' },
                                    { id: 'math', label: 'Math Equation', icon: FunctionSquare, desc: 'Scientific notation' }
                                  ].map((type) => (
                                    <button
                                      key={type.id}
                                      onClick={() => addQuestion(type.id)}
                                      className="flex items-center gap-3 p-3 rounded-2xl hover:bg-indigo-50 group transition-all text-left"
                                    >
                                      <div className="w-10 h-10 bg-slate-50 group-hover:bg-white border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-indigo-600 transition-all">
                                        <type.icon size={18} />
                                      </div>
                                      <div>
                                        <p className="text-xs font-black text-slate-700 group-hover:text-indigo-900">{type.label}</p>
                                        <p className="text-[9px] font-bold text-slate-400 group-hover:text-indigo-400 uppercase tracking-tighter">{type.desc}</p>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      <div className="space-y-6">
                        {quizQuestions.length === 0 ? (
                          <div className="p-12 border-4 border-dashed border-slate-50 rounded-[3rem] text-center flex flex-col items-center justify-center">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-6">
                              <HelpCircle size={40} />
                            </div>
                            <h5 className="text-xl font-black text-slate-800 tracking-tight">No Questions Built</h5>
                            <p className="text-slate-400 text-sm font-medium mt-2 max-w-xs">Start your evaluation by adding interactive questions from the menu above.</p>
                          </div>
                        ) : (
                          quizQuestions.map((q, idx) => (
                            <motion.div
                              layout
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              key={q.id}
                              className="bg-white border border-slate-100 rounded-[2.5rem] shadow-sm overflow-hidden group"
                            >
                              <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                                <div className="flex items-center gap-3">
                                  <span className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-black text-xs">
                                    {idx + 1}
                                  </span>
                                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                    {q.type.toUpperCase()} ASSESSMENT
                                  </span>
                                </div>
                                <button
                                  onClick={() => deleteQuestion(q.id)}
                                  className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>

                              <div className="p-8 space-y-6">
                                <div className="space-y-3">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Question Content</label>
                                  <textarea
                                    value={q.question}
                                    onChange={e => updateQuestionData(q.id, { question: e.target.value })}
                                    placeholder="Enter your question here..."
                                    className="w-full p-6 rounded-[2rem] border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 text-sm font-bold transition-all min-h-[100px] resize-none"
                                  />
                                </div>

                                {/* Conditional Editor for Options */}
                                {(q.type === 'mcq' || q.type === 'multi') && (
                                  <div className="space-y-4">
                                    <div className="flex items-center justify-between ml-1">
                                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Answer Options</label>
                                      <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-tighter italic">* Select the checkmark to mark as correct</span>
                                    </div>
                                    <div className="grid grid-cols-1 gap-3">
                                      {q.options?.map((opt, oIdx) => (
                                        <div key={oIdx} className="flex gap-3 items-center group/opt">
                                          <button
                                            onClick={() => {
                                              if (q.type === 'mcq') {
                                                updateQuestionData(q.id, { correctAnswer: opt });
                                              } else {
                                                const current = Array.isArray(q.correctAnswer) ? q.correctAnswer : [];
                                                const updated = current.includes(opt) 
                                                  ? current.filter(c => c !== opt)
                                                  : [...current, opt];
                                                updateQuestionData(q.id, { correctAnswer: updated });
                                              }
                                            }}
                                            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all border-2 ${
                                              (q.type === 'mcq' && q.correctAnswer === opt) || (Array.isArray(q.correctAnswer) && q.correctAnswer.includes(opt))
                                                ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                                                : 'bg-white border-slate-100 text-slate-300 hover:border-emerald-200 hover:text-emerald-500'
                                            }`}
                                          >
                                            <CheckCircle2 size={20} />
                                          </button>
                                          <div className="flex-1 flex gap-2">
                                            <div className="w-10 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 font-black text-[10px] shrink-0">
                                              {String.fromCharCode(65 + oIdx)}
                                            </div>
                                            <input
                                              type="text"
                                              value={opt}
                                              onChange={e => {
                                                const newOpts = [...(q.options || [])];
                                                const oldVal = newOpts[oIdx];
                                                newOpts[oIdx] = e.target.value;
                                                
                                                // Update correctAnswer if it was pointing to this option
                                                let newCorrect = q.correctAnswer;
                                                if (q.type === 'mcq' && q.correctAnswer === oldVal) {
                                                  newCorrect = e.target.value;
                                                } else if (Array.isArray(q.correctAnswer)) {
                                                  newCorrect = q.correctAnswer.map(c => c === oldVal ? e.target.value : c);
                                                }
                                                
                                                updateQuestionData(q.id, { options: newOpts, correctAnswer: newCorrect });
                                              }}
                                              placeholder={`Option ${String.fromCharCode(65 + oIdx)} content...`}
                                              className="flex-1 px-5 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 text-xs font-bold transition-all"
                                            />
                                          </div>
                                          {q.options && q.options.length > 2 && (
                                            <button 
                                              onClick={() => updateQuestionData(q.id, { options: q.options?.filter((_, i) => i !== oIdx) })}
                                              className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-rose-500 transition-all opacity-0 group-hover/opt:opacity-100"
                                            >
                                              <MinusSquare size={18} />
                                            </button>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                    <button
                                      onClick={() => updateQuestionData(q.id, { options: [...(q.options || []), ''] })}
                                      className="w-full py-4 border-2 border-dashed border-slate-100 rounded-2xl text-slate-400 hover:text-indigo-600 hover:border-indigo-100 hover:bg-indigo-50 transition-all text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2"
                                    >
                                      <Plus size={14} /> Add New Choice
                                    </button>
                                  </div>
                                )}

                                {q.type === 'tf' && (
                                  <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Set Correct Answer</label>
                                    <div className="flex gap-4">
                                      {['True', 'False'].map(val => (
                                        <button
                                          key={val}
                                          onClick={() => updateQuestionData(q.id, { correctAnswer: val })}
                                          className={`flex-1 py-5 rounded-3xl border-2 font-black uppercase text-xs tracking-[0.2em] transition-all flex flex-col items-center gap-3 ${
                                            q.correctAnswer === val 
                                              ? 'bg-emerald-500 border-emerald-500 text-white shadow-xl shadow-emerald-500/20' 
                                              : 'bg-white border-slate-100 text-slate-400 hover:border-indigo-100 hover:text-indigo-600'
                                          }`}
                                        >
                                          {val === 'True' ? <CheckCircle2 size={24} /> : <X size={24} />}
                                          {val}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {(q.type === 'short' || q.type === 'fill' || q.type === 'essay') && (
                                  <div className="space-y-4">
                                    <div className="flex items-center justify-between ml-1">
                                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Model Answer / Keyword Validation</label>
                                      <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-tighter italic">used for auto-grading preview</span>
                                    </div>
                                    <div className="relative group">
                                      <div className="absolute left-5 top-5 text-indigo-400 group-focus-within:text-indigo-600 transition-colors">
                                        <CheckCircle2 size={18} />
                                      </div>
                                      <textarea
                                        value={q.correctAnswer as string || ''}
                                        onChange={e => updateQuestionData(q.id, { correctAnswer: e.target.value })}
                                        placeholder={q.type === 'essay' ? "Provide a sample high-scoring essay or key points..." : "Enter the exact expected answer..."}
                                        className="w-full pl-14 pr-6 py-5 rounded-3xl border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 text-xs font-bold transition-all min-h-[100px] shadow-inner"
                                      />
                                    </div>
                                  </div>
                                )}

                                {q.type === 'match' && (
                                  <div className="space-y-4">
                                    <div className="flex items-center justify-between ml-1">
                                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Matching Pairs</label>
                                      <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-tighter italic">Students will connect Left to Right</span>
                                    </div>
                                    <div className="grid grid-cols-1 gap-4">
                                      {q.pairs?.map((pair, pIdx) => (
                                        <div key={pIdx} className="flex flex-col md:flex-row items-center gap-3 bg-slate-50 p-4 rounded-[2rem] border border-slate-100 group/pair relative">
                                          <div className="flex-1 w-full space-y-2">
                                            <span className="text-[8px] font-black text-slate-400 uppercase ml-2">Item A</span>
                                            <input
                                              type="text"
                                              value={pair.left}
                                              onChange={e => {
                                                const newPairs = [...(q.pairs || [])];
                                                newPairs[pIdx].left = e.target.value;
                                                updateQuestionData(q.id, { pairs: newPairs });
                                              }}
                                              placeholder="Term or Concept"
                                              className="w-full px-5 py-3 rounded-2xl border border-slate-100 bg-white text-xs font-bold focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                            />
                                          </div>
                                          <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center shrink-0 rotate-90 md:rotate-0 shadow-sm border border-indigo-200">
                                            <Link2 size={16} />
                                          </div>
                                          <div className="flex-1 w-full space-y-2">
                                            <span className="text-[8px] font-black text-slate-400 uppercase ml-2">Matching Item B</span>
                                            <input
                                              type="text"
                                              value={pair.right}
                                              onChange={e => {
                                                const newPairs = [...(q.pairs || [])];
                                                newPairs[pIdx].right = e.target.value;
                                                updateQuestionData(q.id, { pairs: newPairs });
                                              }}
                                              placeholder="Definition or Pair"
                                              className="w-full px-5 py-3 rounded-2xl border border-slate-100 bg-white text-xs font-bold focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                            />
                                          </div>
                                          <button 
                                            onClick={() => updateQuestionData(q.id, { pairs: q.pairs?.filter((_, i) => i !== pIdx) })} 
                                            className="absolute -top-2 -right-2 w-8 h-8 bg-white border border-slate-100 text-slate-300 hover:text-rose-500 rounded-full flex items-center justify-center shadow-sm opacity-0 group-hover/pair:opacity-100 transition-all z-10"
                                          >
                                            <X size={14} />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                    <button
                                      onClick={() => updateQuestionData(q.id, { pairs: [...(q.pairs || []), {left: '', right: ''}] })}
                                      className="w-full py-4 border-2 border-dashed border-slate-100 rounded-2xl text-slate-400 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-indigo-50 hover:border-indigo-100 hover:text-indigo-600 transition-all"
                                    >
                                      <Plus size={14} /> Add Matching Pair
                                    </button>
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          ))
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 relative">
                      <label className="text-slate-400 text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Core Content (Markdown Supported)</label>
                      <textarea
                        rows={12}
                        placeholder="Elaborate on the lesson content here..."
                        value={lessonContent}
                        onChange={e => setLessonContent(e.target.value)}
                        disabled={isGeneratingAI}
                        className={`w-full p-6 rounded-[2rem] border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium transition-all resize-none leading-relaxed min-h-[400px] ${isGeneratingAI ? 'opacity-50 cursor-wait' : ''}`}
                      />
                      {isGeneratingAI && (
                        <div className="flex items-center gap-2 text-blue-600 animate-pulse mt-2 px-2">
                          <Loader2 size={14} className="animate-spin" />
                          <span className="text-[10px] font-black uppercase tracking-widest">AI is crafting your lesson content...</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-8 border-t border-slate-100 flex gap-4 bg-slate-50/30">
                <button
                  onClick={() => setShowLessonModal(false)}
                  className="flex-1 py-4 bg-white border border-slate-200 text-slate-400 font-black rounded-2xl uppercase text-[10px] tracking-widest hover:text-slate-900 transition-all"
                >
                  Discard
                </button>
                <button
                  onClick={handleSaveLesson}
                  disabled={isSaving}
                  className="flex-[2] py-4 bg-blue-600 text-white font-black rounded-2xl uppercase text-[10px] tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  {editingLesson ? 'Commit Changes' : 'Publish Lesson'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
