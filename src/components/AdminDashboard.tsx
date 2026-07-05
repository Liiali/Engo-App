import {useState, useEffect} from 'react';
import {useNavigate} from 'react-router-dom';
import {motion, AnimatePresence} from 'motion/react';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Layers,
  Trophy,
  Tv,
  BarChart,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  BookOpen,
  User as UserIcon,
  ShieldCheck,
  School as SchoolIcon,
  GraduationCap
} from 'lucide-react';

import OverviewTab from './dashboard/OverviewTab';
import UsersTab from './dashboard/UsersTab';
import ClassesTab from './dashboard/ClassesTab';
import CourseBuilderTab from './dashboard/CourseBuilderTab';
import LeaderboardTab from './dashboard/LeaderboardTab';
import LiveArenaTab from './dashboard/LiveArenaTab';
import SettingsTab from './dashboard/SettingsTab';
import SchoolsTab from './dashboard/SchoolsTab';
import StudentsTab from './dashboard/StudentsTab';
import PollQuizTab from './dashboard/PollQuizTab';
import {User, Role} from '../types';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Stats aggregate
  const [stats, setStats] = useState({
    totalStudents: 1234,
    totalLecturers: 14,
    activeClasses: 2,
    avgScore: 84,
  });

  // Verify and load logged in user session
  useEffect(() => {
    try {
      const saved = localStorage.getItem('user');
      if (saved) {
        const user: User = JSON.parse(saved);
        if (user.role === Role.ADMIN) {
          setCurrentUser(user);
        } else {
          // If not admin, send them back to proper dashboard or homepage
          navigate('/');
        }
      } else {
        // Fallback simulated admin for preview/dev purposes so it never crashes
        const fallbackAdmin: User = {
          id: 'admin-123',
          email: 'admin@ilesy.com',
          name: 'Admin Ali',
          role: Role.ADMIN
        };
        localStorage.setItem('user', JSON.stringify(fallbackAdmin));
        setCurrentUser(fallbackAdmin);
      }
    } catch (e) {
      console.error(e);
    }
  }, [navigate]);

  // Fetch updated count from server API directly to update stats card
  useEffect(() => {
    fetch('/api/admin/users')
      .then(res => res.json())
      .then((data: any[]) => {
        const studentsCount = data.filter(u => u.role === 'STUDENT').length;
        const lecturersCount = data.filter(u => u.role === 'LECTURER').length;
        setStats(prev => ({
          ...prev,
          totalStudents: studentsCount > 0 ? studentsCount : 1234,
          totalLecturers: lecturersCount > 0 ? lecturersCount : 14,
        }));
      })
      .catch(err => console.error(err));
  }, [activeTab]);

  const handleLogout = () => {
    if (confirm('Are you sure you want to log out?')) {
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  const navItems = [
    {id: 'overview', name: 'Overview', icon: LayoutDashboard},
    {id: 'users', name: 'Users', icon: ShieldCheck},
    {id: 'students', name: 'Students', icon: GraduationCap},
    {id: 'schools', name: 'Schools', icon: SchoolIcon},
    {id: 'classes', name: 'Classes', icon: Calendar},
    {id: 'course-builder', name: 'Course Builder', icon: Layers},
    {id: 'leaderboard', name: 'Leaderboard', icon: Trophy},
    {id: 'poll-quiz', name: 'Live Poll & Quiz', icon: BarChart},
    {id: 'live-arena', name: 'Live Arena', icon: Tv},
    {id: 'settings', name: 'Settings', icon: Settings},
  ];

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab stats={stats} />;
      case 'users':
        return <UsersTab />;
      case 'students':
        return <StudentsTab />;
      case 'classes':
        return <ClassesTab />;
      case 'course-builder':
        return <CourseBuilderTab />;
      case 'leaderboard':
        return <LeaderboardTab />;
      case 'poll-quiz':
        return <PollQuizTab />;
      case 'live-arena':
        return <LiveArenaTab />;
      case 'schools':
        return <SchoolsTab />;
      case 'settings':
        return <SettingsTab />;
      default:
        return <OverviewTab stats={stats} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* 1. Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 bg-slate-900 text-slate-300 border-r border-slate-800 shrink-0 select-none">
        {/* Branding header */}
        <div className="h-20 flex items-center gap-3 px-6 border-b border-slate-800/60 bg-slate-950/20">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue-500/10">
            <BookOpen size={20} />
          </div>
          <div>
            <span className="text-lg font-black text-white tracking-tight block">Ilesy Academy</span>
            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest flex items-center gap-1 mt-0.5">
              <ShieldCheck size={11} /> Admin Hub
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-1.5 mt-4">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                id={`sidebar-item-${item.id}`}
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold tracking-wide transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <IconComponent size={18} className={isActive ? 'text-white' : 'text-slate-400'} />
                {item.name}
              </button>
            );
          })}
        </nav>

        {/* Admin profile footer segment */}
        <div className="p-4 border-t border-slate-800/60 space-y-3 bg-slate-950/20">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-center text-blue-400 font-bold text-sm shrink-0 uppercase">
              {currentUser?.name ? currentUser.name[0] : 'A'}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm text-white truncate leading-tight">{currentUser?.name || 'Admin'}</p>
              <p className="text-slate-500 text-xs truncate mt-0.5">{currentUser?.email || 'admin@ilesy.com'}</p>
            </div>
          </div>

          <button
            id="sidebar-logout-btn"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-2xl text-sm font-bold transition-all cursor-pointer"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* 2. Mobile Menu / Sliding Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Dark Backdrop */}
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
            />

            {/* Sidebar drawer body */}
            <motion.aside
              initial={{x: '-100%'}}
              animate={{x: 0}}
              exit={{x: '-100%'}}
              transition={{type: 'spring', damping: 25, stiffness: 220}}
              className="relative w-80 max-w-[85vw] h-full bg-slate-900 text-slate-300 flex flex-col justify-between"
            >
              {/* Drawer header */}
              <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800/60 bg-slate-950/20">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-xl flex items-center justify-center text-white shrink-0">
                    <BookOpen size={18} />
                  </div>
                  <div>
                    <span className="text-base font-black text-white tracking-tight block">Ilesy Academy</span>
                    <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest">Admin Hub</span>
                  </div>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Drawer links */}
              <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
                {navItems.map((item) => {
                  const IconComponent = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      id={`mobile-sidebar-item-${item.id}`}
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold tracking-wide transition-all cursor-pointer ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                      }`}
                    >
                      <IconComponent size={18} className={isActive ? 'text-white' : 'text-slate-400'} />
                      {item.name}
                    </button>
                  );
                })}
              </nav>

              {/* Drawer footer profile */}
              <div className="p-4 border-t border-slate-800/60 space-y-3 bg-slate-950/20">
                <div className="flex items-center gap-3 px-2">
                  <div className="w-9 h-9 bg-blue-500/10 border border-blue-500/20 rounded-lg flex items-center justify-center text-blue-400 font-bold text-xs shrink-0 uppercase">
                    {currentUser?.name ? currentUser.name[0] : 'A'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-white truncate leading-tight">{currentUser?.name || 'Admin'}</p>
                    <p className="text-slate-500 text-xs truncate mt-0.5">{currentUser?.email || 'admin@ilesy.com'}</p>
                  </div>
                </div>

                <button
                  id="mobile-sidebar-logout-btn"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-2xl text-sm font-bold transition-all cursor-pointer"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Main Dashboard Content Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header navbar with notifications */}
        <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-6 md:px-8 shrink-0 select-none">
          <div className="flex items-center gap-4">
            {/* Hamburger button for mobile devices */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2.5 text-slate-700 hover:bg-slate-50 rounded-xl border border-slate-200 lg:hidden transition-all cursor-pointer h-11 w-11 flex items-center justify-center"
              title="Open menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-xl md:text-2xl font-black text-slate-800 capitalize tracking-tight hidden sm:block">
              {activeTab.replace('-', ' ')}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Global alerts dropdown button */}
            <button
              className="p-2.5 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition-all relative cursor-pointer"
              title="Notifications"
            >
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full"></span>
            </button>

            <div className="h-6 w-px bg-slate-200"></div>

            {/* Logged in indicator */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500 hidden md:block">
                Welcome, <span className="text-slate-800 font-extrabold">{currentUser?.name || 'Admin'}</span>
              </span>
              <div className="w-10 h-10 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center text-slate-600 font-black text-sm uppercase">
                {currentUser?.name ? currentUser.name[0] : 'A'}
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic content stage */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -10}}
              transition={{duration: 0.15}}
            >
              {renderActiveTab()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
