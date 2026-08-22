'use client';

import {themeNames, themes} from '@/lib/theme-tokens';
import {useTheme} from './ThemeProvider';

/**
 * Selettore di tema visibile SOLO in sviluppo.
 * Permette a Niccolò (e a noi) di confrontare al volo i tre temi durante la
 * fase di scelta. In produzione non viene renderizzato.
 *
 * Posizionato in basso a sinistra (la destra è del bottone flottante WhatsApp).
 */
export function ThemeSwitcher() {
  // Guardia esplicita: in build di produzione il componente non rende nulla.
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return <ThemeSwitcherControl />;
}

function ThemeSwitcherControl() {
  const {theme, setTheme} = useTheme();

  return (
    <div
      className="border-muted/30 bg-background/95 fixed bottom-4 left-4 z-50 flex flex-col gap-2 rounded-lg border p-3 shadow-lg backdrop-blur"
      role="group"
      aria-label="Selettore tema (solo sviluppo)"
    >
      <span className="font-ui text-muted text-xs font-semibold uppercase tracking-wide">
        Tema (dev)
      </span>
      <div className="flex gap-1.5">
        {themeNames.map((name) => {
          const isActive = name === theme;
          return (
            <button
              key={name}
              type="button"
              onClick={() => setTheme(name)}
              aria-pressed={isActive}
              className={[
                'font-ui rounded-md px-3 py-1.5 text-sm outline-none transition-colors',
                'focus-visible:ring-accent focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2',
                isActive
                  ? 'bg-primary text-background'
                  : 'text-foreground hover:bg-muted/15 bg-transparent'
              ].join(' ')}
            >
              {themes[name].label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
