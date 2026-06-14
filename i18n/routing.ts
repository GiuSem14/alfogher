import {defineRouting} from 'next-intl/routing';

/**
 * Configurazione di routing internazionalizzato.
 * - Italiano (`it`) come lingua predefinita.
 * - Inglese (`en`) come lingua secondaria.
 * Il prefisso di locale è sempre presente nell'URL (es. /it, /en).
 */
export const routing = defineRouting({
  locales: ['it', 'en'],
  defaultLocale: 'it'
});

export type Locale = (typeof routing.locales)[number];
