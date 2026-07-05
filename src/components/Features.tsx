import {motion} from 'motion/react';
import {Zap, Users, Award} from 'lucide-react';

const features = [
  {
    icon: Zap,
    title: 'Bite-sized lessons',
    description: 'Learn in just minutes a day with our fun, game-like lessons.',
  },
  {
    icon: Users,
    title: 'Join a community',
    description: 'Connect with millions of learners and practice together.',
  },
  {
    icon: Award,
    title: 'Earn rewards',
    description: 'Stay motivated by earning badges and climbing the leaderboards.',
  },
];

export default function Features() {
  return (
    <section className="py-20 px-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl font-extrabold text-center text-gray-900 tracking-tight">
          Why you'll love Lingo
        </h2>
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{opacity: 0, y: 20}}
              whileInView={{opacity: 1, y: 0}}
              transition={{duration: 0.5, delay: index * 0.1}}
              className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100"
            >
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
                <feature.icon size={28} />
              </div>
              <h3 className="mt-6 text-2xl font-bold text-gray-900">{feature.title}</h3>
              <p className="mt-3 text-gray-600">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
