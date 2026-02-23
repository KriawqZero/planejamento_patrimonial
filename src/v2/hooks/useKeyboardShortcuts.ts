/**
 * useKeyboardShortcuts — atalhos de teclado para navegação rápida.
 * / → foca busca
 * g + v → Visão Geral
 * g + r → Parâmetros (paRâmetros)
 * g + c → Carteira
 * g + p → Projeções
 * f → toggle Focus mode
 * Esc → limpa estado pendente
 */
import { useEffect, useRef } from 'react';
import type { SectionId } from '../layout/SidebarV2';

interface Handlers {
  onSection: (id: SectionId) => void;
  onSearch: () => void;
  onFocusMode: () => void;
}

export function useKeyboardShortcuts({ onSection, onSearch, onFocusMode }: Handlers) {
  const pendingRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const SECTION_MAP: Record<string, SectionId> = {
      v: 'overview',
      r: 'params',
      c: 'portfolio',
      p: 'projections',
      e: 'events',
      a: 'assets',
      t: 'taxes',
      g: 'governance',
      s: 'scenarios',
    };

    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      const isInput = tag === 'input' || tag === 'textarea' || tag === 'select';

      // / → busca (exceto em inputs)
      if (e.key === '/' && !isInput) {
        e.preventDefault();
        onSearch();
        return;
      }

      // f → focus mode (exceto em inputs)
      if (e.key === 'f' && !isInput && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        onFocusMode();
        return;
      }

      // Esc → cancela sequência pendente
      if (e.key === 'Escape') {
        pendingRef.current = null;
        if (timerRef.current) clearTimeout(timerRef.current);
        return;
      }

      // g + <key> → navega para seção
      if (!isInput) {
        if (e.key === 'g' && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          pendingRef.current = 'g';
          if (timerRef.current) clearTimeout(timerRef.current);
          timerRef.current = setTimeout(() => {
            pendingRef.current = null;
          }, 1500);
          return;
        }

        if (pendingRef.current === 'g') {
          const sectionId = SECTION_MAP[e.key.toLowerCase()];
          if (sectionId) {
            e.preventDefault();
            onSection(sectionId);
          }
          pendingRef.current = null;
          if (timerRef.current) clearTimeout(timerRef.current);
        }
      }
    };

    document.addEventListener('keydown', handler);
    return () => {
      document.removeEventListener('keydown', handler);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [onSection, onSearch, onFocusMode]);
}
