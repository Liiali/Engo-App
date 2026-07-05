import {motion} from 'motion/react';
import {Languages, Calculator, Cpu, BookOpenText, Briefcase, Heart} from 'lucide-react';

const subjects = [
  { icon: Languages, title: 'Languages', description: 'Master new languages fast' },
  { icon: Calculator, title: 'Mathematics', description: 'Logic and problem solving' },
  { icon: Cpu, title: 'Technology', description: 'Programming and digital skills' },
  { icon: BookOpenText, title: 'Religious Studies', description: 'Deepen your knowledge' },
  { icon: Briefcase, title: 'Business Skills', description: 'Career development' },
  { icon: Heart, title: 'Life Skills', description: 'Practical daily wisdom' },
];

export default function Subjects() {
  return (
    <section className="py-20 px-6 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="inline-block px-4 py-2 rounded-full bg-cyan-100 text-cyan-800 text-sm font-bold uppercase tracking-widest mb-6">Explore</div>
        <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight font-serif">Subjects we offer</h2>
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          {subjects.map((s, i) => (
            <motion.div
              key={i}
              whileHover={{y: -6}}
              className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100"
            >
              <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-cyan-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                <s.icon size={28} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">{s.title}</h3>
              <p className="mt-3 text-slate-600">{s.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
