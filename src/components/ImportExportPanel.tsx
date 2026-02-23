import { useState, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { ImportMode } from '../utils/importExport';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function ImportExportPanel({ open, onClose }: Props) {
  const { scenarios, exportAll, exportCurrent, importFromString, currentId } = useAppStore();
  const [mode, setMode] = useState<ImportMode>('merge');
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleFile = async (file: File) => {
    if (!file.name.endsWith('.json')) {
      setStatus({ type: 'error', message: 'Apenas arquivos .json são suportados.' });
      return;
    }
    const text = await file.text();
    const result = importFromString(text, mode);
    if (result.ok) {
      const count = result.scenarios?.length ?? 0;
      setStatus({ type: 'success', message: `${count} cenário(s) importado(s) com sucesso!` });
    } else {
      setStatus({ type: 'error', message: result.errors?.join('\n') ?? 'Erro desconhecido.' });
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/40 dark:bg-black/60 z-40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl border border-outline shadow-2xl w-full max-w-lg overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-faint">
            <div>
              <h2 className="text-lg font-bold text-heading">Exportar / Importar</h2>
              <p className="text-xs text-muted mt-0.5">Salve e restaure cenários em JSON</p>
            </div>
            <button onClick={onClose} className="p-2 text-muted hover:text-heading hover:bg-card-alt rounded-xl transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="px-6 py-5 space-y-5">
            {/* Export */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-heading">Exportar</p>
              <div className="flex gap-2">
                {currentId && (
                  <button
                    onClick={() => exportCurrent()}
                    className="flex-1 flex items-center justify-center gap-2 bg-brand text-brand-fg py-2.5 rounded-xl text-sm font-medium hover:bg-brand-hover transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Cenário atual
                  </button>
                )}
                <button
                  onClick={() => exportAll()}
                  className="flex-1 flex items-center justify-center gap-2 border border-brand text-brand py-2.5 rounded-xl text-sm font-medium hover:bg-brand/5 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Todos ({scenarios.length})
                </button>
              </div>
              <p className="text-xs text-muted">Formato JSON versionado (schemaVersion: 1). Compatível com importações futuras.</p>
            </div>

            <div className="border-t border-faint" />

            {/* Import mode */}
            <div className="space-y-3">
              <p className="text-sm font-semibold text-heading">Importar</p>

              <div className="flex bg-faint rounded-xl p-1 gap-1">
                <button
                  onClick={() => setMode('merge')}
                  className={`flex-1 text-xs py-2 rounded-lg font-medium transition-all ${
                    mode === 'merge' ? 'bg-card shadow-sm text-heading' : 'text-subtle hover:text-body'
                  }`}
                >
                  Mesclar (novos IDs em conflito)
                </button>
                <button
                  onClick={() => setMode('replace')}
                  className={`flex-1 text-xs py-2 rounded-lg font-medium transition-all ${
                    mode === 'replace' ? 'bg-card shadow-sm text-heading' : 'text-subtle hover:text-body'
                  }`}
                >
                  Substituir (mesmo ID)
                </button>
              </div>

              {/* Drop zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`rounded-xl border-2 border-dashed py-8 text-center cursor-pointer transition-all ${
                  dragging
                    ? 'border-brand bg-brand/5 scale-[1.01]'
                    : 'border-outline hover:border-brand hover:bg-brand/5'
                }`}
              >
                <svg className="w-8 h-8 text-muted mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                <p className="text-sm text-body font-medium">Arraste um arquivo .json aqui</p>
                <p className="text-xs text-muted mt-1">ou clique para selecionar</p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleFileInput}
              />
            </div>

            {/* Status */}
            {status && (
              <div className={`rounded-xl border px-4 py-3 text-sm ${
                status.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-ctp-green/10 dark:border-ctp-green/30 dark:text-ctp-green'
                  : 'bg-red-50 border-red-200 text-red-700 dark:bg-ctp-red/10 dark:border-ctp-red/30 dark:text-ctp-red'
              }`}>
                <div className="flex items-start gap-2">
                  {status.type === 'success' ? (
                    <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.539-1.333-3.308 0L3.732 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  )}
                  <p className="whitespace-pre-wrap">{status.message}</p>
                </div>
                <button
                  onClick={() => setStatus(null)}
                  className="mt-2 text-xs underline opacity-70 hover:opacity-100"
                >
                  Fechar
                </button>
              </div>
            )}
          </div>

          <div className="px-6 py-4 border-t border-faint flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-subtle hover:text-heading hover:bg-card-alt rounded-xl transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
