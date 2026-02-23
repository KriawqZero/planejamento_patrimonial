/**
 * Panel — bloco reutilizável estilo corretora.
 * Comportamentos: colapsável, expansível (full-screen), info tooltip.
 */
import { useState, type ReactNode } from 'react';

export interface PanelAction {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}

interface Props {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  children: ReactNode;
  /** Ações no canto direito do header */
  actions?: PanelAction[];
  /** Texto de ajuda exibido no hover do ícone (i) */
  info?: string;
  /** Remove padding interno (útil para tabelas) */
  noPad?: boolean;
  /** Altura máxima do corpo — overflow-y: auto interno */
  maxH?: string;
  /** Pode ser colapsado */
  collapsible?: boolean;
  /** Estado inicial colapsado */
  defaultCollapsed?: boolean;
  /** Classe extra para o container */
  className?: string;
  /** Expansão full-screen */
  expandable?: boolean;
  /** Ocupa toda a altura disponível (flex-1) */
  flex?: boolean;
}

function ExpandModal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl shadow-2xl border border-outline w-full max-w-7xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-3 border-b border-faint shrink-0">
          <span className="font-semibold text-heading text-sm">{title}</span>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-card-alt flex items-center justify-center text-muted hover:text-heading transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-auto p-5">{children}</div>
      </div>
    </div>
  );
}

export default function Panel({
  title,
  subtitle,
  icon,
  children,
  actions = [],
  info,
  noPad = false,
  maxH,
  collapsible = false,
  defaultCollapsed = false,
  className = '',
  expandable = false,
  flex = false,
}: Props) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [expanded, setExpanded] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  return (
    <>
      <div
        className={`bg-card border border-outline rounded-xl shadow-sm flex flex-col overflow-hidden ${
          flex ? 'flex-1 min-h-0' : ''
        } ${className}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-faint shrink-0 bg-card-alt/50">
          <div className="flex items-center gap-2 min-w-0">
            {icon && <span className="text-brand shrink-0">{icon}</span>}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold uppercase tracking-widest text-subtle truncate">
                  {title}
                </span>
                {info && (
                  <span className="relative shrink-0">
                    <button
                      onMouseEnter={() => setShowInfo(true)}
                      onMouseLeave={() => setShowInfo(false)}
                      className="w-3.5 h-3.5 rounded-full border border-muted/50 text-muted/50 hover:text-brand hover:border-brand flex items-center justify-center text-[10px] font-bold leading-none transition-colors"
                    >
                      i
                    </button>
                    {showInfo && (
                      <div className="absolute left-0 bottom-full mb-1.5 z-30 w-64 bg-popover border border-outline rounded-xl shadow-xl p-3">
                        <p className="text-xs text-body leading-relaxed">{info}</p>
                      </div>
                    )}
                  </span>
                )}
              </div>
              {subtitle && (
                <p className="text-[11px] text-muted leading-tight truncate">{subtitle}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0 ml-2">
            {actions.map((a, i) => (
              <button
                key={i}
                onClick={a.onClick}
                title={a.label}
                className={`h-6 px-2 rounded-md text-xs flex items-center gap-1 transition-colors ${
                  a.active
                    ? 'bg-brand/10 text-brand'
                    : 'text-muted hover:bg-card-alt hover:text-heading'
                }`}
              >
                {a.icon}
              </button>
            ))}
            {expandable && (
              <button
                onClick={() => setExpanded(true)}
                title="Expandir"
                className="h-6 px-1.5 rounded-md text-muted hover:text-brand hover:bg-card-alt transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
              </button>
            )}
            {collapsible && (
              <button
                onClick={() => setCollapsed(!collapsed)}
                title={collapsed ? 'Expandir' : 'Colapsar'}
                className="h-6 px-1.5 rounded-md text-muted hover:text-heading hover:bg-card-alt transition-colors"
              >
                <svg
                  className={`w-3.5 h-3.5 transition-transform ${collapsed ? '-rotate-90' : ''}`}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        {!collapsed && (
          <div
            className={`${noPad ? '' : 'p-4'} ${flex ? 'flex-1 min-h-0 overflow-y-auto' : ''}`}
            style={maxH ? { maxHeight: maxH, overflowY: 'auto' } : undefined}
          >
            {children}
          </div>
        )}
      </div>

      {/* Expanded modal */}
      {expanded && (
        <ExpandModal title={title} onClose={() => setExpanded(false)}>
          {children}
        </ExpandModal>
      )}
    </>
  );
}
