import {useState} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {Trophy, Award, Zap, Flame, Star, Sparkles, Plus, Search, HelpCircle, Medal} from 'lucide-react';

interface StudentRank {
  id: string;
  name: string;
  email: string;
  xp: number;
  lessonsCompleted: number;
  streak: number;
}

export default function LeaderboardTab() {
  const [students, setStudents] = useState<StudentRank[]>([
    {id: '1', name: 'Ahmed Keynan', email: 'ahmed@gmail.com', xp: 4850, lessonsCompleted: 45, streak: 12},
    {id: '2', name: 'Nasro Warsame', email: 'nasro@gmail.com', xp: 4200, lessonsCompleted: 38, streak: 24},
    {id: '3', name: 'Abdifatah Nuur', email: 'abdifatah@gmail.com', xp: 3950, lessonsCompleted: 32, streak: 8},
    {id: '4', name: 'Hani Yusuf', email: 'hani@gmail.com', xp: 3100, lessonsCompleted: 26, streak: 0},
    {id: '5', name: 'Maxamed Cali', email: 'maxamed@gmail.com', xp: 2900, lessonsCompleted: 22, streak: 4},
    {id: '6', name: 'Sucaad Xasan', email: 'sucaad@gmail.com', xp: 2450, lessonsCompleted: 19, streak: 15}
  ]);

  const [search, setSearch] = useState('');
  const [floatingBonus, setFloatingBonus] = useState<{id: string; text: string} | null>(null);

  const handleAwardBonus = (id: string, name: string) => {
    // Add 50 XP to the selected student
    setStudents(prev =>
      prev.map(s => s.id === id ? {...s, xp: s.xp + 50} : s)
    );
    
    // Trigger a beautiful visual floating message
    setFloatingBonus({id, text: `Successfully awarded +50 XP to ${name}!`});
    setTimeout(() => {
      setFloatingBonus(null);
    }, 2500);
  };

  const sortedStudents = [...students]
    .filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.xp - a.xp);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Student Leaderboard</h2>
          <p className="text-slate-500 mt-1">Encourage students by viewing their XP points, completed lessons, and daily streaks.</p>
        </div>
        
        {/* Search */}
        <div className="relative self-start sm:self-auto w-full sm:max-w-xs">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search students..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all bg-white"
          />
        </div>
      </div>

      {/* Award Alert feedback */}
      <AnimatePresence>
        {floatingBonus && (
          <motion.div
            initial={{opacity: 0, y: -15, scale: 0.95}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: -15, scale: 0.95}}
            className="bg-emerald-600 text-white font-bold p-4 rounded-2xl shadow-lg flex items-center justify-between gap-4 z-50 border border-emerald-500"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles size={20} className="text-yellow-300 animate-pulse" />
              <span>{floatingBonus.text}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top 3 Podium Cards */}
      {sortedStudents.length >= 3 && !search && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          {/* Rank 2 */}
          <motion.div
            whileHover={{y: -4}}
            className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-between text-center relative overflow-hidden order-2 md:order-1"
          >
            <div className="absolute top-0 right-0 bg-slate-100 text-slate-500 font-extrabold px-4 py-1.5 rounded-bl-2xl text-xs uppercase tracking-wider">Rank 2</div>
            <div className="space-y-4 flex flex-col items-center">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 text-2xl font-black ring-4 ring-slate-50">
                🥈
              </div>
              <div>
                <h4 className="font-extrabold text-slate-800 text-base">{sortedStudents[1].name}</h4>
                <p className="text-slate-400 text-xs mt-0.5">{sortedStudents[1].email}</p>
              </div>
            </div>

            <div className="flex gap-6 pt-4 w-full border-t border-slate-50 mt-4 text-xs font-semibold text-slate-500">
              <div className="flex-1">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">XP Points</span>
                <span className="font-extrabold text-slate-800 text-sm flex items-center justify-center gap-1"><Star size={14} className="text-yellow-500" fill="currentColor" /> {sortedStudents[1].xp}</span>
              </div>
              <div className="flex-1 border-l border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Streak</span>
                <span className="font-extrabold text-orange-600 text-sm flex items-center justify-center gap-1"><Flame size={14} fill="currentColor" /> {sortedStudents[1].streak} days</span>
              </div>
            </div>

            <button
              onClick={() => handleAwardBonus(sortedStudents[1].id, sortedStudents[1].name)}
              className="mt-4 bg-slate-50 hover:bg-slate-100 hover:text-blue-600 text-slate-500 font-bold py-2 px-4 rounded-xl text-xs transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Plus size={14} /> Award +50 XP
            </button>
          </motion.div>

          {/* Rank 1 */}
          <motion.div
            whileHover={{y: -4}}
            className="bg-gradient-to-br from-blue-600 to-indigo-600 p-8 rounded-3xl text-white shadow-xl shadow-blue-500/10 flex flex-col items-center justify-between text-center relative overflow-hidden order-1 md:order-2 md:scale-105"
          >
            <div className="absolute top-0 right-0 bg-yellow-400 text-slate-900 font-extrabold px-5 py-1.5 rounded-bl-2xl text-xs uppercase tracking-widest flex items-center gap-1">
              <Trophy size={12} fill="currentColor" /> Champ
            </div>
            <div className="space-y-4 flex flex-col items-center">
              <div className="w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center text-3xl ring-6 ring-white/15 shadow-xl">
                🥇
              </div>
              <div>
                <h4 className="font-extrabold text-white text-lg">{sortedStudents[0].name}</h4>
                <p className="text-blue-100 text-xs mt-0.5">{sortedStudents[0].email}</p>
              </div>
            </div>

            <div className="flex gap-6 pt-5 w-full border-t border-white/10 mt-5 text-xs font-semibold">
              <div className="flex-1">
                <span className="text-blue-200 block text-[10px] uppercase font-bold">XP Points</span>
                <span className="font-black text-white text-base flex items-center justify-center gap-1"><Star size={14} className="text-yellow-300" fill="currentColor" /> {sortedStudents[0].xp}</span>
              </div>
              <div className="flex-1 border-l border-white/10">
                <span className="text-blue-200 block text-[10px] uppercase font-bold">Streak</span>
                <span className="font-black text-yellow-300 text-base flex items-center justify-center gap-1"><Flame size={14} fill="currentColor" /> {sortedStudents[0].streak} days</span>
              </div>
            </div>

            <button
              onClick={() => handleAwardBonus(sortedStudents[0].id, sortedStudents[0].name)}
              className="mt-4 bg-white/15 hover:bg-white/25 text-white font-bold py-2.5 px-5 rounded-xl text-xs transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Plus size={14} /> Award +50 XP
            </button>
          </motion.div>

          {/* Rank 3 */}
          <motion.div
            whileHover={{y: -4}}
            className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-between text-center relative overflow-hidden order-3"
          >
            <div className="absolute top-0 right-0 bg-orange-50 text-orange-700 font-extrabold px-4 py-1.5 rounded-bl-2xl text-xs uppercase tracking-wider">Rank 3</div>
            <div className="space-y-4 flex flex-col items-center">
              <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center text-2xl font-black ring-4 ring-orange-50/50">
                🥉
              </div>
              <div>
                <h4 className="font-extrabold text-slate-800 text-base">{sortedStudents[2].name}</h4>
                <p className="text-slate-400 text-xs mt-0.5">{sortedStudents[2].email}</p>
              </div>
            </div>

            <div className="flex gap-6 pt-4 w-full border-t border-slate-50 mt-4 text-xs font-semibold text-slate-500">
              <div className="flex-1">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">XP Points</span>
                <span className="font-extrabold text-slate-800 text-sm flex items-center justify-center gap-1"><Star size={14} className="text-yellow-500" fill="currentColor" /> {sortedStudents[2].xp}</span>
              </div>
              <div className="flex-1 border-l border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Streak</span>
                <span className="font-extrabold text-orange-600 text-sm flex items-center justify-center gap-1"><Flame size={14} fill="currentColor" /> {sortedStudents[2].streak} days</span>
              </div>
            </div>

            <button
              onClick={() => handleAwardBonus(sortedStudents[2].id, sortedStudents[2].name)}
              className="mt-4 bg-slate-50 hover:bg-slate-100 hover:text-blue-600 text-slate-500 font-bold py-2 px-4 rounded-xl text-xs transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Plus size={14} /> Award +50 XP
            </button>
          </motion.div>
        </div>
      )}

      {/* Leaderboard Ranking Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden mt-8">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 text-slate-400 text-xs font-extrabold uppercase tracking-wider border-b border-slate-100">
                <th className="py-4.5 px-6">Rank</th>
                <th className="py-4.5 px-6">Student</th>
                <th className="py-4.5 px-6">XP Points</th>
                <th className="py-4.5 px-6">Completed Lessons</th>
                <th className="py-4.5 px-6">Streak</th>
                <th className="py-4.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sortedStudents.map((student, idx) => (
                <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 font-extrabold text-slate-700">
                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-lg ${
                      idx === 0 ? 'bg-yellow-100 text-yellow-700' : idx === 1 ? 'bg-slate-100 text-slate-700' : idx === 2 ? 'bg-orange-100 text-orange-700' : 'bg-slate-50 text-slate-400'
                    }`}>
                      {idx + 1}
                    </span>
                  </td>

                  <td className="py-4 px-6 flex items-center gap-3">
                    <div className="w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center text-slate-700 font-bold text-xs">
                      {student.name[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{student.name}</p>
                      <p className="text-slate-400 text-xs">{student.email}</p>
                    </div>
                  </td>

                  <td className="py-4 px-6 font-extrabold text-blue-600">
                    {student.xp} XP
                  </td>

                  <td className="py-4 px-6 text-slate-500 font-semibold">
                    📚 {student.lessonsCompleted} lessons
                  </td>

                  <td className="py-4 px-6">
                    {student.streak > 0 ? (
                      <span className="text-orange-600 font-bold flex items-center gap-1">
                        <Flame size={14} fill="currentColor" /> {student.streak} days
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">Inactive</span>
                    )}
                  </td>

                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => handleAwardBonus(student.id, student.name)}
                      className="bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold px-3 py-1.5 rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      +50 XP Award
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
