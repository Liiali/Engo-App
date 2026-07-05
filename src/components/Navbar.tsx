import {useState} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {BookOpen, Menu, X} from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.nav 
      initial={{y: -100}}
      animate={{y: 0}}
      className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100"
    >
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-cyan-500 rounded-2xl flex items-center justify-center text-white">
            <BookOpen size={24} />
          </div>
          <span className="text-2xl font-bold text-slate-900 tracking-tight">Ilesy Academy</span>
        </div>
        
        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8 text-slate-600 font-medium">
          <a href="#" className="hover:text-slate-900 transition-colors">Subjects</a>
          <a href="#" className="hover:text-slate-900 transition-colors">How it works</a>
          <a href="#" className="hover:text-slate-900 transition-colors">Features</a>
        </div>
        
        {/* Desktop Buttons */}
        <div className="hidden md:flex items-center gap-4">
          <a href="/login" className="text-slate-900 font-medium hover:text-blue-600 transition-colors">Log in</a>
          <a href="/signup" className="bg-slate-900 text-white px-5 py-2.5 rounded-full font-semibold hover:bg-slate-800 transition-colors">
            Sign up
          </a>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-slate-900" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{opacity: 0, height: 0}}
            animate={{opacity: 1, height: 'auto'}}
            exit={{opacity: 0, height: 0}}
            className="md:hidden bg-white border-b border-slate-100 overflow-hidden"
          >
            <div className="flex flex-col p-6 gap-4 text-slate-600 font-medium">
              <a href="#" className="hover:text-slate-900 transition-colors">Subjects</a>
              <a href="#" className="hover:text-slate-900 transition-colors">How it works</a>
              <a href="#" className="hover:text-slate-900 transition-colors">Features</a>
              <hr className="border-slate-100" />
              <a href="/login" className="text-left text-slate-900 font-medium">Log in</a>
              <a href="/signup" className="bg-blue-600 text-white px-5 py-2.5 rounded-full font-semibold text-center">Sign up</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
