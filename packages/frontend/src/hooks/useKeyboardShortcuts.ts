import { useEffect } from 'react';

interface ShortcutConfig {
  onToggleTerminal?: () => void;
  onCloseTerminal?: () => void;
  onNewProject?: () => void;
}

export const useKeyboardShortcuts = ({
  onToggleTerminal,
  onCloseTerminal,
  onNewProject,
}: ShortcutConfig) => {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;

      if (meta && e.key === '`') {
        e.preventDefault();
        onToggleTerminal?.();
        return;
      }

      if (e.key === 'Escape' && !isInput) {
        onCloseTerminal?.();
        return;
      }

      if (meta && e.key === 'n') {
        e.preventDefault();
        onNewProject?.();
        return;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onToggleTerminal, onCloseTerminal, onNewProject]);
};
