import {useState, useEffect} from 'react';
import {motion} from 'motion/react';
import {TrendingUp, Users, Calendar, Award, BookOpen, Clock, AlertCircle} from 'lucide-react';

interface OverviewTabProps {
  stats: {
    totalStudents: number;
    totalLecturers: number;
    activeClasses: number;
    avgScore: number;
  };
}

export default function OverviewTab({stats}: OverviewTabProps) {
  const [hoveredDataIdx, setHoveredDataIdx] = useState<number | null>(null);
  const [liveCounter, setLiveCounter] = useState(0);

  // Live counter simulation to make the dashboard feel alive
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveCounter(prev => prev + (Math.random() > 0.7 ? 1 : 0));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Custom data for our SVG Engagement & Enrollment Charts
  const growthData = [
    {month: 'Jan', enrollments: 340, activeHours: 1200},
    {month: 'Feb', enrollments: 450, activeHours: 1800},
    {month: 'Mar', enrollments: 680, activeHours: 2400},
    {month: 'Apr', enrollments: 890, activeHours: 3100},
    {month: 'May', enrollments: 1050, activeHours: 4200},
    {month: 'Jun', enrollments: 1234 + liveCounter, activeHours: 5600},
  ];

  const maxEnrollment = Math.max(...growthData.map(d => d.enrollments));
  const maxHours = Math.max(...growthData.map(d => d.activeHours));

  // Platform audit log notifications
  const logs = [
    {id: 1, type: 'signup', text: 'Nuux Muuse has registered as a Student', time: '2 mins ago', color: 'bg-emerald-500'},
    {id: 2, type: 'course', text: 'Lecturer Deqa created a new course "Somali Grammar Masterclass"', time: '12 mins ago', color: 'bg-blue-500'},
    {id: 3, type: 'class', text: 'Live Session "React Hooks 101" is now active', time: '45 mins ago', color: 'bg-indigo-500'},
    {id: 4, type: 'payment', text: 'Platform subscription updated successfully', time: '2 hours ago', color: 'bg-amber-500'},
    {id: 5, type: 'quiz', text: 'Anas Farah passed "English Lexicon" with 95%', time: '4 hours ago', color: 'bg-pink-500'},
  ];

  return (
    <div className="space-y-8">
      {/* Dynamic Welcome Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Admin Overview</h2>
          <p className="text-slate-500 mt-1">Manage Ilesy Academy education and overall system from here.</p>
        </div>
        <div className="flex items-center gap-3 bg-blue-50 text-blue-700 px-4 py-2.5 rounded-2xl border border-blue-100 text-sm font-semibold">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
          </span>
          System Monitoring Live
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1 */}
        <motion.div 
          whileHover={{y: -4}}
          className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-slate-400 text-sm font-semibold tracking-wider uppercase">Total Students</span>
            <h3 className="text-3xl font-extrabold text-slate-800">{stats.totalStudents + liveCounter}</h3>
            <span className="text-emerald-600 text-xs font-bold flex items-center gap-1">
              <TrendingUp size={14} /> +12% This Week
            </span>
          </div>
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
            <Users size={28} />
          </div>
        </motion.div>

        {/* Card 2 */}
        <motion.div 
          whileHover={{y: -4}}
          className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-slate-400 text-sm font-semibold tracking-wider uppercase">Lecturers</span>
            <h3 className="text-3xl font-extrabold text-slate-800">{stats.totalLecturers}</h3>
            <span className="text-slate-500 text-xs">Quality Instructors</span>
          </div>
          <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
            <Award size={28} />
          </div>
        </motion.div>

        {/* Card 3 */}
        <motion.div 
          whileHover={{y: -4}}
          className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-slate-400 text-sm font-semibold tracking-wider uppercase">Today's Classes</span>
            <h3 className="text-3xl font-extrabold text-slate-800">{stats.activeClasses}</h3>
            <span className="text-blue-600 text-xs font-bold flex items-center gap-1">
              <Clock size={14} /> Live Now
            </span>
          </div>
          <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
            <Calendar size={28} />
          </div>
        </motion.div>

        {/* Card 4 */}
        <motion.div 
          whileHover={{y: -4}}
          className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-slate-400 text-sm font-semibold tracking-wider uppercase">Average Exam Score</span>
            <h3 className="text-3xl font-extrabold text-slate-800">{stats.avgScore}%</h3>
            <span className="text-amber-600 text-xs font-bold">Excellent (A)</span>
          </div>
          <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500">
            <BookOpen size={28} />
          </div>
        </motion.div>
      </div>

      {/* Main Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Breathtaking SVG Custom Graph Card */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Enrollment Growth & Student Activity</h3>
                <p className="text-slate-400 text-xs">Chart showing student registrations and activity hours per month.</p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-blue-600">
                  <span className="w-3 h-3 bg-blue-600 rounded-full inline-block"></span> Students
                </span>
                <span className="flex items-center gap-1.5 font-semibold text-emerald-500">
                  <span className="w-3 h-3 bg-emerald-500 rounded-full inline-block"></span> Activity (Hrs)
                </span>
              </div>
            </div>

            {/* Custom Responsive SVG Chart */}
            <div className="relative h-64 mt-6">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 500 200" preserveAspectRatio="none">
                {/* Horizontal Grid lines */}
                <line x1="0" y1="40" x2="500" y2="40" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1="90" x2="500" y2="90" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1="140" x2="500" y2="140" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1="190" x2="500" y2="190" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3" />

                {/* SVG Paths for Area Gradient */}
                <defs>
                  <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity="0.00" />
                  </linearGradient>
                </defs>

                {/* Area Background */}
                <path
                  d={`M 10 190 
                     L 10 ${190 - (growthData[0].enrollments / maxEnrollment) * 140} 
                     L 100 ${190 - (growthData[1].enrollments / maxEnrollment) * 140} 
                     L 190 ${190 - (growthData[2].enrollments / maxEnrollment) * 140} 
                     L 280 ${190 - (growthData[3].enrollments / maxEnrollment) * 140} 
                     L 370 ${190 - (growthData[4].enrollments / maxEnrollment) * 140} 
                     L 460 ${190 - (growthData[5].enrollments / maxEnrollment) * 140} 
                     L 460 190 Z`}
                  fill="url(#blueGrad)"
                />

                {/* Growth Line for Enrollments (Blue) */}
                <path
                  d={`M 10 ${190 - (growthData[0].enrollments / maxEnrollment) * 140} 
                     L 100 ${190 - (growthData[1].enrollments / maxEnrollment) * 140} 
                     L 190 ${190 - (growthData[2].enrollments / maxEnrollment) * 140} 
                     L 280 ${190 - (growthData[3].enrollments / maxEnrollment) * 140} 
                     L 370 ${190 - (growthData[4].enrollments / maxEnrollment) * 140} 
                     L 460 ${190 - (growthData[5].enrollments / maxEnrollment) * 140}`}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />

                {/* Activity Bars (Emerald Green) */}
                {growthData.map((d, idx) => {
                  const barWidth = 14;
                  const x = 10 + idx * 90 - barWidth / 2;
                  const height = (d.activeHours / maxHours) * 120;
                  const y = 190 - height;
                  return (
                    <rect
                      key={idx}
                      x={x + 15}
                      y={y}
                      width={barWidth}
                      height={height}
                      rx="3"
                      fill={hoveredDataIdx === idx ? '#10b981' : '#34d399'}
                      className="transition-all duration-200 cursor-pointer"
                      onMouseEnter={() => setHoveredDataIdx(idx)}
                      onMouseLeave={() => setHoveredDataIdx(null)}
                    />
                  );
                })}

                {/* Labels & Data Dots */}
                {growthData.map((d, idx) => {
                  const x = 10 + idx * 90;
                  const y = 190 - (d.enrollments / maxEnrollment) * 140;
                  return (
                    <g key={idx}>
                      <circle
                        cx={x}
                        cy={y}
                        r={hoveredDataIdx === idx ? 7 : 5}
                        fill="#2563eb"
                        stroke="#ffffff"
                        strokeWidth="2"
                        className="cursor-pointer transition-all duration-200"
                        onMouseEnter={() => setHoveredDataIdx(idx)}
                        onMouseLeave={() => setHoveredDataIdx(null)}
                      />
                      <text x={x} y="205" fontSize="10" textAnchor="middle" fill="#94a3b8" className="font-semibold">
                        {d.month}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Dynamic Interactive Tooltip */}
              {hoveredDataIdx !== null && (
                <div 
                  className="absolute bg-slate-900/95 backdrop-blur text-white px-3 py-2 rounded-xl text-xs shadow-xl space-y-1 pointer-events-none"
                  style={{
                    left: `${15 + hoveredDataIdx * 18}%`,
                    top: '20px'
                  }}
                >
                  <p className="font-bold border-b border-slate-700 pb-1">{growthData[hoveredDataIdx].month} Analytics</p>
                  <p className="text-blue-300">📈 Students: <span className="font-bold">{growthData[hoveredDataIdx].enrollments}</span></p>
                  <p className="text-emerald-400">⚡ Activity: <span className="font-bold">{growthData[hoveredDataIdx].activeHours} hrs</span></p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Real-time Audit Alerts Panel */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-slate-800">System Logs</h3>
            <p className="text-slate-400 text-xs">Reports on system activity and platform updates.</p>
          </div>

          <div className="flex-1 space-y-4">
            {logs.map((log) => (
              <div key={log.id} className="flex gap-4 items-start p-2 hover:bg-slate-50 rounded-2xl transition-colors">
                <div className={`w-3 h-3 mt-1.5 rounded-full ${log.color} ring-4 ring-slate-100 shrink-0`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 line-clamp-2">{log.text}</p>
                  <span className="text-slate-400 text-xs flex items-center gap-1 mt-1">
                    <Clock size={12} /> {log.time}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <button className="w-full mt-4 bg-slate-50 hover:bg-slate-100 text-slate-600 py-2.5 rounded-2xl font-bold text-sm transition-colors flex items-center justify-center gap-2 border border-slate-100">
            <AlertCircle size={16} /> View All Activities
          </button>
        </div>
      </div>
    </div>
  );
}
