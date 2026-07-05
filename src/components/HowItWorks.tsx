import {motion} from 'motion/react';
import {UserPlus, BookOpen, BarChart, Trophy} from 'lucide-react';

const steps = [
  { icon: UserPlus, title: 'Create Account' },
  { icon: BookOpen, title: 'Choose Course' },
  { icon: BarChart, title: 'Learn Daily' },
  { icon: Trophy, title: 'Get Certified' },
];

export default function HowItWorks() {
  return (
    <section className="py-20 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl font-extrabold text-center text-slate-900 tracking-tight font-serif">How it works</h2>
        <div className="mt-16 grid md:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{opacity: 0, y: 20}}
              whileInView={{opacity: 1, y: 0}}
              transition={{delay: i * 0.1}}
              className="text-center"
            >
              <div className="text-6xl font-black text-slate-200 mb-6">0{i+1}</div>
              <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-cyan-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <step.icon size={36} />
              </div>
              <h3 className="text-xl font-bold text-slate-900">{step.title}</h3>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
