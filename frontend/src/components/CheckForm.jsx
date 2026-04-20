import { useState } from 'react';

function isValidUrl(raw) {
  try {
    const url = new URL(raw.startsWith('http') ? raw : 'https://' + raw);
    return url.hostname.includes('.') && url.hostname.length > 3;
  } catch {
    return false;
  }
}

export default function CheckForm({ onSubmit, loading }) {
  const [url, setUrl] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = url.trim();

    if (!trimmed) {
      setValidationError('Ingresa una URL para analizar.');
      return;
    }
    if (!isValidUrl(trimmed)) {
      setValidationError('Ingresa una URL válida, por ejemplo: https://ejemplo.com');
      return;
    }

    setValidationError('');
    onSubmit(trimmed);
  };

  const handleChange = (e) => {
    setUrl(e.target.value);
    if (validationError) setValidationError('');
  };

  const examples = ['https://example.com', 'https://github.com', 'https://wikipedia.org'];

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="card p-2 flex flex-col sm:flex-row gap-2">
        <div className="flex-1 relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm pointer-events-none select-none">
            🔗
          </span>
          <input
            type="text"
            value={url}
            onChange={handleChange}
            placeholder="https://tu-sitio.com"
            className="input-url pl-9"
            disabled={loading}
            autoFocus
            autoComplete="off"
            spellCheck="false"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="btn-primary whitespace-nowrap"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="spinner w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
              Analizando...
            </span>
          ) : (
            '🔍 Analizar'
          )}
        </button>
      </div>

      {validationError && (
        <p className="text-red-400 text-sm mt-2 text-center">{validationError}</p>
      )}

      <div className="flex flex-wrap justify-center gap-2 mt-4">
        <span className="text-slate-600 text-xs">Ejemplos:</span>
        {examples.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => { setUrl(ex); setValidationError(''); }}
            className="text-xs text-slate-500 hover:text-blue-400 transition-colors font-mono"
            disabled={loading}
          >
            {ex}
          </button>
        ))}
      </div>
    </form>
  );
}
