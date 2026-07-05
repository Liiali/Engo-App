import {motion} from 'motion/react';
import {BookOpen, LogIn} from 'lucide-react';

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-emerald-600 rounded-2xl flex items-center justify-center text-white">
            <BookOpen size={24} />
          </div>
          <span className="text-2xl font-bold text-gray-900 tracking-tight">Lingo</span>
        </div>
        <nav className="flex items-center gap-4">
          <button className="text-gray-600 font-medium hover:text-emerald-600 transition-colors">Log in</button>
          <button className="bg-emerald-600 text-white px-5 py-2.5 rounded-full font-semibold hover:bg-emerald-700 transition-colors flex items-center gap-2">
            <LogIn size={18} />
            Sign up
          </button>
        </nav>
      </div>
    </header>
  );
}
