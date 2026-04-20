export default function Footer() {
  return (
    <footer className="border-t border-slate-800 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-blue-600/50 rounded flex items-center justify-center text-white text-xs font-bold">CG</div>
          <span>ClickGuard Checker — Herramienta de auditoría defensiva</span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="https://owasp.org/www-community/attacks/Clickjacking"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-400 transition-colors"
          >
            OWASP
          </a>
          <a
            href="https://developer.mozilla.org/es/docs/Web/HTTP/Headers/X-Frame-Options"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-400 transition-colors"
          >
            MDN Docs
          </a>
          <span>MIT License</span>
        </div>
      </div>
    </footer>
  );
}
