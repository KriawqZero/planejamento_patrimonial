import { useState } from 'react';
import type { Category, ScenarioInputs } from '../types';
import { formatBRL } from '../utils/format';

interface Props {
  inputs: ScenarioInputs;
  onChange: (inputs: ScenarioInputs) => void;
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

const CATEGORY_ICONS: Record<string, string> = {
  moradia: '🏠', alimentação: '🍽️', saúde: '❤️',
  carro: '🚗', carros: '🚗', transporte: '🚌',
  viagem: '✈️', viagens: '✈️', lazer: '🎭',
  educação: '📚', vestuário: '👗', pet: '🐾',
  assinaturas: '📱',
};

function getCategoryIcon(name: string): string {
  return CATEGORY_ICONS[name.toLowerCase()] ?? '💰';
}

// ── Exemplo copiável ────────────────────────────────────────

const EXAMPLE_JSON = JSON.stringify(
  [
    { name: 'Moradia',      monthlyValue: 3000 },
    { name: 'Alimentação',  monthlyValue: 1500 },
    { name: 'Saúde',        monthlyValue: 500  },
    { name: 'Transporte',   monthlyValue: 800  },
    { name: 'Educação',     monthlyValue: 600  },
    { name: 'Lazer',        monthlyValue: 400  },
    { name: 'Assinaturas',  monthlyValue: 200  },
    { name: 'Vestuário',    monthlyValue: 300  },
  ],
  null,
  2,
);

// ── Modal de importação JSON ──────────────────────────────────

function ImportJsonModal({
  onImport,
  onClose,
}: {
  onImport: (categories: Category[]) => void;
  onClose: () => void;
}) {
  const [raw, setRaw] = useState('');
  const [error, setError] = useState('');
  const [showExample, setShowExample] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleImport = () => {
    setError('');
    const text = raw.trim();
    if (!text) { setError('Cole o JSON acima antes de importar.'); return; }

    try {
      const parsed = JSON.parse(text);
      const arr = Array.isArray(parsed) ? parsed : [parsed];

      const categories: Category[] = arr.map((item: Record<string, unknown>, idx: number) => {
        const name = typeof item.name === 'string' ? item.name.trim() : `Categoria ${idx + 1}`;
        const monthly =
          typeof item.monthlyValue === 'number' ? item.monthlyValue :
          typeof item.value        === 'number' ? item.value        :
          typeof item.valor        === 'number' ? item.valor        :
          typeof item.monthly      === 'number' ? item.monthly      :
          0;
        return { id: genId(), name, monthlyValue: Math.max(0, monthly) };
      });

      if (categories.length === 0) { setError('Nenhuma categoria encontrada no JSON.'); return; }
      onImport(categories);
      onClose();
    } catch {
      setError('JSON inválido. Verifique a sintaxe e tente novamente.');
    }
  };

  const copyExample = () => {
    navigator.clipboard.writeText(EXAMPLE_JSON).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-card border border-outline rounded-2xl shadow-2xl w-full max-w-lg flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-faint">
          <div>
            <h3 className="text-sm font-bold text-heading">Importar categorias via JSON</h3>
            <p className="text-xs text-muted mt-0.5">Cole um array de categorias no campo abaixo</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-card-alt flex items-center justify-center text-muted hover:text-heading transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-3 flex-1">
          {/* Textarea */}
          <textarea
            autoFocus
            value={raw}
            onChange={(e) => { setRaw(e.target.value); setError(''); }}
            placeholder={`Cole aqui o JSON das categorias...\n\nEx.: [{ "name": "Moradia", "monthlyValue": 3000 }, ...]`}
            rows={8}
            className="w-full border border-outline rounded-xl px-3 py-2.5 text-sm bg-input text-heading font-mono focus:outline-none focus:ring-2 focus:ring-input-ring resize-none"
            spellCheck={false}
          />

          {/* Erro */}
          {error && (
            <p className="text-xs text-red-600 dark:text-ctp-red flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.539-1.333-3.308 0L3.732 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {error}
            </p>
          )}

          {/* Campos aceitos */}
          <div className="text-xs text-subtle space-y-0.5">
            <p className="font-semibold text-muted">Campos aceitos por item:</p>
            <p><code className="bg-card-alt px-1 rounded">name</code> — nome da categoria (string)</p>
            <p>
              <code className="bg-card-alt px-1 rounded">monthlyValue</code>{' '}
              ou{' '}
              <code className="bg-card-alt px-1 rounded">value</code>{' '}
              ou{' '}
              <code className="bg-card-alt px-1 rounded">valor</code>{' '}
              — valor mensal (número)
            </p>
          </div>

          {/* Exemplo recolhível */}
          <div className="rounded-xl border border-faint overflow-hidden">
            <button
              onClick={() => setShowExample((v) => !v)}
              className="w-full flex items-center justify-between px-3 py-2 hover:bg-card-alt transition-colors text-xs"
            >
              <span className="font-semibold text-subtle flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                Ver exemplo copiável
              </span>
              <svg
                className={`w-3.5 h-3.5 text-muted transition-transform ${showExample ? 'rotate-180' : ''}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showExample && (
              <div className="border-t border-faint">
                <div className="flex items-center justify-between px-3 py-1.5 bg-card-alt">
                  <span className="text-[10px] font-semibold text-muted uppercase tracking-wider">
                    Exemplo — 8 categorias
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={copyExample}
                      className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-lg transition-colors font-medium ${
                        copied
                          ? 'text-emerald-600 dark:text-ctp-green bg-emerald-50 dark:bg-ctp-green/10'
                          : 'text-muted hover:text-heading hover:bg-card'
                      }`}
                    >
                      {copied ? (
                        <>
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                          Copiado!
                        </>
                      ) : (
                        <>
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          Copiar
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => setRaw(EXAMPLE_JSON)}
                      className="text-xs px-2 py-0.5 rounded-lg text-brand hover:bg-brand/5 transition-colors font-medium"
                    >
                      Usar exemplo
                    </button>
                  </div>
                </div>
                <pre className="px-3 py-2.5 text-[11px] font-mono text-body bg-card leading-relaxed overflow-x-auto max-h-52 overflow-y-auto">
                  {EXAMPLE_JSON}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-faint bg-card-alt/50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-xl border border-outline text-muted hover:bg-card hover:text-heading transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleImport}
            className="px-4 py-2 text-sm rounded-xl bg-brand text-brand-fg font-semibold hover:bg-brand-hover transition-colors"
          >
            Importar categorias
          </button>
        </div>
      </div>
    </div>
  );
}

// ── ExpenseEditor ─────────────────────────────────────────────

export default function ExpenseEditor({ inputs, onChange }: Props) {
  const [importModalOpen, setImportModalOpen] = useState(false);

  const set = <K extends keyof ScenarioInputs>(key: K, value: ScenarioInputs[K]) =>
    onChange({ ...inputs, [key]: value });

  const totalCategories = inputs.categories.reduce((sum, c) => sum + c.monthlyValue, 0);
  const monthlySpend = inputs.useCategories ? totalCategories : inputs.gastoMensalManual;
  const annualSpend = monthlySpend * 12;

  const addCategory = () => {
    set('categories', [...inputs.categories, { id: genId(), name: 'Nova categoria', monthlyValue: 0 }]);
  };

  const importCategories = (imported: Category[]) => {
    // Uma única chamada onChange: evita stale closure (duas chamadas set()
    // separadas usariam o mesmo `inputs` antigo e a segunda sobrescreveria a primeira)
    onChange({ ...inputs, categories: imported, useCategories: true });
  };

  const updateCategory = (id: string, field: keyof Category, value: string | number) => {
    set('categories', inputs.categories.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const removeCategory = (id: string) => {
    set('categories', inputs.categories.filter((c) => c.id !== id));
  };

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-outline overflow-hidden">
      <div className="px-5 py-4 border-b border-faint">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-heading text-sm uppercase tracking-wider flex items-center gap-2">
            <svg className="w-4 h-4 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Gastos Mensais
          </h2>
          <div className="text-right">
            <p className="text-xs text-muted">Total/mês</p>
            <p className="text-sm font-bold text-heading">{formatBRL(monthlySpend)}</p>
          </div>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        {/* Toggle */}
        <div className="flex bg-faint rounded-xl p-1 gap-1">
          <button
            onClick={() => set('useCategories', false)}
            className={`flex-1 text-xs py-2 rounded-lg font-medium transition-all ${
              !inputs.useCategories
                ? 'bg-card shadow-sm text-heading'
                : 'text-subtle hover:text-body'
            }`}
          >
            Total Manual
          </button>
          <button
            onClick={() => set('useCategories', true)}
            className={`flex-1 text-xs py-2 rounded-lg font-medium transition-all ${
              inputs.useCategories
                ? 'bg-card shadow-sm text-heading'
                : 'text-subtle hover:text-body'
            }`}
          >
            Por Categorias
          </button>
        </div>

        {!inputs.useCategories ? (
          <div>
            <label className="block text-sm font-medium text-body mb-1">Gasto mensal total</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm font-semibold pointer-events-none">
                R$
              </span>
              <input
                type="number"
                value={inputs.gastoMensalManual || ''}
                min={0}
                step={100}
                onChange={(e) => set('gastoMensalManual', Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full pl-9 pr-3 py-2.5 border border-outline rounded-xl text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring focus:border-transparent"
                placeholder="10.000"
              />
            </div>
            <p className="text-xs text-muted mt-1">Soma de todas as suas despesas mensais</p>
          </div>
        ) : (
          <div className="space-y-2">
            {inputs.categories.map((cat) => (
              <div key={cat.id} className="flex items-center gap-2">
                <span className="text-base w-6 text-center shrink-0 select-none">
                  {getCategoryIcon(cat.name)}
                </span>
                <input
                  type="text"
                  value={cat.name}
                  onChange={(e) => updateCategory(cat.id, 'name', e.target.value)}
                  className="flex-1 min-w-0 border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring focus:border-transparent"
                  placeholder="Categoria"
                />
                <div className="relative w-28 shrink-0">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted text-xs font-semibold pointer-events-none">
                    R$
                  </span>
                  <input
                    type="number"
                    value={cat.monthlyValue || ''}
                    min={0}
                    step={50}
                    onChange={(e) =>
                      updateCategory(cat.id, 'monthlyValue', Math.max(0, parseFloat(e.target.value) || 0))
                    }
                    className="w-full pl-7 pr-2 py-2 border border-outline rounded-xl text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring focus:border-transparent"
                    placeholder="0"
                  />
                </div>
                <button
                  onClick={() => removeCategory(cat.id)}
                  className="p-2 text-muted hover:text-red-400 dark:hover:text-ctp-red hover:bg-red-50 dark:hover:bg-ctp-red/10 rounded-lg transition-colors shrink-0"
                  aria-label="Remover categoria"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}

            <div className="flex gap-2">
              <button
                onClick={addCategory}
                className="flex-1 border-2 border-dashed border-outline rounded-xl py-2.5 text-sm text-muted hover:border-brand hover:text-brand hover:bg-brand/5 transition-all flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Adicionar
              </button>
              <button
                onClick={() => setImportModalOpen(true)}
                title="Importar categorias via JSON"
                className="border-2 border-dashed border-outline rounded-xl px-3 py-2.5 text-sm text-muted hover:border-brand hover:text-brand hover:bg-brand/5 transition-all flex items-center gap-1.5"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                JSON
              </button>
            </div>

            {inputs.categories.length > 0 && (
              <div className="flex justify-between items-center pt-2 border-t border-faint">
                <span className="text-xs text-subtle">Total mensal</span>
                <span className="text-sm font-bold text-heading">{formatBRL(totalCategories)}</span>
              </div>
            )}
          </div>
        )}

        <div className="rounded-xl bg-card-alt border border-faint px-4 py-3 grid grid-cols-2 gap-2 text-center">
          <div>
            <p className="text-xs text-muted">Gasto mensal</p>
            <p className="text-sm font-bold text-heading">{formatBRL(monthlySpend)}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Gasto anual</p>
            <p className="text-sm font-bold text-heading">{formatBRL(annualSpend)}</p>
          </div>
        </div>
      </div>

      {importModalOpen && (
        <ImportJsonModal
          onImport={importCategories}
          onClose={() => setImportModalOpen(false)}
        />
      )}
    </div>
  );
}
