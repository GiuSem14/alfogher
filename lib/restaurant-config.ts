import type {RestaurantConfig} from '@repo/ui';

/*
 * Contratto dati per-ristorante di Al Fogher (dati, non testi: le stringhe
 * localizzate vivono in messages/*.json e arrivano ai componenti come props).
 *
 * Fonte di verità unica della config: il blocco `reservation` qui sotto è
 * ri-esportato da lib/reservation-config.ts (composizione RestaurantConfig ⊃
 * ReservationConfig). Ancore e chiavi sezione coincidono col namespace "Nav".
 *
 * ⚠️ Diversi campi sono ANCORA PLACEHOLDER (vedi i TODO): indirizzo esatto,
 * CAP, orari, coordinate, mappa, email, numeri di telefono/WhatsApp. NON
 * andare online finché Nicolò non li conferma.
 */
export const restaurantConfig: RestaurantConfig = {
  // Blocca il deploy di PRODUZIONE finché i dati non sono reali e verificati
  // (vedi @repo/ui/guard). Abbassare a false SOLO con numeri/orari/indirizzo veri.
  isDraft: true,
  identity: {
    name: 'Al Fogher',
    locality: 'Piazza Armerina',
    foundedYear: 1992
  },
  // Ordine di rendering/navigazione. reserve fuori dalla nav (CTA dedicata).
  sections: [
    {id: 'menu', anchor: '#menu'},
    {id: 'story', anchor: '#storia'},
    {id: 'wines', anchor: '#cantina'},
    {id: 'contact', anchor: '#contatti'},
    {id: 'reserve', anchor: '#prenota', inNav: false}
  ],
  social: {
    // TODO: confermare con Nicolò l'handle Instagram ufficiale (URL provvisorio).
    instagram: 'https://www.instagram.com/ristorantealfogher/'
  },
  hours: {
    // Orari reali (Nicolò). Giorno assente = chiuso → lunedì chiuso.
    // Mar–Sab: pranzo + cena. Domenica: solo pranzo.
    tuesday: [
      {service: 'lunch', opens: '12:00', closes: '14:30'},
      {service: 'dinner', opens: '19:00', closes: '23:00'}
    ],
    wednesday: [
      {service: 'lunch', opens: '12:00', closes: '14:30'},
      {service: 'dinner', opens: '19:00', closes: '23:00'}
    ],
    thursday: [
      {service: 'lunch', opens: '12:00', closes: '14:30'},
      {service: 'dinner', opens: '19:00', closes: '23:00'}
    ],
    friday: [
      {service: 'lunch', opens: '12:00', closes: '14:30'},
      {service: 'dinner', opens: '19:00', closes: '23:00'}
    ],
    saturday: [
      {service: 'lunch', opens: '12:00', closes: '14:30'},
      {service: 'dinner', opens: '19:00', closes: '23:00'}
    ],
    sunday: [{service: 'lunch', opens: '12:00', closes: '14:30'}]
  },
  address: {
    // Indirizzo reale (Nicolò): via + contrada + comune.
    street: 'Viale Conte Ruggero, Contrada Bellia',
    // TODO: CAP non fornito. Aidone ≈ 94010, ma Contrada Bellia è al confine con
    // Piazza Armerina: da confermare. Marcato TODO (guard lo intercetta) e NON
    // mostrato in pagina finché non è confermato.
    postalCode: 'TODO',
    locality: 'Aidone',
    region: 'EN',
    country: 'IT'
  },
  // TODO: coordinate reali del ristorante (geo è opzionale: omesso finché ignote).
  map: {
    // TODO: link "come arrivare" reale (Google Maps) e, se serve, embedUrl per l'iframe.
    directionsUrl: 'https://maps.google.com/?q=Al+Fogher+Piazza+Armerina',
    // Embed reale della mappa (Nicolò) — pin corretto su "Al Fogher".
    embedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d29078.150699892765!2d14.38622466406779!3d37.40428993149228!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x13111edd43125aad%3A0xda0b83567f03e0c7!2sAl%20Fogher!5e0!3m2!1sit!2sit!4v1784063622969!5m2!1sit!2sit'
  },
  assets: {
    // Foto reale della sala (verticale 2:3): tavolo apparecchiato + parete a mosaico.
    heroImage: '/images/hero/al-fogher-hero-sala-mosaico.webp',
    // Storia: lo chef Angelo Treno.
    storyImage: '/images/storia/al-fogher-storia-angelo-chef.webp',
    // La famiglia: ritratto della famiglia Treno.
    familyImage: '/images/storia/al-fogher-storia-famiglia-treno.webp'
  },
  // Vetrina Menù: solo foto (niente nomi/prezzi — il menù cambia e si scopre al
  // tavolo). `id` aggancia ogni piatto ai testi in messages/*.json → Menu.dishes.
  menu: {
    dishes: [
      {id: 'pasta', image: '/images/menu/al-fogher-menu-pasta.webp'},
      {id: 'pesce-agrumi', image: '/images/menu/al-fogher-menu-pesce-agrumi.webp'},
      {id: 'carne', image: '/images/menu/al-fogher-menu-carne.webp'},
      {id: 'melanzana', image: '/images/menu/al-fogher-menu-melanzana.webp'},
      {id: 'pesce', image: '/images/menu/al-fogher-menu-pesce.webp'},
      {id: 'carne-uovo', image: '/images/menu/al-fogher-menu-carne-uovo.webp'},
      {id: 'zuppa', image: '/images/menu/al-fogher-menu-zuppa.webp'},
      {id: 'panino', image: '/images/menu/al-fogher-menu-panino.webp'}
    ]
  },
  // Cantina: numero etichette (dato). L'unità 'etichette' è nell'i18n (tradotta).
  cellar: {labelCount: 450},
  // TODO: email di contatto reale (opzionale: omessa finché ignota).
  reservation: {
    location: {
      id: 'piazza-armerina',
      name: 'Al Fogher',
      // Al Fogher NON ha WhatsApp: il numero è un fisso. Il canale è disattivato
      // (channels sotto). whatsappPhone resta placeholder (richiesto dal tipo)
      // finché la famiglia non decide se attivare un WhatsApp Business.
      whatsappPhone: '390000000000',
      phone: {
        // Numero di telefono reale (Nicolò).
        e164: '+390935684123',
        display: '0935 684123'
      }
    },
    // Solo telefono: la CTA primaria è "Chiama". WhatsApp non offerto (vedi sopra).
    channels: ['phone']
  }
};
