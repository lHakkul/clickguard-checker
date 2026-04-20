import { useState, useEffect } from 'react';

export default function IframePreview({ url, protection }) {
  const [iframeState, setIframeState] = useState('loading'); // loading | loaded | blocked

  useEffect(() => {
    setIframeState('loading');
  }, [url]);

  const handleLoad = () => {
    setIframeState('loaded');
  };

  const handleError = () => {
    setIframeState('blocked');
  };

  return (
    <div className="card p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-white font-semibold">Vista previa en iframe</h3>
          <p className="text-slate-500 text-sm mt-0.5">
            Prueba pasiva: intenta cargar el sitio en un iframe controlado.
          </p>
        </div>
        <button
          onClick={() => setIframeState('loading')}
          className="px-4 py-2 text-sm bg-slate-800 hover:bg-slate-700 border border-slate-700
                     text-slate-300 rounded-xl transition-colors"
        >
          Recargar
        </button>
      </div>

      {/* Nota aclaratoria de limitaciones del navegador */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-3 text-xs text-slate-500">
        <strong className="text-slate-400">Nota técnica:</strong> El navegador puede bloquear el iframe por políticas
        de seguridad (X-Frame-Options, CSP) <em>después</em> de cargar la respuesta, sin generar un error
        JavaScript detectable. Un iframe que no muestra contenido no significa necesariamente que el sitio sea seguro —
        valida siempre las cabeceras en los resultados superiores.
      </div>

      {iframeState === 'loading' && (
        <div className="relative h-64 bg-slate-800/30 rounded-xl overflow-hidden border border-slate-700">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="spinner w-8 h-8 border-4 border-blue-600/30 border-t-blue-500 rounded-full" />
            <p className="text-slate-500 text-sm">Intentando cargar el iframe...</p>
          </div>
          <iframe
            src={url}
            title="Vista previa del sitio analizado"
            className="w-full h-full opacity-0"
            sandbox="allow-scripts allow-same-origin"
            onLoad={handleLoad}
            onError={handleError}
          />
        </div>
      )}

      {iframeState === 'loaded' && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 px-3 py-2 bg-amber-950/40 border border-amber-800/40 rounded-lg text-amber-300 text-sm">
            <span>⚠</span>
            <span>
              El iframe cargó sin error del lado del cliente. El navegador puede bloquear el renderizado de forma
              silenciosa. Consulta el análisis de cabeceras para el veredicto definitivo.
            </span>
          </div>
          <div className="relative h-96 bg-slate-800/30 rounded-xl overflow-hidden border border-slate-700">
            <iframe
              src={url}
              title="Vista previa del sitio analizado"
              className="w-full h-full"
              sandbox="allow-scripts allow-same-origin"
            />
          </div>
        </div>
      )}

      {iframeState === 'blocked' && (
        <div className="h-48 bg-emerald-950/30 border border-emerald-800/40 rounded-xl
                        flex flex-col items-center justify-center gap-2 text-emerald-400">
          <span className="text-3xl">🛡️</span>
          <p className="font-semibold">Embebido bloqueado</p>
          <p className="text-slate-500 text-sm">El navegador rechazó cargar el sitio en un iframe.</p>
        </div>
      )}
    </div>
  );
}
