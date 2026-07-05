import {motion} from 'motion/react';
import {ArrowRight, Star} from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-20 px-6 overflow-hidden bg-slate-900 text-white">
      {/* Background elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/40 via-slate-900/60 to-slate-900" />
      <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[url('/grid.svg')]" />
      <div className="absolute -top-20 -left-20 w-96 h-96 bg-blue-500 rounded-full blur-3xl opacity-30" />
      <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-cyan-500 rounded-full blur-3xl opacity-30" />

      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center relative z-10">
        <motion.div
          initial={{opacity: 0, x: -50}}
          animate={{opacity: 1, x: 0}}
          transition={{duration: 0.8}}
        >
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 px-4 py-2 rounded-full mb-6">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-sm font-semibold tracking-wide uppercase">#1 Learning Platform</span>
          </div>
          <h1 className="text-6xl md:text-7xl font-extrabold tracking-tighter leading-[1.1] font-serif">
            The free, fun, and <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">effective way</span> to learn.
          </h1>
          <p className="mt-6 text-xl text-white/70 max-w-lg">
            Master new skills with bite-sized lessons, interactive challenges, and a community of millions.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <motion.button
              whileHover={{scale: 1.05}}
              whileTap={{scale: 0.95}}
              className="bg-blue-600 text-white px-10 py-4 rounded-2xl text-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-900/50 flex items-center gap-2"
            >
              Get Started <ArrowRight size={20} />
            </motion.button>
            <button className="bg-white/10 text-white px-10 py-4 rounded-2xl text-xl font-bold hover:bg-white/20 transition-colors backdrop-blur">
              View Demo
            </button>
          </div>
        </motion.div>
        <motion.div
          initial={{opacity: 0, scale: 0.8}}
          animate={{opacity: 1, scale: 1}}
          transition={{duration: 0.8, delay: 0.2}}
          className="relative"
        >
           {/* Mockup */}
           <div className="relative w-full max-w-sm mx-auto bg-slate-800 p-3 rounded-[2rem] border border-white/10 shadow-2xl">
              <div className="aspect-[9/19] bg-gradient-to-br from-slate-700 to-slate-900 rounded-[1.5rem] overflow-hidden flex flex-col justify-between p-6">
                 <div className="text-white">
                   <div className="text-sm opacity-60">Daily Streak</div>
                   <div className="text-3xl font-bold">12 Days</div>
                 </div>
                 <div className="space-y-2">
                    <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                       <div className="h-full w-2/3 bg-cyan-400" />
                    </div>
                    <div className="text-xs opacity-60 text-white">67% complete</div>
                 </div>
              </div>
           </div>
        </motion.div>
      </div>
    </section>
  );
}
