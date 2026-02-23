import { useState } from 'react';
import type { Scenario } from '../../types';
import { formatBRL } from '../../utils/format';
import Panel from '../layout/Panel';
import ImportExportPanel from '../../components/ImportExportPanel';

interface Props {
  scenarios: Scenario[];
  currentId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onSave: (name: string) => void;
  onExportAll: () => void;
  onExportCurrent: (() => void) | undefined;
}

export default function ScenariosSection({
  scenarios,
  currentId,
  onSelect,
  onNew,
  onDuplicate,
  onDelete,
  onSave,
  onExportAll,
  onExportCurrent,
}: Props) {
  const [importOpen, setImportOpen] = useState(false);
  const [editingName, setEditingName] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState('');

  const handleSave = (id: string, name: string) => {
    if (id === currentId) onSave(name);
    setEditingName(null);
  };

  return (
    <div className="flex gap-3 h-full p-3 overflow-hidden">
      {/* Lista de cenários */}
      <div className="w-full max-w-xl flex flex-col gap-3 overflow-y-auto">
        <Panel
          title="Cenários"
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          }
          info="Gerencie cenários de planejamento. Cada cenário tem seus próprios parâmetros, alocação, ativos e eventos."
          actions={[{
            icon: (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            ),
            label: 'Novo cenário',
            onClick: onNew,
          }]}
        >
          <div className="space-y-2">
            {scenarios.map((s) => {
              const isActive = s.id === currentId;
              const isEditing = editingName === s.id;

              return (
                <div
                  key={s.id}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all ${
                    isActive
                      ? 'bg-brand/5 border-brand/30'
                      : 'border-faint hover:bg-card-alt'
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-brand' : 'bg-faint'}`} />

                  {isEditing ? (
                    <input
                      autoFocus
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      onBlur={() => handleSave(s.id, nameInput)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSave(s.id, nameInput);
                        if (e.key === 'Escape') setEditingName(null);
                      }}
                      className="flex-1 text-sm bg-input border border-outline rounded-lg px-2 py-1 text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
                    />
                  ) : (
                    <button
                      className="flex-1 text-left"
                      onClick={() => onSelect(s.id)}
                    >
                      <span className={`text-sm font-medium ${isActive ? 'text-brand' : 'text-body'}`}>
                        {s.name}
                      </span>
                      <span className="block text-[11px] text-muted">
                        Patrimônio: {formatBRL(s.inputs.patrimonio)} ·{' '}
                        {s.inputs.horizonte ?? 20} anos
                      </span>
                    </button>
                  )}

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        setEditingName(s.id);
                        setNameInput(s.name);
                        onSelect(s.id);
                      }}
                      title="Renomear"
                      className="w-6 h-6 rounded-md flex items-center justify-center text-muted hover:text-heading hover:bg-card-alt transition-colors"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => onDuplicate(s.id)}
                      title="Duplicar"
                      className="w-6 h-6 rounded-md flex items-center justify-center text-muted hover:text-heading hover:bg-card-alt transition-colors"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                    {scenarios.length > 1 && (
                      <button
                        onClick={() => onDelete(s.id)}
                        title="Excluir"
                        className="w-6 h-6 rounded-md flex items-center justify-center text-muted hover:text-red-500 dark:hover:text-ctp-red hover:bg-red-50 dark:hover:bg-ctp-red/10 transition-colors"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        {/* Import/Export */}
        <Panel
          title="Import / Export"
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          }
          info="Exporta/importa cenários em formato JSON versionado (schemaVersion: 1). Compatível com versões futuras via migrators."
        >
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={onExportAll}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline text-sm text-muted hover:bg-card-alt hover:text-heading transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Exportar todos
            </button>
            {onExportCurrent && (
              <button
                onClick={onExportCurrent}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline text-sm text-muted hover:bg-card-alt hover:text-heading transition-colors"
              >
                Exportar atual
              </button>
            )}
            <button
              onClick={() => setImportOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand/30 bg-brand/5 text-sm text-brand hover:bg-brand/10 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Importar
            </button>
          </div>
        </Panel>
      </div>

      <ImportExportPanel open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}
