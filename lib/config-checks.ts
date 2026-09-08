import {restaurantConfig} from './restaurant-config';
import {buildSlotsByWeekday} from './booking-slots';

/**
 * Controlli di prontezza SPECIFICI di Al Fogher, in aggiunta a quelli condivisi
 * di `@repo/ui/guard`.
 *
 * Stessa forma delle issue della guard condivisa (`field` + `message`), così
 * `scripts/check-config.mjs` le stampa insieme senza sapere da dove vengono.
 * 3No ha il proprio file gemello e non vede questi controlli, né viceversa: è
 * il motivo per cui non stanno in @repo/ui.
 */
export interface ExtraConfigIssue {
  field: string;
  message: string;
}

export function extraConfigIssues(): ExtraConfigIssue[] {
  const issues: ExtraConfigIssue[] = [];
  const reviews = restaurantConfig.reviews;

  /*
   * I DUE URL DELLE RECENSIONI SONO RISORSE DIVERSE, e la guard condivisa non
   * può saperlo: lei cerca marcatori di placeholder nelle stringhe, quindi un
   * URL sbagliato ma plausibile le passa davanti senza fermarsi.
   *
   * `writeUrl` è opzionale nel tipo (3No non ce l'ha), ma se c'è dev'essere un
   * link reale: un bottone "Lascia una recensione" che apre una pagina rotta è
   * peggio del bottone assente, perché lo si scopre solo dopo il click, e chi
   * clicca lì è un cliente contento che stiamo mandando a sbattere.
   */
  if (reviews != null && reviews.writeUrl != null) {
    if (!reviews.writeUrl.startsWith('https://')) {
      issues.push({
        field: 'reviews.writeUrl',
        message: `"${reviews.writeUrl}" non è un URL https: la CTA "Lascia una recensione" aprirebbe un link rotto.`
      });
    } else if (reviews.writeUrl === reviews.googleUrl) {
      issues.push({
        field: 'reviews.writeUrl',
        message:
          'è identico a `reviews.googleUrl`. Sono due risorse diverse: uno porta a LEGGERE le recensioni, l\'altro apre il form per SCRIVERNE una. Due bottoni che fanno la stessa cosa sono un bottone di troppo.'
      });
    }
  }

  /*
   * IL FORM DI PRENOTAZIONE PROPONE ORARI DERIVATI DA `hours`.
   *
   * Se quella derivazione non produce nessuno slot in tutta la settimana, il
   * campo Ora è vuoto sette giorni su sette e il form non è compilabile: si
   * può aprire, ma non inviare. È un guasto silenzioso — nessun errore, nessun
   * log, solo un menù a tendina che non si apre — e il momento in cui capita è
   * quello in cui qualcuno tocca gli orari nel config.
   */
  const slots = buildSlotsByWeekday(restaurantConfig.hours);
  if (slots.every((day) => day.length === 0)) {
    issues.push({
      field: 'hours',
      message:
        'nessun orario prenotabile in tutta la settimana: il campo Ora del form di prenotazione resterebbe vuoto ogni giorno. Controlla `hours` e il margine di ultima prenotazione in lib/booking-slots.ts.'
    });
  }

  return issues;
}
