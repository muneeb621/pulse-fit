import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext(null);

function systemPrefersDark() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => localStorage.getItem('pulsefit-theme') || 'dark');

  const setTheme = useCallback((next) => {
    setThemeState(next || 'dark');
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const resolved = current === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : current;
      return resolved === 'dark' ? 'light' : 'dark';
    });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const resolved = theme === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : theme;
    root.classList.toggle('dark', resolved === 'dark');
    root.style.colorScheme = resolved;
    localStorage.setItem('pulsefit-theme', theme);

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#070908' : '#f3f5ef');
  }, [theme]);

  useEffect(() => {
    if (theme !== 'system' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      document.documentElement.classList.toggle('dark', mq.matches);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme]);

  const resolved = theme === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : theme;

  const value = useMemo(
    () => ({ theme, resolvedTheme: resolved, setTheme, toggleTheme }),
    [theme, resolved, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
