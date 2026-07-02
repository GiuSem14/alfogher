import {restaurantConfig} from './restaurant-config';

/*
 * Il modulo prenotazione è composto dentro RestaurantConfig: questo file è un
 * semplice re-export del sotto-oggetto, così gli import esistenti (layout,
 * sezione #prenota, bottone flottante) non cambiano. La fonte di verità dei
 * dati (numeri, sede, canali) è lib/restaurant-config.ts.
 */
export const reservationConfig = restaurantConfig.reservation;
