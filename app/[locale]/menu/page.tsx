import type {Metadata} from 'next';
import {use} from 'react';
import {useFormatter, useTranslations} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {MenuList, type MenuListCourse, MosaicSection, type PhotoMosaicPhoto} from '@repo/ui';
import {ReservationFormModal, type ReservationFormLabels} from '@repo/ui/client';
import {routing} from '@/i18n/routing';
import {ReviewsBlock} from '@/components/ReviewsBlock';
import {TastingMenus, type TastingMenuVM} from '@/components/TastingMenus';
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
  const tReservation = useTranslations('Reservation');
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

  // Menù degustazione (sopra la carta). Il config porta id + prezzo; l'i18n
  // titoli, portate, note e varianti. Prezzo formattato + "a persona".
  const tasting = t.raw('tasting') as {
    eyebrow: string;
    title: string;
    perPerson: string;
    menus: Record<
      string,
      {
        title: string;
        note?: string;
        dishes?: string[];
        variants?: {label: string; dishes: string[]}[];
      }
    >;
  };
  const tastingMenus: TastingMenuVM[] = (restaurantConfig.menu.tastingMenus ?? []).map((menu) => {
    const texts = tasting.menus[menu.id];
    return {
      id: menu.id,
      title: texts?.title ?? menu.id,
      price: `${format.number(menu.price, {style: 'currency', currency: 'EUR'})} ${tasting.perPerson}`,
      note: texts?.note,
      dishes: texts?.dishes,
      variants: texts?.variants?.map((variant, index) => ({
        id: `${menu.id}-${index}`,
        label: variant.label,
        dishes: variant.dishes
      }))
    };
  });

  // Note di fondo menù (allergeni + congelamento rapido): array i18n.
  const menuNotes = t.raw('notes') as string[];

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

  // CTA di prenotazione: apre lo STESSO form della home (ReservationFormModal →
  // WhatsApp), con dentro l'alternativa "Chiama". Unica istanza montata su
  // questa pagina: il suo bottone-trigger È la CTA, subito dopo l'ultima portata
  // (è lì che il lettore ha appena deciso). Etichetta "Prenota ora" (Menu), il
  // resto dei testi dal namespace Reservation.form; numero e telefono dal config.
  const reserveCta = (
    <ReservationFormModal
      location={reservationConfig.location}
      labels={{...(tReservation.raw('form') as ReservationFormLabels), trigger: t('reserveCta')}}
      triggerVariant="solid"
      triggerSize="lg"
    />
  );

  return (
    // pt-20 = altezza dell'header fisso: senza hero sotto cui scorrere, il
    // contenuto partirebbe coperto.
    <main className="pt-20">
      <MenuList
        id="menu"
        // Occhiello DEDICATO alla pagina ("Menù"), non `Menu.eyebrow`: quella
        // chiave dice "La nostra cucina" e la usa la vetrina in home, che deve
        // restare com'è.
        eyebrow={t('pageEyebrow')}
        title={t('title')}
        intro={t('intro')}
        intro2={
          tastingMenus.length > 0 ? (
            <TastingMenus eyebrow={tasting.eyebrow} title={tasting.title} menus={tastingMenus} />
          ) : undefined
        }
        courses={courses}
        cta={reserveCta}
        footnotes={menuNotes}
      />

      {/* Mosaico foto piatti: statico, niente autoplay — le foto tolte dal menù
          testuale tornano qui come blocco a sé. Quale scatto va nella cella
          grande si decide nel config (`menu.gallery[].mosaic`), non qui.
          Stesso componente della sezione "Il locale" in home (MosaicSection
          rende null da sé quando non ci sono foto). L'`id` qui non è un
          bersaglio di nav: serve a etichettare la sezione (aria-labelledby), ed
          è "menu-foto" — non "menu" né "recensioni", che sono ancore della
          home: due bersagli con lo stesso nome si romperebbero a vicenda. */}
      <MosaicSection
        id="menu-foto"
        eyebrow={t('photosEyebrow')}
        title={t('photosTitle')}
        photos={mosaicPhotos}
      />

      {/* Recensioni: stesso componente e stessa fonte della home (ReviewsBlock
          fa il join una volta sola). Senza `id="recensioni"`: quell'ancora è
          della home, e duplicarla creerebbe due bersagli con lo stesso nome.
          È l'ULTIMA sezione della pagina: la CTA vive solo a metà, subito dopo
          il menù. */}
      <ReviewsBlock id="menu-recensioni" />
    </main>
  );
}
