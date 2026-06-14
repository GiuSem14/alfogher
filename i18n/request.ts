import {hasLocale} from 'next-intl';
import {getRequestConfig} from 'next-intl/server';
import {routing} from './routing';

/**
 * Configurazione per-richiesta di next-intl: determina il locale valido e
 * carica i relativi messaggi di traduzione. Richiamata dal runtime di Next
 * tramite il plugin configurato in next.config.ts.
 */
export default getRequestConfig(async ({requestLocale}) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default
  };
});
