import { useState } from 'react';
import axios from 'axios';
import Header from './components/Header.jsx';
import CheckForm from './components/CheckForm.jsx';
import ResultPanel from './components/ResultPanel.jsx';
import IframePreview from './components/IframePreview.jsx';
import InfoSection from './components/InfoSection.jsx';
import Footer from './components/Footer.jsx';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export default function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleCheck = async (url) => {
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await axios.post(`${API_URL}/check`, { url }, {
        timeout: 20000
      });
      setResult(response.data);
    } catch (err) {
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else if (err.code === 'ECONNABORTED') {
        setError('La solicitud tardó demasiado. El backend puede no estar corriendo.');
      } else {
        setError('No se pudo conectar con el servidor. Verifica que el backend esté activo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero section */}
        <section className="relative overflow-hidden border-b border-slate-800">
          {/* Fondo con gradiente decorativo */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 pointer-events-none" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-600/20 border border-blue-600/30 rounded-full text-blue-400 text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                Herramienta de auditoría defensiva
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 tracking-tight">
                Detecta vulnerabilidades de
                <span className="text-blue-400"> Clickjacking</span>
              </h1>
              <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                Analiza las cabeceras HTTP de seguridad de cualquier sitio web que gestiones.
                Solo para uso en sitios propios o con autorización explícita.
              </p>
            </div>

            <CheckForm onSubmit={handleCheck} loading={loading} />

            {/* Advertencia ética */}
            <p className="text-center text-slate-500 text-sm mt-6">
              ⚠️ Usa esta herramienta únicamente en sitios que administras o para los que tienes autorización.
            </p>
          </div>
        </section>

        {/* Resultados */}
        {(result || error || loading) && (
          <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
            {loading && (
              <div className="flex flex-col items-center justify-center py-16 gap-4">
                <div className="spinner w-10 h-10 border-4 border-blue-600/30 border-t-blue-500 rounded-full" />
                <p className="text-slate-400">Analizando cabeceras de seguridad...</p>
              </div>
            )}

            {error && !loading && (
              <div className="card p-6 border-red-800/50 bg-red-950/30 animate-fadeInUp">
                <div className="flex items-start gap-3">
                  <span className="text-red-400 text-xl mt-0.5">✕</span>
                  <div>
                    <h3 className="text-red-400 font-semibold mb-1">Error en la solicitud</h3>
                    <p className="text-slate-400 text-sm">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {result && !loading && (
              <div className="animate-fadeInUp space-y-6">
                <ResultPanel result={result} />
                <IframePreview url={result.url} protection={result.protection} />
              </div>
            )}
          </section>
        )}

        <InfoSection />
      </main>

      <Footer />
    </div>
  );
}
