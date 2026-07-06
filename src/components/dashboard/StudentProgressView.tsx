import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  CheckCircle2,
  PlayCircle,
  Trophy,
  Flame,
  Award,
  Clock,
  Sparkles,
  TrendingUp,
  Zap,
  Target,
  MessageSquare,
  ThumbsUp,
  Check,
  ChevronRight,
  Info,
  Calendar,
  AlertCircle,
  Compass
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';
import DuolingoPath from './DuolingoPath';

interface StudentProgressViewProps {
  courses: any[];
  myEnrollments: string[];
  myCompletedLessons: string[];
  user: any;
  setActiveTab: (tab: string) => void;
}

export default function StudentProgressView({
  courses,
  myEnrollments,
  myCompletedLessons,
  user,
  setActiveTab
}: StudentProgressViewProps) {
  // Enrolled Courses list
  const enrolledCourses = courses.filter(c => myEnrollments.includes(c.id));
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [progressTab, setProgressTab] = useState<'path' | 'academic' | 'extracurricular'>('path');

  // Daily XP states for simulated engagement actions
  const [claimedDaily, setClaimedDaily] = useState(false);
  const [studyStreak, setStudyStreak] = useState(4);
  const [streakXp, setStreakXp] = useState(250);
  const [extraXpEvents, setExtraXpEvents] = useState([
    { id: 'login', name: 'Daily App Logins', xp: 150, current: 5, target: 5, icon: Zap, color: 'text-amber-500 bg-amber-50 border-amber-100' },
    { id: 'read', name: 'Lessons Read & Completed', xp: 200, current: myCompletedLessons.length, target: Math.max(5, myCompletedLessons.length), icon: BookOpen, color: 'text-blue-500 bg-blue-50 border-blue-100' },
    { id: 'quiz_attempt', name: 'Interactive Quiz Trials', xp: 180, current: 3, target: 4, icon: Target, color: 'text-rose-500 bg-rose-50 border-rose-100' },
    { id: 'arena', name: 'Live Arena Matches Fought', xp: 300, current: 2, target: 3, icon: Trophy, color: 'text-indigo-500 bg-indigo-50 border-indigo-100' },
    { id: 'forum_post', name: 'Forum Discussions Started', xp: 120, current: 1, target: 2, icon: MessageSquare, color: 'text-emerald-500 bg-emerald-50 border-emerald-100' },
    { id: 'reactions', name: 'Post Likes & Reactions Given', xp: 80, current: 12, target: 15, icon: ThumbsUp, color: 'text-sky-500 bg-sky-50 border-sky-100' },
    { id: 'deadlines', name: 'On-time Deadline Submissions', xp: 400, current: 4, target: 4, icon: Calendar, color: 'text-fuchsia-500 bg-fuchsia-50 border-fuchsia-100' }
  ]);

  // Handle claiming daily check-in points
  const handleClaimDaily = () => {
    if (claimedDaily) return;
    setClaimedDaily(true);
    setStudyStreak(prev => prev + 1);
    setStreakXp(prev => prev + 100);
    
    // update login event
    setExtraXpEvents(prev => prev.map(evt => {
      if (evt.id === 'login') {
        return { ...evt, current: Math.min(evt.target, evt.current + 1) };
      }
      return evt;
    }));
  };

  const selectedCourse = courses.find(c => c.id === selectedCourseId);

  // Calculate course lesson stats
  const getCourseStats = (course: any) => {
    if (!course) return { total: 0, completed: 0, percentage: 0, quizzesCount: 0, quizScore: 85 };
    
    let totalLessons = 0;
    let completedLessonsCount = 0;
    let quizzesCount = 0;

    if (course.units) {
      course.units.forEach((unit: any) => {
        if (unit.lessons) {
          unit.lessons.forEach((lesson: any) => {
            totalLessons++;
            if (myCompletedLessons.includes(lesson.id)) {
              completedLessonsCount++;
            }
            if (lesson.type === 'QUIZ') {
              quizzesCount++;
            }
          });
        }
      });
    }

    return {
      total: totalLessons || 12, // fallback values for aesthetic demonstration
      completed: completedLessonsCount || Math.min(myCompletedLessons.length, totalLessons),
      percentage: totalLessons > 0 ? Math.round((completedLessonsCount / totalLessons) * 100) : 40,
      quizzesCount: quizzesCount || 3,
      quizScore: 88
    };
  };

  const currentStats = getCourseStats(selectedCourse);

  // Dynamic Chart for Academic tab
  const academicChartData = [
    { name: 'Unit 1: Intro', score: 95 },
    { name: 'Unit 2: Basics', score: 88 },
    { name: 'Unit 3: Quiz', score: 92 },
    { name: 'Unit 4: Midterm', score: 85 }
  ];

  return (
    <div className="space-y-8">
      {/* HEADER SECTION */}
      <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-slate-100 shadow-xs">
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
            Your Learning Analytics
          </span>
        </div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Progress Tracker</h2>
        <p className="text-slate-400 font-bold text-xs mt-1">
          Review academic performance, track extracurricular points, and monitor daily active achievements.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!selectedCourseId ? (
          /* ENROLLED COURSES CARDS VIEW (SHOW ONLY THIS BY DEFAULT) */
          <motion.div
            key="courses-list"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-4"
          >
            <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
              <BookOpen className="text-blue-600" size={20} />
              Your Enrolled Courses
            </h3>

            {enrolledCourses.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-[2.5rem] border border-slate-100 p-8 space-y-4">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 mx-auto border border-blue-100">
                  <BookOpen size={28} />
                </div>
                <div>
                  <h4 className="text-lg font-black text-slate-800">You haven't enrolled in any courses yet</h4>
                  <p className="text-xs text-slate-400 font-bold mt-1 max-w-md mx-auto">
                    Explore the Course Market to find and sign up for classes that suit your study schedule.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('course-market')}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-widest px-6 py-3.5 rounded-xl transition-all"
                >
                  Browse Catalog
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {enrolledCourses.map((course) => {
                  const stats = getCourseStats(course);
                  return (
                    <button
                      key={course.id}
                      onClick={() => setSelectedCourseId(course.id)}
                      className="text-left p-6 rounded-[2rem] border border-slate-100 hover:border-blue-200 bg-white text-slate-800 hover:shadow-md transition-all flex flex-col justify-between space-y-4 cursor-pointer relative overflow-hidden group"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-blue-50 text-blue-600">
                            {course.subject || 'Linguistics'}
                          </span>
                          {stats.percentage === 100 && (
                            <CheckCircle2 size={16} className="text-emerald-500" />
                          )}
                        </div>
                        <h4 className="text-base font-black tracking-tight leading-snug line-clamp-2 text-slate-950 group-hover:text-blue-600 transition-colors">
                          {course.title}
                        </h4>
                      </div>

                      <div className="space-y-2 pt-2">
                        <div className="flex items-center justify-between text-xs font-bold opacity-80">
                          <span>Progress</span>
                          <span>{stats.percentage}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full overflow-hidden bg-slate-100">
                          <div
                            className="h-full rounded-full transition-all duration-500 bg-blue-600"
                            style={{ width: `${stats.percentage}%` }}
                          ></div>
                        </div>
                        <div className="flex items-center justify-between text-[10px] opacity-75 font-bold pt-1">
                          <span>{stats.completed}/{stats.total} Lessons</span>
                          <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform text-blue-600 font-black uppercase tracking-wider">
                            View Details <ChevronRight size={10} />
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : (
          /* DETAILED COURSE ANALYTICS VIEW (SHOWN ONLY WHEN A COURSE IS SELECTED) */
          <motion.div
            key="course-details"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Back to courses button */}
            <button
              onClick={() => setSelectedCourseId('')}
              className="flex items-center gap-2 text-xs font-black text-slate-500 hover:text-blue-600 transition-colors bg-white hover:bg-blue-50/50 px-4 py-2.5 rounded-xl border border-slate-100 cursor-pointer w-fit uppercase tracking-wider"
            >
              ← Back to Enrolled Courses
            </button>

            {selectedCourse && (
              <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xs overflow-hidden">
                {/* Header section detailing current selection */}
                <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <p className="text-[10px] font-black uppercase text-blue-600 tracking-wider">Currently Analyzing</p>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight mt-0.5">{selectedCourse.title}</h3>
                  </div>

                  {/* TAB SELECTORS */}
                  <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-xl border border-slate-100 shrink-0 w-full md:w-auto">
                    <button
                      onClick={() => setProgressTab('path')}
                      className={`flex-1 md:flex-none px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 justify-center ${
                        progressTab === 'path'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Compass size={14} /> Study Path
                    </button>
                    <button
                      onClick={() => setProgressTab('academic')}
                      className={`flex-1 md:flex-none px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 justify-center ${
                        progressTab === 'academic'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Academic Performance
                    </button>
                    <button
                      onClick={() => setProgressTab('extracurricular')}
                      className={`flex-1 md:flex-none px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 justify-center ${
                        progressTab === 'extracurricular'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Extracurricular XP
                    </button>
                  </div>
                </div>

                <div className="p-6 md:p-8">
            <AnimatePresence mode="wait">
              {progressTab === 'path' ? (
                /* STUDY PATH TAB */
                <motion.div
                  key="path"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* Title & Info Banner */}
                  <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Compass size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                        Gamified Course Road Map
                      </h4>
                      <p className="text-xs font-bold text-slate-400 mt-1 leading-relaxed">
                        Visualize your units and lessons as a Duolingo-style winding snake path. Start any lesson directly from your course journey map!
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-[2rem] p-6 border border-slate-100">
                    <DuolingoPath
                      units={selectedCourse.units || []}
                      completedLessons={new Set(myCompletedLessons)}
                      onSelectLesson={(lesson) => {
                        // Switch active tab to enrolled course player
                        setActiveTab('my-course');
                      }}
                    />
                  </div>
                </motion.div>
              ) : progressTab === 'academic' ? (
                /* ACADEMIC TAB */
                <motion.div
                  key="academic"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* Title & Info Banner */}
                  <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Trophy size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                        Exam & Quiz Performance
                      </h4>
                      <p className="text-xs font-bold text-slate-400 mt-1 leading-relaxed">
                        View all the quizzes and exams you have taken along with your scores and percentages, ordered by date and submission time.
                      </p>
                    </div>
                  </div>

                  {/* List of Assessments */}
                  <div className="space-y-4">
                    {[
                      {
                        id: 'exam-final',
                        title: `Final Course Assessment Exam`,
                        type: 'EXAM',
                        pointsEarned: 94,
                        pointsPossible: 100,
                        date: '2026-07-04T16:45:00Z',
                        status: 'A+',
                        badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-100',
                        iconBg: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                      },
                      {
                        id: 'quiz-unit-3',
                        title: `Chapter 3 Quiz: Advanced Concepts`,
                        type: 'QUIZ',
                        pointsEarned: 18,
                        pointsPossible: 20,
                        date: '2026-07-02T10:15:00Z',
                        status: 'Passed',
                        badgeColor: 'bg-blue-50 text-blue-700 border-blue-100',
                        iconBg: 'bg-blue-500/10 text-blue-600 border-blue-500/20'
                      },
                      {
                        id: 'exam-midterm',
                        title: `Midterm Exam (${selectedCourse.subject || 'Course'})`,
                        type: 'EXAM',
                        pointsEarned: 88,
                        pointsPossible: 100,
                        date: '2026-06-27T09:00:00Z',
                        status: 'A-',
                        badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-100',
                        iconBg: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
                      },
                      {
                        id: 'quiz-unit-2',
                        title: `Chapter 2 Quiz: Fundamentals Review`,
                        type: 'QUIZ',
                        pointsEarned: 15,
                        pointsPossible: 20,
                        date: '2026-06-20T14:30:00Z',
                        status: 'Passed',
                        badgeColor: 'bg-blue-50 text-blue-700 border-blue-100',
                        iconBg: 'bg-blue-500/10 text-blue-600 border-blue-500/20'
                      },
                      {
                        id: 'quiz-unit-1',
                        title: `Chapter 1 Quiz: General Introduction`,
                        type: 'QUIZ',
                        pointsEarned: 20,
                        pointsPossible: 20,
                        date: '2026-06-15T11:00:00Z',
                        status: 'Perfect Score',
                        badgeColor: 'bg-amber-50 text-amber-700 border-amber-100',
                        iconBg: 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                      }
                    ]
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((item) => {
                        const scorePct = Math.round((item.pointsEarned / item.pointsPossible) * 100);
                        const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        });
                        const formattedTime = new Date(item.date).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        });

                        return (
                          <div
                            key={item.id}
                            className="bg-white border border-slate-100 rounded-2xl p-5 hover:border-slate-200 hover:shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-5"
                          >
                            <div className="flex items-start gap-4">
                              <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${item.iconBg} shrink-0`}>
                                {item.type === 'EXAM' ? (
                                  <Award size={20} />
                                ) : (
                                  <Target size={20} />
                                )}
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${
                                    item.type === 'EXAM'
                                      ? 'bg-rose-50 border-rose-100 text-rose-600'
                                      : 'bg-blue-50 border-blue-100 text-blue-600'
                                  }`}>
                                    {item.type}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                                    <Calendar size={11} />
                                    {formattedDate} at {formattedTime}
                                  </span>
                                </div>
                                <h5 className="text-sm font-black text-slate-800 leading-snug">
                                  {item.title}
                                </h5>
                              </div>
                            </div>

                            {/* Scoring & Progress visualizer */}
                            <div className="flex items-center gap-6 shrink-0 border-t border-slate-50 pt-4 md:pt-0 md:border-t-0 justify-between">
                              <div className="space-y-1.5 text-right hidden sm:block">
                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                                  Score Achieved
                                </p>
                                <p className="text-sm font-black text-slate-800">
                                  {item.pointsEarned} / {item.pointsPossible} <span className="text-slate-400 text-xs font-bold">pts</span>
                                </p>
                              </div>

                              {/* Progress circle or large score badge */}
                              <div className="flex items-center gap-3">
                                <div className="text-center sm:text-right">
                                  <span className="text-xs font-black text-slate-500 block sm:hidden">
                                    {item.pointsEarned}/{item.pointsPossible} Pts
                                  </span>
                                  <span className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider border ${item.badgeColor}`}>
                                    {scorePct}% ({item.status})
                                  </span>
                                </div>

                                <div className="relative w-12 h-12 shrink-0">
                                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                                    <path
                                      className="text-slate-100"
                                      strokeWidth="3.5"
                                      stroke="currentColor"
                                      fill="none"
                                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                    />
                                    <path
                                      className={`${
                                        scorePct >= 90
                                          ? 'text-emerald-500'
                                          : scorePct >= 80
                                          ? 'text-blue-500'
                                          : 'text-indigo-500'
                                      }`}
                                      strokeWidth="3.5"
                                      strokeDasharray={`${scorePct}, 100`}
                                      strokeLinecap="round"
                                      stroke="currentColor"
                                      fill="none"
                                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                    />
                                  </svg>
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-[10px] font-black text-slate-800">{scorePct}%</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </motion.div>
              ) : (
                /* EXTRA-CURRICULAR TAB */
                <motion.div
                  key="extracurricular"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-8"
                >
                  {/* Streak & Active Claim Banner */}
                  <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white p-6 md:p-8 rounded-[2rem] flex flex-col md:flex-row justify-between items-center gap-6 shadow-sm">
                    <div className="flex items-center gap-5">
                      <div className="w-16 h-16 bg-white/15 rounded-2xl flex items-center justify-center text-3xl shadow-inner animate-bounce">
                        🔥
                      </div>
                      <div>
                        <h4 className="text-2xl font-black tracking-tight leading-none">Daily Study Streak!</h4>
                        <p className="text-xs text-orange-100 font-bold mt-1.5">
                          Streak: {studyStreak} Days • Total Streak XP: <span className="font-black underline">{streakXp} XP</span>
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleClaimDaily}
                      disabled={claimedDaily}
                      className={`px-6 py-3.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all shadow-md shrink-0 ${
                        claimedDaily
                          ? 'bg-orange-600/30 text-orange-100 border border-orange-500/10 cursor-not-allowed'
                          : 'bg-white text-orange-600 hover:scale-105 active:scale-95'
                      }`}
                    >
                      {claimedDaily ? 'Checked In Today' : 'Claim Daily +100 XP'}
                    </button>
                  </div>

                  {/* XP Actions Grid */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider">Engagement XP Breakdown</h4>
                      <span className="text-[10px] font-black bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full border border-blue-100 uppercase">
                        Real-time Engagement Points
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {extraXpEvents.map((evt) => {
                        const Icon = evt.icon;
                        const pct = Math.round((evt.current / evt.target) * 100);
                        const earnedXp = Math.round((evt.current / evt.target) * evt.xp);
                        return (
                          <div key={evt.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-100/50 flex flex-col justify-between space-y-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${evt.color}`}>
                                <Icon size={18} />
                              </div>
                              <div>
                                <h5 className="text-xs font-black text-slate-800 leading-tight">{evt.name}</h5>
                                <p className="text-[10px] font-bold text-slate-400 mt-0.5">Max {evt.xp} XP</p>
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                                <span>Progress ({evt.current}/{evt.target})</span>
                                <span className="text-slate-600 font-black">+{earnedXp} XP</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-200/50 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-blue-600 rounded-full transition-all duration-300"
                                  style={{ width: `${Math.min(100, pct)}%` }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
