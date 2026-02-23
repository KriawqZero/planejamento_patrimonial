/**
 * SidebarV2 — navegação lateral colapsável estilo corretora.
 * Collapsed: ícones apenas (56px). Expanded: ícones + labels (224px).
 */
import type { ReactNode } from 'react';

export type SectionId =
  | 'overview'
  | 'params'
  | 'portfolio'
  | 'projections'
  | 'events'
  | 'assets'
  | 'taxes'
  | 'governance'
  | 'scenarios';

interface NavItem {
  id: SectionId;
  label: string;
  shortcut?: string;
  icon: ReactNode;
  badge?: string;
  badgeVariant?: 'red' | 'yellow' | 'blue';
}

interface Props {
  active: SectionId;
  onSelect: (id: SectionId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  brokeYear?: number | null;
  hasPortfolio?: boolean;
  onSwitchToV1: () => void;
}

const icon = (path: string) => (
  <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d={path} />
  </svg>
);

const NAV_ITEMS: NavItem[] = [
  {
    id: 'overview',
    label: 'Visão Geral',
    shortcut: 'G V',
    icon: icon('M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6'),
  },
  {
    id: 'params',
    label: 'Parâmetros',
    shortcut: 'G R',
    icon: icon('M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4'),
  },
  {
    id: 'portfolio',
    label: 'Carteira',
    shortcut: 'G C',
    icon: icon('M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z'),
  },
  {
    id: 'projections',
    label: 'Projeções',
    shortcut: 'G P',
    icon: icon('M13 7h8m0 0v8m0-8l-8 8-4-4-6 6'),
  },
  {
    id: 'events',
    label: 'Eventos',
    icon: icon('M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'),
  },
  {
    id: 'assets',
    label: 'Ativos',
    icon: icon('M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'),
  },
  {
    id: 'taxes',
    label: 'Impostos & Fees',
    icon: icon('M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21l-7-7-7 7V5a2 2 0 012-2h10a2 2 0 012 2v16z'),
  },
  {
    id: 'governance',
    label: 'Governança',
    icon: icon('M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'),
  },
  {
    id: 'scenarios',
    label: 'Cenários',
    icon: icon('M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10'),
  },
];

export default function SidebarV2({
  active,
  onSelect,
  collapsed,
  onToggleCollapse,
  brokeYear,
  onSwitchToV1,
}: Props) {
  return (
    <aside
      className={`
        flex flex-col bg-card border-r border-outline shrink-0 overflow-hidden transition-all duration-200
        ${collapsed ? 'w-14' : 'w-56'}
      `}
    >
      {/* Toggle collapse */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-faint shrink-0">
        {!collapsed && (
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Menu</span>
        )}
        <button
          onClick={onToggleCollapse}
          className={`w-7 h-7 rounded-lg hover:bg-card-alt flex items-center justify-center text-muted hover:text-heading transition-colors ${collapsed ? 'mx-auto' : 'ml-auto'}`}
          title={collapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d={collapsed
                ? 'M13 5l7 7-7 7M5 5l7 7-7 7'
                : 'M11 19l-7-7 7-7m8 14l-7-7 7-7'} />
          </svg>
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-2 overflow-y-auto space-y-0.5 px-2">
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.id;
          const hasBadge = item.id === 'overview' && brokeYear != null;

          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              title={collapsed ? `${item.label}${item.shortcut ? ` (${item.shortcut})` : ''}` : undefined}
              className={`
                w-full flex items-center rounded-lg transition-all
                ${collapsed ? 'justify-center px-0 py-2' : 'gap-3 px-3 py-2'}
                ${isActive
                  ? 'bg-brand/10 text-brand'
                  : 'text-muted hover:bg-card-alt hover:text-heading'}
              `}
            >
              <span className="shrink-0">{item.icon}</span>
              {!collapsed && (
                <>
                  <span className="text-sm font-medium flex-1 text-left truncate">{item.label}</span>
                  {hasBadge && (
                    <span className="text-[10px] bg-red-100 dark:bg-ctp-red/20 text-red-600 dark:text-ctp-red px-1.5 py-0.5 rounded-full font-semibold">
                      Ano {brokeYear}
                    </span>
                  )}
                  {item.shortcut && !hasBadge && (
                    <span className="text-[9px] text-muted/60 font-mono bg-card-alt px-1 py-0.5 rounded border border-faint hidden xl:block">
                      {item.shortcut}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer: switch to V1 */}
      <div className="border-t border-faint px-2 py-2 shrink-0">
        <button
          onClick={onSwitchToV1}
          title="Interface V1 (clássica)"
          className={`w-full flex items-center rounded-lg px-0 py-2 gap-3 text-muted hover:bg-card-alt hover:text-heading transition-colors ${collapsed ? 'justify-center' : 'px-3'}`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
              d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
          </svg>
          {!collapsed && <span className="text-xs font-medium">Interface Clássica</span>}
        </button>
      </div>
    </aside>
  );
}
