'use client';

import {useLocale, useTranslations} from 'next-intl';
import {type RestaurantSectionId} from '@repo/ui';
import {Header as SharedHeader} from '@repo/ui/client';
import {Link, usePathname} from '@/i18n/navigation';
import {restaurantConfig} from '@/lib/restaurant-config';
import {Logo} from './Logo';
import {LanguageSwitcher} from './LanguageSwitcher';
import {useNavItems} from './use-nav-items';

/**
 * Adapter app-side dell'Header: fa il join i18n + config e monta il componente
 * condiviso `@repo/ui/client`. Confine dei pezzi che restano nell'app — logo,
 * voci di nav (config + i18n), etichette localizzate, selettori lingua (desktop
 * e mobile), footer Instagram, ancora "Prenota" — passati come props/slot. Il
 * montaggio in `layout.tsx` resta invariato (`{Header}` da questo path).
 */
export function Header({preview = false}: {preview?: boolean} = {}) {
  const t = useTranslations('Header');
  const tCta = useTranslations('Cta');
  const navItems = useNavItems();
  const pathname = usePathname();
  const locale = useLocale();

  // Trasparente solo sulla HOME, dove sotto c'è l'hero a tutto schermo. Sulle
  // pagine interne (es. /menu) non c'è nulla da lasciar trasparire: header
  // sempre solido, altrimenti il testo galleggia sul fondo crema.
  // `usePathname` di next-intl è già senza prefisso di lingua → '/' su /it e /en.
  const isHome = pathname === '/';

  const hrefOf = (id: RestaurantSectionId) =>
    restaurantConfig.sections.find((section) => section.id === id)?.href ?? '#';

  // La CTA "Prenota" è un'ancora della HOME: da una pagina interna deve
  // riportare alla home (un '#prenota' su /menu non esiste). Locale esplicito
  // nell'URL: il bottone è un <a> puro, e un '/#prenota' senza prefisso
  // passerebbe dal redirect del middleware, che può perdere il frammento.
  const reserveHref = isHome ? hrefOf('reserve') : `/${locale}/${hrefOf('reserve')}`;

  return (
    <SharedHeader
      transparent={isHome}
      // Con il banner di anteprima (fisso, h-8) l'header scende sotto di lui:
      // sono entrambi `fixed top-0`, altrimenti si sovrappongono.
      className={preview ? 'top-8' : undefined}
      link={Link}
      logo={<Logo />}
      navItems={navItems}
      reserveCta={{href: reserveHref, label: tCta('reserve')}}
      labels={{openMenu: t('openMenu'), closeMenu: t('closeMenu'), mainNav: t('mainNav')}}
      languageSwitcher={<LanguageSwitcher />}
      mobileMenuLanguageSwitcher={<LanguageSwitcher className="text-base" />}
      mobileMenuFooter={
        <a
          href={restaurantConfig.social.instagram}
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
      }
    />
  );
}
