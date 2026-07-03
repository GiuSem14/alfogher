'use client';

import {useTranslations} from 'next-intl';
import {getNavSections, type NavItem} from '@repo/ui';
import {restaurantConfig} from '@/lib/restaurant-config';

/**
 * Costruisce le voci di navigazione per `NavLinks` (join config + i18n, lato
 * app): le sezioni con `inNav !== false` da `restaurantConfig.sections`, con la
 * label localizzata dal namespace "Nav". Le chiavi `Nav` coincidono con i
 * `section.id`.
 */
export function useNavItems(): readonly NavItem[] {
  const t = useTranslations('Nav');
  return getNavSections(restaurantConfig).map((section) => ({
    id: section.id,
    href: section.anchor,
    label: t(section.id)
  }));
}
