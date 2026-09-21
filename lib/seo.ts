import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {isProductionDeploy} from './preview';
import {absoluteUrl, SITE_URL} from './site-url';

/**
 * Metadata SEO condivisi tra le route del sito.
 *
 * Perché in un modulo e non dentro le pagine: in Next i `Metadata` di una pagina
 * SOSTITUISCONO quelli del layout chiave per chiave (`openGraph` di pagina
 * cancella `openGraph` di layout, non lo fonde). Se ogni pagina se li scrivesse
 * da sé, prima o poi una resterebbe senza `og:image` o con il canonical della
 * home. Qui il blocco è costruito una volta sola, per route e per lingua.
 */

/** Route INDICIZZABILI del sito, senza prefisso di lingua. `''` = home. */
export type RoutePath = '' | '/menu';

/**
 * Route legali. Tenute fuori da `RoutePath` di proposito: sono `noindex`,
 * quindi non entrano nella sitemap e non hanno hreflang (Google ignora gli
 * hreflang delle pagine che non indicizza). Vivono comunque in IT e in EN.
 */
export type LegalPath = '/privacy' | '/cookie-policy';

/** Elenco delle route indicizzabili: la sitemap ci itera sopra. */
export const ROUTES: readonly RoutePath[] = ['', '/menu'];

/** Percorso di una route in una lingua — es. ('it', '/menu') → '/it/menu'. */
export function localizedPath(locale: string, path: RoutePath): string {
  return `/${locale}${path}`;
}

/**
 * Mappa hreflang di una route: una voce per lingua più `x-default`.
 *
 * `x-default` punta alla versione nella lingua predefinita (italiano): è un URL
 * reale che risponde 200, non un redirect. Questa mappa è l'UNICA fonte degli
 * hreflang del sito — il middleware di next-intl emetteva anche un header
 * `Link`, disattivato in i18n/routing.ts (`alternateLinks: false`) perché due
 * dichiarazioni concorrenti sono peggio di una sola.
 */
export function languageAlternates(path: RoutePath): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[locale] = localizedPath(locale, path);
  }
  languages['x-default'] = localizedPath(routing.defaultLocale, path);
  return languages;
}

/**
 * Immagine di condivisione (Open Graph / Twitter), 1200×630.
 *
 * Composito dedicato — logo su fondo bordeaux — e non un ritaglio di una foto:
 * tutti gli scatti in `public/` sono verticali 2:3 e nessuno regge un 1,9:1
 * senza perdere il soggetto. Generata da `scripts/generate-og-image.mjs`.
 * PNG e non WebP: diversi crawler social non leggono WebP e mostrerebbero
 * l'anteprima senza immagine.
 */
export const OG_IMAGE_PATH = '/images/og/al-fogher-og.png';
const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_HEIGHT = 630;

/**
 * Direttive per i crawler. In produzione: indicizza e segui, con le estensioni
 * `googleBot` che alzano i limiti su snippet e anteprime. Ovunque altro
 * (anteprime Vercel, build locali): `noindex, nofollow`, così il dominio di
 * anteprima non finisce mai in concorrenza col sito vero.
 */
const ROBOTS: Metadata['robots'] = isProductionDeploy
  ? {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1
      }
    }
  : {index: false, follow: false, nocache: true};

/**
 * `Metadata` di una pagina legale (privacy policy, cookie policy).
 *
 * Differenza sostanziale rispetto alle pagine normali: **`noindex` sempre,
 * anche in produzione**. Un'informativa non deve competere nei risultati di
 * ricerca col ristorante — e non c'è nessun motivo per cui qualcuno debba
 * trovarla da Google invece che dal footer del sito. `follow: true` perché i
 * link che contiene (footer, home) restano validi.
 *
 * Niente `alternates.languages`: gli hreflang servono a far scegliere a Google
 * la versione linguistica giusta di una pagina che indicizza, e queste non le
 * indicizza. Il canonical resta, per non moltiplicare l'URL sui parametri.
 *
 * `openGraph` e `twitter` SÌ, anche se la pagina è noindex: senza, la pagina li
 * ereditava interi dal layout, e un link a /en/privacy condiviso in chat
 * mostrava `og:url` https://alfogher.it/en e il titolo della home. Siccome
 * l'oggetto di pagina sostituisce quello del layout (vedi la testata del
 * file), qui vanno ridichiarati anche `siteName`, `locale`, `type` e `images`.
 */
export async function buildLegalMetadata({
  locale,
  path,
  key
}: {
  locale: string;
  path: LegalPath;
  key: 'privacy' | 'cookiePolicy';
}): Promise<Metadata> {
  const t = await getTranslations({locale, namespace: 'Metadata'});
  const title = t(`${key}.title`);
  const description = t(`${key}.description`);
  const canonical = `/${locale}${path}`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {canonical},
    openGraph: {
      type: 'website',
      siteName: t('siteName'),
      locale: locale === 'it' ? 'it_IT' : 'en_GB',
      url: absoluteUrl(canonical),
      title,
      description,
      images: [
        {
          url: OG_IMAGE_PATH,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          type: 'image/png',
          alt: t('imageAlt')
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE_PATH]
    },
    robots: {index: false, follow: true}
  };
}

/**
 * Blocco `Metadata` completo di una route: title, description, canonical,
 * hreflang, Open Graph, Twitter e direttive robots.
 *
 * @param locale  lingua della pagina (già validata dal chiamante)
 * @param path    route senza prefisso di lingua (`''` o `'/menu'`)
 * @param key     chiave dei testi nel namespace `Metadata` ('home' | 'menu')
 * @param titleIsAbsolute se true il titolo NON riceve il suffisso `· Al Fogher`
 *                        (serve alla home, il cui titolo contiene già il brand)
 */
export async function buildRouteMetadata({
  locale,
  path,
  key,
  titleIsAbsolute = false
}: {
  locale: string;
  path: RoutePath;
  key: 'home' | 'menu';
  titleIsAbsolute?: boolean;
}): Promise<Metadata> {
  const t = await getTranslations({locale, namespace: 'Metadata'});
  const siteName = t('siteName');
  const title = t(`${key}.title`);
  const description = t(`${key}.description`);
  const canonical = localizedPath(locale, path);

  return {
    metadataBase: new URL(SITE_URL),
    title: titleIsAbsolute ? {absolute: title} : title,
    description,
    applicationName: siteName,
    alternates: {
      canonical,
      languages: languageAlternates(path)
    },
    openGraph: {
      type: 'website',
      siteName,
      locale: locale === 'it' ? 'it_IT' : 'en_GB',
      // Le altre lingue disponibili, come vuole il protocollo OG.
      alternateLocale: routing.locales
        .filter((other) => other !== locale)
        .map((other) => (other === 'it' ? 'it_IT' : 'en_GB')),
      url: absoluteUrl(canonical),
      title,
      description,
      images: [
        {
          url: OG_IMAGE_PATH,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          type: 'image/png',
          alt: t('imageAlt')
        }
      ]
    },
    twitter: {
      // `summary_large_image`: l'immagine 1200×630 va mostrata grande, non come
      // miniatura quadrata accanto al testo.
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE_PATH]
    },
    robots: ROBOTS
  };
}
