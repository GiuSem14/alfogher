import type {Metadata} from 'next';
import {use} from 'react';
import {useFormatter, useTranslations} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {
  Container,
  Heading,
  MenuList,
  type MenuListCourse,
  PhoneLink,
  PhotoMosaic,
  type PhotoMosaicPhoto,
  Section
} from '@repo/ui';
import {routing} from '@/i18n/routing';
import {ReviewsBlock} from '@/components/ReviewsBlock';
import {isPreview} from '@/lib/preview';
import {restaurantConfig} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';

/*
 * Pagina Menù — PRIMA pagina separata del sito (finora one-page), pensata come
 * stampo per le prossime (3No la erediterà).
 *
 * Cosa la rende riusabile:
 * - vive dentro app/[locale]/, quindi eredita da sola locale, header, footer,
 *   tema e font dal layout: coerenza visiva senza duplicare nulla;
 * - la voce di nav arriva dal config (`sections: [{id: 'menu', href: '/menu'}]`)
 *   → l'header la rende come Link i18n al posto di un'ancora, senza codice
 *   dedicato alla pagina;
 * - i dati seguono lo stesso confine del resto: struttura e prezzi in config,
 *   testi in i18n.
 */

// Pre-genera /it/menu e /en/menu come statiche.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Menu'});
  // Il `template` del layout aggiunge "· Al Fogher".
  return {title: t('pageTitle'), description: t('intro')};
}

export default function MenuPage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = use(params);
  setRequestLocale(locale);
  const t = useTranslations('Menu');
  const format = useFormatter();

  // Join config + i18n: il config porta struttura, prezzi e foto; l'i18n nomi,
  // descrizioni e alt, agganciati per `id`.
  const dishTexts = t.raw('dishes') as Record<
    string,
    {name: string; description?: string} | undefined
  >;
  const courseLabels = t.raw('courses') as Record<string, string | undefined>;
  const courses: MenuListCourse[] = restaurantConfig.menu.courses.map((course) => ({
    id: course.id,
    label: courseLabels[course.id] ?? course.id,
    dishes: course.dishes.map((dish) => {
      const texts = dishTexts[dish.id];
      return {
        id: dish.id,
        name: texts?.name ?? dish.id,
        description: texts?.description,
        // Prezzo formattato per lingua: 18,00 € in IT, €18.00 in EN.
        price: format.number(dish.price, {style: 'currency', currency: 'EUR'})
      };
    })
  }));

  // NB: il menù è ancora DI ESEMPIO (`menu.isSample: true` in config). L'avviso
  // a schermo è stato rimosso per scelta, ma la protezione resta: la guard
  // legge quel flag e fa fallire il build di produzione. Non abbassarlo finché
  // non arrivano i piatti veri.

  // Foto del mosaico: STESSA lista della vetrina in home (`menu.gallery` + alt
  // in `Menu.gallery`), non una copia. Entrano solo quelle con `mosaic`, nella
  // cella scelta lì: la selezione è editoriale, non automatica.
  const galleryAlts = t.raw('gallery') as Record<string, {alt: string} | undefined>;
  const mosaicPhotos: PhotoMosaicPhoto[] = (restaurantConfig.menu.gallery ?? [])
    .filter((photo) => photo.mosaic != null)
    .map((photo) => ({
      id: photo.id,
      src: photo.image,
      alt: galleryAlts[photo.id]?.alt ?? '',
      slot: photo.mosaic?.slot,
      focus: photo.mosaic?.focus
    }));

  // CTA di prenotazione: telefonata diretta, come la striscia Prenota in home.
  // Al Fogher non ha WhatsApp e non c'è form: il canale È il telefono, quindi
  // rimandare all'ancora della home aggiungerebbe solo un passaggio. Il numero
  // arriva dal config via PhoneLink — mai scritto a mano.
  //
  // Unica CTA della pagina, subito dopo l'ultima portata: è lì che il lettore
  // ha appena deciso.
  const reserveCta = (
    <PhoneLink location={reservationConfig.location} variant="solid" size="lg" className="rounded-md">
      {t('reserveCta')}
    </PhoneLink>
  );

  return (
    // pt-20 = altezza dell'header fisso: senza hero sotto cui scorrere, il
    // contenuto partirebbe coperto. In anteprima l'header scende di h-8 (il
    // banner), quindi lo spazio da lasciare diventa 20+8 = pt-28.
    <main className={isPreview ? 'pt-28' : 'pt-20'}>
      <MenuList
        id="menu"
        // Occhiello DEDICATO alla pagina ("Menù"), non `Menu.eyebrow`: quella
        // chiave dice "La nostra cucina" e la usa la vetrina in home, che deve
        // restare com'è.
        eyebrow={t('pageEyebrow')}
        title={t('title')}
        intro={t('intro')}
        courses={courses}
        cta={reserveCta}
      />

      {/* Mosaico foto piatti: statico, niente autoplay — le foto tolte dal menù
          testuale tornano qui come blocco a sé. Quale scatto va nella cella
          grande si decide nel config (`menu.gallery[].mosaic`), non qui. */}
      {mosaicPhotos.length > 0 ? (
        <Section spacing="md" aria-labelledby="menu-foto-title">
          <Container width="md">
            <div className="text-center">
              <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
                {t('photosEyebrow')}
              </p>
              <Heading id="menu-foto-title" level={2} className="text-foreground mt-5 font-medium">
                {t('photosTitle')}
              </Heading>
              <span className="bg-secondary mx-auto mt-6 block h-px w-16" aria-hidden="true" />
            </div>

            <PhotoMosaic photos={mosaicPhotos} className="mt-12" />
          </Container>
        </Section>
      ) : null}

      {/* Recensioni: stesso componente e stessa fonte della home (ReviewsBlock
          fa il join una volta sola). Senza `id="recensioni"`: quell'ancora è
          della home, e duplicarla creerebbe due bersagli con lo stesso nome.
          È l'ULTIMA sezione della pagina: la CTA vive solo a metà, subito dopo
          il menù. */}
      <ReviewsBlock id="menu-recensioni" />
    </main>
  );
}
