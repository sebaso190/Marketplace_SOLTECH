import React, { useState, useEffect } from 'react';
import { X, RefreshCw, CheckCircle2, KeyRound, AlertCircle, ExternalLink, Trash2 } from 'lucide-react';

export default function TmdbSettingsModal({
  isOpen,
  onClose,
  currentKey,
  keySource,
  isLive,
  lastSyncedAt,
  onSaveAndSync,
  onResetToLocal,
}) {
  const [apiKeyInput, setApiKeyInput] = useState(currentKey || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setApiKeyInput(currentKey || '');
    setError('');
  }, [currentKey, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!apiKeyInput.trim()) {
      setError('Ingresa tu API Key v3 o Read Access Token de TMDB.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onSaveAndSync(apiKeyInput.trim());
      onClose();
    } catch (err) {
      setError(err?.message || 'No se pudo conectar con TMDB.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Configurar API TMDB"
    >
      <div
        className="glass-panel w-full max-w-lg rounded-3xl border border-cyan-400/25 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Sincronización Automática TMDB
              </h3>
              <p className="text-xs text-slate-400">
                Actualiza estrenos, pósters, plataformas CO y tráilers reales
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Status badge */}
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/75 px-4 py-3 text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isLive ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-amber-400'
              }`}
            />
            <span className="font-semibold text-white">
              {isLive ? 'Conectado en vivo con TMDB' : 'Usando cartelera local de ejemplo'}
            </span>
          </div>
          {lastSyncedAt && (
            <span className="font-mono-num text-[11px] text-slate-400">
              {new Date(lastSyncedAt).toLocaleTimeString('es-CO', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                API Key (v3) o Token (v4) de TMDB
              </label>
              <a
                href="https://www.themoviedb.org/settings/api"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 hover:underline"
              >
                Obtener gratis <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="Pega aquí tu API Key o Bearer Token..."
              disabled={keySource === 'env'}
              className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 font-mono-num text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none disabled:opacity-60"
            />
            <p className="mt-1.5 text-[11px] text-slate-400 leading-relaxed">
              {keySource === 'env'
                ? 'Configurada desde variable de entorno VITE_TMDB_API_KEY.'
                : 'Se guarda en este navegador (localStorage) para probar en vivo. Para producción pública, agrégala en tu archivo .env como VITE_TMDB_API_KEY.'}
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {isLive && keySource !== 'env' ? (
              <button
                type="button"
                onClick={() => {
                  onResetToLocal();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-rose-300 transition cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Volver a datos locales
              </button>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:brightness-110 transition cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Sincronizando TMDB...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Guardar y Sincronizar Tendencias
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
