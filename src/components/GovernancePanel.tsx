import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

export default function GovernancePanel() {
  const { governance, toggleGovernanceItem, setGovernanceNote } = useAppStore();
  const [expanded, setExpanded] = useState(false);
  const [editingNote, setEditingNote] = useState<string | null>(null);

  const categories = [...new Set(governance.map((g) => g.category))];
  const doneCount = governance.filter((g) => g.done).length;
  const total = governance.length;

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-outline overflow-hidden">
      <button
        className="w-full px-5 py-4 flex items-center justify-between hover:bg-card-alt transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <span className="font-semibold text-heading text-sm uppercase tracking-wider">Governança</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            doneCount === total
              ? 'bg-brand/10 text-brand'
              : 'bg-faint text-muted'
          }`}>
            {doneCount}/{total}
          </span>
        </div>
        <svg className={`w-4 h-4 text-muted transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="px-5 pb-5 border-t border-faint">
          <p className="text-xs text-muted mt-3 mb-4">
            Checklist de organização patrimonial. Nenhuma instrução jurídica ou fiscal — apenas boas práticas.
          </p>

          {/* Progress bar */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-muted mb-1">
              <span>Progresso</span>
              <span>{doneCount} de {total}</span>
            </div>
            <div className="h-2 bg-faint rounded-full overflow-hidden">
              <div
                className="h-full bg-brand rounded-full transition-all duration-500"
                style={{ width: `${(doneCount / total) * 100}%` }}
              />
            </div>
          </div>

          <div className="space-y-5">
            {categories.map((cat) => (
              <div key={cat}>
                <p className="text-xs font-bold uppercase tracking-wide text-subtle mb-2">{cat}</p>
                <div className="space-y-1">
                  {governance.filter((g) => g.category === cat).map((item) => (
                    <div key={item.id} className="rounded-xl border border-faint overflow-hidden">
                      <div className="flex items-start gap-3 px-4 py-3">
                        <button
                          onClick={() => toggleGovernanceItem(item.id)}
                          className={`shrink-0 mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${
                            item.done
                              ? 'bg-brand border-brand'
                              : 'border-outline hover:border-brand'
                          }`}
                        >
                          {item.done && (
                            <svg className="w-3 h-3 text-brand-fg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm ${item.done ? 'line-through text-muted' : 'text-body'}`}>
                            {item.label}
                          </p>
                          {item.notes && (
                            <p className="text-xs text-muted mt-1">{item.notes}</p>
                          )}
                        </div>
                        <button
                          onClick={() => setEditingNote(editingNote === item.id ? null : item.id)}
                          className="p-1 text-muted hover:text-body hover:bg-card-alt rounded-lg transition-colors shrink-0"
                          title="Adicionar nota"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                      </div>
                      {editingNote === item.id && (
                        <div className="px-4 pb-3 border-t border-faint">
                          <textarea
                            value={item.notes ?? ''}
                            onChange={(e) => setGovernanceNote(item.id, e.target.value)}
                            placeholder="Adicione uma nota pessoal..."
                            rows={2}
                            className="w-full mt-2 border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring resize-none"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 dark:bg-ctp-yellow/10 dark:border-ctp-yellow/30 px-4 py-3 text-xs text-amber-800 dark:text-ctp-yellow">
            ⚠️ Este checklist não constitui assessoria jurídica, fiscal ou financeira. Consulte profissionais habilitados para decisões legais ou tributárias.
          </div>
        </div>
      )}
    </div>
  );
}
