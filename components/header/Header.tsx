'use client';

import {useTranslations} from 'next-intl';
import {type RestaurantSectionId} from '@repo/ui';
import {Header as SharedHeader} from '@repo/ui/client';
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
export function Header() {
  const t = useTranslations('Header');
  const tCta = useTranslations('Cta');
  const navItems = useNavItems();

  const anchorOf = (id: RestaurantSectionId) =>
    restaurantConfig.sections.find((section) => section.id === id)?.anchor ?? '#';

  return (
    <SharedHeader
      logo={<Logo />}
      navItems={navItems}
      reserveCta={{href: anchorOf('reserve'), label: tCta('reserve')}}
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
