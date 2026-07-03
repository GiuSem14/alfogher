'use client';

import {useTranslations} from 'next-intl';
import {MobileMenu as SharedMobileMenu} from '@repo/ui/client';
import {restaurantConfig} from '@/lib/restaurant-config';
import {LanguageSwitcher} from './LanguageSwitcher';
import {useNavItems} from './use-nav-items';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Adapter app-side del menu mobile: fa il join i18n + config e monta il
 * componente condiviso `@repo/ui/client`. Confine dei pezzi che restano
 * nell'app — voci di nav (config + i18n), etichette localizzate, selettore
 * lingua e footer Instagram — passati come props/slot. Il contratto verso
 * `Header` resta `{open, onClose}`.
 */
export function MobileMenu({open, onClose}: MobileMenuProps) {
  const t = useTranslations('Header');
  const navItems = useNavItems();

  return (
    <SharedMobileMenu
      open={open}
      onClose={onClose}
      navItems={navItems}
      labels={{menu: t('openMenu'), close: t('closeMenu'), mainNav: t('mainNav')}}
      languageSwitcher={<LanguageSwitcher className="text-base" />}
      footer={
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
