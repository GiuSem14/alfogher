import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import {assertConfigReadyForProduction} from '@repo/ui/guard';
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

const nextConfig: NextConfig = {
  // Il pacchetto @repo/ui è distribuito come bundle: nessuna transpilazione extra
  // necessaria. Le opzioni specifiche del sito verranno aggiunte qui in seguito.
  reactStrictMode: true
};

export default withNextIntl(nextConfig);
