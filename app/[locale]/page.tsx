import {use} from 'react';
import {useTranslations} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {
  Container,
  formatLockupLine,
  Heading,
  Hero,
  ReservationSection,
  type RestaurantSectionId,
  Section
} from '@repo/ui';
import {restaurantConfig} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';

// Ancore delle future sezioni: placeholder per far funzionare i link dell'Header
// e dell'Hero e per dare scroll alla pagina. Verranno sostituite dalle sezioni reali.
const PLACEHOLDER_SECTIONS = [
  {id: 'storia', label: 'Storia'},
  {id: 'menu', label: 'Menù'},
  {id: 'cantina', label: 'Cantina'},
  {id: 'eventi', label: 'Eventi'},
  {id: 'contatti', label: 'Contatti'}
] as const;

export default function HomePage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = use(params);
  setRequestLocale(locale);
  const t = useTranslations('Reservation');
  const tHero = useTranslations('Hero');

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
