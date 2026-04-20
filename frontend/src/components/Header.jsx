export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm group-hover:bg-blue-500 transition-colors">
            CG
          </div>
          <span className="font-semibold text-white">
            ClickGuard<span className="text-blue-400"> Checker</span>
          </span>
        </a>

        <nav className="hidden sm:flex items-center gap-6 text-sm text-slate-400">
          <a href="#results" className="hover:text-slate-200 transition-colors">Resultados</a>
          <a href="#info" className="hover:text-slate-200 transition-colors">¿Qué es Clickjacking?</a>
          <a
            href="https://owasp.org/www-community/attacks/Clickjacking"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-200 transition-colors"
          >
            OWASP ↗
          </a>
        </nav>

        <span className="text-xs text-slate-600 font-mono hidden md:block">v1.0.0</span>
      </div>
    </header>
  );
}
