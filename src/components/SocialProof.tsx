import {Users, BookOpen, Star, Target} from 'lucide-react';

const stats = [
  { icon: Users, label: 'Active Users', value: '50,000+' },
  { icon: BookOpen, label: 'Lessons', value: '500+' },
  { icon: Target, label: 'Success Rate', value: '95%' },
  { icon: Star, label: 'Rating', value: '4.9★' },
];

export default function SocialProof() {
  return (
    <section className="py-20 px-6 bg-gradient-to-r from-blue-900 to-cyan-900 text-white">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((s, i) => (
          <div key={i} className="text-center">
            <div className="w-16 h-16 bg-white/10 backdrop-blur rounded-2xl flex items-center justify-center mx-auto mb-6">
              <s.icon size={32} />
            </div>
            <div className="text-4xl font-extrabold">{s.value}</div>
            <div className="text-white/70 mt-2">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
