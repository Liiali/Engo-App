import {motion} from 'motion/react';
import {Star} from 'lucide-react';

const testimonials = [
  {
    name: 'Sarah M.',
    text: 'Lingo has completely changed the way I learn languages. It makes it so fun and easy!',
    rating: 5,
  },
  {
    name: 'James L.',
    text: 'I have tried many apps, but Lingo is the only one that kept me motivated every single day.',
    rating: 5,
  },
  {
    name: 'Elena K.',
    text: 'The bite-sized lessons are perfect for my busy schedule. Highly recommended!',
    rating: 5,
  },
];

export default function Testimonials() {
  return (
    <section className="py-20 px-6">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl font-extrabold text-center text-gray-900 tracking-tight">
          Loved by millions
        </h2>
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{opacity: 0, scale: 0.9}}
              whileInView={{opacity: 1, scale: 1}}
              transition={{duration: 0.5, delay: index * 0.1}}
              className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm"
            >
              <div className="flex gap-1 text-yellow-400">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} size={20} fill="currentColor" />
                ))}
              </div>
              <p className="mt-4 text-gray-600 italic">"{testimonial.text}"</p>
              <p className="mt-6 font-bold text-gray-900">— {testimonial.name}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
