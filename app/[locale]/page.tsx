import {use} from 'react';
import {notFound} from 'next/navigation';
import {hasLocale, useTranslations} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {
  buildDirectionsUrl,
  ContactSection,
  formatLockupLine,
  formatWeekHours,
  Hero,
  MenuGallery,
  MosaicSection,
  type PhotoMosaicPhoto,
  ReservationCallout,
  type RestaurantSectionId,
  SplitSection,
  StatementBlock
} from '@/ui';
import type {CarouselImageRef, SplitSectionImage} from '@/ui';
import {
  AnimateOnScroll,
  ImageCarousel,
  ReservationFormModal,
  type ReservationFormLabels
} from '@/ui/client';
import {Link} from '@/i18n/navigation';
import {routing} from '@/i18n/routing';
import {ConsentGatedMap} from '@/components/consent/ConsentGatedMap';
import {ReviewsBlock} from '@/components/ReviewsBlock';
import {buildSlotsByWeekday} from '@/lib/booking-slots';
import {restaurantConfig} from '@/lib/restaurant-config';
import {closedDates, closureMessageValues, temporaryClosure} from '@/lib/temporary-closure';
import {reservationConfig} from '@/lib/reservation-config';

// Link "come arrivare" generico (ricerca ?q= su Google Maps) = ancora placeholder:
// la stessa euristica della guard. Finché è generico non mostriamo il bottone.
// Oggi il link è DERIVATO dalle coordinate del config (buildDirectionsUrl),
// quindi è sempre puntuale: il controllo resta come rete, non come attesa.
function isRealDirectionsUrl(url: string | undefined): url is string {
  return url != null && url !== '' && !/google\.[a-z.]+\/\?q=/i.test(url);
}

// Unisce le foto del config (src, per id) con gli alt i18n (mappa "images" del
// namespace di sezione). Restituisce l'array pronto per il carosello, o undefined
// se il config non ha la lista (→ SplitSection ricade sull'immagine singola).
function toCarouselImages(
  refs: readonly CarouselImageRef[] | undefined,
  alts: Record<string, {alt: string}>
): SplitSectionImage[] | undefined {
  return refs?.map((ref) => ({src: ref.src, alt: alts[ref.id]?.alt ?? ''}));
}

export default function HomePage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = use(params);
  // Whitelist dei locale PRIMA di qualunque cosa: più sotto `formatWeekHours`
  // costruisce un `Intl.DateTimeFormat(locale)`, che su un segmento arbitrario
  // (/favicon.ico → locale = "favicon.ico") lanciava RangeError → HTTP 500.
  // Il layout fa già lo stesso controllo, ma layout e pagina rendono in
  // parallelo: senza questa riga la pagina esplode prima che il layout risponda.
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const t = useTranslations('Reservation');
  const tClosure = useTranslations('Closure');
  const tHero = useTranslations('Hero');
  const tStory = useTranslations('Story');
  const tSousChef = useTranslations('SousChef');
  const tFamily = useTranslations('Family');
  const tMenu = useTranslations('Menu');
  const tCantina = useTranslations('Cantina');
  const tVenue = useTranslations('Venue');
  const tContatti = useTranslations('Contatti');
  const tCarousel = useTranslations('Carousel');

  // Etichette accessibili del carosello (i18n), condivise dalle tre sezioni.
  // `goToImage` letto grezzo: contiene il token {n} che il componente sostituisce
  // (t() lo interpreterebbe come argomento ICU mancante).
  const carouselLabels = {
    region: tCarousel('region'),
    previous: tCarousel('previous'),
    next: tCarousel('next'),
    goToImage: tCarousel.raw('goToImage') as string
  };

  // Caroselli: foto dal config (src per id) + alt dall'i18n (mappa "images").
  const {assets} = restaurantConfig;
  const storyImages = toCarouselImages(
    assets.storyImages,
    tStory.raw('images') as Record<string, {alt: string}>
  );
  const sousChefImages = toCarouselImages(
    assets.sousChefImages,
    tSousChef.raw('images') as Record<string, {alt: string}>
  );
  const familyImages = toCarouselImages(
    assets.familyImages,
    tFamily.raw('images') as Record<string, {alt: string}>
  );

  // Vetrina Menù della home: foto dal config (src per id) + alt dall'i18n.
  // È un assaggio visivo; la carta vera vive nella pagina /menu.
  const menuGalleryAlts = tMenu.raw('gallery') as Record<string, {alt: string} | undefined>;
  const menuGallery = (restaurantConfig.menu.gallery ?? []).map((photo) => ({
    src: photo.image,
    alt: menuGalleryAlts[photo.id]?.alt ?? ''
  }));

  // Sezione "Il locale": stesso join di tutte le liste — il config porta id,
  // sorgente e cella del mosaico, l'i18n l'alt agganciato per id.
  // Oggi `venue.gallery` è VUOTA (foto non ancora in repo) → MosaicSection non
  // rende nulla: la sezione si accende da sola quando il config si popola.
  const venueAlts = tVenue.raw('gallery') as Record<string, {alt: string} | undefined>;
  const venuePhotos: PhotoMosaicPhoto[] = (restaurantConfig.venue?.gallery ?? []).map((photo) => ({
    id: photo.id,
    src: photo.image,
    alt: venueAlts[photo.id]?.alt ?? '',
    slot: photo.mosaic.slot,
    focus: photo.mosaic.focus
  }));

  // Recensioni: il config porta chiave + autore + voto reale, l'i18n il testo
  // per id — stesso join dei piatti del menù.

  // Ancora stabile (config) per id di sezione — destinazione dei CTA dell'Hero.
  const anchorOf = (id: RestaurantSectionId) =>
    restaurantConfig.sections.find((section) => section.id === id)?.href ?? '#';

  // Dati Contatti derivati dal config (dati reali; i campi mancanti restano off).
  const {address} = restaurantConfig;
  // Indirizzo a schermo: la forma leggibile del config, se c'è. `street` resta
  // quella postale del GBP e continua ad alimentare solo il JSON-LD.
  const contactAddressLines = address.displayLines ?? [
    address.street,
    `${address.locality} (${address.region})`
  ];
  const contactHoursRows = formatWeekHours(restaurantConfig.hours, locale).map((row) => ({
    label: row.label,
    value: row.ranges.length > 0 ? row.ranges.join(', ') : undefined
  }));
  // "Come arrivare" ed email: entrambi reali, entrambi mostrati.
  // Derivato da `geo` + `placeId`: una sola fonte per la posizione, così il
  // link e il JSON-LD non possono più raccontare due posti diversi.
  const directionsUrl = buildDirectionsUrl(restaurantConfig);
  const contactDirections = isRealDirectionsUrl(directionsUrl)
    ? {href: directionsUrl, label: tContatti('directions')}
    : undefined;
  // Label = l'indirizzo email stesso (mostrato in chiaro), non "Scrivici": così
  // il cliente vede a chi scrive. Resta un link mailto:.
  const contactEmail = restaurantConfig.email
    ? {href: `mailto:${restaurantConfig.email}`, label: restaurantConfig.email}
    : undefined;
  // Mappa: passata solo se l'embed è un URL reale (https). Il placeholder 'TODO'
  // → mappa non renderizzata (e la guard lo intercetta).
  //
  // NON va allo slot `mapEmbedUrl` di ContactSection, che monterebbe l'iframe
  // subito: l'embed di Google carica risorse e scrive cookie di terze parti
  // appena entra nel DOM, e senza consenso preventivo è una violazione. Passa
  // invece per `ConsentGatedMap`, che rende un segnaposto finché l'utente non
  // acconsente — vedi components/consent/.
  const {embedUrl} = restaurantConfig.map;
  const contactMapEmbedUrl = embedUrl?.startsWith('https://') ? embedUrl : undefined;

  return (
    <main>
      <Hero
        imageSrc={restaurantConfig.assets.heroImage}
        title={restaurantConfig.identity.name}
        /* Titolo DRITTO (roman) peso 500, per avvicinarlo al logo — che è dritto
           e semibold, non corsivo. Cormorant 500 è già caricato (next/font). */
        titleClassName="not-italic font-medium"
        locationLine={formatLockupLine(restaurantConfig.identity)}
        tagline={tHero('tagline')}
        primaryCta={{href: anchorOf('reserve'), label: tHero('ctaPrimary')}}
        /* CTA secondaria: porta alla pagina /menu completa, col prefisso di
           lingua (da home IT → /it/menu, da home EN → /en/menu). Il path viene
           dal config (anchorOf('menu') = '/menu'), il locale dai params. */
        secondaryCta={{href: `/${locale}${anchorOf('menu')}`, label: tHero('ctaSecondary')}}
      />

      {/* Sezione "La nostra storia": prima sezione narrativa reale, stampo delle
          successive (SplitSection testo + immagine). Ora carosello (3 foto di
          Angelo) al posto dell'immagine singola; `image` resta come fallback.
          Immagine a destra. `reveal`: ingresso allo scroll — testo da sinistra,
          immagine da destra (sobrio, reduced-motion safe). */}
      <SplitSection
        id="storia"
        eyebrow={tStory('eyebrow')}
        title={tStory('title')}
        paragraphs={tStory.raw('body') as string[]}
        image={{src: restaurantConfig.assets.storyImage, alt: tStory('imageAlt')}}
        images={storyImages}
        carousel={ImageCarousel}
        carouselLabels={carouselLabels}
        imageSide="end"
        reveal={AnimateOnScroll}
      />

      {/* Sezione "Sous Chef": Niccolò Treno, tra Storia e Menù. Carosello (3
          foto). imageSide opposto a Storia ('start') per alternare il ritmo. */}
      <SplitSection
        id="sous-chef"
        eyebrow={tSousChef('eyebrow')}
        title={tSousChef('title')}
        paragraphs={tSousChef.raw('body') as string[]}
        images={sousChefImages}
        carousel={ImageCarousel}
        carouselLabels={carouselLabels}
        imageSide="start"
        reveal={AnimateOnScroll}
      />

      {/* Sezione "La nostra cucina": vetrina fotografica (assaggio visivo). La
          carta leggibile vive nella pagina dedicata /menu, dove punta sia la
          voce di nav "Menù" sia il CTA qui sotto. */}
      <MenuGallery
        id="menu"
        eyebrow={tMenu('eyebrow')}
        title={tMenu('title')}
        intro={tMenu('intro')}
        align="center"
        dishes={menuGallery}
        cta={
          <Link
            href="/menu"
            className="font-ui border-primary text-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-accent focus-visible:ring-offset-background inline-flex h-12 items-center justify-center rounded-md border px-7 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            {tMenu('ctaFull')}
          </Link>
        }
      />

      {/* Prenotazione: striscia full-bleed bordeaux, bassa, con unico CTA a
          destra. Al Fogher non ha WhatsApp: la CTA è "Chiama".
          Posizione: tra Menù e Famiglia. Sta DOPO il menù (si desidera il
          piatto, poi si prenota) e soprattutto NON è adiacente alla Cantina:
          Famiglia (fondo chiaro) fa da stacco tra le due fasce bordeaux, che
          altrimenti si fondono in un blocco unico. */}
      <ReservationCallout
        id="prenota"
        eyebrow={t('eyebrow')}
        title={t('title')}
        location={reservationConfig.location}
        action={
          <ReservationFormModal
            location={reservationConfig.location}
            labels={{
              ...(t.raw('form') as ReservationFormLabels),
              /* Avviso per le date della chiusura temporanea, con le date
                 dentro. Vedi lib/temporary-closure.ts. */
              closedPeriod: temporaryClosure
                ? tClosure(
                    'form',
                    closureMessageValues(temporaryClosure, restaurantConfig.hours, locale)
                  )
                : undefined
            }}
            /* Informativa privacy, locale-aware: il form raccoglie dati
               personali e il consenso dev'essere informato. */
            privacyHref={`/${locale}/privacy`}
            /* Orari prenotabili DERIVATI da config.hours: nessuna lista
               scritta a mano che possa divergere dal JSON-LD e dai Contatti.
               Vedi lib/booking-slots.ts. */
            slotsByWeekday={buildSlotsByWeekday(restaurantConfig.hours)}
            /* Le date della chiusura temporanea non hanno orari prenotabili. */
            closedPeriod={temporaryClosure ?? undefined}
            closedDates={closedDates}
            triggerVariant="inverse"
            triggerSize="lg"
            /* Unica istanza in pagina: intercetta anche header e hero
               (a[href="#prenota"]) così aprono lo stesso form. */
            intercept
          />
        }
      />

      {/* Sezione "La famiglia": carosello (3 foto della famiglia). `image` resta
          come fallback. Immagine a sinistra. `reveal`: ingresso allo scroll —
          ogni colonna scivola dal proprio lato; la direzione la deriva
          SplitSection dal lato della colonna. */}
      <SplitSection
        id="famiglia"
        eyebrow={tFamily('eyebrow')}
        title={tFamily('title')}
        paragraphs={tFamily.raw('body') as string[]}
        image={{src: restaurantConfig.assets.familyImage, alt: tFamily('imageAlt')}}
        images={familyImages}
        carousel={ImageCarousel}
        carouselLabels={carouselLabels}
        imageSide="start"
        reveal={AnimateOnScroll}
      />

      {/* Sezione "Cantina": statement block su fondo bordeaux con bordi ondulati
          (vino che scorre) — respiro/stacco rispetto alle sezioni chiare. Numero
          dal config, testi dall'i18n. Nessuna immagine per ora. */}
      <StatementBlock
        id="cantina"
        eyebrow={tCantina('eyebrow')}
        number={restaurantConfig.cellar.labelCount}
        unit={tCantina('unit')}
        title={tCantina('title')}
        text={tCantina('text')}
        wavyEdges
      />

      {/* Sezione "Il locale": mosaico degli spazi, stesso componente del
          mosaico piatti di /menu (MosaicSection → PhotoMosaic). Quale scatto
          va nella cella grande si decide nel config (`venue.gallery[].mosaic`),
          non qui.
          Posizione: tra Cantina e Recensioni. Fondo CHIARO, e questo è anche il
          motivo per cui sta qui: spezza la fascia bordeaux della Cantina prima
          delle recensioni, come già fa Famiglia tra Prenota e Cantina.
          Non renderizza nulla finché non arrivano le foto. */}
      <MosaicSection
        id="locale"
        eyebrow={tVenue('eyebrow')}
        title={tVenue('title')}
        intro={tVenue('intro')}
        photos={venuePhotos}
        reveal={AnimateOnScroll}
      />

      {/* Sezione "Recensioni": header + griglia di card, e la CTA verso le
          recensioni su Google. NIENTE voto medio né conteggio: erano un dato
          che invecchiava da solo. Fondo CHIARO di proposito: la Cantina qui
          sopra è bordeaux, due fasce bordeaux adiacenti si fondono.
          La sezione dipende SOLO dalla presenza del blocco `reviews` in config
          (3No non ce l'ha ancora). NON legarla al link Google né al numero di
          recensioni: le card devono vedersi sempre. */}
      <ReviewsBlock id="recensioni" />

      {/* Sezione "Contatti": dove siamo, orari, contatti. Dati reali dal config;
          "come arrivare" ed email compaiono solo quando valorizzati/reali.
          WhatsApp non incluso finché il numero non è confermato. */}
      <ContactSection
        id="contatti"
        eyebrow={tContatti('eyebrow')}
        title={tContatti('title')}
        intro={tContatti('intro')}
        align="center"
        addressTitle={tContatti('addressTitle')}
        addressLines={contactAddressLines}
        directions={contactDirections}
        hoursTitle={tContatti('hoursTitle')}
        hoursRows={contactHoursRows}
        closedLabel={tContatti('closed')}
        contactTitle={tContatti('contactTitle')}
        phoneLocation={reservationConfig.location}
        callLabel={tContatti('call', {phone: reservationConfig.location.phone.display})}
        email={contactEmail}
        map={
          contactMapEmbedUrl ? (
            <ConsentGatedMap embedUrl={contactMapEmbedUrl} title={tContatti('mapTitle')} />
          ) : undefined
        }
      />
    </main>
  );
}
