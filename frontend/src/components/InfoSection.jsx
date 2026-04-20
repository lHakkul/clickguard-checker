function InfoCard({ icon, title, children }) {
  return (
    <div className="card p-6 space-y-3">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <h3 className="text-white font-semibold">{title}</h3>
      </div>
      <div className="text-slate-400 text-sm leading-relaxed space-y-2">
        {children}
      </div>
    </div>
  );
}

function CodeBlock({ children }) {
  return (
    <pre className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-xs text-emerald-400 font-mono overflow-x-auto">
      {children}
    </pre>
  );
}

export default function InfoSection() {
  return (
    <section id="info" className="border-t border-slate-800 py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-3">
            ¿Qué es el Clickjacking?
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Conoce el ataque, cómo funciona y las defensas disponibles para proteger tus aplicaciones.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 mb-10">
          <InfoCard icon="🎭" title="¿Qué es Clickjacking?">
            <p>
              El Clickjacking (también conocido como <em>UI Redressing</em>) es un ataque en el que un usuario
              es engañado para hacer clic en algo diferente a lo que percibe visualmente.
            </p>
            <p>
              El atacante embebe la página víctima en un <code className="text-blue-400">iframe</code> invisible
              sobre una página falsa. Cuando el usuario interactúa, sin saberlo ejecuta acciones en el sitio real.
            </p>
          </InfoCard>

          <InfoCard icon="⚠️" title="¿Por qué es peligroso?">
            <p>
              Puede usarse para engañar a usuarios autenticados y hacer que realicen acciones como:
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>Cambiar configuraciones de cuenta</li>
              <li>Realizar transferencias o compras</li>
              <li>Compartir datos sin consentimiento</li>
              <li>Ejecutar cambios administrativos</li>
            </ul>
            <p>
              Está catalogado por <strong>OWASP</strong> como una vulnerabilidad web relevante.
            </p>
          </InfoCard>
        </div>

        <div className="card p-6 mb-6">
          <h3 className="text-white font-semibold mb-4">🛡️ Cabeceras que mitigan Clickjacking</h3>
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 bg-blue-600/20 text-blue-400 text-xs font-mono rounded">X-Frame-Options</span>
                <span className="text-slate-500 text-xs">Legacy — amplio soporte</span>
              </div>
              <p className="text-slate-400 text-sm mb-3">
                Indica al navegador si la página puede ser embebida en un iframe. Tiene tres valores posibles:
              </p>
              <div className="space-y-2">
                <CodeBlock>X-Frame-Options: DENY</CodeBlock>
                <p className="text-slate-500 text-xs">Bloquea completamente el embebido desde cualquier origen.</p>
                <CodeBlock>X-Frame-Options: SAMEORIGIN</CodeBlock>
                <p className="text-slate-500 text-xs">Permite embebido solo desde el mismo dominio.</p>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 bg-emerald-600/20 text-emerald-400 text-xs font-mono rounded">Content-Security-Policy</span>
                <span className="text-slate-500 text-xs">Moderno — recomendado por OWASP</span>
              </div>
              <p className="text-slate-400 text-sm mb-3">
                La directiva <code className="text-blue-400">frame-ancestors</code> en CSP es la solución moderna y
                más granular. Tiene precedencia sobre X-Frame-Options en navegadores modernos.
              </p>
              <div className="space-y-2">
                <CodeBlock>{"Content-Security-Policy: frame-ancestors 'none';"}</CodeBlock>
                <p className="text-slate-500 text-xs">Bloquea completamente el embebido. Equivalente a X-Frame-Options: DENY.</p>
                <CodeBlock>{"Content-Security-Policy: frame-ancestors 'self';"}</CodeBlock>
                <p className="text-slate-500 text-xs">Permite embebido solo desde el mismo origen.</p>
                <CodeBlock>{"Content-Security-Policy: frame-ancestors 'self' https://app.tudominio.com;"}</CodeBlock>
                <p className="text-slate-500 text-xs">Permite embebido desde el mismo origen y un dominio específico de confianza.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-white font-semibold mb-4">✅ Buenas prácticas de configuración</h3>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <p className="text-slate-400 text-sm font-medium mb-3">Nginx</p>
              <CodeBlock>{`add_header X-Frame-Options "DENY" always;
add_header Content-Security-Policy "frame-ancestors 'none';" always;`}</CodeBlock>
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium mb-3">Apache</p>
              <CodeBlock>{`Header always set X-Frame-Options "DENY"
Header always set Content-Security-Policy "frame-ancestors 'none';"`}</CodeBlock>
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium mb-3">Express (Node.js)</p>
              <CodeBlock>{`app.use(helmet({
  frameguard: { action: 'deny' },
  contentSecurityPolicy: {
    directives: {
      frameAncestors: ["'none'"]
    }
  }
}));`}</CodeBlock>
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium mb-3">Django (Python)</p>
              <CodeBlock>{`# settings.py
X_FRAME_OPTIONS = 'DENY'
SECURE_CONTENT_TYPE_NOSNIFF = True`}</CodeBlock>
            </div>
          </div>
        </div>

        {/* Aviso de uso ético */}
        <div className="mt-8 p-4 border border-slate-700 rounded-xl bg-slate-900/50">
          <p className="text-slate-500 text-sm text-center">
            <span className="text-slate-400 font-medium">⚠️ Aviso legal:</span> Esta herramienta es solo para
            auditoría defensiva en sitios propios o con autorización explícita. El uso no autorizado contra
            terceros puede ser ilegal bajo las leyes aplicables de tu país.
          </p>
        </div>
      </div>
    </section>
  );
}
