import type {Metadata} from 'next';
import Image from 'next/image';
import {Cormorant_Garamond, Inter, Lora} from 'next/font/google';
import {notFound} from 'next/navigation';
import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {formatLockupLine, getNavSections, SiteFooter} from '@repo/ui';
import {routing} from '@/i18n/routing';
import {ThemeProvider} from '@/components/ThemeProvider';
import {Header} from '@/components/header/Header';
import {restaurantConfig} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';
import '../globals.css';

// Font caricati e self-hosted da Next: esposti come CSS variables e agganciati
// ai token tipografici dei temi (vedi lib/theme-tokens.ts).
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

// Pre-genera le pagine statiche per ogni locale supportato.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

// Metadata SEO di base, localizzati. Verranno arricchiti (Open Graph, dati
// strutturati Restaurant, ecc.) nelle fasi successive.
export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Metadata'});

  return {
    title: {
      default: t('title'),
      template: `%s · ${t('title')}`
    },
    description: t('description')
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;

  // Locale non supportato → 404.
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Abilita il rendering statico delle pagine localizzate.
  setRequestLocale(locale);

  // Footer (dati dal config + i18n). I blocchi con dati mancanti (es. legali) non
  // vengono resi; email compare solo se valorizzata.
  const tFooter = await getTranslations({locale, namespace: 'Footer'});
  const tNav = await getTranslations({locale, namespace: 'Nav'});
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

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${cormorant.variable} ${lora.variable} ${inter.variable}`}
    >
      <body className="bg-background text-foreground font-body antialiased">
        <NextIntlClientProvider>
          <ThemeProvider>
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
              addressLines={[address.street, `${address.locality} (${address.region})`]}
              phone={{
                href: `tel:${reservationConfig.location.phone.e164}`,
                label: reservationConfig.location.phone.display
              }}
              email={email ? {href: `mailto:${email}`, label: email} : undefined}
              navTitle={tFooter('navTitle')}
              nav={footerNav}
              socialTitle={tFooter('socialTitle')}
              social={footerSocial}
              legalInfo={legalInfo}
              copyright={tFooter('copyright', {year: String(new Date().getFullYear())})}
            />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
