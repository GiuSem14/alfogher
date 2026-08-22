import type {MetadataRoute} from 'next';
import {routing} from '@/i18n/routing';
import {languageAlternates, localizedPath, ROUTES} from '@/lib/seo';
import {absoluteUrl} from '@/lib/site-url';

/*
 * /sitemap.xml — tutte le route del sito, in tutte le lingue.
 *
 * Come /robots.txt, prima non esisteva e l'URL rispondeva 500.
 *
 * Ogni voce porta il proprio blocco `alternates.languages` (xhtml:link
 * hreflang), che è la forma che Google preferisce per i siti multilingua: la
 * mappa arriva da `languageAlternates()`, la stessa che alimenta gli hreflang
 * nel <head>. Una sola fonte, così sitemap e pagine non possono divergere.
 *
 * 4 URL oggi (2 route × 2 lingue). Aggiungendo una route basta aggiungerla a
 * `ROUTES` in lib/seo.ts: qui non si tocca niente.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(localizedPath(locale, path)),
      // Le pagine sono statiche: la data di ultima modifica coincide con il
      // build. Non è un dato inventato — è esattamente quando il contenuto
      // pubblicato è cambiato.
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      // La home vale più della pagina interna; le due lingue pari fra loro.
      priority: path === '' ? 1 : 0.8,
      alternates: {
        languages: Object.fromEntries(
          Object.entries(languageAlternates(path)).map(([hreflang, href]) => [
            hreflang,
            absoluteUrl(href)
          ])
        )
      }
    }))
  );
}
