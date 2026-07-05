import {useState, useEffect, useRef, FormEvent, MouseEvent} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {Tv, MessageSquare, Send, Sparkles, BarChart, Brush, Eraser, Trash2, ShieldAlert, Check, Play, Square} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  role: 'student' | 'lecturer' | 'admin';
  time: string;
}

export default function LiveArenaTab() {
  // Whiteboard drawing states
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#2563eb');
  const [brushSize, setBrushSize] = useState(4);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');

  // Interactive Poll States
  const [pollQuestion, setPollQuestion] = useState('Which is correct: "The Somali language is..."');
  const [pollOptions, setPollOptions] = useState([
    {id: 'A', text: 'A written language since 1972', votes: 14},
    {id: 'B', text: 'A language that has never been written', votes: 1},
    {id: 'C', text: 'A recently written language', votes: 5}
  ]);
  const [isPollActive, setIsPollActive] = useState(false);
  const [totalVotes, setTotalVotes] = useState(20);

  // Chat Feed States
  const [chats, setChats] = useState<ChatMessage[]>([
    {id: '1', sender: 'Farxaan Daahir', text: 'Has the class started yet?', role: 'student', time: '12:01 AM'},
    {id: '2', sender: 'Sacdiya Muuse', text: 'Yes, the instructor just joined.', role: 'student', time: '12:02 AM'},
    {id: '3', sender: 'Admin Maamule', text: 'Please quiet down, everyone, and focus on the whiteboard.', role: 'admin', time: '12:03 AM'},
    {id: '4', sender: 'Khadar Guled', text: 'I was really looking forward to learning this topic!', role: 'student', time: '12:04 AM'}
  ]);
  const [newChatText, setNewChatText] = useState('');

  // Setup drawing context
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Set white background initially
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  // Drawing event handlers
  const startDrawing = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    ctx.lineWidth = brushSize;
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : brushColor;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  // Launch Poll and simulate real-time student voting
  const handleLaunchPoll = () => {
    if (isPollActive) {
      // End Poll
      setIsPollActive(false);
    } else {
      // Start Poll and reset votes
      setPollOptions(prev => prev.map(o => ({...o, votes: 0})));
      setTotalVotes(0);
      setIsPollActive(true);
    }
  };

  // Simulate incoming student votes if poll is active
  useEffect(() => {
    if (!isPollActive) return;

    const interval = setInterval(() => {
      setPollOptions(prev => {
        const optionIndex = Math.floor(Math.random() * prev.length);
        const updated = [...prev];
        updated[optionIndex] = {
          ...updated[optionIndex],
          votes: updated[optionIndex].votes + 1
        };
        setTotalVotes(t => t + 1);
        return updated;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isPollActive]);

  // Simulate student chat responses periodically
  useEffect(() => {
    const randomComments = [
      {sender: 'Maxamed Jaamac', text: 'Wow, this whiteboard sketch makes the explanation very clear!', role: 'student'},
      {sender: 'Deqa Axmed', text: 'Question please: Is there another lesson starting soon?', role: 'student'},
      {sender: 'Huseen Caydiid', text: 'Somali grammar is very essential, thank you, Admin!', role: 'student'}
    ];

    const interval = setInterval(() => {
      const randomIdx = Math.floor(Math.random() * randomComments.length);
      const comment = randomComments[randomIdx];
      
      const newComment: ChatMessage = {
        id: Date.now().toString(),
        sender: comment.sender,
        text: comment.text,
        role: comment.role as any,
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
      };

      setChats(prev => [...prev, newComment]);
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  const handleSendChat = (e: FormEvent) => {
    e.preventDefault();
    if (!newChatText) return;

    const newChat: ChatMessage = {
      id: Date.now().toString(),
      sender: 'Admin',
      text: newChatText,
      role: 'admin',
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    };

    setChats([...chats, newChat]);
    setNewChatText('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Live Arena</h2>
        <p className="text-slate-500 mt-1">Live interactive whiteboard, student chat, and real-time polling analytics.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left/Middle: HTML5 Whiteboard Drawing Board */}
        <div className="xl:col-span-2 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            <div className="bg-slate-50/75 p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-100 text-rose-600 px-3 py-1.5 rounded-full text-xs font-extrabold">
                <span className="w-2.5 h-2.5 bg-rose-600 rounded-full animate-ping inline-block mr-1"></span> Live Broadcast Whiteboard
              </div>

              {/* Drawing Toolbar */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTool('pen')}
                  className={`p-2 rounded-xl transition-all ${tool === 'pen' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-100'}`}
                  title="Pen"
                >
                  <Brush size={16} />
                </button>
                <button
                  onClick={() => setTool('eraser')}
                  className={`p-2 rounded-xl transition-all ${tool === 'eraser' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-100'}`}
                  title="Eraser"
                >
                  <Eraser size={16} />
                </button>

                <div className="h-5 w-px bg-slate-200 mx-1"></div>

                {/* Colors picker */}
                <div className="flex items-center gap-1.5">
                  {['#2563eb', '#dc2626', '#16a34a', '#0f172a'].map(color => (
                    <button
                      key={color}
                      onClick={() => {
                        setBrushColor(color);
                        setTool('pen');
                      }}
                      className="w-6 h-6 rounded-full border-2 transition-all scale-95 hover:scale-105 cursor-pointer"
                      style={{
                        backgroundColor: color,
                        borderColor: brushColor === color && tool === 'pen' ? '#ffffff' : 'transparent',
                        boxShadow: brushColor === color && tool === 'pen' ? '0 0 0 2px #94a3b8' : 'none'
                      }}
                    />
                  ))}
                </div>

                <div className="h-5 w-px bg-slate-200 mx-1"></div>

                <button
                  onClick={clearCanvas}
                  className="p-2 bg-white border border-slate-200 text-slate-500 hover:text-red-600 rounded-xl hover:bg-red-50 transition-colors"
                  title="Clear Whiteboard"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            {/* Drawing Canvas Area */}
            <div className="bg-slate-100 p-4 flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={800}
                height={400}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                className="w-full bg-white rounded-2xl border border-slate-200 shadow-inner cursor-crosshair"
              />
            </div>
            <p className="bg-slate-50 text-[10px] font-semibold text-slate-400 p-2 text-center border-t border-slate-100">
              * Tip: Use your mouse or touch input to draw on the live whiteboard above.
            </p>
          </div>
        </div>

        {/* Right Side: Immersive Live Chat Terminal */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-[580px]">
          <div className="bg-slate-50/75 p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
              <MessageSquare size={16} className="text-blue-600" />
              Live Chat ({chats.length})
            </h3>
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white shadow-xs"></span>
          </div>

          {/* Chat scrolling feed */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 scrollbar-thin">
            {chats.map((chat) => (
              <div key={chat.id} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className={`font-black uppercase tracking-wider ${
                    chat.role === 'admin' 
                      ? 'text-rose-600' 
                      : chat.role === 'lecturer' 
                        ? 'text-indigo-600' 
                        : 'text-slate-500'
                  }`}>
                    {chat.sender} {chat.role === 'admin' && '👑'}
                  </span>
                  <span className="text-slate-400 font-mono text-[9px]">{chat.time}</span>
                </div>
                <div className={`p-3 rounded-2xl text-xs max-w-[90%] font-medium leading-relaxed ${
                  chat.role === 'admin'
                    ? 'bg-rose-50 text-rose-900 border border-rose-100/30'
                    : 'bg-slate-50 text-slate-800 border border-slate-100'
                }`}>
                  {chat.text}
                </div>
              </div>
            ))}
          </div>

          {/* Chat sending input */}
          <form onSubmit={handleSendChat} className="p-3 bg-slate-50 border-t border-slate-100 flex gap-2">
            <input
              type="text"
              placeholder="Type your message here..."
              value={newChatText}
              onChange={e => setNewChatText(e.target.value)}
              className="flex-1 p-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all bg-white font-medium"
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl transition-all shadow-sm shadow-blue-500/10 cursor-pointer shrink-0"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
