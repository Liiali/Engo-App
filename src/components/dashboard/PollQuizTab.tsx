import {useState, useEffect} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {
  BarChart, 
  Play, 
  Square, 
  Plus, 
  Trash2, 
  ChevronRight, 
  HelpCircle,
  MoreVertical,
  CheckCircle2,
  Clock,
  Users
} from 'lucide-react';

interface PollOption {
  id: string;
  text: string;
  votes: number;
}

interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  isActive: boolean;
  totalVotes: number;
  createdAt: string;
}

export default function PollQuizTab() {
  const [polls, setPolls] = useState<Poll[]>([
    {
      id: 'poll-1',
      question: 'Which is correct: "The Somali language is..."',
      options: [
        {id: 'A', text: 'A written language since 1972', votes: 14},
        {id: 'B', text: 'A language that has never been written', votes: 1},
        {id: 'C', text: 'A recently written language', votes: 5}
      ],
      isActive: false,
      totalVotes: 20,
      createdAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: 'poll-2',
      question: 'What is the capital city of Somalia?',
      options: [
        {id: 'A', text: 'Hargeisa', votes: 0},
        {id: 'B', text: 'Mogadishu', votes: 0},
        {id: 'C', text: 'Garowe', votes: 0}
      ],
      isActive: false,
      totalVotes: 0,
      createdAt: new Date().toISOString()
    }
  ]);

  const [activePollId, setActivePollId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Create Poll States
  const [newQuestion, setNewQuestion] = useState('');
  const [newOptions, setNewOptions] = useState(['', '']);

  // Simulate real-time voting for active poll
  useEffect(() => {
    if (!activePollId) return;

    const interval = setInterval(() => {
      setPolls(prev => prev.map(p => {
        if (p.id === activePollId && p.isActive) {
          const optionIndex = Math.floor(Math.random() * p.options.length);
          const updatedOptions = [...p.options];
          updatedOptions[optionIndex] = {
            ...updatedOptions[optionIndex],
            votes: updatedOptions[optionIndex].votes + 1
          };
          return {
            ...p,
            options: updatedOptions,
            totalVotes: p.totalVotes + 1
          };
        }
        return p;
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, [activePollId]);

  const handleTogglePoll = (id: string) => {
    setPolls(prev => prev.map(p => {
      if (p.id === id) {
        const newState = !p.isActive;
        if (newState) {
          setActivePollId(id);
          // Also deactivate others
          return {...p, isActive: true};
        } else {
          setActivePollId(null);
          return {...p, isActive: false};
        }
      }
      return {...p, isActive: false};
    }));
  };

  const handleCreatePoll = () => {
    if (!newQuestion || newOptions.some(o => !o)) return;

    const newPoll: Poll = {
      id: `poll-${Date.now()}`,
      question: newQuestion,
      options: newOptions.map((text, idx) => ({
        id: String.fromCharCode(65 + idx),
        text,
        votes: 0
      })),
      isActive: false,
      totalVotes: 0,
      createdAt: new Date().toISOString()
    };

    setPolls([newPoll, ...polls]);
    setShowCreateModal(false);
    setNewQuestion('');
    setNewOptions(['', '']);
  };

  const deletePoll = (id: string) => {
    if (confirm('Delete this poll?')) {
      setPolls(polls.filter(p => p.id !== id));
      if (activePollId === id) setActivePollId(null);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Live Poll & Quiz</h2>
          <p className="text-slate-500 mt-1 font-medium">Create and manage real-time interactive assessments for your students.</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-blue-500/20 flex items-center gap-2 group shrink-0"
        >
          <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
          Create New Assessment
        </button>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Left column: Assessment list */}
        <div className="xl:col-span-7 space-y-4">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest flex items-center gap-2">
                <BarChart size={18} className="text-blue-600" />
                Poll Repository
              </h3>
              <span className="bg-white px-3 py-1 rounded-full border border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                {polls.length} Total
              </span>
            </div>
            
            <div className="divide-y divide-slate-50">
              {polls.map(poll => (
                <div key={poll.id} className={`p-6 transition-all hover:bg-slate-50/50 group ${poll.isActive ? 'bg-blue-50/30' : ''}`}>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        {poll.isActive ? (
                          <span className="flex items-center gap-1 bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter animate-pulse">
                            <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full"></span> Live Now
                          </span>
                        ) : (
                          <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter">
                            Inactive
                          </span>
                        )}
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                          {new Date(poll.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-slate-800 text-lg leading-tight group-hover:text-blue-600 transition-colors">
                        {poll.question}
                      </h4>
                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-1.5 text-slate-500 text-xs font-bold">
                          <Users size={14} className="text-slate-400" />
                          {poll.totalVotes} responses
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-500 text-xs font-bold">
                          <HelpCircle size={14} className="text-slate-400" />
                          {poll.options.length} options
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 shrink-0">
                      <button 
                        onClick={() => handleTogglePoll(poll.id)}
                        className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all shadow-lg ${
                          poll.isActive 
                            ? 'bg-rose-100 text-rose-600 hover:bg-rose-200 shadow-rose-500/10' 
                            : 'bg-blue-50 text-blue-600 hover:bg-blue-100 shadow-blue-500/10'
                        }`}
                        title={poll.isActive ? "Stop Assessment" : "Launch Assessment"}
                      >
                        {poll.isActive ? <Square size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
                      </button>
                      <button 
                        onClick={() => deletePoll(poll.id)}
                        className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white border border-slate-100 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all hover:border-rose-100"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Live results preview */}
        <div className="xl:col-span-5 space-y-6">
          <AnimatePresence mode="wait">
            {activePollId ? (
              <motion.div
                key="active-poll"
                initial={{opacity: 0, scale: 0.95}}
                animate={{opacity: 1, scale: 1}}
                exit={{opacity: 0, scale: 0.95}}
                className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-blue-900/20 sticky top-8"
              >
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 bg-blue-500/20 border border-blue-500/30 rounded-2xl flex items-center justify-center text-blue-400">
                    <BarChart size={24} />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 block mb-1">Real-time Analytics</span>
                    <h3 className="text-xl font-black tracking-tight">Active Stream Result</h3>
                  </div>
                </div>

                <div className="bg-slate-800/50 border border-slate-700/50 rounded-3xl p-6 mb-8">
                  <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Live Question</p>
                  <p className="text-lg font-bold leading-snug">
                    {polls.find(p => p.id === activePollId)?.question}
                  </p>
                </div>

                <div className="space-y-6">
                  {polls.find(p => p.id === activePollId)?.options.map(option => {
                    const poll = polls.find(p => p.id === activePollId)!;
                    const percent = poll.totalVotes > 0 ? Math.round((option.votes / poll.totalVotes) * 100) : 0;
                    return (
                      <div key={option.id} className="space-y-2">
                        <div className="flex justify-between items-end">
                          <span className="text-sm font-bold text-slate-200">
                            <span className="text-blue-400 mr-2">{option.id}.</span> {option.text}
                          </span>
                          <span className="text-sm font-black text-white">{percent}%</span>
                        </div>
                        <div className="h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700/30">
                          <motion.div
                            initial={{width: 0}}
                            animate={{width: `${percent}%`}}
                            transition={{type: 'spring', damping: 20, stiffness: 100}}
                            className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full relative"
                          >
                            <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                          </motion.div>
                        </div>
                        <div className="flex justify-end">
                          <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">{option.votes} Votes</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-10 pt-8 border-t border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users size={16} className="text-blue-400" />
                    <span className="text-xs font-black uppercase tracking-widest text-slate-400">
                      {polls.find(p => p.id === activePollId)?.totalVotes} Students Voting
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span> Live Broadcast
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="no-poll"
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                className="bg-white rounded-[2.5rem] border border-slate-100 p-12 text-center shadow-sm h-full flex flex-col items-center justify-center space-y-6 min-h-[500px]"
              >
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mx-auto">
                  <BarChart size={48} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">No Active Assessment</h3>
                  <p className="text-slate-500 mt-2 font-medium max-w-xs mx-auto">Select a poll from your repository to begin real-time data collection during your live session.</p>
                </div>
                <button 
                  onClick={() => polls.length > 0 && handleTogglePoll(polls[0].id)}
                  className="px-8 py-3.5 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10"
                >
                  Launch Sample Poll
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              onClick={() => setShowCreateModal(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{opacity: 0, scale: 0.9, y: 20}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={{opacity: 0, scale: 0.9, y: 20}}
              className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">New Assessment</h3>
                  <p className="text-slate-500 text-sm font-medium mt-1">Design an interactive poll for your students.</p>
                </div>
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white border border-slate-100 text-slate-400 hover:text-slate-900 transition-all shadow-sm"
                >
                  <ChevronRight className="rotate-90" size={24} />
                </button>
              </div>

              <div className="p-8 space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Assessment Question</label>
                  <textarea 
                    value={newQuestion}
                    onChange={e => setNewQuestion(e.target.value)}
                    placeholder="e.g. Which Somali region is known for livestock exports?"
                    className="w-full p-6 rounded-[2rem] border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-bold transition-all min-h-[120px] resize-none"
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Response Options</label>
                  <div className="space-y-3">
                    {newOptions.map((opt, idx) => (
                      <div key={idx} className="flex gap-3">
                        <div className="w-12 h-12 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center text-blue-600 font-black text-xs shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </div>
                        <input 
                          type="text"
                          value={opt}
                          onChange={e => {
                            const updated = [...newOptions];
                            updated[idx] = e.target.value;
                            setNewOptions(updated);
                          }}
                          placeholder={`Option ${String.fromCharCode(65 + idx)} content...`}
                          className="flex-1 px-6 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-bold transition-all"
                        />
                        {newOptions.length > 2 && (
                          <button 
                            onClick={() => setNewOptions(newOptions.filter((_, i) => i !== idx))}
                            className="w-12 h-12 flex items-center justify-center rounded-2xl text-slate-300 hover:text-rose-500 transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  {newOptions.length < 5 && (
                    <button 
                      onClick={() => setNewOptions([...newOptions, ''])}
                      className="w-full py-4 border-2 border-dashed border-slate-100 rounded-2xl text-slate-400 hover:text-blue-500 hover:border-blue-200 hover:bg-blue-50 transition-all text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2"
                    >
                      <Plus size={16} /> Add Option
                    </button>
                  )}
                </div>
              </div>

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-5 bg-white border border-slate-200 text-slate-500 font-black rounded-2xl uppercase text-[10px] tracking-widest hover:bg-slate-100 transition-all"
                >
                  Discard
                </button>
                <button 
                  onClick={handleCreatePoll}
                  className="flex-[2] py-5 bg-blue-600 text-white font-black rounded-2xl uppercase text-[10px] tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={16} />
                  Save Assessment
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
