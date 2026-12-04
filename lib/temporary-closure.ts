import type {DayOfWeek, WeeklyHours} from '@/ui';

/*
 * CHIUSURA TEMPORANEA del ristorante (ferie, pausa stagionale, lavori).
 *
 * È l'UNICA fonte delle date: la barra in cima a tutte le pagine
 * (components/ClosureBar.tsx) e il blocco delle date nel form di prenotazione
 * leggono da qui. Per una nuova chiusura si cambiano `from` e `until`; finita
 * la chiusura si può rimettere `null` — ma non serve farlo il giorno stesso:
 * dopo `until` barra e blocco spariscono da soli (vedi sotto).
 *
 * Date in formato 'yyyy-mm-dd', ENTRAMBE COMPRESE, intese nel fuso del
 * ristorante (Europe/Rome).
 *
 * Perché la scadenza la decide il BROWSER e non il build: le pagine sono
 * statiche, quindi un controllo fatto solo al build lascerebbe la barra online
 * anche dopo la riapertura, fino al deploy successivo. Il build decide se la
 * barra entra nell'HTML (non ha senso servirla se al build la chiusura è già
 * finita); il browser, con uno script che gira prima del primo disegno, la
 * spegne se nel frattempo `until` è passato. Vedi ClosureBar.
 *
 * Ultima chiusura: 10 novembre – 3 dicembre 2026 (riapertura venerdì 4
 * dicembre, confermata da Damiano il 2/12/2026). Finita: oggi `null`.
 */
export interface TemporaryClosure {
  /** Primo giorno di chiusura, compreso. */
  from: string;
  /** Ultimo giorno di chiusura, compreso. */
  until: string;
}

export const temporaryClosure: TemporaryClosure | null = null;

/*
 * GIORNI SINGOLI di chiusura (festività), 'yyyy-mm-dd' nel fuso del
 * ristorante. Diversi dalla chiusura temporanea: NON accendono la barra in
 * cima (annunciare per settimane un solo giorno di chiusura sarebbe troppo),
 * tolgono gli orari prenotabili di quel giorno nel form (`closedDates` di
 * ReservationFormModal, avviso `Reservation.form.closedDate`) ed entrano nei
 * dati strutturati come orari speciali. Le date passate si possono togliere
 * con calma: non fanno niente.
 *
 * 24 dicembre 2026: chiuso tutto il giorno (Damiano, 2/12/2026).
 */
export const closedDates: readonly string[] = ['2026-12-24'];

/** Fuso del ristorante: "oggi" si conta qui, non nel fuso di chi visita. */
export const CLOSURE_TIME_ZONE = 'Europe/Rome';

/**
 * Oggi nel fuso del ristorante, 'yyyy-mm-dd'. `en-CA` è la locale che formatta
 * proprio così; il confronto fra date diventa un confronto fra stringhe.
 * Lo stesso calcolo è ripetuto, in JS puro, nello script inline di ClosureBar:
 * se cambi questo, cambia anche quello.
 */
export function todayInRestaurantTimeZone(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: CLOSURE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(now);
}

/** La chiusura va annunciata `today`? Sì da subito (anche prima di `from`) fino a `until`. */
export function isClosureAnnounced(
  closure: TemporaryClosure | null,
  today: string
): closure is TemporaryClosure {
  return closure != null && today <= closure.until;
}

// Date 'yyyy-mm-dd' come istanti a mezzogiorno UTC: lontani da ogni bordo di
// giorno, e formattati in UTC non cambiano data in nessun fuso.
function toUtcNoon(iso: string): Date {
  return new Date(`${iso}T12:00:00Z`);
}

const DAY_BY_UTC_GETDAY: readonly DayOfWeek[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday'
];

/**
 * Giorno di riapertura: il primo giorno DOPO `until` in cui `hours` ha almeno
 * una fascia. Così se la chiusura finisse di domenica la riapertura non
 * cadrebbe di lunedì, che è il giorno di riposo. Se in due settimane non c'è
 * nessun giorno aperto (orari vuoti), torna il giorno dopo `until`.
 */
export function reopeningDate(closure: TemporaryClosure, hours: WeeklyHours): string {
  const day = toUtcNoon(closure.until);
  for (let i = 1; i <= 14; i++) {
    const candidate = new Date(day.getTime() + i * 86_400_000);
    const services = hours[DAY_BY_UTC_GETDAY[candidate.getUTCDay()]!];
    if (services != null && services.length > 0) return candidate.toISOString().slice(0, 10);
  }
  return new Date(day.getTime() + 86_400_000).toISOString().slice(0, 10);
}

/** "10 novembre" / "November 10". */
export function formatDayMonth(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {day: 'numeric', month: 'long', timeZone: 'UTC'}).format(
    toUtcNoon(iso)
  );
}

/** "martedì 1 dicembre" / "Tuesday, December 1". */
export function formatWeekdayDayMonth(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC'
  }).format(toUtcNoon(iso));
}

/** Valori pronti per i messaggi i18n del namespace `Closure`. */
export function closureMessageValues(
  closure: TemporaryClosure,
  hours: WeeklyHours,
  locale: string
): {from: string; until: string; reopen: string} {
  // In italiano, con inizio e fine nello stesso mese, il mese si scrive una
  // volta sola: "dal 10 al 30 novembre", non "dal 10 novembre al 30 novembre".
  // In inglese "from 10 to November 30" non si dice, quindi resta intero.
  const sameMonth = closure.from.slice(0, 7) === closure.until.slice(0, 7);
  const from =
    sameMonth && locale.startsWith('it')
      ? new Intl.DateTimeFormat(locale, {day: 'numeric', timeZone: 'UTC'}).format(
          toUtcNoon(closure.from)
        )
      : formatDayMonth(closure.from, locale);
  return {
    from,
    until: formatDayMonth(closure.until, locale),
    reopen: formatWeekdayDayMonth(reopeningDate(closure, hours), locale)
  };
}
