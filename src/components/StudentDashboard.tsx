import { useState, useEffect, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Award,
  CheckCircle2,
  PlayCircle,
  Trophy,
  MessageSquare,
  Users,
  BarChart3,
  ArrowRight,
  LogOut,
  Menu,
  X,
  Search,
  Send,
  Sparkles,
  BookMarked,
  Clock,
  ChevronRight,
  User,
  PlusCircle,
  MessageCircle,
  TrendingUp,
  Flame,
  Volume2
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import StudentPreview from './dashboard/StudentPreview';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Core Data State
  const [courses, setCourses] = useState<any[]>([]);
  const [myEnrollments, setMyEnrollments] = useState<string[]>([]);
  const [myCompletedLessons, setMyCompletedLessons] = useState<string[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [forumPosts, setForumPosts] = useState<any[]>([]);
  const [liveMessages, setLiveMessages] = useState<any[]>([]);
  
  // Interactive UI State
  const [selectedCourse, setSelectedCourse] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedForumCategory, setSelectedForumCategory] = useState('All');
  const [activeForumPost, setActiveForumPost] = useState<any | null>(null);
  const [forumReplies, setForumReplies] = useState<any[]>([]);
  const [newReplyContent, setNewReplyContent] = useState('');
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostCategory, setNewPostCategory] = useState('General');
  const [liveMsgInput, setLiveMsgInput] = useState('');
  
  // Loading & Error feedback
  const [loading, setLoading] = useState(true);

  // Authentication & Initial Load
  useEffect(() => {
    const loggedInUser = localStorage.getItem('user');
    if (!loggedInUser) {
      navigate('/login');
      return;
    }
    const parsedUser = JSON.parse(loggedInUser);
    setUser(parsedUser);
    
    // Auto collapse sidebar on small mobile
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, []);

  // Fetch all datasets once user is verified
  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      // 1. Fetch all courses
      const coursesRes = await fetch('/api/admin/courses');
      const coursesData = await coursesRes.ok ? await coursesRes.json() : [];
      setCourses(coursesData);

      // 2. Fetch my enrollments
      const enrollRes = await fetch(`/api/student/enrollments?email=${encodeURIComponent(user.email)}`);
      const enrollData = await enrollRes.ok ? await enrollRes.json() : [];
      setMyEnrollments(enrollData);

      // 3. Fetch completed lessons
      const progressRes = await fetch(`/api/student/progress?email=${encodeURIComponent(user.email)}`);
      const progressData = await progressRes.ok ? await progressRes.json() : [];
      setMyCompletedLessons(progressData);

      // 4. Fetch Leaderboard
      const leaderRes = await fetch('/api/student/leaderboard');
      const leaderData = await leaderRes.ok ? await leaderRes.json() : [];
      setLeaderboard(leaderData);

      // 5. Fetch Forum Posts
      const forumRes = await fetch('/api/student/forum');
      const forumData = await forumRes.ok ? await forumRes.json() : [];
      setForumPosts(forumData);

      // 6. Fetch Live Arena Messages
      const liveRes = await fetch('/api/student/live-arena');
      const liveData = await liveRes.ok ? await liveRes.json() : [];
      setLiveMessages(liveData);

    } catch (e) {
      console.error("Error loading Student Portal data:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  // Course Enrollment Trigger
  const handleEnroll = async (courseId: string) => {
    if (!user) return;
    try {
      const res = await fetch('/api/student/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, courseId })
      });
      if (res.ok) {
        setMyEnrollments(prev => [...prev, courseId]);
        // Visual feedback
        const enrolledCourse = courses.find(c => c.id === courseId);
        if (enrolledCourse) {
          alert(`Successfully Enrolled in "${enrolledCourse.title}"! You can now start studying.`);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Handle post replies toggle and load
  const loadForumReplies = async (postId: string) => {
    try {
      const res = await fetch(`/api/student/forum/${postId}/replies`);
      if (res.ok) {
        const data = await res.json();
        setForumReplies(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectForumPost = (post: any) => {
    setActiveForumPost(post);
    loadForumReplies(post.id);
  };

  const handleCreateForumPost = async (e: FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    try {
      const res = await fetch('/api/student/forum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newPostTitle,
          content: newPostContent,
          category: newPostCategory,
          authorName: user.name || user.email.split('@')[0],
          authorEmail: user.email
        })
      });

      if (res.ok) {
        const newPost = await res.json();
        setForumPosts(prev => [newPost, ...prev]);
        setNewPostTitle('');
        setNewPostContent('');
        setIsCreatingPost(false);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePostReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!newReplyContent.trim() || !activeForumPost) return;

    try {
      const res = await fetch(`/api/student/forum/${activeForumPost.id}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newReplyContent,
          authorName: user.name || user.email.split('@')[0],
          authorEmail: user.email
        })
      });

      if (res.ok) {
        const reply = await res.json();
        setForumReplies(prev => [...prev, reply]);
        setNewReplyContent('');
        // Update local replies count on main post list
        setForumPosts(prev => prev.map(p => p.id === activeForumPost.id ? { ...p, repliesCount: (p.repliesCount || 0) + 1 } : p));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendLiveMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!liveMsgInput.trim()) return;

    try {
      const res = await fetch('/api/student/live-arena', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: liveMsgInput,
          username: user.name || user.email.split('@')[0],
          email: user.email
        })
      });

      if (res.ok) {
        const newMsg = await res.json();
        setLiveMessages(prev => [...prev, newMsg]);
        setLiveMsgInput('');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Compute stats for overview & progress charts
  const totalCourses = courses.length;
  const enrolledCourses = courses.filter(c => myEnrollments.includes(c.id));
  const completedLessonsCount = myCompletedLessons.length;
  
  // Recharts Progress Mockup Data based on actual progress
  const chartData = [
    { name: 'Mon', Completed: Math.min(completedLessonsCount, 1) },
    { name: 'Tue', Completed: Math.max(0, Math.min(completedLessonsCount - 1, 1)) },
    { name: 'Wed', Completed: Math.max(0, Math.min(completedLessonsCount - 2, 2)) },
    { name: 'Thu', Completed: Math.max(0, Math.min(completedLessonsCount - 3, 2)) },
    { name: 'Fri', Completed: Math.max(0, Math.min(completedLessonsCount - 1, 3)) },
    { name: 'Sat', Completed: completedLessonsCount },
    { name: 'Sun', Completed: completedLessonsCount }
  ];

  // Menu bar navigation styling helpers
  const sidebarItems = [
    { id: 'overview', name: 'Overview', icon: BookMarked },
    { id: 'my-course', name: 'My Course', icon: PlayCircle },
    { id: 'course-market', name: 'Course Market', icon: BookOpen },
    { id: 'progress', name: 'Progress', icon: BarChart3 },
    { id: 'leaderboard', name: 'Leaderboard', icon: Trophy },
    { id: 'live-arena', name: 'Live Arena', icon: Volume2 },
    { id: 'school-forum', name: 'School Forum', icon: Users },
  ];

  if (!user) {
    return <div className="p-8 text-center text-slate-500 font-bold">Checking user account credentials...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-800">
      
      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-100 flex flex-col transform transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* Logo Section */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
              I
            </div>
            <div>
              <span className="text-xl font-black text-slate-900 tracking-tight block">Ileys Student</span>
              <span className="text-[10px] font-black tracking-widest text-blue-500 uppercase">PORTAL PRO</span>
            </div>
          </Link>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl">
            <X size={18} />
          </button>
        </div>

        {/* User Card */}
        <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 font-black">
            {user.name ? user.name.charAt(0).toUpperCase() : 'S'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-black text-slate-800 truncate leading-tight">{user.name || "Student Portal"}</p>
            <p className="text-xs font-semibold text-slate-400 truncate mt-0.5">{user.email}</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {sidebarItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSelectedCourse(null);
                  setActiveForumPost(null);
                  setIsCreatingPost(false);
                  if (window.innerWidth < 1024) setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3.5 px-4.5 py-3.5 rounded-2xl font-bold text-sm transition-all duration-200 ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20 font-black' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400'} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout Section */}
        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4.5 py-3.5 rounded-2xl font-bold text-sm text-rose-500 hover:bg-rose-50 transition-all duration-200"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        
        {/* TOP NAVBAR */}
        <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-6 lg:px-8 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-2xl border border-slate-100"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">
                {sidebarItems.find(i => i.id === activeTab)?.name}
              </h1>
              <p className="text-xs font-bold text-slate-400 hidden sm:block">Welcome to the Ileys Academy student dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Status Pill */}
            <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full px-4 py-1.5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] font-black uppercase tracking-wider">Database Connected</span>
            </div>
            {/* Direct Admin access */}
            {user.role === 'ADMIN' && (
              <Link to="/admin-dashboard" className="text-xs font-black text-blue-600 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-xl transition-all">
                Admin Dashboard
              </Link>
            )}
          </div>
        </header>

        {/* SCROLLABLE MAIN BODY */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {loading ? (
            <div className="h-96 flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm font-bold text-slate-500">Loading student data...</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              
              {/* --- OVERVIEW TAB --- */}
              {activeTab === 'overview' && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-8"
                >
                  {/* Hero Welcoming Banner */}
                  <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 rounded-[2.5rem] p-8 lg:p-10 text-white relative overflow-hidden shadow-xl shadow-blue-500/10">
                    <div className="absolute right-0 bottom-0 top-0 opacity-10 w-1/2 pointer-events-none">
                      <Sparkles className="w-full h-full scale-120 rotate-12" />
                    </div>
                    <div className="relative z-10 max-w-2xl space-y-4">
                      <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-widest text-blue-100">
                        <Flame size={14} className="text-amber-400" /> Daily Learning Streak: 3 Days
                      </div>
                      <h2 className="text-3xl lg:text-4xl font-black tracking-tight leading-none">
                        Hello, {user.name || 'Student'}! 👋
                      </h2>
                      <p className="text-blue-100 font-medium text-base leading-relaxed">
                        Today is a great day to learn. You are enrolled in <span className="font-black text-white">{myEnrollments.length} courses</span>, and you have completed <span className="font-black text-white">{completedLessonsCount} exercises</span>. Keep up the great work!
                      </p>
                      <button 
                        onClick={() => setActiveTab('my-course')}
                        className="bg-white text-blue-700 font-black px-6 py-3 rounded-2xl hover:bg-slate-50 transition-all flex items-center gap-2 text-sm shadow-md"
                      >
                        Continue Next Lesson <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Quick Stat Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-4.5 shadow-sm">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <PlayCircle size={24} />
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Enrolled Courses</p>
                        <p className="text-2xl font-black text-slate-900 mt-0.5">{enrolledCourses.length}</p>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-4.5 shadow-sm">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 size={24} />
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Completed Lessons</p>
                        <p className="text-2xl font-black text-slate-900 mt-0.5">{completedLessonsCount}</p>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-4.5 shadow-sm">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <Users size={24} />
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Total Available Courses</p>
                        <p className="text-2xl font-black text-slate-900 mt-0.5">{totalCourses}</p>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-4.5 shadow-sm">
                      <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Trophy size={24} />
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Your Points</p>
                        <p className="text-2xl font-black text-slate-900 mt-0.5">
                          {completedLessonsCount * 15 + 100} PTS
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Two Column Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Continued Education Panel */}
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm lg:col-span-2 space-y-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-black text-slate-900">My Courses</h3>
                        <button onClick={() => setActiveTab('my-course')} className="text-xs font-black text-blue-600 flex items-center gap-1 hover:underline">
                          View All <ChevronRight size={14} />
                        </button>
                      </div>

                      {enrolledCourses.length === 0 ? (
                        <div className="text-center py-10 space-y-4">
                          <p className="text-slate-400 font-bold text-sm">You are not enrolled in any courses yet.</p>
                          <button 
                            onClick={() => setActiveTab('course-market')}
                            className="bg-blue-600 text-white font-black text-xs px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-all inline-flex items-center gap-1.5"
                          >
                            Explore Course Catalog
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {enrolledCourses.slice(0, 2).map(course => (
                            <div key={course.id} className="bg-slate-50 border border-slate-100 rounded-2xl p-5 hover:shadow-md transition-all flex flex-col justify-between space-y-4">
                              <div>
                                <span className="text-[9px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
                                  {course.category || 'Education'}
                                </span>
                                <h4 className="text-base font-black text-slate-800 tracking-tight mt-2.5 leading-tight">{course.title}</h4>
                                <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{course.description || 'Learn all lessons in one comprehensive course.'}</p>
                              </div>
                              <button 
                                onClick={() => setSelectedCourse(course)}
                                className="w-full bg-white hover:bg-blue-600 hover:text-white text-blue-600 border border-slate-100 hover:border-blue-600 text-xs font-black py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5"
                              >
                                Start Learning <PlayCircle size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* AI Tip / Daily English Motivation */}
                      <div className="bg-gradient-to-r from-amber-50 to-amber-100/50 border border-amber-200/50 p-6 rounded-2xl flex items-start gap-4">
                        <div className="bg-amber-100 text-amber-800 p-2.5 rounded-xl">
                          <Sparkles size={18} />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-amber-900">AI Study Tip of the Day:</h4>
                          <p className="text-xs text-amber-800 font-bold mt-1 leading-relaxed">
                            "Knowledge is light, and consistent learning is your path to success. Try to complete at least one lesson today to earn more points."
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Simple Leaderboard Standing Widget */}
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm space-y-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-black text-slate-900">Leaderboard</h3>
                        <Trophy size={18} className="text-amber-500" />
                      </div>

                      <div className="space-y-3.5">
                        {leaderboard.slice(0, 4).map((stud, idx) => (
                          <div key={stud.id || idx} className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                            <div className="flex items-center gap-3">
                              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                                idx === 0 ? 'bg-amber-100 text-amber-800' :
                                idx === 1 ? 'bg-slate-200 text-slate-700' :
                                idx === 2 ? 'bg-amber-50 text-amber-700' :
                                'bg-slate-100 text-slate-400'
                              }`}>
                                {idx + 1}
                              </span>
                              <span className="text-xs font-black text-slate-700">{stud.name}</span>
                            </div>
                            <span className="text-xs font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">
                              {stud.points} pts
                            </span>
                          </div>
                        ))}
                      </div>

                      <button 
                        onClick={() => setActiveTab('leaderboard')}
                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-1.5"
                      >
                        View Full Leaderboard <ArrowRight size={14} />
                      </button>
                    </div>

                  </div>
                </motion.div>
              )}


              {/* --- MY COURSE TAB --- */}
              {activeTab === 'my-course' && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="space-y-6"
                >
                  {selectedCourse ? (
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden p-6">
                      <StudentPreview 
                        course={selectedCourse} 
                        onBack={() => {
                          setSelectedCourse(null);
                          fetchAllData(); // refresh progress counts on close
                        }} 
                      />
                    </div>
                  ) : (
                    <div>
                      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <h3 className="text-2xl font-black text-slate-900 tracking-tight">My Learning Canvas</h3>
                          <p className="text-xs font-bold text-slate-400 mt-0.5">Track and study your enrolled courses here.</p>
                        </div>
                        {enrolledCourses.length > 0 && (
                          <div className="text-xs font-black bg-blue-50 text-blue-600 px-4 py-2 rounded-xl">
                            {enrolledCourses.length} Active Courses
                          </div>
                        )}
                      </div>

                      {enrolledCourses.length === 0 ? (
                        <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 space-y-4 max-w-xl mx-auto shadow-sm">
                          <PlayCircle size={64} className="text-blue-100 mx-auto" />
                          <h4 className="text-xl font-black text-slate-800">No courses enrolled yet</h4>
                          <p className="text-slate-400 text-sm leading-relaxed">
                            Are you ready to start learning? Visit the course catalog to enroll in free or paid courses.
                          </p>
                          <button 
                            onClick={() => setActiveTab('course-market')}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs px-6 py-3 rounded-xl transition-all"
                          >
                            Explore Course Market
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {enrolledCourses.map(course => (
                            <div key={course.id} className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden hover:shadow-lg transition-all flex flex-col justify-between">
                              <div className="p-6 space-y-4">
                                <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
                                  {course.category || "General"}
                                </span>
                                <h4 className="text-xl font-black text-slate-800 leading-snug tracking-tight pt-2">{course.title}</h4>
                                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">{course.description || "A comprehensive course designed for everyone."}</p>
                              </div>
                              <div className="p-6 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
                                <span className="text-xs font-black text-slate-500">All Modules</span>
                                <button 
                                  onClick={() => setSelectedCourse(course)}
                                  className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1"
                                >
                                  Study Now <ChevronRight size={14} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}


              {/* --- COURSE MARKET TAB --- */}
              {activeTab === 'course-market' && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="space-y-6"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 tracking-tight">Course Catalog</h3>
                      <p className="text-xs font-bold text-slate-400 mt-0.5">Select and enroll in courses you are interested in learning today.</p>
                    </div>

                    {/* Search Field */}
                    <div className="relative w-full md:w-80">
                      <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Search courses..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white border border-slate-100 pl-10 pr-4 py-2.5 rounded-xl text-xs font-bold focus:outline-none focus:border-blue-500 shadow-sm"
                      />
                    </div>
                  </div>

                  {courses.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-3xl border border-slate-100">
                      <p className="text-slate-400 font-bold text-sm">No courses are currently available in the database.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {courses
                        .filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()))
                        .map(course => {
                          const isEnrolled = myEnrollments.includes(course.id);
                          return (
                            <div key={course.id} className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden hover:shadow-lg transition-all flex flex-col justify-between">
                              <div className="p-6 space-y-4">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
                                    {course.category || "General"}
                                  </span>
                                  <span className="text-xs font-black text-slate-900 bg-slate-100 px-2 py-1 rounded-lg">
                                    {course.isPaid ? `$${course.price || 0}` : 'FREE'}
                                  </span>
                                </div>
                                <h4 className="text-xl font-black text-slate-800 leading-snug tracking-tight pt-2">{course.title}</h4>
                                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">{course.description || "A comprehensive course designed for everyone."}</p>
                              </div>
                              <div className="p-6 bg-slate-50/50 border-t border-slate-50">
                                {isEnrolled ? (
                                  <button 
                                    onClick={() => {
                                      setActiveTab('my-course');
                                      setSelectedCourse(course);
                                    }}
                                    className="w-full bg-emerald-50 text-emerald-700 border border-emerald-100 font-black text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-1.5"
                                  >
                                    Enrolled (Continue Learning) <PlayCircle size={14} />
                                  </button>
                                ) : (
                                  <button 
                                    onClick={() => handleEnroll(course.id)}
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-1"
                                  >
                                    Enroll Now <ChevronRight size={14} />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </motion.div>
              )}


              {/* --- PROGRESS TAB --- */}
              {activeTab === 'progress' && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="space-y-8"
                >
                  <div className="mb-4">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Learning Analytics</h3>
                    <p className="text-xs font-bold text-slate-400 mt-0.5">Analytics and charts displaying your study progress and completed lessons</p>
                  </div>

                  {/* Top Stats Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between h-40">
                      <div className="flex items-center justify-between text-blue-600">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-400">Total Exercises</span>
                        <CheckCircle2 size={20} />
                      </div>
                      <div>
                        <p className="text-3xl font-black text-slate-950">{completedLessonsCount}</p>
                        <p className="text-xs font-bold text-slate-400 mt-1">Completed Lessons & Quizzes</p>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between h-40">
                      <div className="flex items-center justify-between text-indigo-600">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-400">Active Study Streak</span>
                        <Flame size={20} className="text-orange-500" />
                      </div>
                      <div>
                        <p className="text-3xl font-black text-slate-950">3 Days</p>
                        <p className="text-xs font-bold text-slate-400 mt-1">Consecutive days you have studied</p>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between h-40">
                      <div className="flex items-center justify-between text-emerald-600">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-400">Quiz Pass Rate</span>
                        <TrendingUp size={20} />
                      </div>
                      <div>
                        <p className="text-3xl font-black text-slate-950">88%</p>
                        <p className="text-xs font-bold text-slate-400 mt-1">Quiz accuracy rate</p>
                      </div>
                    </div>
                  </div>

                  {/* Recharts Area Graph */}
                  <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                    <h4 className="text-lg font-black text-slate-900">Activity Trend (Completed Lessons by Day)</h4>
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} fontWeight="bold" />
                          <YAxis stroke="#94a3b8" fontSize={11} fontWeight="bold" />
                          <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                          <Area type="monotone" dataKey="Completed" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorCompleted)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Unlocked Achievements */}
                  <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                    <h4 className="text-lg font-black text-slate-900">Achievements & Badges</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-black">
                          🏅
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-800">First Steps</p>
                          <p className="text-xs font-semibold text-slate-400 mt-0.5">Completed your first lesson</p>
                        </div>
                      </div>

                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center gap-4 opacity-75">
                        <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center font-black">
                          🚀
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-800">Knowledge Seeker</p>
                          <p className="text-xs font-semibold text-slate-400 mt-0.5">Enroll 3 active courses in market</p>
                        </div>
                      </div>

                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center gap-4 opacity-50">
                        <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-800 flex items-center justify-center font-black">
                          🔥
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-800">Unstoppable Streak</p>
                          <p className="text-xs font-semibold text-slate-400 mt-0.5">Study for 7 consecutive days</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}


              {/* --- LEADERBOARD TAB --- */}
              {activeTab === 'leaderboard' && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="space-y-8"
                >
                  <div className="mb-4">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Top Achievers</h3>
                    <p className="text-xs font-bold text-slate-400 mt-0.5">Ranks calculated dynamically based on lessons completed, quiz points, and active forum engagement.</p>
                  </div>

                  {/* Dynamic Top 3 Podium */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                    {/* Rank 2 */}
                    {leaderboard[1] && (
                      <div className="bg-white border border-slate-100 rounded-[2.2rem] p-6 shadow-sm flex flex-col items-center justify-center space-y-4 md:order-1 order-2">
                        <div className="relative">
                          <div className="w-16 h-16 rounded-full bg-slate-200 text-slate-800 font-black flex items-center justify-center text-xl border-4 border-slate-100 shadow-md">
                            {leaderboard[1].name.charAt(0).toUpperCase()}
                          </div>
                          <span className="absolute -top-2 -right-2 bg-slate-400 text-white w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border-2 border-white">
                            2
                          </span>
                        </div>
                        <div>
                          <h4 className="text-base font-black text-slate-800">{leaderboard[1].name}</h4>
                          <p className="text-xs text-slate-400 mt-0.5">{leaderboard[1].email}</p>
                        </div>
                        <span className="bg-slate-100 text-slate-700 font-black text-xs px-3.5 py-1.5 rounded-full">
                          {leaderboard[1].points} Points
                        </span>
                      </div>
                    )}

                    {/* Rank 1 */}
                    {leaderboard[0] && (
                      <div className="bg-white border-2 border-amber-300 rounded-[2.5rem] p-8 shadow-md flex flex-col items-center justify-center space-y-4 md:order-2 order-1 transform scale-105 relative overflow-hidden">
                        <div className="absolute top-0 right-0 bg-amber-400 text-white text-[9px] font-black uppercase px-4 py-1 rounded-bl-2xl tracking-widest">
                          CHAMPION
                        </div>
                        <div className="relative">
                          <div className="w-20 h-20 rounded-full bg-amber-100 text-amber-800 font-black flex items-center justify-center text-2xl border-4 border-amber-300 shadow-md">
                            {leaderboard[0].name.charAt(0).toUpperCase()}
                          </div>
                          <span className="absolute -top-2 -right-2 bg-amber-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-black border-2 border-white animate-bounce">
                            1
                          </span>
                        </div>
                        <div>
                          <h4 className="text-lg font-black text-slate-900 flex items-center gap-1.5">
                            {leaderboard[0].name} <Sparkles size={16} className="text-amber-500" />
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5">{leaderboard[0].email}</p>
                        </div>
                        <span className="bg-amber-100 text-amber-800 font-black text-sm px-5 py-2 rounded-full">
                          {leaderboard[0].points} Points
                        </span>
                      </div>
                    )}

                    {/* Rank 3 */}
                    {leaderboard[2] && (
                      <div className="bg-white border border-slate-100 rounded-[2.2rem] p-6 shadow-sm flex flex-col items-center justify-center space-y-4 md:order-3 order-3">
                        <div className="relative">
                          <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-800 font-black flex items-center justify-center text-xl border-4 border-amber-50 shadow-md">
                            {leaderboard[2].name.charAt(0).toUpperCase()}
                          </div>
                          <span className="absolute -top-2 -right-2 bg-amber-700 text-white w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border-2 border-white">
                            3
                          </span>
                        </div>
                        <div>
                          <h4 className="text-base font-black text-slate-800">{leaderboard[2].name}</h4>
                          <p className="text-xs text-slate-400 mt-0.5">{leaderboard[2].email}</p>
                        </div>
                        <span className="bg-amber-50 text-amber-800 font-black text-xs px-3.5 py-1.5 rounded-full">
                          {leaderboard[2].points} Points
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Leaderboard Table List */}
                  <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                      <h4 className="text-base font-black text-slate-900">Leaderboard Standings</h4>
                      <span className="text-xs font-bold text-slate-400">Registered Students</span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-50 text-[10px] font-black uppercase text-slate-400 bg-slate-50/50">
                            <th className="p-5 w-20 text-center">Rank</th>
                            <th className="p-5">Name & Email</th>
                            <th className="p-5 text-center">Exercises Finished</th>
                            <th className="p-5 text-right pr-8">Total Score</th>
                          </tr>
                        </thead>
                        <tbody>
                          {leaderboard.map((item, index) => (
                            <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                              <td className="p-5 text-center font-black text-slate-600">
                                #{index + 1}
                              </td>
                              <td className="p-5">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 font-black text-xs flex items-center justify-center">
                                    {item.name.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <p className="text-xs font-black text-slate-800">{item.name}</p>
                                    <p className="text-[10px] font-bold text-slate-400 mt-0.5">{item.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="p-5 text-center text-xs font-black text-slate-700">
                                {item.completedLessons}
                              </td>
                              <td className="p-5 text-right font-black text-blue-600 pr-8 text-sm">
                                {item.points} PTS
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}


              {/* --- LIVE ARENA TAB --- */}
              {activeTab === 'live-arena' && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="space-y-6"
                >
                  <div className="mb-4">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Live Arena</h3>
                    <p className="text-xs font-bold text-slate-400 mt-0.5">Chat with other students and teachers in real-time, and join educational discussions.</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Active Live Video Simulation / Presentation */}
                    <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm lg:col-span-2 space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping"></span>
                          <span className="text-[10px] font-black uppercase tracking-widest text-rose-600 bg-rose-50 px-2.5 py-1 rounded-md">
                            Live Educational Session
                          </span>
                        </div>
                        <span className="text-xs font-bold text-slate-400">Class: English grammar masterclass</span>
                      </div>

                      {/* Interactive Video Cover Placeholder with play controls */}
                      <div className="aspect-video bg-slate-950 rounded-3xl overflow-hidden relative group flex flex-col items-center justify-center p-8">
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
                        
                        <div className="relative z-20 text-center space-y-3.5 max-w-md">
                          <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center mx-auto shadow-xl group-hover:scale-110 transition-transform cursor-pointer">
                            <PlayCircle size={36} />
                          </div>
                          <h4 className="text-lg font-black text-white leading-tight">Principles of English Grammar (Live)</h4>
                          <p className="text-xs text-slate-300">Live stream webinar has started. Join chat on the sidebar to interact with Teacher Farah.</p>
                        </div>
                      </div>

                      {/* Quick Q&A tips */}
                      <div className="bg-blue-50/50 border border-blue-100 p-5 rounded-2xl flex items-center gap-3.5">
                        <Volume2 className="text-blue-600" size={24} />
                        <p className="text-xs font-bold text-blue-800 leading-relaxed">
                          Please ensure your microphone is muted when not speaking. You can write your questions directly in the live chat on the right.
                        </p>
                      </div>
                    </div>

                    {/* Chat Room Module */}
                    <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col h-[500px]">
                      <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-black text-slate-800">Arena Chatbox</h4>
                          <p className="text-[10px] font-bold text-emerald-600">Active now</p>
                        </div>
                        <span className="text-[10px] font-black uppercase bg-blue-100 text-blue-700 px-2 py-1 rounded-md">
                          {liveMessages.length} msg
                        </span>
                      </div>

                      {/* Live Messages Body */}
                      <div className="flex-1 overflow-y-auto p-5 space-y-4">
                        {liveMessages.map((msg, idx) => {
                          const isMe = msg.email === user.email;
                          return (
                            <div key={msg.id || idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1 mb-0.5">
                                {msg.username}
                              </span>
                              <div className={`p-3.5 rounded-2xl max-w-[85%] text-xs font-bold leading-relaxed ${
                                isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-700 rounded-tl-none'
                              }`}>
                                {msg.text}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Send Message Form */}
                      <form onSubmit={handleSendLiveMessage} className="p-4 border-t border-slate-100 bg-white flex items-center gap-2">
                        <input 
                          type="text"
                          placeholder="Type your message..."
                          value={liveMsgInput}
                          onChange={(e) => setLiveMsgInput(e.target.value)}
                          className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-bold focus:outline-none focus:border-blue-500"
                        />
                        <button 
                          type="submit"
                          className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition-all shadow-md"
                        >
                          <Send size={14} />
                        </button>
                      </form>
                    </div>

                  </div>
                </motion.div>
              )}


              {/* --- SCHOOL FORUM TAB --- */}
              {activeTab === 'school-forum' && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="space-y-6"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 tracking-tight">School Forum</h3>
                      <p className="text-xs font-bold text-slate-400 mt-0.5">Share questions or ideas with classmates and instructors.</p>
                    </div>

                    {!isCreatingPost && !activeForumPost && (
                      <button 
                        onClick={() => setIsCreatingPost(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-blue-500/10"
                      >
                        <PlusCircle size={16} /> Create New Thread
                      </button>
                    )}
                  </div>

                  {/* CREATE THREAD FORM */}
                  {isCreatingPost && (
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm space-y-6 max-w-2xl">
                      <div className="flex items-center justify-between">
                        <h4 className="text-lg font-black text-slate-900">Create a New Discussion</h4>
                        <button onClick={() => setIsCreatingPost(false)} className="text-slate-400 hover:text-slate-600">
                          <X size={18} />
                        </button>
                      </div>

                      <form onSubmit={handleCreateForumPost} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5">Category</label>
                          <select 
                            value={newPostCategory}
                            onChange={(e) => setNewPostCategory(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-100 p-3 rounded-xl text-xs font-bold"
                          >
                            <option value="General">General Questions</option>
                            <option value="Languages">Languages & English</option>
                            <option value="Announcements">Announcements</option>
                            <option value="Homework">Homework & Exams</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5">Thread Title</label>
                          <input 
                            type="text"
                            placeholder="e.g. Tips on learning English vocabulary..."
                            value={newPostTitle}
                            onChange={(e) => setNewPostTitle(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-100 p-3.5 rounded-xl text-xs font-bold"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5">Content Explanation</label>
                          <textarea 
                            rows={4}
                            placeholder="Write your question detail here..."
                            value={newPostContent}
                            onChange={(e) => setNewPostContent(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl text-xs font-bold resize-none"
                            required
                          />
                        </div>

                        <div className="flex items-center gap-3 pt-2">
                          <button 
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs px-6 py-3 rounded-xl transition-all"
                          >
                            Post Thread
                          </button>
                          <button 
                            type="button"
                            onClick={() => setIsCreatingPost(false)}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-black text-xs px-6 py-3 rounded-xl transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* DETAILED VIEW FOR SINGLE FORUM POST & COMMENTS */}
                  {activeForumPost ? (
                    <div className="space-y-6">
                      <button 
                        onClick={() => {
                          setActiveForumPost(null);
                          fetchAllData(); // Refresh posts count/comments
                        }} 
                        className="text-xs font-black text-blue-600 flex items-center gap-1.5 hover:underline"
                      >
                        ← Back to thread list
                      </button>

                      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                        <div className="space-y-2">
                          <span className="text-[10px] font-black uppercase bg-blue-50 text-blue-600 px-3 py-1 rounded-full">
                            {activeForumPost.category}
                          </span>
                          <h4 className="text-2xl font-black text-slate-900 tracking-tight">{activeForumPost.title}</h4>
                          <div className="flex items-center gap-2 text-xs text-slate-400 font-bold">
                            <span className="text-slate-700">{activeForumPost.authorName}</span>
                            <span>•</span>
                            <span>{new Date(activeForumPost.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <p className="text-sm font-semibold text-slate-600 leading-relaxed border-t border-slate-50 pt-5 whitespace-pre-wrap">
                          {activeForumPost.content}
                        </p>
                      </div>

                      {/* Comment Box */}
                      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                        <h4 className="text-base font-black text-slate-900">Replies & Solutions ({forumReplies.length})</h4>

                        <div className="space-y-4">
                          {forumReplies.map((reply, idx) => (
                            <div key={reply.id || idx} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
                              <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
                                <span className="text-slate-800">{reply.authorName}</span>
                                <span>{new Date(reply.createdAt).toLocaleDateString()}</span>
                              </div>
                              <p className="text-xs font-semibold text-slate-600 leading-relaxed">{reply.content}</p>
                            </div>
                          ))}

                          {forumReplies.length === 0 && (
                            <p className="text-xs font-bold text-slate-400 italic">No replies posted yet. Be the first to help out!</p>
                          )}
                        </div>

                        {/* Reply Composer */}
                        <form onSubmit={handlePostReply} className="pt-4 border-t border-slate-100 space-y-3">
                          <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Leave a reply</label>
                          <textarea 
                            rows={3}
                            placeholder="Type your reply or solution..."
                            value={newReplyContent}
                            onChange={(e) => setNewReplyContent(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-100 p-3 rounded-xl text-xs font-bold resize-none focus:outline-none focus:border-blue-500"
                            required
                          />
                          <button 
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs px-6 py-2.5 rounded-xl transition-all flex items-center gap-1.5 shadow-md"
                          >
                            Send Reply <Send size={12} />
                          </button>
                        </form>
                      </div>
                    </div>
                  ) : (
                    /* FORUM LIST SECTION */
                    !isCreatingPost && (
                      <div className="space-y-4">
                        {/* Forum Category Pills */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-2">
                          {['All', 'General', 'Languages', 'Announcements', 'Homework'].map(cat => (
                            <button
                              key={cat}
                              onClick={() => setSelectedForumCategory(cat)}
                              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                                selectedForumCategory === cat 
                                  ? 'bg-slate-900 text-white font-black' 
                                  : 'bg-white border border-slate-100 text-slate-500 hover:border-slate-200'
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>

                        {/* Threads Grid */}
                        <div className="space-y-4.5">
                          {forumPosts
                            .filter(p => selectedForumCategory === 'All' || p.category === selectedForumCategory)
                            .map(post => (
                              <div 
                                key={post.id}
                                onClick={() => handleSelectForumPost(post)}
                                className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                              >
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                                      {post.category}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-bold">
                                      {new Date(post.createdAt).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <h4 className="text-lg font-black text-slate-800 tracking-tight leading-snug group-hover:text-blue-600 transition-colors">
                                    {post.title}
                                  </h4>
                                  <p className="text-xs text-slate-400 font-bold">
                                    Author: {post.authorName}
                                  </p>
                                </div>

                                <div className="flex items-center gap-5 text-slate-400 bg-slate-50/50 p-3 rounded-2xl border border-slate-100/50 self-start md:self-auto">
                                  <div className="flex items-center gap-1.5">
                                    <MessageCircle size={16} />
                                    <span className="text-xs font-black text-slate-700">{post.repliesCount || 0} replies</span>
                                  </div>
                                  <ChevronRight size={18} className="text-slate-300 group-hover:text-blue-600 transition-colors" />
                                </div>
                              </div>
                            ))}

                          {forumPosts.length === 0 && (
                            <div className="bg-white p-12 text-center rounded-3xl border border-slate-100">
                              <p className="text-slate-400 font-bold text-sm">No threads found in this category.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  )}
                </motion.div>
              )}

            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  );
}
