import type {Metadata} from 'next';
import {use} from 'react';
import {notFound} from 'next/navigation';
import {hasLocale, useFormatter, useTranslations} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {MenuList, type MenuListCourse, MosaicSection, type PhotoMosaicPhoto} from '@/ui';
import {ReservationFormModal, type ReservationFormLabels} from '@/ui/client';
import {routing} from '@/i18n/routing';
import {ReviewsBlock} from '@/components/ReviewsBlock';
import {TastingMenus, type TastingMenuVM} from '@/components/TastingMenus';
import {buildSlotsByWeekday} from '@/lib/booking-slots';
import {restaurantConfig} from '@/lib/restaurant-config';
import {closedDates, closureMessageValues, temporaryClosure} from '@/lib/temporary-closure';
import {reservationConfig} from '@/lib/reservation-config';
import {buildRouteMetadata} from '@/lib/seo';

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
  if (!hasLocale(routing.locales, locale)) return {};
  // Titolo e descrizione PROPRI della pagina (namespace Metadata.menu), non
  // riciclati dai testi a schermo: canonical, hreflang, Open Graph e Twitter
  // arrivano dallo stesso blocco condiviso della home. Il `template` del layout
  // aggiunge "· Al Fogher".
  return buildRouteMetadata({locale, path: '/menu', key: 'menu'});
}

export default function MenuPage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = use(params);
  // Whitelist dei locale prima di ogni API Intl (qui `useFormatter` per i
  // prezzi) — stesso motivo della home.
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const t = useTranslations('Menu');
  const tReservation = useTranslations('Reservation');
  const tClosure = useTranslations('Closure');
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
      labels={{
        ...(tReservation.raw('form') as ReservationFormLabels),
        trigger: t('reserveCta'),
        // Stesso avviso della home per le date della chiusura temporanea.
        closedPeriod: temporaryClosure
          ? tClosure('form', closureMessageValues(temporaryClosure, restaurantConfig.hours, locale))
          : undefined
      }}
      privacyHref={`/${locale}/privacy`}
      // Stessa fonte del form in home: gli orari vengono da config.hours.
      slotsByWeekday={buildSlotsByWeekday(restaurantConfig.hours)}
      closedPeriod={temporaryClosure ?? undefined}
      closedDates={closedDates}
      triggerVariant="solid"
      triggerSize="lg"
    />
  );

  return (
    // pt-20 = altezza dell'header fisso: senza hero sotto cui scorrere, il
    // contenuto partirebbe coperto.
    <main className="af-closure-pad pt-20">
      <MenuList
        id="menu"
        // Il titolo del menù È il titolo di questa pagina: h1, non h2. Senza,
        // /menu restava l'unica pagina del sito senza h1 — difetto di
        // accessibilità e rinuncia al suo segnale SEO più forte. La dimensione
        // non cambia: `Heading` tiene separati livello semantico e scala visiva.
        headingLevel={1}
        // Occhiello DEDICATO alla pagina ("Menù"), non `Menu.eyebrow`: quella
        // chiave dice "La nostra cucina" e la usa la vetrina in home, che deve
        // restare com'è.
        eyebrow={t('pageEyebrow')}
        title={t('title')}
        intro={t('intro')}
        intro2={
          tastingMenus.length > 0 ? (
            <TastingMenus
              eyebrow={tasting.eyebrow}
              title={tasting.title}
              menus={tastingMenus}
              /* Il menù qui è titolato h1: i degustazione sono il suo primo
                 sottolivello, quindi h2 (e i singoli menù h3). */
              headingLevel={2}
            />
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
