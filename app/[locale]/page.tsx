import {use} from 'react';
import {useTranslations} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {
  ContactSection,
  formatLockupLine,
  formatWeekHours,
  Hero,
  MenuGallery,
  ReservationSection,
  type RestaurantSectionId,
  SplitSection,
  StatementBlock
} from '@repo/ui';
import {restaurantConfig} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';

// Link "come arrivare" generico (ricerca ?q= su Google Maps) = ancora placeholder:
// la stessa euristica della guard. Finché è generico non mostriamo il bottone.
function isRealDirectionsUrl(url: string): boolean {
  return !/google\.[a-z.]+\/\?q=/i.test(url);
}

export default function HomePage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = use(params);
  setRequestLocale(locale);
  const t = useTranslations('Reservation');
  const tHero = useTranslations('Hero');
  const tStory = useTranslations('Story');
  const tFamily = useTranslations('Family');
  const tMenu = useTranslations('Menu');
  const tCantina = useTranslations('Cantina');
  const tContatti = useTranslations('Contatti');

  // Testi dei piatti indicizzati per id (alt oggi; nome/ingredienti in futuro).
  // Letti come oggetto grezzo per agganciarli agli id del config senza chiave
  // dinamica tipizzata.
  const menuDishTexts = tMenu.raw('dishes') as Record<string, {alt: string}>;

  // Ancora stabile (config) per id di sezione — destinazione dei CTA dell'Hero.
  const anchorOf = (id: RestaurantSectionId) =>
    restaurantConfig.sections.find((section) => section.id === id)?.anchor ?? '#';

  // Dati Contatti derivati dal config (dati reali; i campi mancanti restano off).
  const {address} = restaurantConfig;
  const contactAddressLines = [address.street, `${address.locality} (${address.region})`];
  const contactHoursRows = formatWeekHours(restaurantConfig.hours, locale).map((row) => ({
    label: row.label,
    value: row.ranges.length > 0 ? row.ranges.join(', ') : undefined
  }));
  // "Come arrivare" ed email: resi SOLO quando reali/valorizzati (oggi entrambi off).
  const contactDirections = isRealDirectionsUrl(restaurantConfig.map.directionsUrl)
    ? {href: restaurantConfig.map.directionsUrl, label: tContatti('directions')}
    : undefined;
  const contactEmail = restaurantConfig.email
    ? {href: `mailto:${restaurantConfig.email}`, label: tContatti('email')}
    : undefined;
  // Mappa: passata solo se l'embed è un URL reale (https). Il placeholder 'TODO'
  // → mappa non renderizzata (e la guard lo intercetta).
  const {embedUrl} = restaurantConfig.map;
  const contactMapEmbedUrl = embedUrl?.startsWith('https://') ? embedUrl : undefined;

  return (
    <main>
      <Hero
        imageSrc={restaurantConfig.assets.heroImage}
        title={restaurantConfig.identity.name}
        locationLine={formatLockupLine(restaurantConfig.identity)}
        tagline={tHero('tagline')}
        primaryCta={{href: anchorOf('reserve'), label: tHero('ctaPrimary')}}
        secondaryCta={{href: anchorOf('story'), label: tHero('ctaSecondary')}}
      />

      {/* Sezione "La nostra storia": prima sezione narrativa reale, stampo delle
          successive (SplitSection testo + immagine). Immagine a destra. */}
      <SplitSection
        id="storia"
        eyebrow={tStory('eyebrow')}
        title={tStory('title')}
        paragraphs={tStory.raw('body') as string[]}
        image={{src: restaurantConfig.assets.storyImage, alt: tStory('imageAlt')}}
        imageSide="end"
      />

      {/* Sezione "La famiglia": immagine a sinistra per alternare il ritmo
          visivo rispetto a Storia. */}
      <SplitSection
        id="famiglia"
        eyebrow={tFamily('eyebrow')}
        title={tFamily('title')}
        paragraphs={tFamily.raw('body') as string[]}
        image={{src: restaurantConfig.assets.familyImage, alt: tFamily('imageAlt')}}
        imageSide="start"
      />

      {/* Prenotazione: subito dopo "chi siamo", momento emotivo giusto per la CTA.
          Trattamento dedicato — centrato, su una lieve velatura bordeaux che la
          stacca dalle sezioni chiare senza pesare come la fascia Cantina. */}
      <ReservationSection
        id="prenota"
        config={reservationConfig}
        align="center"
        className="bg-primary/[0.04]"
        title={t('title')}
        description={t('description')}
        whatsappMessage={t('whatsappMessage')}
        labels={{
          whatsapp: t('whatsappCta'),
          phone: t('phoneCta', {phone: reservationConfig.location.phone.display})
        }}
      >
        <p className="font-body text-muted text-sm">{t('hoursNote')}</p>
      </ReservationSection>

      {/* Sezione "Menù": vetrina fotografica. Secondo stampo (griglia). I piatti
          vengono dal config (id + immagine); l'alt lo prende dall'i18n per id.
          Nome/ingredienti non passati per ora (arriveranno da Angelo). */}
      <MenuGallery
        id="menu"
        eyebrow={tMenu('eyebrow')}
        title={tMenu('title')}
        intro={tMenu('intro')}
        dishes={restaurantConfig.menu.dishes.map((dish) => ({
          src: dish.image,
          alt: menuDishTexts[dish.id]?.alt ?? ''
        }))}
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

      {/* Sezione "Contatti": dove siamo, orari, contatti. Dati reali dal config;
          "come arrivare" ed email compaiono solo quando valorizzati/reali.
          WhatsApp non incluso finché il numero non è confermato. */}
      <ContactSection
        id="contatti"
        eyebrow={tContatti('eyebrow')}
        title={tContatti('title')}
        intro={tContatti('intro')}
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
        mapEmbedUrl={contactMapEmbedUrl}
        mapTitle={tContatti('mapTitle')}
      />
    </main>
  );
}
