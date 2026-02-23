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

export default function ExpenseEditor({ inputs, onChange }: Props) {
  const set = <K extends keyof ScenarioInputs>(key: K, value: ScenarioInputs[K]) =>
    onChange({ ...inputs, [key]: value });

  const totalCategories = inputs.categories.reduce((sum, c) => sum + c.monthlyValue, 0);
  const monthlySpend = inputs.useCategories ? totalCategories : inputs.gastoMensalManual;
  const annualSpend = monthlySpend * 12;

  const addCategory = () => {
    set('categories', [...inputs.categories, { id: genId(), name: 'Nova categoria', monthlyValue: 0 }]);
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

            <button
              onClick={addCategory}
              className="w-full border-2 border-dashed border-outline rounded-xl py-2.5 text-sm text-muted hover:border-brand hover:text-brand hover:bg-brand/5 transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Adicionar categoria
            </button>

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
    </div>
  );
}
