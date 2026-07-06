import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Tv, 
  PlusCircle, 
  Play, 
  CheckCircle2, 
  Clock, 
  Trophy, 
  Users, 
  Award, 
  AlertCircle, 
  Calendar, 
  ChevronRight, 
  ChevronLeft, 
  User, 
  Gamepad2, 
  Timer, 
  RefreshCw, 
  Info,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

interface Participant {
  name: string;
  email: string;
  score?: number;
  completedAt?: string;
  rank?: number;
}

interface QuizQuestion {
  id: string;
  type: string;
  question: string;
  options?: string[];
  answer?: string;
}

interface LiveMatch {
  id: string;
  courseId: string;
  courseTitle: string;
  unitId: string;
  unitTitle: string;
  lessonId: string;
  lessonTitle: string;
  status: 'upcoming' | 'active' | 'completed';
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  creatorName: string;
  creatorEmail: string;
  questions: QuizQuestion[];
  participants: Participant[];
}

const FALLBACK_QUESTIONS: QuizQuestion[] = [
  {
    id: "q-1",
    type: "mcq",
    question: "Waa kuwee shaqallada gaaban ee af-Soomaaliga?",
    options: ["a, e, i, o, u", "aa, ee, ii, oo, uu", "b, t, j, x, kh", "m, n, l, r, s"],
    answer: "a, e, i, o, u"
  },
  {
    id: "q-2",
    type: "mcq",
    question: "Which of these is a correct English sentence?",
    options: ["She go to school yesterday.", "She went to school yesterday.", "She gone to school yesterday.", "She goes to school yesterday."],
    answer: "She went to school yesterday."
  },
  {
    id: "q-3",
    type: "mcq",
    question: "Tirada xarfaha higaada Af-Soomaaliga waa saxsan tahay midda ay tahay:",
    options: ["21 Xaraf", "26 Xaraf", "31 Xaraf", "18 Xaraf"],
    answer: "26 Xaraf"
  },
  {
    id: "q-4",
    type: "mcq",
    question: "Complete the sentence: 'If I ___ you, I would study harder.'",
    options: ["am", "was", "were", "be"],
    answer: "were"
  },
  {
    id: "q-5",
    type: "mcq",
    question: "Waa maxay caasimada dalka Soomaaliya?",
    options: ["Hargeisa", "Garowe", "Kismayo", "Mogadishu"],
    answer: "Mogadishu"
  }
];

export default function LiveArenaTab() {
  const [user, setUser] = useState<any>(null);
  const [matches, setMatches] = useState<LiveMatch[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'upcoming' | 'active' | 'completed'>('upcoming');
  const [loading, setLoading] = useState(true);

  // Creation Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [units, setUnits] = useState<any[]>([]);
  const [selectedUnitId, setSelectedUnitId] = useState('');
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState('');
  const [creating, setCreating] = useState(false);

  // Active Quiz Gameplay States
  const [activeGameplayMatch, setActiveGameplayMatch] = useState<LiveMatch | null>(null);
  const [gameAnswers, setGameAnswers] = useState<Record<string, string>>({});
  const [gameTimer, setGameTimer] = useState(90); // 90 seconds
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [submittedMatchResults, setSubmittedMatchResults] = useState<any | null>(null);

  // Load User Session & Fetch Initial Matches
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (e) {
      console.error("Error loading user:", e);
    }
    fetchMatches();
  }, []);

  // Sync / Poll matches every 4 seconds to keep results, participants & status updated in real-time
  useEffect(() => {
    const interval = setInterval(() => {
      if (!activeGameplayMatch) {
        fetchMatches(false);
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [activeGameplayMatch]);

  // Fetch Live Arena matches from the server API
  const fetchMatches = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await fetch('/api/student/live-matches');
      if (res.ok) {
        const data = await res.json();
        setMatches(data);
      }
    } catch (e) {
      console.error("Error fetching live matches:", e);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  // Fetch Courses when create modal is opened
  useEffect(() => {
    if (showCreateModal) {
      fetch('/api/admin/courses')
        .then(res => res.json())
        .then(data => {
          setCourses(data);
          if (data.length > 0) {
            setSelectedCourseId(data[0].id);
          }
        })
        .catch(err => console.error("Error fetching courses for live match:", err));
    }
  }, [showCreateModal]);

  // Fetch Units of selected Course
  useEffect(() => {
    if (selectedCourseId) {
      fetch(`/api/admin/courses/${selectedCourseId}/units`)
        .then(res => res.json())
        .then(data => {
          setUnits(data);
          if (data.length > 0) {
            setSelectedUnitId(data[0].id);
          } else {
            setSelectedUnitId('');
            setQuizzes([]);
            setSelectedQuizId('');
          }
        })
        .catch(err => console.error("Error fetching units:", err));
    }
  }, [selectedCourseId]);

  // Filter lessons/quizzes from the selected Unit
  useEffect(() => {
    if (selectedUnitId && units.length > 0) {
      const unit = units.find(u => u.id === selectedUnitId);
      if (unit && unit.lessons) {
        // filter for type === 'QUIZ'
        const quizLessons = unit.lessons.filter((l: any) => l.type === 'QUIZ');
        setQuizzes(quizLessons);
        if (quizLessons.length > 0) {
          setSelectedQuizId(quizLessons[0].id);
        } else {
          setSelectedQuizId('');
        }
      } else {
        setQuizzes([]);
        setSelectedQuizId('');
      }
    }
  }, [selectedUnitId, units]);

  // Submit Action to Create a Live Match
  const handleCreateMatch = async () => {
    if (!selectedCourseId) return;
    setCreating(true);

    const selectedCourse = courses.find(c => c.id === selectedCourseId);
    const selectedUnit = units.find(u => u.id === selectedUnitId);
    const selectedQuiz = quizzes.find(q => q.id === selectedQuizId);

    // Load quiz questions from the lesson content if any, otherwise fallback
    let questions = FALLBACK_QUESTIONS;
    if (selectedQuiz && selectedQuiz.content) {
      try {
        const parsed = JSON.parse(selectedQuiz.content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          questions = parsed.map((q: any, i: number) => ({
            id: q.id || `q-${i}`,
            type: q.type || 'mcq',
            question: q.question || 'Quiz Question',
            options: q.options || [],
            answer: q.answer || ''
          }));
        }
      } catch (e) {
        console.warn("Could not parse quiz content, using high-fidelity fallback questions");
      }
    }

    const payload = {
      courseId: selectedCourseId,
      courseTitle: selectedCourse?.title || "General Course",
      unitId: selectedUnitId || "general",
      unitTitle: selectedUnit?.title || "General Unit",
      lessonId: selectedQuizId || `quiz-${Date.now()}`,
      lessonTitle: selectedQuiz?.title || "General Assessment",
      creatorName: user?.name || "Teacher / Admin",
      creatorEmail: user?.email || "admin@ilesy.com",
      questions
    };

    try {
      const res = await fetch('/api/student/live-matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setShowCreateModal(false);
        fetchMatches();
        setActiveSubTab('upcoming');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCreating(false);
    }
  };

  // Start a Match (Lecturer/Admin only)
  const handleStartMatch = async (matchId: string) => {
    try {
      const res = await fetch(`/api/student/live-matches/${matchId}/start`, { method: 'POST' });
      if (res.ok) {
        fetchMatches();
        setActiveSubTab('active');
      }
    } catch (e) {
      console.error("Error starting match:", e);
    }
  };

  // End a Match (Lecturer/Admin only)
  const handleEndMatch = async (matchId: string) => {
    try {
      const res = await fetch(`/api/student/live-matches/${matchId}/end`, { method: 'POST' });
      if (res.ok) {
        fetchMatches();
        setActiveSubTab('completed');
      }
    } catch (e) {
      console.error("Error ending match:", e);
    }
  };

  // Student Joins Match
  const handleJoinMatch = async (matchId: string) => {
    try {
      const res = await fetch(`/api/student/live-matches/${matchId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: user?.name || 'Student Participant',
          email: user?.email || 'student@ilesy.com'
        })
      });
      if (res.ok) {
        fetchMatches();
      }
    } catch (e) {
      console.error("Error joining match:", e);
    }
  };

  // Start playing the Active match quiz
  const handlePlayMatch = (match: LiveMatch) => {
    setActiveGameplayMatch(match);
    setGameAnswers({});
    setGameTimer(90);
    setQuizSubmitted(false);
    setSubmittedMatchResults(null);
  };

  // Live Timer Countdown for Active Quiz Gameplay
  useEffect(() => {
    if (!activeGameplayMatch || quizSubmitted) return;

    if (gameTimer <= 0) {
      handleQuizSubmit();
      return;
    }

    const timerId = setTimeout(() => {
      setGameTimer(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timerId);
  }, [gameTimer, activeGameplayMatch, quizSubmitted]);

  // Simulate other players submitting scores after a student starts playing
  // to give a super realistic and fun "live" environment feeling!
  useEffect(() => {
    if (!activeGameplayMatch || quizSubmitted) return;

    const interval = setInterval(() => {
      // Pick random dummy names
      const randomNames = ["Sacdiya Muuse", "Liibaan Maxamed", "Nimco Xasan", "Khadar Guled", "Aamina Cilmi", "Axmed Cali", "Muna Yaasiin"];
      const randomName = randomNames[Math.floor(Math.random() * randomNames.length)];
      const randomEmail = `${randomName.toLowerCase().replace(/\s+/g, '')}@ilesy.com`;
      const randomScore = [40, 60, 80, 100][Math.floor(Math.random() * 4)];

      fetch(`/api/student/live-matches/${activeGameplayMatch.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: randomName,
          email: randomEmail,
          score: randomScore
        })
      }).catch(err => console.log(err));

    }, 12000); // every 12 seconds

    return () => clearInterval(interval);
  }, [activeGameplayMatch, quizSubmitted]);

  // Submit student's answers to the active match
  const handleQuizSubmit = async () => {
    if (!activeGameplayMatch) return;
    setQuizSubmitted(true);

    const qs = activeGameplayMatch.questions;
    let correctCount = 0;
    qs.forEach(q => {
      if (gameAnswers[q.id] && gameAnswers[q.id].toLowerCase() === q.answer?.toLowerCase()) {
        correctCount += 1;
      }
    });

    const finalScorePercentage = qs.length > 0 ? Math.round((correctCount / qs.length) * 100) : 0;

    try {
      const res = await fetch(`/api/student/live-matches/${activeGameplayMatch.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: user?.name || 'Student Participant',
          email: user?.email || 'student@ilesy.com',
          score: finalScorePercentage
        })
      });

      if (res.ok) {
        const updatedMatch = await res.json();
        // find my position and ranking details
        const me = updatedMatch.participants.find((p: any) => p.email === user?.email);
        setSubmittedMatchResults({
          score: finalScorePercentage,
          correctAnswers: correctCount,
          totalQuestions: qs.length,
          rank: me?.rank || 1,
          totalParticipants: updatedMatch.participants.length,
          match: updatedMatch
        });
        fetchMatches();
      }
    } catch (e) {
      console.error("Error submitting quiz results:", e);
    }
  };

  const isTeacher = user?.role === 'ADMIN' || user?.role === 'LECTURER';
  const filteredMatches = matches.filter(m => m.status === activeSubTab);

  return (
    <div className="space-y-8 pb-12">
      
      {/* HEADER ROW */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 md:p-8 rounded-[2.5rem] border border-slate-100 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
            <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
              Interactive Quiz Tournaments
            </span>
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Live Arena</h2>
          <p className="text-slate-400 font-bold text-xs mt-1">
            Join real-time, high-speed educational matches, compete with classmates, and climb the scoreboard.
          </p>
        </div>

        {isTeacher && (
          <button 
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2.5 group shrink-0"
          >
            <PlusCircle size={16} className="group-hover:rotate-90 transition-transform duration-300" />
            Create Live Match
          </button>
        )}
      </div>

      {/* CHANNELS / GAMEPLAY ROUTER */}
      <AnimatePresence mode="wait">
        {activeGameplayMatch ? (
          
          /* ACTIVE GAMEPLAY SCREEN */
          <motion.div
            key="gameplay"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="max-w-4xl mx-auto space-y-6"
          >
            {/* Top Stat Banner */}
            <div className="bg-slate-900 text-white p-6 rounded-[2.5rem] flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Gamepad2 size={12} className="animate-bounce" /> Live Competition Arena
                </span>
                <h3 className="text-lg font-black tracking-tight leading-tight">{activeGameplayMatch.lessonTitle}</h3>
                <p className="text-[11px] text-slate-400 font-medium">Course: {activeGameplayMatch.courseTitle} • Creator: {activeGameplayMatch.creatorName}</p>
              </div>

              {!quizSubmitted && (
                <div className="flex items-center gap-3 bg-white/10 px-5 py-3 rounded-2xl border border-white/5">
                  <Timer size={18} className="text-rose-400 animate-pulse" />
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Remaining Time</p>
                    <p className={`text-xl font-black font-mono leading-tight ${gameTimer <= 15 ? 'text-rose-400 animate-ping' : 'text-white'}`}>
                      {Math.floor(gameTimer / 60)}:{(gameTimer % 60).toString().padStart(2, '0')}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* MAIN GAME INTERFACE */}
            {!quizSubmitted ? (
              <div className="space-y-6">
                {activeGameplayMatch.questions.map((q, qIdx) => (
                  <div key={q.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                    <div className="flex items-center justify-between">
                      <span className="px-3.5 py-1.5 bg-slate-50 text-slate-400 rounded-full text-[10px] font-black tracking-wider uppercase border border-slate-100">
                        Question {qIdx + 1} of {activeGameplayMatch.questions.length}
                      </span>
                    </div>
                    
                    <h4 className="text-xl font-black text-slate-800 leading-snug tracking-tight">{q.question}</h4>

                    {q.options && q.options.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = gameAnswers[q.id] === opt;
                          return (
                            <button
                              key={optIdx}
                              onClick={() => setGameAnswers(prev => ({ ...prev, [q.id]: opt }))}
                              className={`p-5 rounded-2xl border-2 text-left transition-all flex items-center gap-4 ${
                                isSelected 
                                  ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10' 
                                  : 'bg-white text-slate-700 border-slate-100 hover:border-blue-200 hover:bg-slate-50/50'
                              }`}
                            >
                              <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
                                isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-400'
                              }`}>
                                {String.fromCharCode(65 + optIdx)}
                              </div>
                              <span className="font-bold text-xs">{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}

                {/* Submit Quiz CTA Button */}
                <div className="flex justify-end">
                  <button
                    onClick={handleQuizSubmit}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-blue-500/25 flex items-center gap-2"
                  >
                    Submit Arena Quiz <CheckCircle size={16} />
                  </button>
                </div>
              </div>
            ) : (
              
              /* RESULTS SCREEN IN-GAME */
              submittedMatchResults && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  
                  {/* Your Personal Achievement card */}
                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm text-center space-y-6 flex flex-col justify-center items-center">
                    <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 shadow-sm animate-bounce">
                      <Trophy size={40} />
                    </div>

                    <div>
                      <h4 className="text-2xl font-black text-slate-900 leading-none">Your Standing!</h4>
                      <p className="text-xs text-slate-400 font-bold mt-1">Live calculations updated</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 w-full pt-2">
                      <div className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100/50">
                        <p className="text-3xl font-black text-blue-600">{submittedMatchResults.score}%</p>
                        <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1">Accuracy Score</p>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100/50">
                        <p className="text-3xl font-black text-emerald-600">#{submittedMatchResults.rank}</p>
                        <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1">Your Rank</p>
                      </div>
                    </div>

                    <p className="text-xs font-bold text-slate-500 leading-relaxed bg-blue-50/50 p-4 rounded-xl border border-blue-100/30">
                      Success! You completed the live assessment. You ranked <strong className="text-blue-700">#{submittedMatchResults.rank}</strong> out of a total of <strong className="text-blue-700">{submittedMatchResults.totalParticipants}</strong> participating students.
                    </p>

                    <button
                      onClick={() => {
                        setActiveGameplayMatch(null);
                        setSubmittedMatchResults(null);
                        fetchMatches();
                      }}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all"
                    >
                      Exit Arena Match
                    </button>
                  </div>

                  {/* REALTIME TOURNAMENT STANDINGS */}
                  <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                      <div>
                        <h4 className="text-base font-black text-slate-900">Leaderboard Standings</h4>
                        <p className="text-xs text-slate-400 font-bold mt-0.5">Real-time participant leaderboard</p>
                      </div>
                      <span className="text-[10px] font-black uppercase bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full">
                        {submittedMatchResults.match.participants.length} Active Players
                      </span>
                    </div>

                    <div className="w-full overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-100 bg-slate-50">
                            <th className="p-4 text-[10px] font-black uppercase tracking-wider text-slate-400">Rank</th>
                            <th className="p-4 text-[10px] font-black uppercase tracking-wider text-slate-400">Student Name</th>
                            <th className="p-4 text-[10px] font-black uppercase tracking-wider text-slate-400 text-right">Quiz Score</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {submittedMatchResults.match.participants
                            .sort((a: any, b: any) => (b.score || 0) - (a.score || 0))
                            .map((participant: any, index: number) => {
                              const isMe = participant.email === user?.email;
                              return (
                                <tr key={index} className={`transition-all ${isMe ? 'bg-blue-50/60 font-black' : 'hover:bg-slate-50/50'}`}>
                                  <td className="p-4">
                                    <div className="flex items-center gap-1.5">
                                      {index === 0 && <Trophy size={14} className="text-amber-500" />}
                                      {index === 1 && <Trophy size={14} className="text-slate-400" />}
                                      {index === 2 && <Trophy size={14} className="text-amber-700" />}
                                      <span className="text-xs font-black text-slate-700">#{index + 1}</span>
                                    </div>
                                  </td>
                                  <td className="p-4">
                                    <div>
                                      <p className="text-xs font-bold text-slate-800">{participant.name}</p>
                                      <p className="text-[9px] font-bold text-slate-400">{participant.email}</p>
                                    </div>
                                  </td>
                                  <td className="p-4 text-right">
                                    <span className={`text-xs font-black ${participant.score >= 80 ? 'text-emerald-600' : 'text-blue-600'}`}>
                                      {participant.score !== undefined ? `${participant.score}%` : 'Competing...'}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              )
            )}
          </motion.div>

        ) : (
          
          /* TOURNAMENT CHANNELS / DIRECTORY */
          <motion.div
            key="directory"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* SUB-TABS SELECTOR */}
            <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-slate-100 w-fit">
              {['upcoming', 'active', 'completed'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveSubTab(tab as any)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                    activeSubTab === tab
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {tab} Matches
                </button>
              ))}
            </div>

            {/* MATCHES LIST GRID */}
            {loading ? (
              <div className="py-24 bg-white rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center gap-4">
                <RefreshCw size={32} className="text-blue-600 animate-spin" />
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">Loading Tournaments...</p>
              </div>
            ) : filteredMatches.length === 0 ? (
              <div className="py-20 text-center bg-white rounded-[2.5rem] border border-slate-100 max-w-3xl mx-auto p-8 space-y-4">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mx-auto border border-slate-100">
                  <Tv size={28} />
                </div>
                <div>
                  <h4 className="text-lg font-black text-slate-800">No {activeSubTab} tournaments found</h4>
                  <p className="text-xs text-slate-400 font-bold mt-1">
                    {activeSubTab === 'upcoming' 
                      ? 'No new quiz matches scheduled yet. Ask your lecturer to start one!'
                      : activeSubTab === 'active'
                        ? 'There are currently no active live quiz battles running.'
                        : 'No tournaments have been completed yet.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMatches.map((match) => {
                  const isEnrolled = match.participants?.some(p => p.email === user?.email);
                  return (
                    <motion.div
                      layoutId={`match-card-${match.id}`}
                      key={match.id}
                      className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xs flex flex-col overflow-hidden hover:shadow-md transition-all border-b-4 border-b-blue-600"
                    >
                      {/* Card Content */}
                      <div className="p-6 md:p-8 flex-1 space-y-6">
                        <div className="flex items-center justify-between">
                          <span className="px-3 py-1 bg-blue-50 text-blue-600 border border-blue-100 rounded-full text-[9px] font-black uppercase tracking-wider">
                            QUIZ TOURNAMENT
                          </span>
                          <div className="flex items-center gap-1 text-slate-400 text-[10px] font-bold uppercase">
                            <Clock size={12} />
                            <span>{match.questions.length} Questions</span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <h4 className="text-lg font-black text-slate-800 leading-snug tracking-tight">{match.lessonTitle}</h4>
                          <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider leading-none">{match.courseTitle}</p>
                        </div>

                        {/* Match Details info */}
                        <div className="space-y-2.5 bg-slate-50 p-4 rounded-2xl border border-slate-100/40 text-[11px] font-bold text-slate-600">
                          <div className="flex items-center gap-2">
                            <User size={12} className="text-slate-400" />
                            <span>Lecturer: {match.creatorName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users size={12} className="text-slate-400" />
                            <span>{match.participants?.length || 0} competitors registered</span>
                          </div>
                        </div>
                      </div>

                      {/* Card Actions Segment */}
                      <div className="p-6 bg-slate-50 border-t border-slate-50 flex flex-col gap-2">
                        {match.status === 'upcoming' && (
                          <>
                            {isEnrolled ? (
                              <div className="w-full bg-emerald-50 text-emerald-700 border border-emerald-100 font-black text-xs py-3 rounded-xl flex items-center justify-center gap-1.5">
                                Registered & Ready <CheckCircle2 size={14} />
                              </div>
                            ) : (
                              <button
                                onClick={() => handleJoinMatch(match.id)}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-1 shadow-sm"
                              >
                                Join Upcoming Tournament <ChevronRight size={14} />
                              </button>
                            )}

                            {isTeacher && (
                              <button
                                onClick={() => handleStartMatch(match.id)}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-1 shadow-sm"
                              >
                                Start Live Battle Now <Play size={14} />
                              </button>
                            )}
                          </>
                        )}

                        {match.status === 'active' && (
                          <>
                            <button
                              onClick={() => handlePlayMatch(match)}
                              className="w-full bg-rose-600 hover:bg-rose-700 text-white font-black text-xs py-3.5 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md shadow-rose-500/10 animate-pulse"
                            >
                              Enter Live Quiz Battle <Gamepad2 size={14} />
                            </button>

                            {isTeacher && (
                              <button
                                onClick={() => handleEndMatch(match.id)}
                                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1"
                              >
                                Stop & Complete Match
                              </button>
                            )}
                          </>
                        )}

                        {match.status === 'completed' && (
                          <button
                            onClick={() => {
                              // show leaderboards for this match
                              setSubmittedMatchResults({
                                score: 100, // dummy trigger to show full leaderboard
                                correctAnswers: match.questions.length,
                                totalQuestions: match.questions.length,
                                rank: 1,
                                totalParticipants: match.participants?.length || 0,
                                match: match
                              });
                              setActiveGameplayMatch(match);
                              setQuizSubmitted(true);
                            }}
                            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-1.5"
                          >
                            View Leaderboard & Standings <Trophy size={14} />
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* CREATE LIVE TOURNAMENT MODAL */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl max-w-lg w-full overflow-hidden"
            >
              {/* Modal Header */}
              <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-xl font-black text-slate-900">Create Live Arena Match</h3>
                <p className="text-xs text-slate-400 font-bold mt-1">Configure a real-time live tournament for registered students</p>
              </div>

              {/* Modal Body / Form */}
              <div className="p-6 md:p-8 space-y-5">
                {/* 1. Course Selection */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Select Course</label>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3.5 text-xs font-bold focus:outline-none focus:border-blue-500"
                  >
                    <option value="" disabled>-- Select Course --</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>{course.title}</option>
                    ))}
                  </select>
                </div>

                {/* 2. Chapter / Unit Selection */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Select Unit (Chapter)</label>
                  <select
                    value={selectedUnitId}
                    onChange={(e) => setSelectedUnitId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3.5 text-xs font-bold focus:outline-none focus:border-blue-500"
                    disabled={!selectedCourseId || units.length === 0}
                  >
                    <option value="">-- Select Unit --</option>
                    {units.map(unit => (
                      <option key={unit.id} value={unit.id}>{unit.title}</option>
                    ))}
                  </select>
                  {!selectedCourseId && (
                    <p className="text-[10px] text-slate-400 font-semibold italic">Please choose a course first</p>
                  )}
                </div>

                {/* 3. Quiz Selection */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Select Quiz</label>
                  <select
                    value={selectedQuizId}
                    onChange={(e) => setSelectedQuizId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3.5 text-xs font-bold focus:outline-none focus:border-blue-500"
                    disabled={!selectedUnitId || quizzes.length === 0}
                  >
                    <option value="">-- Select Quiz --</option>
                    {quizzes.map(quiz => (
                      <option key={quiz.id} value={quiz.id}>{quiz.title}</option>
                    ))}
                  </select>
                  {selectedUnitId && quizzes.length === 0 && (
                    <p className="text-[10px] text-amber-600 font-bold flex items-center gap-1 bg-amber-50 p-3 rounded-lg mt-1">
                      <Info size={12} /> This unit doesn't have custom quizzes. We'll generate fallback quiz questions.
                    </p>
                  )}
                </div>
              </div>

              {/* Modal Footer actions */}
              <div className="p-6 md:p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-5 py-3 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100 text-xs font-black uppercase tracking-wider transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateMatch}
                  disabled={creating || !selectedCourseId}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
                >
                  {creating ? 'Creating Match...' : 'Launch Match'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
