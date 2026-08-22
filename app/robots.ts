import type {MetadataRoute} from 'next';
import {isProductionDeploy} from '@/lib/preview';
import {absoluteUrl} from '@/lib/site-url';

/*
 * /robots.txt
 *
 * Prima non esisteva, e l'URL rispondeva **500** (finiva sulla route dinamica
 * [locale] con locale = "robots.txt"). Googlebot chiede robots.txt PRIMA di
 * qualunque scansione: un 500 lì sospende la scansione dell'intero sito.
 *
 * Due comportamenti, discriminati su `VERCEL_ENV`:
 *  - produzione → scansione consentita + riga `Sitemap`;
 *  - tutto il resto (anteprime Vercel, build locali) → `Disallow: /`, così un
 *    dominio di anteprima non finisce indicizzato in concorrenza col sito vero.
 *
 * `robots.txt` è un'indicazione a livello di sito e non basta da solo: le pagine
 * portano anche `<meta name="robots">` (lib/seo.ts) e, sugli host non canonici
 * in produzione, l'header `X-Robots-Tag` (middleware.ts).
 */
export default function robots(): MetadataRoute.Robots {
  if (!isProductionDeploy) {
    return {
      rules: [{userAgent: '*', disallow: '/'}]
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Endpoint interni di Next: non c'è niente da scansionare.
        disallow: ['/api/', '/_next/']
      }
    ],
    sitemap: absoluteUrl('/sitemap.xml')
  };
}
