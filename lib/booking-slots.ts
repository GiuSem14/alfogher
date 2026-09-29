import type {DayOfWeek, WeeklyHours} from '@repo/ui';

/**
 * Orari prenotabili, DERIVATI da `restaurantConfig.hours`.
 *
 * ── PERCHÉ NON UNA LISTA SCRITTA A MANO ─────────────────────────────────────
 *
 * `hours` è già la fonte di `openingHoursSpecification` nel JSON-LD e degli
 * orari mostrati nei Contatti. Una seconda lista di orari nel form sarebbe una
 * seconda copia dello stesso dato: il giorno che il ristorante cambia turno,
 * Google e la pagina Contatti direbbero una cosa e il form ne proporrebbe
 * un'altra, senza che niente si rompa in modo visibile. È lo stesso motivo per
 * cui `directionsUrl` non è più un campo scritto a mano ma si costruisce da
 * `geo` — e là la doppia copia aveva già mandato la gente alla pescheria
 * sbagliata.
 *
 * ── PERCHÉ QUI E NON IN @repo/ui ───────────────────────────────────────────
 *
 * Perché il codice di un'app sta nell'app — stessa regola già applicata a
 * `lib/opening-hours.ts` di 3No.
 *
 * ⚠️ DAL 29/09/2026 ANCHE 3No HA GLI SLOT DERIVATI, in
 * `apps/3no/lib/booking-slots.ts`: una COPIA di questo file, non un import.
 * (Qui c'era scritto che 3No aveva «un form suo, con un `<input type="time">`
 * libero», e che il giorno in cui li avesse voluti anche lui i due file si
 * sarebbero uniti in `packages/ui`. La prima frase non è più vera; la seconda
 * non è stata fatta, e di proposito: `packages/ui` serve due siti in
 * produzione e quella modifica non doveva toccarlo.)
 *
 * Le due copie NON sono identiche, ed è il punto: le costanti qui sotto — passo
 * e margine di ultima prenotazione — sono di Al Fogher, e il giorno in cui 3No
 * conferma i suoi numeri non devono cambiare anche questi. Se un domani
 * l'unificazione si fa, le costanti restano comunque per app.
 *
 * Il form condiviso (`ReservationFormModal`) non sa niente di tutto questo:
 * riceve il risultato già pronto, cioè sette array di stringhe. È anche
 * l'unica forma possibile, perché il form è un componente CLIENT montato da
 * pagine SERVER e le prop devono essere serializzabili — una funzione non
 * attraversa quel confine.
 */

/**
 * Passo fra un orario e il successivo, in minuti.
 *
 * ⚠️ VALORE DA CONFERMARE CON DAMIANO. 30 minuti dà 4 slot a pranzo e 7 a cena:
 * su un telefono stanno in una schermata sola. A 15 minuti diventano 22, che
 * si scorrono. E questa non è una prenotazione garantita ma una richiesta che
 * viene confermata su WhatsApp: la differenza fra le 19:30 e le 19:45 si
 * sistema lì, parlandosi.
 */
const SLOT_STEP_MINUTES = 30;

/**
 * Quanto prima della CHIUSURA cade l'ultimo orario prenotabile, in minuti.
 *
 * ⚠️ VALORE PROVVISORIO, DA CONFERMARE CON DAMIANO: non gliel'abbiamo ancora
 * chiesto. 60 minuti è una convenzione, non un dato del ristorante. Con gli
 * orari di oggi produce: pranzo 12:00→13:30, cena 19:00→22:00.
 *
 * ⚠️ E C'È UN DUBBIO A MONTE: non sappiamo se il `closes: '23:00'` del config
 * voglia dire "chiude la cucina" o "chiude il locale". Se è la cucina, un'ora
 * di margine è troppa e l'ultimo tavolo utile è più tardi; se è il locale,
 * un'ora potrebbe perfino essere poca per una cena intera. Quando la risposta
 * arriva si cambia QUESTO numero e basta: nessun orario è scritto altrove.
 */
const LAST_SEATING_OFFSET_MINUTES = 60;

/**
 * Indice = `Date.getDay()`: 0 è domenica. NON è l'ordine di `WeeklyHours`, che
 * parte da lunedì — ed è esattamente il tipo di sfasamento che fa comparire
 * gli orari della domenica di lunedì. Sta scritto qui una volta sola.
 */
const WEEKDAY_BY_GETDAY: readonly DayOfWeek[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday'
];

const MINUTES_IN_DAY = 24 * 60;

/**
 * 'HH:MM' → minuti dalla mezzanotte. Una stringa che non ha quella forma dà
 * `NaN`, che si propaga e non produce slot: meglio nessun orario che un orario
 * inventato da una stringa malformata.
 */
function toMinutes(time: string): number {
  const [h, m] = time.split(':');
  return Number(h) * 60 + Number(m);
}

/** Minuti dalla mezzanotte → 'HH:MM', rientrando nel giorno se si sfora. */
function toTime(minutes: number): string {
  const wrapped = ((minutes % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Orari prenotabili di un giorno, in ordine, senza duplicati.
 * Giorno assente o senza fasce ⇒ array vuoto = CHIUSO.
 */
function slotsForDay(services: readonly {opens: string; closes: string}[]): readonly string[] {
  const slots: string[] = [];

  for (const service of services) {
    const opens = toMinutes(service.opens);
    let closes = toMinutes(service.closes);

    /*
     * Turno che SCAVALCA LA MEZZANOTTE (`closes` <= `opens`, es. 17:30–01:00):
     * la chiusura sta nel giorno dopo, quindi va sommato un giro di orologio.
     * Al Fogher oggi non ne ha; 3No sì, e nella sua copia di questo file quel
     * ramo è l'unico caso che esiste. Qui resta armato per chi arriva dopo:
     * senza, una fascia oltre la mezzanotte darebbe zero slot, cioè "chiuso"
     * su un giorno di apertura.
     */
    if (closes <= opens) closes += MINUTES_IN_DAY;

    /*
     * L'ultimo orario prenotabile NON è la chiusura. Se il margine si mangia
     * l'intero servizio (fascia più corta di un'ora) resta comunque l'orario
     * di apertura: un servizio che esiste dev'essere prenotabile, e una lista
     * vuota qui verrebbe letta come "chiuso", che sarebbe falso.
     */
    const lastSeating = Math.max(opens, closes - LAST_SEATING_OFFSET_MINUTES);

    for (let t = opens; t <= lastSeating; t += SLOT_STEP_MINUTES) {
      const label = toTime(t);
      if (!slots.includes(label)) slots.push(label);
    }
  }

  return slots;
}

/**
 * Orari prenotabili per giorno della settimana, indicizzati come
 * `Date.getDay()` (0 = domenica). Array vuoto = giorno di chiusura.
 *
 * È la forma che il form riceve: serializzabile, quindi attraversa il confine
 * server → client, e già ordinata, quindi il componente non deve fare altro
 * che leggerla.
 */
export function buildSlotsByWeekday(hours: WeeklyHours): readonly (readonly string[])[] {
  return WEEKDAY_BY_GETDAY.map((day) => slotsForDay(hours[day] ?? []));
}
