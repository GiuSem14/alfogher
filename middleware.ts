import createMiddleware from 'next-intl/middleware';
import type {NextRequest} from 'next/server';
import {routing} from './i18n/routing';
import {isProductionDeploy} from './lib/preview';
import {HAS_CANONICAL_DOMAIN, SITE_URL} from './lib/site-url';

// Middleware di next-intl: gestisce il rilevamento del locale e i redirect
// verso l'URL con prefisso di lingua corretto.
const handleI18n = createMiddleware(routing);

// Host canonico del sito (senza schema) — es. 'alfogher.it'.
const CANONICAL_HOST = new URL(SITE_URL).host;

/**
 * Ogni progetto Vercel resta raggiungibile anche dal suo dominio
 * `*.vercel.app`, DOPO che il dominio vero è stato collegato. Quel dominio
 * serve le stesse identiche pagine: senza un segnale esplicito diventa un
 * secondo sito, in concorrenza col primo per le stesse parole.
 *
 * I `<meta name="robots">` non bastano, perché sono gli stessi byte su
 * entrambi gli host (le pagine sono statiche): l'unica cosa che può
 * distinguerli è la RISPOSTA, cioè un header. Da qui `X-Robots-Tag` calcolato
 * sull'Host della richiesta.
 *
 * Attivo solo in produzione e solo con un dominio canonico configurato: nelle
 * anteprime ci pensa già `metadata.robots` (noindex ovunque tranne produzione).
 */
function isNonCanonicalHost(request: NextRequest): boolean {
  if (!isProductionDeploy || !HAS_CANONICAL_DOMAIN) return false;
  const host = request.headers.get('host');
  return host != null && host !== CANONICAL_HOST;
}

export default function middleware(request: NextRequest) {
  const response = handleI18n(request);
  if (isNonCanonicalHost(request)) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
}

export const config = {
  // Esegue su tutti i percorsi tranne API, asset interni di Next e file statici.
  //
  // ⚠️ L'esclusione `.*\..*` salta di proposito tutto ciò che contiene un punto,
  // quindi anche URL inesistenti come /favicon.ico o /wp-login.php: quelli NON
  // passano di qui e finiscono sulla route dinamica [locale]. È il layout di
  // [locale] a rifiutarli (whitelist dei locale → notFound()), non il matcher.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
