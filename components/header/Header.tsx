'use client';

import {useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {cn, NavLinks} from '@repo/ui';
import {LanguageSwitcher} from './LanguageSwitcher';
import {Logo} from './Logo';
import {MobileMenu} from './MobileMenu';
import {useNavItems} from './use-nav-items';
import {useScrolled} from './use-scrolled';

/**
 * Bottone "Prenota" in stile primario, riusato in desktop e mobile.
 * Per ora punta all'ancora #prenota (la sezione/forma sarà aggiunta dopo).
 */
function ReserveButton({className}: {className?: string}) {
  const t = useTranslations('Cta');

  return (
    <a
      href="#prenota"
      className={cn(
        'bg-primary text-primary-foreground inline-flex items-center justify-center rounded-full px-5',
        'font-ui hover:bg-primary/90 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors',
        'focus-visible:ring-accent focus-visible:ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        className
      )}
    >
      {t('reserve')}
    </a>
  );
}

/**
 * Header globale del sito Al Fogher.
 * - Desktop (≥1024px): logo a sinistra, nav centrata, lingua + "Prenota" a destra.
 * - Mobile (<1024px): logo, "Prenota" compatto e hamburger che apre il menu
 *   fullscreen.
 * Lo sfondo passa da trasparente a solido (con blur) dopo 50px di scroll.
 */
export function Header() {
  const t = useTranslations('Header');
  const scrolled = useScrolled(50);
  const [menuOpen, setMenuOpen] = useState(false);
  const navItems = useNavItems();

  // Blocca lo scroll del body quando il menu mobile è aperto.
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={cn(
          'motion-safe:rt-header-enter fixed inset-x-0 top-0 z-50',
          'transition-[background-color,backdrop-filter,border-color,color,box-shadow] duration-300',
          scrolled
            ? 'border-border bg-background/80 text-foreground supports-[backdrop-filter]:bg-background/70 border-b shadow-sm backdrop-blur-md'
            : 'text-background border-b border-transparent bg-transparent'
        )}
      >
        {/* ----- Layout desktop ----- */}
        <div className="mx-auto hidden h-20 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-6 lg:grid lg:px-8">
          <div className="justify-self-start">
            <Logo />
          </div>
          <nav aria-label="Navigazione principale" className="justify-self-center">
            <NavLinks variant="desktop" items={navItems} />
          </nav>
          <div className="flex items-center gap-6 justify-self-end">
            <LanguageSwitcher />
            <ReserveButton className="h-10" />
          </div>
        </div>

        {/* ----- Layout mobile/tablet ----- */}
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:hidden">
          <Logo />
          <div className="flex items-center gap-2">
            <ReserveButton className="h-10" />
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t('openMenu')}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="focus-visible:ring-accent -mr-2 inline-flex h-11 w-11 items-center justify-center rounded-sm text-current outline-none focus-visible:ring-2"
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
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
