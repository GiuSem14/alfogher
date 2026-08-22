import {defineRouting} from 'next-intl/routing';

/**
 * Configurazione di routing internazionalizzato.
 * - Italiano (`it`) come lingua predefinita.
 * - Inglese (`en`) come lingua secondaria.
 * Il prefisso di locale è sempre presente nell'URL (es. /it, /en).
 *
 * `routing.locales` è la WHITELIST delle lingue: è la stessa lista che layout e
 * pagine controllano con `hasLocale()` prima di toccare qualunque API `Intl`.
 * Non duplicarla altrove.
 */
export const routing = defineRouting({
  locales: ['it', 'en'],
  defaultLocale: 'it',
  // Niente header `Link` con gli hreflang dal middleware: le versioni
  // alternative sono dichiarate nel <head> da `alternates.languages`
  // (lib/seo.ts), che è l'unica fonte. Due dichiarazioni concorrenti — una
  // negli header, una nell'HTML — è la ricetta per farle divergere in silenzio.
  alternateLinks: false
});

export type Locale = (typeof routing.locales)[number];
