import type {ReactNode} from 'react';
import Image from 'next/image';
import {Cormorant_Garamond, Inter, Lora} from 'next/font/google';
import {NextIntlClientProvider} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {formatLockupLine, getNavSections, SiteFooter} from '@repo/ui';
import {SiteAnalytics} from '@repo/ui/client';
import {ConsentProvider} from '@/components/consent/ConsentProvider';
import {CookieBanner} from '@/components/consent/CookieBanner';
import {CookiePreferencesButton} from '@/components/consent/CookiePreferencesButton';
import {Header} from '@/components/header/Header';
import {restaurantConfig} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';
import {
  isClosureAnnounced,
  temporaryClosure,
  todayInRestaurantTimeZone
} from '@/lib/temporary-closure';
import {ClosureBar} from './ClosureBar';
import '../app/globals.css';

/*
 * Guscio del sito: <html>, font, tema, header e footer.
 *
 * Esiste perché ha DUE consumatori, non uno:
 *  - app/[locale]/layout.tsx — tutte le pagine reali;
 *  - app/not-found.tsx — la 404 globale, che sta FUORI da [locale] (le route non
 *    matchate non attraversano quel layout) e senza questo guscio uscirebbe
 *    senza header, senza footer e senza tema, come succedeva prima.
 *
 * È un componente SERVER: i pezzi client (Header, banner dei cookie) restano
 * tali, qui vengono solo montati.
 */

// Font caricati e self-hosted da Next: esposti come CSS variables e agganciati
// ai token tipografici del tema (vedi `:root` in app/globals.css).
// - Cormorant Garamond → display (titoli serif italico del tema Focolare)
// - Lora → body (testo corrente)
// - Inter → ui (navigazione, bottoni, etichette)
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap'
});

const lora = Lora({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-lora',
  display: 'swap'
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap'
});

export interface SiteShellProps {
  /** Lingua della pagina. Deve essere un locale supportato (già validato). */
  locale: string;
  children: ReactNode;
  /** Contenuto extra da montare in fondo al <body> — es. il JSON-LD. */
  afterContent?: ReactNode;
}

export async function SiteShell({locale, children, afterContent}: SiteShellProps) {
  setRequestLocale(locale);

  // Footer (dati dal config + i18n). I blocchi con dati mancanti (es. legali) non
  // vengono resi; email compare solo se valorizzata.
  const tFooter = await getTranslations({locale, namespace: 'Footer'});
  const tNav = await getTranslations({locale, namespace: 'Nav'});
  const tLegal = await getTranslations({locale, namespace: 'Legal'});
  const {identity, address, social, email, legal} = restaurantConfig;
  // Anagrafica legale in una riga discreta (ragione sociale · P.IVA · sede
  // legale). Dati non localizzati; "P.IVA" è la dicitura ufficiale italiana.
  const legalInfo = legal
    ? `${legal.businessName} · P.IVA ${legal.vatNumber} · ${legal.registeredAddress}`
    : undefined;
  // Il footer usa <a> puri (non il Link i18n), quindi qui gli href sono SEMPRE
  // assoluti e locale-aware: rotte → /it/menu, ancore → /it#storia. Così i link
  // del footer funzionano anche da una pagina interna come /menu (tornano alla
  // home e scrollano), oltre che dalla home.
  const footerNav = getNavSections(restaurantConfig).map((section) => ({
    href: `/${locale}${section.href}`,
    label: tNav(section.id)
  }));
  const footerSocial = social.instagram
    ? [{href: social.instagram, label: 'Instagram', external: true}]
    : [];
  // Barra legale del footer: due link + il bottone che riapre le preferenze
  // cookie. Href assoluti e locale-aware come il resto del footer (usa <a>
  // puri, non il Link i18n).
  const footerLegal = [
    {href: `/${locale}/privacy`, label: tLegal('privacy')},
    {href: `/${locale}/cookie-policy`, label: tLegal('cookiePolicy')}
  ];

  // Chiusura temporanea: decisa al BUILD (le pagine sono statiche). Se al
  // build è ancora da annunciare, l'<html> esce con data-closure="on" e la
  // barra entra nell'HTML; la scadenza dopo il build la gestisce il browser.
  // Vedi lib/temporary-closure.ts e components/ClosureBar.tsx.
  const closure = isClosureAnnounced(temporaryClosure, todayInRestaurantTimeZone())
    ? temporaryClosure
    : null;

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      data-closure={closure ? 'on' : undefined}
      className={`${cormorant.variable} ${lora.variable} ${inter.variable}`}
    >
      <body className="bg-background text-foreground font-body antialiased">
        <NextIntlClientProvider locale={locale}>
          <ConsentProvider>
            {/* Il banner è il PRIMO elemento del body di proposito: è `fixed`,
                quindi la posizione a schermo non dipende dall'ordine nel DOM,
                ma l'ordine di TABULAZIONE sì. Chi naviga da tastiera ci arriva
                al primo Tab, invece di doversi fare tutta la pagina. */}
            <CookieBanner />
            {/* Prima dell'header anche nel DOM: chi usa un lettore di schermo
                sente la chiusura prima della navigazione. */}
            {closure ? <ClosureBar locale={locale} closure={closure} /> : null}
            <Header />
            {children}
            <SiteFooter
              brandName={
                /* Logo CHIARO: il footer è su surface-dark. PNG 490×400 servito
                   ottimizzato da next/image; alt = nome brand (qui non è un link). */
                <Image
                  src="/images/logo/al-fogher-logo-light.png"
                  alt={identity.name}
                  width={490}
                  height={400}
                  sizes="88px"
                  className="block h-16 w-auto"
                />
              }
              brandLine={formatLockupLine(identity)}
              tagline={tFooter('tagline')}
              contactTitle={tFooter('contactTitle')}
              /* Forma leggibile se il config la dichiara; altrimenti la
                 composizione di sempre. Vedi address.displayLines. */
              addressLines={
                address.displayLines ?? [address.street, `${address.locality} (${address.region})`]
              }
              phone={{
                href: `tel:${reservationConfig.location.phone.e164}`,
                label: reservationConfig.location.phone.display
              }}
              email={email ? {href: `mailto:${email}`, label: email} : undefined}
              navTitle={tFooter('navTitle')}
              nav={footerNav}
              socialTitle={tFooter('socialTitle')}
              social={footerSocial}
              legal={footerLegal}
              legalExtra={<CookiePreferencesButton />}
              legalInfo={legalInfo}
              copyright={tFooter('copyright', {year: String(new Date().getFullYear())})}
            />
          </ConsentProvider>
        </NextIntlClientProvider>
        {afterContent}
        {/* Statistiche (visite + click su chiama/prenota/WhatsApp). Senza
            cookie: non dipende dal consenso. Vedi packages/ui/src/analytics. */}
        <SiteAnalytics />
      </body>
    </html>
  );
}
