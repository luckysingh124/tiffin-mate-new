'use client';
import { createContext, useContext, useEffect, useState } from 'react';
const ThemeContext = createContext({ theme: 'light', mode: 'system', setMode: () => {}, toggleTheme: () => {} });
const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
/** Runs before paint (see ThemeScript in app/providers.tsx). No saved choice means follow the system. */
export const themeScript = `try{var m=localStorage.getItem('theme');document.documentElement.classList.toggle('dark',m==='dark'||(m!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches))}catch(e){}`;
export function ThemeProvider({ children }) {
  const [mode, setModeState] = useState('system');
  const [theme, setTheme] = useState('light');
  useEffect(() => {
    let saved = null;
    try {
      saved = localStorage.getItem('theme');
    } catch {
      // not critical
    }
    setModeState(saved === 'light' || saved === 'dark' ? saved : 'system');
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  }, []);
  // Follow the OS while in system mode.
  useEffect(() => {
    if (mode !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      document.documentElement.classList.toggle('dark', mq.matches);
      setTheme(mq.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [mode]);
  const setMode = (m) => {
    const dark = m === 'dark' || (m === 'system' && systemDark());
    document.documentElement.classList.toggle('dark', dark);
    setTheme(dark ? 'dark' : 'light');
    setModeState(m);
    try {
      if (m === 'system') localStorage.removeItem('theme');
      else localStorage.setItem('theme', m);
    } catch {
      // not critical
    }
  };
  const toggleTheme = () => setMode(theme === 'dark' ? 'light' : 'dark');
  return <ThemeContext.Provider value={{ theme, mode, setMode, toggleTheme }}>{children}</ThemeContext.Provider>;
}
export const useTheme = () => useContext(ThemeContext);
