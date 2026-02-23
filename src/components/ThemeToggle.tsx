import { useTheme, type ThemeMode } from '../context/ThemeContext';

export default function ThemeToggle() {
  const { mode, resolved, setMode, toggle } = useTheme();

  const isDark = resolved === 'dark';

  return (
    <div className="flex items-center gap-1">
      {/* Simple icon toggle */}
      <button
        onClick={toggle}
        title={isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
        className="p-2 rounded-xl border border-outline bg-card text-muted hover:text-heading hover:bg-card-alt transition-colors"
        aria-label="Alternar tema"
      >
        {isDark ? (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 3v1m0 16v1m8.66-13l-.87.5M4.21 18.5l-.87.5M20.66 18.5l-.87-.5M4.21 5.5l-.87-.5M21 12h-1M4 12H3m15.36-6.36l-.71.71M6.35 17.65l-.71.71M17.65 17.65l.71.71M6.35 6.35l.71.71M12 5a7 7 0 000 14A7 7 0 0012 5z" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        )}
      </button>

      {/* System option */}
      <button
        onClick={() => setMode('system')}
        title="Seguir sistema"
        className={`p-2 rounded-xl border transition-colors ${
          mode === 'system'
            ? 'border-brand bg-brand/10 text-brand'
            : 'border-outline bg-card text-muted hover:text-heading hover:bg-card-alt'
        }`}
        aria-label="Seguir preferência do sistema"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      </button>
    </div>
  );
}

export type { ThemeMode };
