import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  PlayCircle,
  HelpCircle,
  FileText,
  Lock,
  Sparkles,
  Award,
  ChevronRight,
  Clock,
  X,
  BookOpen,
  Star,
  Flame,
  Crown
} from 'lucide-react';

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

interface DuolingoPathProps {
  units: Unit[];
  completedLessons: Set<string>;
  onSelectLesson: (lesson: Lesson) => void;
}

export default function DuolingoPath({ units, completedLessons, onSelectLesson }: DuolingoPathProps) {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  // Constants for path coordinates
  const ROW_HEIGHT = 140;
  const VIEWBOX_WIDTH = 450;

  // Helper to determine the status of a lesson
  const getLessonStatus = (lesson: Lesson) => {
    const isCompleted = completedLessons.has(lesson.id);
    if (isCompleted) return 'completed';

    // Check if previous lesson in the flattened sequence is completed
    let flatLessons: Lesson[] = [];
    units.forEach(u => {
      flatLessons = [...flatLessons, ...(u.lessons || [])];
    });

    const index = flatLessons.findIndex(l => l.id === lesson.id);
    if (index <= 0) return 'active'; // First lesson is active by default if not completed

    const prevLessonCompleted = completedLessons.has(flatLessons[index - 1].id);
    return prevLessonCompleted ? 'active' : 'locked';
  };

  return (
    <div className="space-y-16 pb-24">
      {units.map((unit, uIdx) => {
        const lessons = unit.lessons || [];
        const completedCount = lessons.filter(l => completedLessons.has(l.id)).length;
        const percent = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

        // Coordinates for lessons in this unit
        const coords = lessons.map((_, idx) => {
          // Alternating winding path
          const angle = idx * 1.4;
          const x = 225 + Math.sin(angle) * 120;
          const y = idx * ROW_HEIGHT + 100;
          return { x, y };
        });

        // Generate SVG Path for the background trail
        let backgroundPathD = '';
        coords.forEach((pt, idx) => {
          if (idx === 0) {
            backgroundPathD += `M ${pt.x} ${pt.y}`;
          } else {
            const prev = coords[idx - 1];
            const ctrlY = (prev.y + pt.y) / 2;
            backgroundPathD += ` C ${prev.x} ${ctrlY}, ${pt.x} ${ctrlY}, ${pt.x} ${pt.y}`;
          }
        });

        // Generate SVG Path for the active completed progress trail
        let completedPathD = '';
        let completedCoords = [];
        for (let i = 0; i < coords.length; i++) {
          const lesson = lessons[i];
          const status = getLessonStatus(lesson);
          completedCoords.push(coords[i]);
          if (status !== 'completed' && status !== 'active') {
            break;
          }
        }

        if (completedCoords.length > 1) {
          completedCoords.forEach((pt, idx) => {
            if (idx === 0) {
              completedPathD += `M ${pt.x} ${pt.y}`;
            } else {
              const prev = completedCoords[idx - 1];
              const ctrlY = (prev.y + pt.y) / 2;
              completedPathD += ` C ${prev.x} ${ctrlY}, ${pt.x} ${ctrlY}, ${pt.x} ${pt.y}`;
            }
          });
        }

        const totalHeight = lessons.length * ROW_HEIGHT + 80;

        // Visual gradients for chapters
        const unitGradients = [
          'from-emerald-500 to-green-600 shadow-emerald-500/10',
          'from-blue-500 to-indigo-600 shadow-blue-500/10',
          'from-amber-500 to-orange-500 shadow-amber-500/10',
          'from-violet-500 to-purple-600 shadow-violet-500/10',
        ];
        const gradientClass = unitGradients[uIdx % unitGradients.length];

        return (
          <div key={unit.id} className="max-w-xl mx-auto space-y-8 relative">
            {/* UNIT BANNER HEADER (Duolingo Style) */}
            <div className={`bg-gradient-to-br ${gradientClass} text-white p-6 rounded-[2.5rem] shadow-xl relative overflow-hidden border border-white/15`}>
              <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none transform rotate-12 scale-125">
                <BookOpen size={200} />
              </div>
              
              <div className="relative space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-black uppercase tracking-widest bg-white/20 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10">
                    Chapter {uIdx + 1}
                  </span>
                  <div className="flex items-center gap-1.5 text-[10px] font-black tracking-wider text-white bg-white/10 px-3 py-1 rounded-full border border-white/5">
                    <Star size={11} className="fill-current text-yellow-300" />
                    <span>{completedCount}/{lessons.length} Enrolled</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-black tracking-tight leading-tight uppercase">{unit.title}</h3>
                  <p className="text-white/80 text-xs font-semibold">Master lessons and level up your dashboard streak!</p>
                </div>

                {/* Progress bar inside chapter card */}
                <div className="space-y-1.5 pt-1">
                  <div className="w-full h-3 bg-white/20 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className="h-full bg-white rounded-full transition-all duration-[1200ms] ease-out shadow-xs" 
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-black text-white/90">
                    <span>PROGRESS BAR</span>
                    <span>{percent}% Completed</span>
                  </div>
                </div>
              </div>
            </div>

            {/* THE WINDING SNAKE PATH AREA */}
            {lessons.length === 0 ? (
              <div className="text-center py-12 bg-white border border-dashed border-slate-200 rounded-[2rem] text-slate-400 font-bold text-xs uppercase tracking-widest">
                No lessons added to this unit yet.
              </div>
            ) : (
              <div 
                className="relative w-full max-w-[450px] mx-auto select-none overflow-visible"
                style={{ height: `${totalHeight}px` }}
              >
                {/* Decorative floating clouds / stars */}
                <div className="absolute top-[10%] left-[10%] opacity-20 pointer-events-none animate-pulse">
                  <Star size={24} className="text-yellow-400 fill-current" />
                </div>
                <div className="absolute top-[50%] right-[10%] opacity-20 pointer-events-none animate-pulse delay-700">
                  <Sparkles size={24} className="text-indigo-400" />
                </div>
                <div className="absolute bottom-[20%] left-[8%] opacity-20 pointer-events-none animate-pulse delay-300">
                  <Star size={20} className="text-amber-400 fill-current" />
                </div>

                {/* SVG Connecting Roads */}
                <svg 
                  className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                  viewBox={`0 0 ${VIEWBOX_WIDTH} ${totalHeight}`}
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  preserveAspectRatio="none"
                >
                  {/* Background road shadow */}
                  <path 
                    d={backgroundPathD} 
                    stroke="#cbd5e1" 
                    strokeWidth="32" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                  {/* Background road */}
                  <path 
                    d={backgroundPathD} 
                    stroke="#e2e8f0" 
                    strokeWidth="24" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                  {/* Road Center Dotted Line */}
                  <path 
                    d={backgroundPathD} 
                    stroke="#ffffff" 
                    strokeWidth="3" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                    strokeDasharray="8 12"
                  />

                  {/* Completed / Active road path overlay */}
                  {completedPathD && (
                    <>
                      <path 
                        d={completedPathD} 
                        stroke="#10b981" 
                        strokeWidth="24" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                      />
                      <path 
                        d={completedPathD} 
                        stroke="#ffffff" 
                        strokeWidth="3" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                        strokeDasharray="8 12"
                      />
                    </>
                  )}
                </svg>

                {/* Interactive Lesson Nodes */}
                {lessons.map((lesson, idx) => {
                  const coord = coords[idx];
                  const status = getLessonStatus(lesson);

                  // Colors and styling based on status
                  let buttonStyle = '';
                  let iconElement;

                  if (status === 'completed') {
                    // Duolingo Bright Green (3D effect)
                    buttonStyle = 'bg-[#58cc02] border-[#46a302] hover:bg-[#61df02] text-white shadow-[0_6px_0_#46a302]';
                    iconElement = <Check size={26} strokeWidth={4} />;
                  } else if (status === 'active') {
                    // Duolingo Yellow Active with breathing ring
                    buttonStyle = 'bg-[#ffc800] border-[#e6b400] hover:bg-[#ffd01a] text-white shadow-[0_6px_0_#e6b400] ring-12 ring-yellow-400/20';
                    iconElement = lesson.type === 'QUIZ' ? <HelpCircle size={26} /> : lesson.type === 'VIDEO' ? <PlayCircle size={26} /> : <FileText size={26} />;
                  } else {
                    // Locked Light Gray (3D effect)
                    buttonStyle = 'bg-[#e5e5e5] border-[#afafaf] text-[#afafaf] shadow-[0_6px_0_#afafaf] cursor-not-allowed';
                    iconElement = <Lock size={20} />;
                  }

                  return (
                    <div 
                      key={lesson.id}
                      className="absolute"
                      style={{ 
                        left: `${(coord.x / VIEWBOX_WIDTH) * 100}%`, 
                        top: `${coord.y}px`,
                        transform: 'translate(-50%, -50%)'
                      }}
                    >
                      {/* Active Crown / Glowing Ring Effect */}
                      {status === 'active' && (
                        <div className="absolute -top-11 left-1/2 -translate-x-1/2 flex flex-col items-center z-20">
                          <Crown size={18} className="text-yellow-500 fill-current animate-bounce mb-1" />
                          <span className="text-[7px] font-black uppercase tracking-widest text-rose-600 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full shadow-md whitespace-nowrap">
                            START
                          </span>
                        </div>
                      )}

                      {/* 3D Bubble Button */}
                      <button
                        onClick={() => {
                          if (status !== 'locked') {
                            setSelectedLesson(lesson);
                          }
                        }}
                        disabled={status === 'locked'}
                        className={`w-16 h-16 rounded-full flex items-center justify-center border-b-[6px] transition-all duration-150 cursor-pointer active:border-b-0 active:translate-y-[6px] active:shadow-none ${buttonStyle}`}
                      >
                        {iconElement}
                      </button>

                      {/* Floating Lesson Title underneath */}
                      <div className="absolute top-[4.5rem] left-1/2 -translate-x-1/2 w-32 text-center pointer-events-none">
                        <p className={`text-[9px] font-black line-clamp-2 uppercase tracking-wider leading-tight ${status === 'active' ? 'text-slate-900 font-extrabold' : 'text-slate-400'}`}>
                          {lesson.title}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {/* FLOATING LESSON DETAIL POPOVER MODAL */}
      <AnimatePresence>
        {selectedLesson && (
          <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-6 z-50">
            {/* Backdrop click dismiss */}
            <div className="absolute inset-0" onClick={() => setSelectedLesson(null)} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[2.5rem] w-full max-w-md p-8 border border-slate-100 shadow-2xl relative overflow-hidden z-10"
            >
              <button 
                onClick={() => setSelectedLesson(null)}
                className="absolute top-6 right-6 w-9 h-9 flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-full border border-slate-100 transition-all cursor-pointer"
              >
                <X size={16} />
              </button>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">
                    {selectedLesson.type} Lesson
                  </span>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Clock size={12} />
                    <span className="text-[10px] font-black uppercase tracking-wider">{selectedLesson.duration || '5'} Mins</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">
                    {selectedLesson.title}
                  </h4>
                  <p className="text-slate-500 text-sm font-medium">
                    {selectedLesson.type === 'QUIZ' 
                      ? 'Put your skills to the test with interactive exercises to measure your performance.' 
                      : 'Read, watch, or listen to this lesson content to grow your linguistics capability.'}
                  </p>
                </div>

                {/* XP Reward card */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-500 border border-amber-100 flex items-center justify-center text-xl">
                    🔥
                  </div>
                  <div>
                    <h5 className="text-xs font-black text-slate-800 uppercase tracking-wide">Completion Rewards</h5>
                    <p className="text-[10px] font-black text-amber-600 uppercase mt-0.5">+150 Learning XP Points</p>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setSelectedLesson(null)}
                    className="flex-1 py-4 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 text-xs font-black uppercase tracking-widest rounded-2xl border border-slate-100 transition-all cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      onSelectLesson(selectedLesson);
                      setSelectedLesson(null);
                    }}
                    className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Start Lesson <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
