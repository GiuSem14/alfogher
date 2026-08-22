import {themeToCssVariables as toCssVariables, type Theme} from '@repo/ui';

/**
 * Design token dei tre temi di Al Fogher.
 *
 * Strategia (vedi CLAUDE.md): sviluppiamo 3 layout/temi visivamente diversi
 * sopra la stessa logica. Niccolò ne sceglierà uno; gli altri restano nel codice
 * come riferimento. I valori qui sono PLACEHOLDER coerenti con le direzioni
 * cromatiche descritte, da affinare con loghi e foto definitivi.
 *
 * Il tipo Theme è il contratto condiviso di @repo/ui: ogni tema DEVE definire
 * tutti i token che i componenti condivisi si aspettano. Questi token vengono
 * trasformati in CSS variables dal ThemeProvider e letti da Tailwind tramite
 * il mapping `@theme inline` in globals.css.
 */

export type {Theme, ThemeColors, ThemeFonts} from '@repo/ui';

// "Il Focolare" — lusso caldo, materico, tradizionale (panna, bordeaux, ottone).
// Primo tema popolato con valori reali; gli altri due restano placeholder.
// I font sono agganciati alle variabili generate da next/font in layout.tsx.
const focolare: Theme = {
  name: 'focolare',
  label: 'Il Focolare',
  colors: {
    background: '#F5F0E8', // panna
    foreground: '#2C1F18', // marrone scuro
    primary: '#6B1F2A', // bordeaux
    primaryForeground: '#F5F0E8',
    secondary: '#A68A4F', // ottone
    secondaryForeground: '#2C1F18',
    accent: '#B8593A', // terracotta
    muted: '#8A7866', // marrone medio
    border: '#D4C5B0', // beige chiaro
    surfaceDark: '#1A1410' // nero terra
  },
  fonts: {
    display: 'var(--font-cormorant)',
    body: 'var(--font-lora)',
    ui: 'var(--font-inter)'
  }
};

// "Il Casello" — eleganza minimale, luce naturale, contemporaneo
// (bianco caldo, verde oliva, terracotta).
const casello: Theme = {
  name: 'casello',
  label: 'Il Casello',
  colors: {
    background: '#faf7f0',
    foreground: '#232017',
    primary: '#5b6236',
    primaryForeground: '#faf7f0',
    secondary: '#c06b4a',
    secondaryForeground: '#faf7f0',
    accent: '#8a9a5b',
    muted: '#7c766a',
    border: '#e4ddcf',
    surfaceDark: '#232017'
  },
  fonts: {
    display: '"Hanken Grotesk", "Segoe UI", system-ui, sans-serif',
    body: 'system-ui, -apple-system, "Segoe UI", sans-serif',
    ui: 'system-ui, -apple-system, "Segoe UI", sans-serif'
  }
};

// "Il Ritorno" — editoriale, narrativo, cinematografico
// (bianco/nero, rosso scuro accent).
const ritorno: Theme = {
  name: 'ritorno',
  label: 'Il Ritorno',
  colors: {
    background: '#ffffff',
    foreground: '#0a0a0a',
    primary: '#111111',
    primaryForeground: '#ffffff',
    secondary: '#4a4a4a',
    secondaryForeground: '#ffffff',
    accent: '#8b0000',
    muted: '#6b6b6b',
    border: '#e5e5e5',
    surfaceDark: '#0a0a0a'
  },
  fonts: {
    display: '"Playfair Display", Georgia, serif',
    body: 'Georgia, "Times New Roman", serif',
    ui: 'system-ui, -apple-system, "Segoe UI", sans-serif'
  }
};

export const themes = {
  focolare,
  casello,
  ritorno
} satisfies Record<string, Theme>;

/** Unione dei nomi di tema disponibili. */
export type ThemeName = keyof typeof themes;

/** Elenco ordinato dei nomi di tema (utile per lo switcher). */
export const themeNames = Object.keys(themes) as ThemeName[];

/**
 * Tema applicato all'avvio dell'app.
 * In questa fase mostriamo di default "focolare", l'unico popolato con valori
 * reali, così il risultato grafico è visibile subito senza usare lo switcher.
 */
export const DEFAULT_THEME: ThemeName = 'focolare';

/**
 * Traduce un tema in coppie [nome CSS variable, valore], usando il prefisso
 * `--af-` (Al Fogher) per non collidere con altre variabili.
 */
export function themeToCssVariables(theme: Theme): Record<string, string> {
  return toCssVariables(theme, '--af');
}
