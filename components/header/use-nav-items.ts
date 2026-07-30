'use client';

import {useLocale, useTranslations} from 'next-intl';
import {getNavSections, isRouteHref, type NavItem} from '@repo/ui';
import {restaurantConfig} from '@/lib/restaurant-config';

/**
 * Costruisce le voci di navigazione per `NavLinks` (join config + i18n, lato
 * app): le sezioni con `inNav !== false` da `restaurantConfig.sections`, con la
 * label localizzata dal namespace "Nav". Le chiavi `Nav` coincidono con i
 * `section.id`.
 */
export function useNavItems(): readonly NavItem[] {
  const t = useTranslations('Nav');
  const locale = useLocale();
  return getNavSections(restaurantConfig).map((section) => ({
    id: section.id,
    // Ancore di sezione (#storia) → ASSOLUTE e locale-aware (/it#storia): da una
    // pagina interna (/menu) tornano alla home e scrollano alla sezione, dalla
    // home restano uno scroll con hash. Le rotte (/menu) restano invariate: è il
    // Link i18n (in NavLinks) ad aggiungere il prefisso di lingua.
    href: isRouteHref(section.href) ? section.href : `/${locale}${section.href}`,
    label: t(section.id)
  }));
}
