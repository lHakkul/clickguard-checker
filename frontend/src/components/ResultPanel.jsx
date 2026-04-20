function BadgeLevel({ code, level }) {
  const classes = {
    protected: 'badge-protected',
    partial: 'badge-partial',
    exposed: 'badge-exposed',
    unverifiable: 'badge-unverifiable'
  };
  const icons = {
    protected: '✓',
    partial: '⚠',
    exposed: '✕',
    unverifiable: '?'
  };
  return (
    <span className={classes[code] || 'badge-unverifiable'}>
      {icons[code] || '?'} {level}
    </span>
  );
}

function HeaderRow({ label, value, safe, present }) {
  const statusColor = !present
    ? 'text-red-400'
    : safe
    ? 'text-emerald-400'
    : 'text-amber-400';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 border-b border-slate-800 last:border-0 gap-1">
      <span className="text-slate-400 text-sm font-mono">{label}</span>
      <div className="flex items-center gap-2">
        <span className={`text-sm font-medium ${statusColor}`}>
          {value || '—'}
        </span>
        {present !== undefined && (
          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${safe ? 'bg-emerald-500' : present ? 'bg-amber-500' : 'bg-red-500'}`} />
        )}
      </div>
    </div>
  );
}

function RawHeaderBadge({ name, value }) {
  if (!value) return null;
  return (
    <div className="bg-slate-800/60 rounded-lg p-3 font-mono text-xs">
      <span className="text-blue-400">{name}:</span>{' '}
      <span className="text-slate-300 break-all">{value}</span>
    </div>
  );
}

export default function ResultPanel({ result }) {
  const {
    url, hostname, finalUrl, ip, timestamp, responseStatus,
    redirected, xFrameOptions, csp, protection, rawHeaders
  } = result;

  const formattedDate = new Date(timestamp).toLocaleString('es-ES', {
    dateStyle: 'medium', timeStyle: 'medium'
  });

  const statusColor =
    responseStatus >= 200 && responseStatus < 300 ? 'text-emerald-400' :
    responseStatus >= 300 && responseStatus < 400 ? 'text-amber-400' :
    'text-red-400';

  return (
    <div id="results" className="card p-6 space-y-6">
      {/* Encabezado resultado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-slate-500 text-xs mb-1">Sitio analizado</p>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 font-medium text-lg break-all transition-colors"
          >
            {hostname}
          </a>
          {redirected && (
            <p className="text-slate-500 text-xs mt-1">
              → Redirigido a: <span className="text-slate-400 font-mono">{finalUrl}</span>
            </p>
          )}
        </div>
        <BadgeLevel code={protection.code} level={protection.level} />
      </div>

      {/* Interpretación */}
      <div className={`rounded-xl p-4 border text-sm ${
        protection.code === 'protected' ? 'bg-emerald-950/40 border-emerald-800/40 text-emerald-300' :
        protection.code === 'partial' ? 'bg-amber-950/40 border-amber-800/40 text-amber-300' :
        protection.code === 'exposed' ? 'bg-red-950/40 border-red-800/40 text-red-300' :
        'bg-slate-800/40 border-slate-700/40 text-slate-400'
      }`}>
        <p className="font-medium mb-1">Interpretación</p>
        <p>{protection.description}</p>
      </div>

      {/* Recomendaciones */}
      {protection.recommendations && protection.recommendations.length > 0 && (
        <div className="space-y-2">
          <p className="text-slate-400 text-sm font-medium">Recomendaciones</p>
          <ul className="space-y-1.5">
            {protection.recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2 text-slate-400 text-sm">
                <span className="text-blue-500 mt-0.5 flex-shrink-0">→</span>
                {rec}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Cabeceras analizadas */}
      <div>
        <p className="text-slate-400 text-sm font-medium mb-3">Análisis de cabeceras</p>
        <div className="card p-0 overflow-hidden">
          <HeaderRow
            label="X-Frame-Options"
            value={xFrameOptions.status}
            present={xFrameOptions.present}
            safe={xFrameOptions.safe}
          />
          <HeaderRow
            label="CSP (frame-ancestors)"
            value={csp.frameAncestors ? `frame-ancestors ${csp.frameAncestors}` : csp.status}
            present={csp.present && !!csp.frameAncestors}
            safe={csp.safe}
          />
          <HeaderRow
            label="Código HTTP"
            value={responseStatus ? `${responseStatus}` : 'No disponible'}
            present={!!responseStatus}
            safe={responseStatus >= 200 && responseStatus < 400}
          />
          <HeaderRow
            label="IP resuelta"
            value={ip}
            present={ip && ip !== 'No resolvible'}
            safe={ip && ip !== 'No resolvible'}
          />
          <HeaderRow
            label="Fecha de análisis"
            value={formattedDate}
            present={true}
            safe={true}
          />
        </div>
      </div>

      {/* Cabeceras raw */}
      {Object.values(rawHeaders).some(Boolean) && (
        <div>
          <p className="text-slate-400 text-sm font-medium mb-3">Valores raw de cabeceras</p>
          <div className="space-y-2">
            {Object.entries(rawHeaders).map(([name, value]) =>
              value ? <RawHeaderBadge key={name} name={name} value={value} /> : null
            )}
          </div>
        </div>
      )}
    </div>
  );
}
