import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import {assertConfigReadyForProduction} from './ui/guard';
import {extraConfigIssues} from './lib/config-checks';
import {restaurantConfig} from './lib/restaurant-config';

// Il plugin di next-intl collega il file di configurazione delle richieste
// (./i18n/request.ts) al runtime di Next, abilitando le traduzioni lato server.
const withNextIntl = createNextIntlPlugin();

// Guard anti-placeholder: in un build di PRODUZIONE su Vercel (VERCEL_ENV=production)
// fallisce se restaurant-config contiene ancora dati finti. In `next dev` è un
// no-op; in preview/build locale logga solo un warning. Vedi @repo/ui/guard.
assertConfigReadyForProduction(restaurantConfig, {
  appName: 'al-fogher',
  nodeEnv: process.env.NODE_ENV,
  vercelEnv: process.env.VERCEL_ENV
});

/*
 * Guard SPECIFICA di Al Fogher, accanto a quella condivisa qui sopra.
 *
 * `lib/config-checks.ts` esisteva già e controllava due cose serie, ma a
 * eseguirlo era solo `pnpm check-config`: un comando che si lancia a mano, e
 * che un deploy partito senza passare di lì non vedeva. Ora i controlli girano
 * anche nel build, come su 3No.
 *
 * Cosa fermano:
 *  - `reviews.writeUrl` non https, o identico a `googleUrl` — la CTA "Lascia
 *    una recensione" aprirebbe un link rotto, oppure duplicherebbe il bottone
 *    che porta a leggerle;
 *  - `hours` che non genera nessuno slot in tutta la settimana — il campo Ora
 *    del form resterebbe vuoto sette giorni su sette. È un guasto silenzioso:
 *    nessun errore, solo un menù a tendina che non si apre.
 *
 * Solo in un build di PRODUZIONE su Vercel, come la guard condivisa: in locale
 * e in preview si lavora, e un blocco lì impedirebbe di provare proprio ciò che
 * va provato. Nessuna condizione su `preLaunch`: Al Fogher è aperto e quel
 * campo non lo usa — 3No ce l'ha perché in pre-apertura il form non è servito.
 *
 * Verificato PRIMA di collegarla, perché questo sito è in produzione: oggi
 * entrambi i controlli passano a zero issue. writeUrl è https e diverso da
 * googleUrl; gli slot per giorno sono 4/0/11/11/11/11/11, cioè sei giorni su
 * sette, e lo zero è il giorno di chiusura. Collegarla non blocca il deploy.
 */
if (process.env.VERCEL_ENV === 'production') {
  const issues = extraConfigIssues();
  if (issues.length > 0) {
    const lines = issues.map((issue) => `  • ${issue.field}: ${issue.message}`);
    throw new Error(['[al-fogher] Config non pronta per la produzione:', ...lines].join('\n'));
  }
}

/*
 * INTESTAZIONI DI SICUREZZA, su ogni risposta. Non cambiano niente di visibile:
 * dicono al browser cosa NON permettere. HSTS (solo https) lo mette già Vercel.
 *
 * La Content-Security-Policy è di proposito la parte che non può rompere
 * niente: nessun altro sito può mettere il nostro in un riquadro
 * (`frame-ancestors`), gli unici riquadri ammessi sono quelli di Google Maps
 * (`frame-src`), niente plugin (`object-src`), niente `<base>` iniettato
 * (`base-uri`), i moduli inviano solo a noi (`form-action`).
 * ⚠️ NON c'è `script-src`: Next scrive script inline nelle pagine statiche, e
 * per limitarli servirebbe un nonce per richiesta, cioè rinunciare alle pagine
 * statiche. Se un domani si aggiunge un riquadro di un altro servizio (video,
 * prenotazioni), va aggiunto in `frame-src` o resterà bianco.
 * `vercel.live` è la barra dei commenti di Vercel, che compare solo nelle
 * anteprime.
 */
const isPreview = process.env.VERCEL_ENV === 'preview';
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: [
      "frame-ancestors 'self'",
      `frame-src 'self' https://www.google.com https://maps.google.com${isPreview ? ' https://vercel.live' : ''}`,
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'"
    ].join('; ')
  },
  // Lo stesso divieto di `frame-ancestors`, per i browser vecchi.
  {key: 'X-Frame-Options', value: 'SAMEORIGIN'},
  // Il browser non indovina il tipo di un file: usa quello dichiarato.
  {key: 'X-Content-Type-Options', value: 'nosniff'},
  // Agli altri siti arriva solo il dominio di provenienza, non la pagina.
  {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
  // Il sito non usa fotocamera, microfono né posizione.
  {key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()'}
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  headers: async () => [{source: '/:path*', headers: securityHeaders}]
};

export default withNextIntl(nextConfig);
