import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {hasLocale} from 'next-intl';
import {getTranslations} from 'next-intl/server';
import {buildRestaurantJsonLd} from '@/ui';
import {routing} from '@/i18n/routing';
import {SiteShell} from '@/components/SiteShell';
import {restaurantConfig} from '@/lib/restaurant-config';
import {buildRouteMetadata, OG_IMAGE_PATH} from '@/lib/seo';
import {absoluteUrl} from '@/lib/site-url';
import {closedDates, temporaryClosure} from '@/lib/temporary-closure';

// Pre-genera le pagine statiche per ogni locale supportato.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

/*
 * Nessun locale fuori da quelli generati sopra.
 *
 * È QUESTA la riga che chiude il 500 di massa: con `dynamicParams` a false un
 * segmento diverso da 'it' o 'en' non arriva nemmeno al layout — Next risponde
 * 404 al livello del routing e serve la pagina prerenderizzata
 * `app/not-found.tsx`. Prima /favicon.ico, /robots.txt e /wp-login.php
 * entravano qui con locale = "favicon.ico" e la pagina esplodeva su
 * `new Intl.DateTimeFormat("favicon.ico")` → HTTP 500 a ogni bot di passaggio.
 *
 * ⚠️ NON toglierlo per far sparire le righe `Internal: NoFallbackError` dal log
 * del server. È già stato provato, misurando: senza questo flag il locale non
 * valido arriva fin qui, il `notFound()` sotto parte da quello che è il ROOT
 * layout, e Next non può più renderizzare `app/not-found.tsx` dentro di esso —
 * risponde col proprio guscio d'errore (`<html id="__next_error__">`, 26 KB,
 * senza `lang` e senza <h1>; il contenuto vero arriva solo dopo l'idratazione).
 * Il log resta pulito e lo status resta 404, ma la pagina che riceve un bot — o
 * un utente senza JS — è vuota. Rumore nei log in cambio di una 404 vera: è lo
 * scambio scelto, di proposito.
 *
 * I controlli `hasLocale` nel layout e nelle pagine restano come seconda rete:
 * questo flag vale a runtime, quelli valgono anche se un domani qualcuno
 * aggiunge una route dinamica senza `generateStaticParams`.
 */
export const dynamicParams = false;

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  // Locale non valido: niente metadata, niente `getTranslations`. Il layout qui
  // sotto risponde 404 — e questa funzione gira PRIMA di lui.
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({locale, namespace: 'Metadata'});
  const base = await buildRouteMetadata({
    locale,
    path: '',
    key: 'home',
    // Il titolo della home contiene già il brand: il template `%s · Al Fogher`
    // lo raddoppierebbe.
    titleIsAbsolute: true
  });

  return {
    ...base,
    // Il template vale per le pagine figlie che passano un titolo semplice
    // (es. /menu → "Il menù — carta e degustazione · Al Fogher").
    title: {
      absolute: t('home.title'),
      template: `%s · ${t('siteName')}`
    },
    icons: {
      // `app/favicon.ico` è servito da Next su /favicon.ico; qui dichiariamo le
      // varianti PNG per i browser moderni e per la schermata Home di iOS.
      icon: [
        {url: '/icon-192.png', sizes: '192x192', type: 'image/png'},
        {url: '/icon-512.png', sizes: '512x512', type: 'image/png'}
      ],
      apple: [{url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png'}]
    }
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

  // Whitelist dei locale (routing.locales, fonte unica): qualunque altro
  // segmento è 404. Seconda rete dopo `dynamicParams = false` (vedi sopra),
  // che già impedisce a un segmento non valido di arrivare fin qui.
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const t = await getTranslations({locale, namespace: 'Metadata'});

  // Dati strutturati schema.org `Restaurant`. Montati QUI, nel layout: esce
  // esattamente un blocco per pagina, e vale sia per la home sia per /menu.
  //
  // Niente `aggregateRating`: il voto medio non è più mostrato a schermo, e
  // Google richiede che i dati strutturati corrispondano a contenuto visibile.
  const jsonLd = buildRestaurantJsonLd(restaurantConfig, {
    url: absoluteUrl(`/${locale}`),
    description: t('home.description'),
    // URL ASSOLUTI: l'immagine di condivisione dedicata e la foto della sala.
    image: [absoluteUrl(OG_IMAGE_PATH), absoluteUrl(restaurantConfig.assets.heroImage)],
    servesCuisine: t('cuisine'),
    menuUrl: absoluteUrl(`/${locale}/menu`)
  });

  // Chiusura temporanea anche nei dati strutturati, dalla stessa fonte della
  // barra in cima (lib/temporary-closure.ts). opens = closes = 00:00 con
  // validFrom/validThrough è la forma che Google documenta per "chiuso in
  // quelle date". Le pagine sono statiche: dopo `until` il blocco resta finché
  // non si toglie la chiusura dal config, ma le date lo rendono già scaduto.
  // NON sostituisce gli orari speciali sul profilo Google, che vanno messi lì.
  // Stessa forma per i giorni singoli di chiusura (`closedDates`, festività).
  const closedSpecs = [
    ...(temporaryClosure == null
      ? []
      : [{from: temporaryClosure.from, until: temporaryClosure.until}]),
    ...closedDates.map((date) => ({from: date, until: date}))
  ].map(({from, until}) => ({
    '@type': 'OpeningHoursSpecification',
    opens: '00:00',
    closes: '00:00',
    validFrom: from,
    validThrough: until
  }));
  const jsonLdWithClosure =
    closedSpecs.length === 0
      ? jsonLd
      : {...jsonLd, specialOpeningHoursSpecification: closedSpecs};

  return (
    <SiteShell
      locale={locale}
      afterContent={
        <script
          type="application/ld+json"
          // JSON.stringify di un oggetto costruito da noi: nessun input utente,
          // nessuna interpolazione di stringhe.
          dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLdWithClosure)}}
        />
      }
    >
      {children}
    </SiteShell>
  );
}
