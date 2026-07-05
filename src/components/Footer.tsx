export default function Footer() {
  return (
    <footer className="bg-slate-50 text-slate-600 py-12 px-6 border-t border-slate-100">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <span className="text-slate-900 font-bold text-xl">Ilesy Academy © 2026</span>
        <div className="flex gap-8 font-medium">
          <a href="#" className="hover:text-slate-900 transition-colors">About</a>
          <a href="#" className="hover:text-slate-900 transition-colors">Careers</a>
          <a href="#" className="hover:text-slate-900 transition-colors">Support</a>
        </div>
      </div>
    </footer>
  );
}
