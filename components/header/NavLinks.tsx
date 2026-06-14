'use client';

import {useTranslations} from 'next-intl';
import {cn} from '@repo/ui';
import {NAV_ITEMS} from './nav-items';

interface NavLinksProps {
  /** Stile: barra orizzontale (desktop) o elenco verticale grande (menu mobile). */
  variant?: 'desktop' | 'mobile';
  /** Callback invocata al click di una voce (per chiudere il menu mobile). */
  onNavigate?: () => void;
  className?: string;
}

/**
 * Elenco delle voci di navigazione, riusato sia nella barra desktop sia nel
 * menu fullscreen mobile. I link sono ancore alle sezioni della home.
 */
export function NavLinks({variant = 'desktop', onNavigate, className}: NavLinksProps) {
  const t = useTranslations('Nav');
  const isDesktop = variant === 'desktop';

  return (
    <ul
      className={cn(
        isDesktop ? 'flex items-center gap-8 xl:gap-11' : 'flex flex-col gap-6',
        className
      )}
    >
      {NAV_ITEMS.map((item) => (
        <li key={item.key}>
          <a
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'af-nav-link inline-block text-current outline-none',
              'focus-visible:ring-accent focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2',
              isDesktop
                ? 'font-ui text-[13px] font-medium uppercase tracking-[0.14em]'
                : 'font-display text-3xl italic sm:text-4xl'
            )}
          >
            {t(item.key)}
          </a>
        </li>
      ))}
    </ul>
  );
}
