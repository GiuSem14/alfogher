import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {Container, Heading, Section} from '@repo/ui';
import {routing} from '@/i18n/routing';
import {SiteShell} from '@/components/SiteShell';

/*
 * LA 404 del sito — una sola, per qualunque URL che non esiste, in ITALIANO E
 * INGLESE nella stessa pagina.
 *
 * Prima di questo file non ce n'era nessuna raggiungibile: gli URL inesistenti
 * ricevevano la 404 di sistema di Next ("404: This page could not be found.",
 * fondo bianco, inglese, senza header né footer) e in più ogni path con un punto
 * nel primo segmento — /favicon.ico, /robots.txt, /wp-login.php — rispondeva
 * addirittura **500**, perché finiva sulla route [locale] con
 * locale = "favicon.ico" e faceva esplodere `Intl.DateTimeFormat`.
 *
 * ── Perché UNA pagina bilingue e non una per lingua ─────────────────────────
 * `app/[locale]/layout.tsx` fa da root layout (è lui a emettere <html>: non
 * esiste un `app/layout.tsx`). In questa configurazione un `notFound()`
 * sollevato dentro il segmento [locale] non viene servito come HTML completo:
 * Next risponde col proprio guscio d'errore (`<html id="__next_error__">`, 26 KB,
 * senza `lang` e senza <h1>) e il contenuto vero arriva solo dopo
 * l'idratazione. Verificato con `next start` sonda alla mano, sia con un
 * `app/[locale]/not-found.tsx` sia con un catch-all `[locale]/[...rest]`.
 *
 * Facendo cadere TUTTE le URL inesistenti qui — fuori da [locale] — la pagina è
 * prerenderizzata per intero: `lang`, <title>, <h1>, header e footer ci sono
 * nell'HTML, anche senza JavaScript e anche per un crawler. E mettendo le due
 * lingue una sotto l'altra, chi arriva da /en trova comunque la sua, senza
 * bisogno di due pagine che questa architettura non può servire bene.
 *
 * `<html lang>` resta 'it' (con header e footer in italiano, che vengono dal
 * guscio): il blocco inglese porta il proprio `lang="en"`, così uno screen
 * reader cambia voce sulla parte giusta.
 */

const [IT, EN] = routing.locales;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({locale: IT, namespace: 'Metadata'});
  return {
    title: `${t('notFound.title')} · ${t('siteName')}`,
    description: t('notFound.description'),
    // Una 404 non va indicizzata in nessun ambiente, produzione compresa.
    // `follow: true` perché i link di header e footer sono validi.
    robots: {index: false, follow: true}
  };
}

/** Classi del link "torna alla home", identiche nelle due lingue. */
const LINK_CLASS =
  'font-ui text-primary focus-visible:ring-accent font-medium underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2';

export default async function GlobalNotFound() {
  const [tIt, tEn] = await Promise.all([
    getTranslations({locale: IT, namespace: 'NotFound'}),
    getTranslations({locale: EN, namespace: 'NotFound'})
  ]);

  return (
    <SiteShell locale={IT}>
      {/* pt-20 = altezza dell'header fisso: senza hero sotto cui scorrere, il
          contenuto partirebbe coperto (stesso accorgimento di /menu). */}
      <main className="af-closure-pad pt-20">
        <Section spacing="lg">
          <Container width="sm" className="flex flex-col items-start gap-12">
            <div className="flex flex-col items-start gap-5">
              {/* `visualSize` uguale nei due blocchi: la gerarchia h1 → h2 dice
                  qual è la lingua principale del documento, ma a schermo le due
                  versioni pesano uguale — è la stessa pagina detta due volte,
                  non un titolo con un sottotitolo. */}
              <Heading level={1} visualSize="xl">
                {tIt('title')}
              </Heading>
              <p className="font-body text-foreground/80 text-lg">{tIt('description')}</p>
              <a href={`/${IT}`} className={LINK_CLASS}>
                {tIt('backHome')}
              </a>
            </div>

            {/* Filetto ottone: lo stesso segno che separa le sezioni altrove. */}
            <span className="bg-secondary block h-px w-10" aria-hidden="true" />

            <div lang={EN} className="flex flex-col items-start gap-5">
              <Heading level={2} visualSize="xl">
                {tEn('title')}
              </Heading>
              <p className="font-body text-foreground/80 text-lg">{tEn('description')}</p>
              <a href={`/${EN}`} className={LINK_CLASS}>
                {tEn('backHome')}
              </a>
            </div>
          </Container>
        </Section>
      </main>
    </SiteShell>
  );
}
