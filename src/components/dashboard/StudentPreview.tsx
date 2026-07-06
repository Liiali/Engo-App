import {useState, useEffect} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {
  ChevronLeft,
  BookOpen,
  CheckCircle2,
  PlayCircle,
  FileText,
  HelpCircle,
  ArrowRight,
  Menu,
  X,
  Clock,
  Award,
  ChevronRight,
  ListChecks,
  ToggleRight,
  Type,
  Link2,
  Headphones,
  MousePointer2,
  Variable as FunctionSquare,
  RefreshCw,
  Lock,
  Crown,
  Sparkles,
  Map,
  Compass,
  Star
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import DuolingoPath from './DuolingoPath';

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

interface StudentPreviewProps {
  course: Course;
  user?: any;
  onBack: () => void;
}

export default function StudentPreview({ course, user, onBack }: StudentPreviewProps) {
  const [units, setUnits] = useState<Unit[]>([]);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSidebar, setShowSidebar] = useState(true);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, any>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [shuffledOptions, setShuffledOptions] = useState<Record<string, string[]>>({});
  const [matchingSelection, setMatchingSelection] = useState<{questionId: string, leftItem: string | null}>({questionId: '', leftItem: null});
  
  // Duolingo map states
  const [viewMode, setViewMode] = useState<'map' | 'player'>('map');
  const [selectedMapLesson, setSelectedMapLesson] = useState<Lesson | null>(null);

  // Flattened lessons for navigation
  const allLessons = units.flatMap(u => u.lessons);
  const currentIndex = activeLesson ? allLessons.findIndex(l => l.id === activeLesson.id) : -1;

  useEffect(() => {
    fetchContent();
  }, [course.id]);

  useEffect(() => {
    // Shuffle match options once per lesson load
    if (activeLesson && activeLesson.type === 'QUIZ') {
      const questions = getQuizQuestions(activeLesson.content);
      const newShuffled: Record<string, string[]> = {};
      questions.forEach(q => {
        if (q.type === 'match' && q.pairs) {
          const rights = q.pairs.map(p => p.right).sort(() => Math.random() - 0.5);
          newShuffled[q.id] = rights;
        }
      });
      setShuffledOptions(newShuffled);
    }
  }, [activeLesson]);

  const fetchContent = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}/units`);
      if (res.ok) {
        const data = await res.json();
        setUnits(data);
        // Set first lesson of first unit as default
        if (data.length > 0 && data[0].lessons.length > 0) {
          setActiveLesson(data[0].lessons[0]);
        }
      }

      // Fetch student progress
      if (user?.email) {
        const progressRes = await fetch(`/api/student/progress?email=${encodeURIComponent(user.email)}`);
        if (progressRes.ok) {
          const progressData = await progressRes.json();
          setCompletedLessons(new Set(progressData));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLessonSelect = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setMatchingSelection({questionId: '', leftItem: null});
    // On mobile, hide sidebar after selection
    if (window.innerWidth < 1024) setShowSidebar(false);
  };

  const goToNextLesson = () => {
    if (currentIndex < allLessons.length - 1) {
      handleLessonSelect(allLessons[currentIndex + 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPreviousLesson = () => {
    if (currentIndex > 0) {
      handleLessonSelect(allLessons[currentIndex - 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleComplete = async () => {
    if (!activeLesson) return;
    
    if (user?.email) {
      try {
        const res = await fetch('/api/student/progress/toggle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: user.email, lessonId: activeLesson.id })
        });
        if (res.ok) {
          const result = await res.json();
          const newCompleted = new Set(completedLessons);
          if (result.completed) {
            newCompleted.add(activeLesson.id);
            // Auto-advance if marking complete
            setTimeout(goToNextLesson, 500);
          } else {
            newCompleted.delete(activeLesson.id);
          }
          setCompletedLessons(newCompleted);
          return;
        }
      } catch (err) {
        console.error("Error toggling progress on server:", err);
      }
    }

    // Fallback if no user / offline
    const newCompleted = new Set(completedLessons);
    if (newCompleted.has(activeLesson.id)) {
      newCompleted.delete(activeLesson.id);
    } else {
      newCompleted.add(activeLesson.id);
      setTimeout(goToNextLesson, 500);
    }
    setCompletedLessons(newCompleted);
  };

  const progressPercentage = allLessons.length > 0 
    ? Math.round((completedLessons.size / allLessons.length) * 100) 
    : 0;

  const getQuizQuestions = (content: string | null): QuizQuestion[] => {
    if (!content) return [];
    try {
      return JSON.parse(content);
    } catch (e) {
      return [];
    }
  };

  const handleQuizAnswer = (questionId: string, answer: any) => {
    if (quizSubmitted) return;
    setQuizAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleMatchClick = (questionId: string, item: string, side: 'left' | 'right') => {
    if (quizSubmitted) return;

    if (side === 'left') {
      setMatchingSelection({ questionId, leftItem: item });
    } else if (side === 'right' && matchingSelection.questionId === questionId && matchingSelection.leftItem) {
      const currentAnswers = quizAnswers[questionId] || {};
      handleQuizAnswer(questionId, { ...currentAnswers, [matchingSelection.leftItem]: item });
      setMatchingSelection({ questionId: '', leftItem: null });
    }
  };

  const renderQuizQuestion = (q: QuizQuestion) => {
    const isMcq = q.type === 'mcq' || q.type === 'multi';
    const isTf = q.type === 'tf';
    const isShort = q.type === 'short' || q.type === 'fill' || q.type === 'essay';
    const isMatch = q.type === 'match';

    return (
      <div key={q.id} className="bg-slate-50 rounded-[2.5rem] p-8 border border-slate-100 space-y-6 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
            {q.type === 'match' ? 'Matching Exercise' : q.type.toUpperCase()}
          </span>
          {isMatch && (
            <button 
              onClick={() => handleQuizAnswer(q.id, {})}
              className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-colors flex items-center gap-1"
            >
              <RefreshCw size={12} /> Reset Pairs
            </button>
          )}
        </div>
        <p className="text-xl font-black text-slate-800 tracking-tight leading-tight">{q.question}</p>

        {isMcq && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {q.options?.map((opt, idx) => {
              const isSelected = q.type === 'mcq' 
                ? quizAnswers[q.id] === opt 
                : Array.isArray(quizAnswers[q.id]) && quizAnswers[q.id].includes(opt);
              
              return (
                <button
                  key={idx}
                  onClick={() => {
                    if (q.type === 'mcq') {
                      handleQuizAnswer(q.id, opt);
                    } else {
                      const current = Array.isArray(quizAnswers[q.id]) ? quizAnswers[q.id] : [];
                      const updated = current.includes(opt) 
                        ? current.filter((c: string) => c !== opt) 
                        : [...current, opt];
                      handleQuizAnswer(q.id, updated);
                    }
                  }}
                  className={`group relative p-6 rounded-3xl border-2 text-left transition-all duration-300 ${
                    isSelected
                      ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-500/20' 
                      : 'bg-white border-slate-100 text-slate-600 hover:border-blue-200 hover:bg-blue-50/50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs transition-colors ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <span className="font-bold text-sm">{opt}</span>
                  </div>
                  {isSelected && (
                    <motion.div 
                      layoutId={`active-check-${q.id}`}
                      className="absolute top-4 right-4"
                    >
                      <CheckCircle2 size={16} />
                    </motion.div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {isTf && (
          <div className="flex flex-col md:flex-row gap-4">
            {['True', 'False'].map(val => (
              <button
                key={val}
                onClick={() => handleQuizAnswer(q.id, val)}
                className={`flex-1 py-6 rounded-3xl border-2 font-black uppercase text-xs tracking-[0.2em] transition-all flex flex-col items-center gap-3 ${
                  quizAnswers[q.id] === val 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-500/20' 
                    : 'bg-white border-slate-100 text-slate-400 hover:border-blue-200 hover:text-blue-600 hover:bg-blue-50/50'
                }`}
              >
                {val === 'True' ? <CheckCircle2 size={28} /> : <X size={28} />}
                {val}
              </button>
            ))}
          </div>
        )}

        {isShort && (
          <div className="relative group">
             <textarea
              value={quizAnswers[q.id] || ''}
              onChange={e => handleQuizAnswer(q.id, e.target.value)}
              placeholder={q.type === 'essay' ? "Compose your response here..." : "Type your answer..."}
              className={`w-full p-6 rounded-3xl border-2 transition-all focus:outline-none text-sm font-bold resize-none ${
                quizAnswers[q.id] 
                  ? 'bg-white border-blue-500 ring-4 ring-blue-500/5' 
                  : 'bg-white border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
              } ${q.type === 'essay' ? 'min-h-[200px]' : 'min-h-[100px]'}`}
            />
          </div>
        )}

        {isMatch && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
            <div className="space-y-3">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-2">Terms</span>
              {q.pairs?.map((pair, idx) => {
                const isMatched = quizAnswers[q.id]?.[pair.left];
                const isActive = matchingSelection.leftItem === pair.left;
                return (
                  <button
                    key={idx}
                    onClick={() => handleMatchClick(q.id, pair.left, 'left')}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between group ${
                      isActive ? 'bg-blue-50 border-blue-500 ring-4 ring-blue-500/10' :
                      isMatched ? 'bg-emerald-50 border-emerald-500/30 text-emerald-700 opacity-60' :
                      'bg-white border-slate-100 hover:border-blue-200'
                    }`}
                  >
                    <span className="text-xs font-black">{pair.left}</span>
                    {isMatched ? <CheckCircle2 size={14} /> : <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 transition-all text-blue-500" />}
                  </button>
                );
              })}
            </div>

            <div className="space-y-3">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-2">Definitions</span>
              {shuffledOptions[q.id]?.map((opt, idx) => {
                const isMatchedToAnything = Object.values(quizAnswers[q.id] || {}).includes(opt);
                return (
                  <button
                    key={idx}
                    disabled={isMatchedToAnything}
                    onClick={() => handleMatchClick(q.id, opt, 'right')}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between ${
                      isMatchedToAnything ? 'bg-slate-100 border-slate-100 text-slate-400 italic cursor-not-allowed line-through' :
                      'bg-white border-slate-100 hover:border-blue-200 cursor-pointer'
                    }`}
                  >
                    <span className="text-xs font-bold">{opt}</span>
                    <div className={`w-2 h-2 rounded-full ${isMatchedToAnything ? 'bg-slate-300' : 'bg-blue-100 group-hover:bg-blue-400'}`} />
                  </button>
                );
              })}
            </div>

            {/* Display pairs on mobile underneath */}
            <div className="md:hidden col-span-1 mt-4 space-y-2">
               {Object.entries(quizAnswers[q.id] || {}).map(([left, right]: [any, any], idx) => (
                 <div key={idx} className="flex items-center gap-2 text-[10px] font-bold bg-emerald-50 text-emerald-700 p-2 rounded-xl border border-emerald-100">
                    <CheckCircle2 size={12} />
                    <span>{left}</span>
                    <ArrowRight size={10} />
                    <span>{right}</span>
                 </div>
               ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  if (viewMode === 'map') {
    return (
      <div className="flex-1 h-screen overflow-y-auto bg-slate-50/50 scrollbar-hide">
        {/* Map Header */}
        <header className="sticky top-0 bg-white/85 backdrop-blur-md border-b border-slate-100 z-30 px-6 py-5 md:px-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xs">
          <div className="space-y-1">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest cursor-pointer"
            >
              ← Back to Portal
            </button>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-none">{course.title}</h1>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Quick stats */}
            <div className="bg-blue-50 border border-blue-100/30 px-4 py-2.5 rounded-xl flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-wider shrink-0">
              <Compass size={14} /> Journey Path
            </div>
            
            <button
              onClick={() => {
                if (allLessons.length > 0) {
                  if (!activeLesson) setActiveLesson(allLessons[0]);
                  setViewMode('player');
                }
              }}
              className="flex-1 sm:flex-none px-5 py-3 bg-slate-950 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all text-center cursor-pointer shadow-md shadow-slate-950/10"
            >
              📖 Reader Mode
            </button>
          </div>
        </header>

        {/* The Winding Journey WIDGET */}
        <div className="max-w-4xl mx-auto px-6 py-12">
          {loading ? (
            <div className="py-32 flex flex-col items-center justify-center gap-4">
              <RefreshCw className="animate-spin text-blue-600" size={32} />
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Loading Journey Map...</p>
            </div>
          ) : (
            <DuolingoPath
              units={units}
              completedLessons={completedLessons}
              onSelectLesson={(lesson) => {
                setActiveLesson(lesson);
                setViewMode('player');
              }}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar - Course Curriculum */}
      <motion.aside
        initial={false}
        animate={{ width: showSidebar ? 320 : 0, opacity: showSidebar ? 1 : 0 }}
        className="h-full border-r border-slate-100 bg-slate-50 overflow-hidden relative shrink-0"
      >
        <div className="w-[320px] h-full flex flex-col">
          <div className="p-6 border-b border-slate-100 bg-white">
            <button onClick={() => setViewMode('map')} className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 transition-colors mb-4 font-black uppercase text-[10px] tracking-wider cursor-pointer">
              <ChevronLeft size={14} /> Back to Map
            </button>
            <h2 className="text-xl font-black text-slate-900 line-clamp-2 leading-tight">{course.title}</h2>
            <div className="mt-4 flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 rounded-full transition-all duration-500" 
                  style={{ width: `${progressPercentage}%` }} 
                />
              </div>
              <span className="text-[9px] font-black text-slate-400 uppercase">{progressPercentage}% Progress</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
            {units.map((unit, uIdx) => (
              <div key={unit.id} className="space-y-2">
                <div className="px-2 flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Unit {uIdx + 1}</span>
                  <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{unit.lessons.length} Lessons</span>
                </div>
                <h3 className="px-2 text-sm font-black text-slate-800 mb-2">{unit.title}</h3>
                <div className="space-y-1">
                  {unit.lessons.map(lesson => (
                    <button
                      key={lesson.id}
                      onClick={() => handleLessonSelect(lesson)}
                      className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all text-left ${
                        activeLesson?.id === lesson.id 
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                          : 'hover:bg-white text-slate-600'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 relative ${
                        activeLesson?.id === lesson.id ? 'bg-white/20' : 'bg-white shadow-sm border border-slate-100'
                      }`}>
                        {completedLessons.has(lesson.id) ? (
                          <CheckCircle2 size={14} className={activeLesson?.id === lesson.id ? 'text-white' : 'text-emerald-500'} />
                        ) : (
                          lesson.type === 'VIDEO' ? <PlayCircle size={14} /> : 
                          lesson.type === 'QUIZ' ? <HelpCircle size={14} /> : <FileText size={14} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-bold truncate ${activeLesson?.id === lesson.id ? 'text-white' : 'text-slate-800'}`}>
                          {lesson.title}
                        </p>
                        <p className={`text-[9px] font-medium ${activeLesson?.id === lesson.id ? 'text-blue-100' : 'text-slate-400'}`}>
                          {lesson.duration || '5'} mins
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 h-full flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 md:h-20 border-b border-slate-100 flex items-center justify-between px-6 bg-white shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowSidebar(!showSidebar)}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-500 hover:text-slate-900 transition-all cursor-pointer shrink-0"
            >
              {showSidebar ? <X size={20} /> : <Menu size={20} />}
            </button>
            <button 
              onClick={() => setViewMode('map')}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 hover:bg-blue-100 font-black text-[10px] uppercase tracking-wider transition-all cursor-pointer shrink-0"
            >
              <Compass size={14} /> Journey Map
            </button>
            <div className="hidden md:block">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-0.5">Currently Learning</span>
              <h4 className="text-sm font-black text-slate-800 truncate max-w-xs">{activeLesson?.title}</h4>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex -space-x-2 mr-4">
              {[1,2,3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=student${i}`} alt="student" />
                </div>
              ))}
              <div className="w-8 h-8 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center text-[10px] font-black text-blue-600">
                +42
              </div>
            </div>
            <button 
              onClick={toggleComplete}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                activeLesson && completedLessons.has(activeLesson.id)
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {activeLesson && completedLessons.has(activeLesson.id) && <CheckCircle2 size={12} />}
              {activeLesson && completedLessons.has(activeLesson.id) ? 'Completed' : 'Mark Complete'}
            </button>
          </div>
        </header>

        {/* Lesson View */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="max-w-4xl mx-auto w-full">
            {loading ? (
              <div className="py-32 flex flex-col items-center justify-center gap-4">
                <RefreshCw className="animate-spin text-blue-600" size={32} />
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">Loading Preview Content...</p>
              </div>
            ) : activeLesson ? (
              <motion.div
                key={activeLesson.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6 md:space-y-10"
              >
                {/* Text content padding for mobile */}
                <div className="px-6 pt-6 md:px-0 md:pt-12 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                      {activeLesson.type} LESSON
                    </span>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Clock size={12} />
                      <span className="text-[10px] font-bold uppercase">{activeLesson.duration || '5'} MINS</span>
                    </div>
                  </div>
                  <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                    {activeLesson.title}
                  </h1>
                </div>

                {activeLesson.videoUrl ? (() => {
                  const getEmbedUrl = (url: string) => {
                    if (!url) return null;
                    let videoId = '';
                    if (url.includes('v=')) {
                      videoId = url.split('v=')[1].split('&')[0];
                    } else if (url.includes('youtu.be/')) {
                      videoId = url.split('youtu.be/')[1].split('?')[0];
                    } else if (url.includes('embed/')) {
                      videoId = url.split('embed/')[1].split('?')[0];
                    }
                    return videoId ? `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1` : null;
                  };
                  
                  const embedUrl = getEmbedUrl(activeLesson.videoUrl);
                  
                  if (embedUrl) {
                    return (
                      <div className="aspect-video w-full bg-slate-900 md:rounded-[2.5rem] overflow-hidden shadow-2xl border-b md:border border-slate-800 transition-all hover:shadow-blue-500/10">
                        <iframe
                          src={embedUrl}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          title={activeLesson.title}
                        />
                      </div>
                    );
                  }

                  return (
                    <div className="aspect-video w-full bg-slate-900 md:rounded-[2.5rem] overflow-hidden shadow-2xl relative group">
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm z-10">
                        <div className="text-center p-8">
                          <PlayCircle size={48} className="text-white/20 mx-auto mb-4" />
                          <p className="text-white font-black uppercase tracking-widest text-[10px]">External Media Link</p>
                          <a 
                            href={activeLesson.videoUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="mt-4 inline-block px-6 py-2 bg-white text-slate-900 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all"
                          >
                            Open in New Tab
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })() : null}

                <div className="px-6 pb-24 md:px-0 prose prose-slate max-w-none prose-headings:font-black prose-headings:tracking-tight prose-p:text-slate-600 prose-p:leading-relaxed prose-p:text-lg">
                  {activeLesson.type === 'QUIZ' ? (
                    <div className="space-y-8">
                      <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-indigo-500/20">
                        <div className="flex items-center gap-4 mb-4">
                          <Award size={32} />
                          <div>
                            <h3 className="text-xl font-black tracking-tight">Interactive Assessment</h3>
                            <p className="text-indigo-100 text-xs font-medium">Test your knowledge on the current topic.</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 bg-white/10 p-3 rounded-2xl backdrop-blur-md">
                          <HelpCircle size={16} className="text-indigo-200" />
                          <span className="text-[10px] font-black uppercase tracking-widest">
                            {getQuizQuestions(activeLesson.content).length} Questions • Multiple Formats
                          </span>
                        </div>
                      </div>

                      <div className="space-y-6">
                        {getQuizQuestions(activeLesson.content).map(renderQuizQuestion)}
                      </div>

                      <button
                        onClick={() => setQuizSubmitted(true)}
                        className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10 active:scale-95"
                      >
                        Submit Your Assessment
                      </button>

                      {quizSubmitted && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="bg-emerald-50 border border-emerald-100 p-8 rounded-[2.5rem] text-center space-y-4"
                        >
                          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                            <CheckCircle2 size={32} />
                          </div>
                          <h3 className="text-2xl font-black text-emerald-900 tracking-tight">Perfect Score!</h3>
                          <p className="text-emerald-700 text-sm font-medium">This is how the student sees their results. You can now move to the next lesson.</p>
                        </motion.div>
                      )}
                    </div>
                  ) : (
                    <div className="markdown-content">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {activeLesson.content || ''}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>

                <div className="px-6 pt-12 border-t border-slate-100 flex items-center justify-between pb-24 md:px-0">
                  <button 
                    onClick={goToPreviousLesson}
                    disabled={currentIndex === 0}
                    className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-slate-900 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={16} /> Previous
                  </button>
                  <button 
                    onClick={goToNextLesson}
                    disabled={currentIndex === allLessons.length - 1}
                    className="flex items-center gap-2 bg-blue-50 text-blue-600 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-100 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    {currentIndex === allLessons.length - 1 ? 'End of Course' : 'Next Lesson'} <ChevronRight size={16} />
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="py-32 text-center">
                <BookOpen size={48} className="text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No Lesson Content Selected</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
