import { useState, useRef, useEffect } from 'react';
import type { Scenario } from '../types';

interface Props {
  scenarios: Scenario[];
  currentId: string | null;
  currentName: string;
  hasUnsaved: boolean;
  onSelect: (id: string) => void;
  onSave: (name: string) => void;
  onNew: () => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function ScenarioSelector({
  scenarios,
  currentId,
  currentName,
  hasUnsaved,
  onSelect,
  onSave,
  onNew,
  onDuplicate,
  onDelete,
}: Props) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveName, setSaveName] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const saveInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const openSaveModal = () => {
    setSaveName(currentName || 'Meu Cenário');
    setSaving(true);
    setDropdownOpen(false);
    setTimeout(() => saveInputRef.current?.focus(), 50);
  };

  const confirmSave = () => {
    if (saveName.trim()) {
      onSave(saveName.trim());
      setSaving(false);
    }
  };

  if (saving) {
    return (
      <div className="flex items-center gap-2">
        <input
          ref={saveInputRef}
          type="text"
          value={saveName}
          onChange={(e) => setSaveName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') confirmSave();
            if (e.key === 'Escape') setSaving(false);
          }}
          className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 w-48"
          placeholder="Nome do cenário"
        />
        <button
          onClick={confirmSave}
          className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
        >
          Salvar
        </button>
        <button
          onClick={() => setSaving(false)}
          className="text-slate-500 px-2 py-1.5 rounded-lg text-sm hover:bg-slate-100 transition-colors"
        >
          Cancelar
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2" ref={dropdownRef}>
      <div className="relative">
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-1.5 text-sm bg-white hover:bg-slate-50 transition-colors min-w-[160px]"
        >
          <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2v0" />
          </svg>
          <span className="flex-1 text-left truncate max-w-[160px]">
            {currentName || 'Novo cenário'}
            {hasUnsaved && currentId ? <span className="text-amber-500"> *</span> : null}
          </span>
          <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 top-full mt-1 w-72 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
            <div className="p-2 border-b border-slate-100">
              <button
                onClick={() => { onNew(); setDropdownOpen(false); }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 rounded-lg flex items-center gap-2 text-emerald-600 font-medium transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Novo cenário
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {scenarios.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">Nenhum cenário salvo ainda</p>
              ) : (
                scenarios.map((s) => (
                  <div
                    key={s.id}
                    className={`flex items-center px-3 py-2 hover:bg-slate-50 transition-colors ${s.id === currentId ? 'bg-emerald-50' : ''}`}
                  >
                    <button
                      className="flex-1 text-left text-sm truncate"
                      onClick={() => { onSelect(s.id); setDropdownOpen(false); }}
                    >
                      {s.id === currentId ? (
                        <span className="font-semibold text-emerald-700">{s.name}</span>
                      ) : (
                        <span className="text-slate-700">{s.name}</span>
                      )}
                    </button>
                    <div className="flex items-center gap-0.5 ml-2">
                      <button
                        onClick={() => { onDuplicate(s.id); setDropdownOpen(false); }}
                        className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Duplicar cenário"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Excluir "${s.name}"?`)) {
                            onDelete(s.id);
                            setDropdownOpen(false);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Excluir cenário"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <button
        onClick={openSaveModal}
        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
          hasUnsaved
            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
        }`}
      >
        {currentId ? 'Atualizar' : 'Salvar'}
      </button>
    </div>
  );
}
