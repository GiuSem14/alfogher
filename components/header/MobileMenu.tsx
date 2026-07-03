'use client';

import {useEffect, useRef} from 'react';
import {useTranslations} from 'next-intl';
import {cn, NavLinks} from '@repo/ui';
import {LanguageSwitcher} from './LanguageSwitcher';
import {useNavItems} from './use-nav-items';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

// Handle Instagram placeholder (da confermare con Nicolò).
const INSTAGRAM_URL = 'https://www.instagram.com/ristorantealfogher/';

/**
 * Menu fullscreen per mobile/tablet (< 1024px).
 * Resta montato per poter animare apertura e chiusura (fade + slide); quando è
 * chiuso non è interattivo (`pointer-events-none`) né raggiungibile da tastiera.
 */
export function MobileMenu({open, onClose}: MobileMenuProps) {
  const t = useTranslations('Header');
  const navItems = useNavItems();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Alla apertura: sposta il focus sulla X e chiudi con Esc.
  useEffect(() => {
    if (!open) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <div
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label={t('openMenu')}
      aria-hidden={!open}
      // `inert` (React 19): quando chiuso, esclude i figli da focus da tastiera
      // e dall'albero di accessibilità, non solo visivamente.
      inert={!open}
      className={cn(
        'bg-background text-foreground fixed inset-0 z-[60] flex flex-col lg:hidden',
        'transition-[opacity,transform] duration-300 ease-out',
        open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'
      )}
    >
      {/* Barra superiore con sola X di chiusura. */}
      <div className="flex h-20 items-center justify-end px-4 sm:px-6">
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={t('closeMenu')}
          className="text-foreground focus-visible:ring-accent -mr-2 inline-flex h-11 w-11 items-center justify-center rounded-sm outline-none focus-visible:ring-2"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {/* Voci di navigazione, centrate verticalmente. */}
      <nav
        aria-label="Navigazione principale"
        className="flex flex-1 flex-col items-start justify-center gap-10 px-8"
      >
        <NavLinks variant="mobile" items={navItems} onNavigate={onClose} />
        <LanguageSwitcher className="text-base" />
      </nav>

      {/* Footer del menu: link Instagram (presente solo qui, non nel desktop). */}
      <div className="border-border border-t px-8 py-8">
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('instagram')}
          className="font-ui text-foreground focus-visible:ring-accent inline-flex items-center gap-3 text-sm tracking-wide outline-none focus-visible:ring-2"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
          </svg>
          Instagram
        </a>
      </div>
    </div>
  );
}
