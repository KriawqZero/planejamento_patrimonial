/**
 * TooltipRich — tooltip hover com definição, fórmula, premissas ativas.
 * Posiciona-se acima por padrão, flipa automaticamente se perto da borda.
 */
import { useRef, useState, type ReactNode } from 'react';

export interface TooltipContent {
  label: string;
  definition?: string;
  formula?: string;
  value?: string;
  premises?: string[];
  /** Moeda/câmbio aplicado */
  currency?: string;
  /** Alíquota efetiva quando alocação ativa */
  effectiveTaxRate?: string;
}

interface Props {
  children: ReactNode;
  content: TooltipContent;
  /** Posição preferida: top | bottom | left | right */
  position?: 'top' | 'bottom';
  disabled?: boolean;
}

export default function TooltipRich({
  children,
  content,
  position = 'top',
  disabled = false,
}: Props) {
  const [visible, setVisible] = useState(false);
  const [flip, setFlip] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);

  const handleEnter = () => {
    if (disabled) return;
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setFlip(position === 'top' ? rect.top < 160 : rect.bottom > window.innerHeight - 160);
    }
    setVisible(true);
  };

  const effectivePosition =
    (position === 'top' && !flip) || (position === 'bottom' && flip) ? 'top' : 'bottom';

  return (
    <div
      ref={triggerRef}
      className="relative inline-block"
      onMouseEnter={handleEnter}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && !disabled && (
        <div
          className={`absolute ${
            effectivePosition === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
          } left-1/2 -translate-x-1/2 z-50 w-72 pointer-events-none`}
        >
          <div className="bg-popover border border-outline rounded-xl shadow-xl p-3.5 text-left">
            <div className="text-xs font-bold text-heading mb-1.5">{content.label}</div>
            {content.value && (
              <div className="text-base font-bold text-brand mb-2">{content.value}</div>
            )}
            {content.definition && (
              <p className="text-xs text-body mb-2 leading-relaxed">{content.definition}</p>
            )}
            {content.formula && (
              <div className="bg-card-alt rounded-lg px-2.5 py-1.5 mb-2">
                <span className="text-[10px] font-semibold text-muted uppercase tracking-wide">Fórmula</span>
                <p className="text-xs font-mono text-body mt-0.5">{content.formula}</p>
              </div>
            )}
            {(content.premises?.length ?? 0) > 0 && (
              <div className="mb-2">
                <span className="text-[10px] font-semibold text-muted uppercase tracking-wide">Premissas ativas</span>
                <ul className="mt-1 space-y-0.5">
                  {content.premises!.map((p, i) => (
                    <li key={i} className="text-xs text-body flex items-start gap-1.5">
                      <span className="text-brand mt-0.5 shrink-0">·</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {content.effectiveTaxRate && (
              <div className="flex items-center gap-1.5 text-xs mt-1">
                <span className="text-red-500 dark:text-ctp-red font-semibold">IR ef.:</span>
                <span className="text-body">{content.effectiveTaxRate}</span>
              </div>
            )}
            {content.currency && (
              <div className="flex items-center gap-1.5 text-xs mt-1">
                <span className="text-muted">Moeda:</span>
                <span className="text-body font-medium">{content.currency}</span>
              </div>
            )}
          </div>
          {/* Arrow */}
          <div
            className={`absolute left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-popover border border-outline rotate-45 ${
              effectivePosition === 'top' ? '-bottom-1.5 border-t-0 border-l-0' : '-top-1.5 border-b-0 border-r-0'
            }`}
          />
        </div>
      )}
    </div>
  );
}
