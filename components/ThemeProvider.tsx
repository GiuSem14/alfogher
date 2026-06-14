'use client';

import {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {DEFAULT_THEME, themes, themeToCssVariables, type ThemeName} from '@/lib/theme-tokens';

interface ThemeContextValue {
  /** Nome del tema attualmente attivo. */
  theme: ThemeName;
  /** Imposta un nuovo tema attivo. */
  setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// Chiave di persistenza in localStorage (utile in sviluppo per ritrovare
// l'ultimo tema scelto tra un refresh e l'altro).
const STORAGE_KEY = 'al-fogher-theme';

/**
 * Applica i design token del tema indicato come CSS variables sull'elemento
 * <html>, rendendoli disponibili a Tailwind (mapping `@theme inline`).
 */
function applyTheme(theme: ThemeName): void {
  const root = document.documentElement;
  const variables = themeToCssVariables(themes[theme]);
  for (const [name, value] of Object.entries(variables)) {
    root.style.setProperty(name, value);
  }
  root.dataset.theme = theme;
}

/**
 * Provider del sistema di temi switchabili di Al Fogher.
 * Il tema di default è `casello` (vedi DEFAULT_THEME). I token di partenza sono
 * già presenti come fallback in globals.css per evitare il "flash" pre-idratazione.
 */
export function ThemeProvider({children}: {children: React.ReactNode}) {
  const [theme, setThemeState] = useState<ThemeName>(DEFAULT_THEME);

  // Al mount: recupera un eventuale tema salvato e lo applica.
  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const initial: ThemeName = stored && stored in themes ? (stored as ThemeName) : DEFAULT_THEME;
    setThemeState(initial);
    applyTheme(initial);
  }, []);

  const setTheme = useCallback((next: ThemeName) => {
    setThemeState(next);
    applyTheme(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const value = useMemo<ThemeContextValue>(() => ({theme, setTheme}), [theme, setTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Hook per leggere/cambiare il tema corrente dall'interno dei componenti. */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme deve essere usato dentro <ThemeProvider>.');
  }
  return context;
}
