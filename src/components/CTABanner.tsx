import {motion} from 'motion/react';

export default function CTABanner() {
  return (
    <section className="py-20 px-6">
      <div className="max-w-5xl mx-auto bg-gradient-to-r from-blue-600 to-cyan-500 rounded-[2.5rem] p-12 text-center text-white shadow-2xl">
        <div className="inline-block px-4 py-1 rounded-full bg-white/20 text-white text-sm font-semibold mb-6">Free to start</div>
        <h2 className="text-5xl font-extrabold font-serif">Ready to transform your future?</h2>
        <p className="mt-6 text-xl text-white/80 max-w-2xl mx-auto">Join thousands of students and start your journey today. No credit card required.</p>
        <div className="mt-10 flex gap-4 justify-center">
            <button className="bg-white text-blue-600 px-10 py-4 rounded-2xl text-xl font-bold hover:bg-slate-100 transition-colors">Get Started</button>
            <button className="bg-white/10 text-white px-10 py-4 rounded-2xl text-xl font-bold hover:bg-white/20 transition-colors backdrop-blur">Learn More</button>
        </div>
      </div>
    </section>
  );
}
