import type {ReservationConfig} from '@repo/ui';

/*
 * Config del modulo prenotazione di Al Fogher (dati, non testi: le stringhe
 * localizzate vivono in messages/*.json, namespace "Reservation").
 *
 * ⚠️ TODO — NUMERI PLACEHOLDER, NON ANDARE ONLINE COSÌ ⚠️
 * Sostituire con i numeri reali appena Nicolò li conferma.
 * Da chiedere a Nicolò: il numero WhatsApp è un account WhatsApp Business?
 */
export const reservationConfig: ReservationConfig = {
  location: {
    id: 'piazza-armerina',
    name: 'Al Fogher',
    // TODO: numero WhatsApp reale (solo cifre con prefisso, senza '+')
    whatsappPhone: '390000000000',
    phone: {
      // TODO: numero di telefono reale
      e164: '+390000000000',
      display: '+39 000 000 0000'
    }
  },
  channels: ['whatsapp', 'phone']
};
