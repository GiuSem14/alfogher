import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// Il plugin di next-intl collega il file di configurazione delle richieste
// (./i18n/request.ts) al runtime di Next, abilitando le traduzioni lato server.
const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Il pacchetto @repo/ui è distribuito come bundle: nessuna transpilazione extra
  // necessaria. Le opzioni specifiche del sito verranno aggiunte qui in seguito.
  reactStrictMode: true
};

export default withNextIntl(nextConfig);
