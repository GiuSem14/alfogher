import {use} from 'react';
import {useTranslations} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {
  Container,
  formatLockupLine,
  Heading,
  Hero,
  MenuGallery,
  ReservationSection,
  type RestaurantSectionId,
  Section,
  SplitSection,
  StatementBlock
} from '@repo/ui';
import {restaurantConfig} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';

// Ancore delle sezioni ancora da realizzare: placeholder per far funzionare i
// link dell'Header e per dare scroll alla pagina. Vengono sostituite man mano
// dalle sezioni reali (storia è già realizzata, vedi sotto).
const PLACEHOLDER_SECTIONS = [
  {id: 'eventi', label: 'Eventi'},
  {id: 'contatti', label: 'Contatti'}
] as const;

export default function HomePage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = use(params);
  setRequestLocale(locale);
  const t = useTranslations('Reservation');
  const tHero = useTranslations('Hero');
  const tStory = useTranslations('Story');
  const tFamily = useTranslations('Family');
  const tMenu = useTranslations('Menu');
  const tCantina = useTranslations('Cantina');

  // Testi dei piatti indicizzati per id (alt oggi; nome/ingredienti in futuro).
  // Letti come oggetto grezzo per agganciarli agli id del config senza chiave
  // dinamica tipizzata.
  const menuDishTexts = tMenu.raw('dishes') as Record<string, {alt: string}>;

  // Ancora stabile (config) per id di sezione — destinazione dei CTA dell'Hero.
  const anchorOf = (id: RestaurantSectionId) =>
    restaurantConfig.sections.find((section) => section.id === id)?.anchor ?? '#';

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

      {/* Sezione "Cantina": statement block su fondo bordeaux — respiro/stacco
          rispetto alle sezioni chiare. Numero dal config, testi dall'i18n.
          Nessuna immagine per ora (la cantina non ha foto). */}
      <StatementBlock
        id="cantina"
        eyebrow={tCantina('eyebrow')}
        number={restaurantConfig.cellar.labelCount}
        unit={tCantina('unit')}
        title={tCantina('title')}
        text={tCantina('text')}
      />

      {/* Sezioni segnaposto (in costruzione): servono solo come bersaglio delle
          ancore di navigazione finché non saranno realizzate quelle reali. */}
      {PLACEHOLDER_SECTIONS.map((section) => (
        <Section key={section.id} id={section.id} spacing="lg" className="scroll-mt-20">
          <Container width="md">
            <Heading level={2} className="text-muted">
              {section.label}
            </Heading>
            <p className="font-body text-muted mt-3">Sezione in costruzione.</p>
          </Container>
        </Section>
      ))}

      {/* Sezione prenotazione reale: destinazione dei CTA #prenota di Header e Hero. */}
      <ReservationSection
        id="prenota"
        config={reservationConfig}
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
    </main>
  );
}
