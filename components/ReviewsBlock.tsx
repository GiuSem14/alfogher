import {useTranslations} from 'next-intl';
import {type Review, ReviewsSection} from '@repo/ui';
import {restaurantConfig} from '@/lib/restaurant-config';

/**
 * Sezione "Dicono di noi", pronta al montaggio: fa il join config + i18n e
 * rende `ReviewsSection`. Componente SERVER.
 *
 * Esiste per avere UNA sola fonte: è montato sia in home sia in /menu, e il
 * join sta qui una volta invece che copiato in due pagine. Cambiare le
 * recensioni (config o messages) le aggiorna ovunque, e non possono divergere.
 *
 * `id` è parametrico perché l'ancora della home ('#recensioni') è un bersaglio
 * di navigazione, mentre in /menu la sezione è solo un blocco della pagina.
 */
export function ReviewsBlock({id = 'recensioni'}: {id?: string}) {
  const t = useTranslations('Reviews');
  const reviewsConfig = restaurantConfig.reviews;

  // Nessun blocco `reviews` in config (es. 3No) → niente sezione.
  if (reviewsConfig == null) return null;

  // Il config porta chiave + autore + voto reale, l'i18n il testo per id.
  const reviewTexts = t.raw('items') as Record<string, {text: string} | undefined>;
  const reviews: Review[] = reviewsConfig.items.map((ref) => ({
    id: ref.id,
    author: ref.author,
    rating: ref.rating,
    text: reviewTexts[ref.id]?.text ?? ''
  }));

  // `{rating}` letto grezzo: è un token che sostituisce ReviewGrid, non un
  // argomento ICU (t() lo tratterebbe come parametro mancante).
  const cardRatingLabel = t.raw('cardRatingLabel') as string;

  /*
   * DUE CTA, verso due risorse diverse, ognuna con il proprio gate su un URL
   * reale. I gate valgono SOLO per i bottoni: le card non dipendono da nessuno
   * dei due link.
   *
   * PRIMARIA la lettura, secondaria la scrittura. Chi naviga il sito quasi
   * sempre non ha ancora mangiato qui — sta decidendo, e gli serve leggere.
   * Chi vuole recensire arriva da un altro canale e sa già cosa cerca.
   */
  const cta = reviewsConfig.googleUrl.startsWith('https://')
    ? {href: reviewsConfig.googleUrl, label: t('cta')}
    : undefined;
  const writeCta = reviewsConfig.writeUrl?.startsWith('https://')
    ? {href: reviewsConfig.writeUrl, label: t('writeCta')}
    : undefined;

  // NB: nessun `aggregateLabel`. Voto medio e conteggio (erano 4,5 su 349) sono
  // stati tolti dalla pagina: sono un dato reale ma congelato, che invecchia a
  // ogni nuova recensione e che nessuna guard può smascherare. Il numero
  // aggiornato è su Google, dove porta la CTA qui sopra.
  return (
    <ReviewsSection
      id={id}
      eyebrow={t('eyebrow')}
      title={t('title')}
      reviews={reviews}
      cardRatingLabel={cardRatingLabel}
      cta={cta}
      writeCta={writeCta}
    />
  );
}
