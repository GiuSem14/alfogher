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
    {id: 'menu', href: '/menu'},
    {id: 'story', href: '#storia'},
    {id: 'wines', href: '#cantina'},
    // "Il locale" (#locale): dichiarata qui perché l'ancora abbia una fonte
    // unica come tutte le altre, ma FUORI dalla nav — le voci restano 4
    // (Menù, Storia, Cantina, Contatti) e la sezione si raggiunge scorrendo.
    // Per portarla in nav basta togliere `inNav`: la label Nav.gallery esiste
    // già in IT/EN, e l'ordine qui è già quello di rendering.
    {id: 'gallery', href: '#locale', inNav: false},
    {id: 'contact', href: '#contatti'},
    {id: 'reserve', href: '#prenota', inNav: false}
  ],
  social: {
    // Profilo Instagram REALE (attenzione all'underscore finale nell'handle).
    // Fonte unica: footer e menu mobile leggono da qui.
    instagram: 'https://www.instagram.com/al_fogher_ristorante_/'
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
    // CAP confermato: 94015. Contrada Bellia ricade nel comune di Piazza Armerina
    // (CAP 94015), non Aidone (94010) — coerente col brand, coi metadata e con
    // `reservation.location.id: 'piazza-armerina'`. "Aidone" era il placeholder.
    postalCode: '94015',
    locality: 'Piazza Armerina',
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
    // Storia: lo chef Angelo Treno (fallback a immagine singola: usato solo se
    // storyImages è assente).
    storyImage: '/images/storia/al-fogher-storia-angelo-chef.webp',
    // La famiglia: ritratto della famiglia Treno (fallback singolo).
    familyImage: '/images/storia/al-fogher-storia-famiglia-treno.webp',
    // Caroselli. `id` aggancia ogni foto al suo alt i18n (namespace di sezione,
    // chiave "images"). NB: le foto "famiglia" vivono in /images/storia/
    // (nomi reali sul disco: al-fogher-storia-famiglia-*), non in /images/famiglia/.
    storyImages: [
      {id: 'angelo-chef', src: '/images/storia/al-fogher-storia-angelo-chef.webp'},
      {id: 'angelo', src: '/images/storia/al-fogher-storia-angelo.webp'},
      {id: 'angelo-e-moglie', src: '/images/storia/al-fogher-storia-angelo-e-moglie.webp'}
    ],
    sousChefImages: [
      {id: 'nicolo-taglia', src: '/images/sous-chef/al-fogher-sous-chef-nicolo-taglia.webp'},
      {id: 'nicolo-annusa', src: '/images/sous-chef/al-fogher-sous-chef-nicolo-annusa.webp'},
      {id: 'nicolo-impiatta', src: '/images/sous-chef/al-fogher-sous-chef-nicolo-impiatta.webp'}
    ],
    familyImages: [
      {id: 'famiglia-treno', src: '/images/storia/al-fogher-storia-famiglia-treno.webp'},
      {id: 'famiglia-calici', src: '/images/storia/al-fogher-storia-famiglia-calici.webp'},
      {id: 'famiglia-dehor', src: '/images/storia/al-fogher-storia-famiglia-dehor.webp'}
    ]
  },
  // Menù per portate. `id` aggancia portate e piatti ai testi in
  // messages/*.json → Menu.courses / Menu.dishes. Prezzi in EURO (numeri: la
  // formattazione per lingua la fa l'app).
  //
  // ⚠️ MENÙ DI ESEMPIO — piatti e prezzi INVENTATI, plausibili ma non reali.
  // Servono solo a costruire e mostrare la sezione. `isSample: true` fa
  // fallire il build di produzione (guard) e accende il badge "MENÙ DI
  // ESEMPIO" nella sezione. Quando arrivano i piatti veri da Nicolò:
  // sostituire nomi/descrizioni/prezzi e abbassare il flag → badge e blocco
  // spariscono da soli.
  menu: {
    // Menù REALE del ristorante (degustazione + carta): non più di esempio.
    isSample: false,
    // Vetrina fotografica della HOME (sezione "La nostra cucina"): un assaggio
    // visivo, non la carta. Lista separata dalle portate — sono due cose
    // diverse e cambiano per motivi diversi. Alt in messages/*.json →
    // Menu.gallery. NB: queste foto sono placeholder come tutte le altre.
    // `mosaic` = la foto compare ANCHE nel mosaico di /menu, nella cella
    // indicata; l'ordine del mosaico segue quello di questa lista. Le foto
    // senza `mosaic` restano solo in vetrina.
    //
    // Assegnazione di DEFAULT, da rivedere con le foto vere: la cella grande va
    // allo scatto più a colori (insalata di mare agli agrumi), quella larga alla
    // zuppa nel coccio, che è la più "ambientata" e regge il formato
    // panoramico. L'ordine large → normal → normal → wide → normal chiude la
    // griglia in un 3×3 esatto, senza celle vuote: cambiando le foto, ricontrolla
    // che i conti tornino.
    gallery: [
      {
        id: 'pesce-agrumi',
        image: '/images/menu/al-fogher-menu-pesce-agrumi.webp',
        mosaic: {slot: 'large'}
      },
      {id: 'pasta', image: '/images/menu/al-fogher-menu-pasta.webp', mosaic: {slot: 'normal'}},
      {
        id: 'melanzana',
        image: '/images/menu/al-fogher-menu-melanzana.webp',
        mosaic: {slot: 'normal'}
      },
      {id: 'zuppa', image: '/images/menu/al-fogher-menu-zuppa.webp', mosaic: {slot: 'wide'}},
      {id: 'carne', image: '/images/menu/al-fogher-menu-carne.webp', mosaic: {slot: 'normal'}},
      // Solo vetrina in home: fuori dal mosaico.
      {id: 'pesce', image: '/images/menu/al-fogher-menu-pesce.webp'},
      {id: 'carne-uovo', image: '/images/menu/al-fogher-menu-carne-uovo.webp'},
      {id: 'panino', image: '/images/menu/al-fogher-menu-panino.webp'}
    ],
    // Menù degustazione (proposte dello chef), sopra la carta. Solo id + prezzo:
    // titoli, portate, note e varianti vivono nell'i18n → Menu.tasting.menus.<id>.
    tastingMenus: [
      {id: 'non-solo-mediterraneo', price: 75},
      {id: 'tradizione', price: 65},
      {id: 'lunch', price: 40}
    ],
    // À la carte. Solo id + prezzo; nome e descrizione nell'i18n → Menu.dishes.<id>.
    // NB: niente `image` — la pagina /menu è testuale e i piatti reali non hanno
    // (ancora) una foto dedicata.
    courses: [
      {
        id: 'entrata',
        dishes: [
          {id: 'uovo-angestrale', price: 18},
          {id: 'quaglia', price: 22},
          {id: 'insalata-carciofi-gamberi', price: 20},
          {id: 'tartar-vitello', price: 20}
        ]
      },
      {
        id: 'primi',
        dishes: [
          {id: 'bottoni-nero-seppia', price: 20},
          {id: 'croccante-riso-zafferano', price: 22},
          {id: 'spaghetto-grano-siciliano', price: 22},
          {id: 'sfilateddi', price: 20}
        ]
      },
      {
        id: 'secondi-pesce',
        dishes: [
          {id: 'lingotto-storione', price: 30},
          {id: 'baccala-tempura', price: 25},
          {id: 'triglia', price: 25},
          {id: 'vecchio-e-mare', price: 25}
        ]
      },
      {
        id: 'secondi-carne',
        dishes: [
          {id: 'agnello', price: 25},
          {id: 'canette-barberie', price: 28},
          {id: 'tornedo-scottona', price: 28},
          {id: 'copertina-spalla', price: 25}
        ]
      },
      {
        id: 'panino',
        dishes: [{id: 'panino-ricordandomi', price: 25}]
      }
    ]
  },
  // Sezione "Il locale" (#locale) — mosaico degli spazi, tra Cantina e
  // Recensioni. Foto REALI dello shooting (le uniche del sito che non siano
  // placeholder, insieme a quelle di storia/sous-chef).
  //
  // I conti della griglia, che è quello che decide la composizione:
  // large (2 col × 2 righe = 4 unità) + wide (2 unità) + 3 normal (3 unità)
  // = 9 = 3×3 esatto su desktop, nessuna cella vuota. Una griglia a 3 colonne
  // chiude solo a multipli di 3: con 6 foto (large + wide + 4 normal = 10) la
  // sesta resterebbe sola in fondo accanto a due celle vuote. Per questo il
  // mosaico ne mostra CINQUE, ed è una scelta, non una dimenticanza.
  //
  // Fuori dal mosaico resta 'esterno' (l'altro scatto del giardino): il dehors
  // è già raccontato da 'esterno-tavoli'. Se un giorno si vuole rientrare, va
  // SCAMBIATA con una delle normal, non aggiunta (altrimenti si torna a 10
  // unità e la griglia si apre). Il suo alt IT/EN è già in messages/*.json →
  // Venue.gallery.esterno: è tenuto apposta per lo scambio, non è un residuo.
  //
  // Sui RITAGLI: tutte le foto sono verticali 2:3 (1400×2100), quindi ogni
  // cella ritaglia (object-cover). 'large' e 'normal' sono ~1,10:1 e ne
  // tengono il 61%: lì il margine è comodo e nessuno scatto soffre. La 'wide'
  // invece è un 2,27:1 e ne tiene ~il 29%: è la cella DELICATA di questo
  // mosaico, l'unica su cui vada guardato il risultato prima di cambiare foto.
  // Regola pratica: nella 'wide' sta bene solo uno scatto il cui soggetto vive
  // già in una fascia orizzontale.
  //
  // L'ordine è quello di rendering: [1] cella grande, [2-3] colonna destra,
  // [4] fascia larga in fondo a sinistra, [5] ultima cella.
  venue: {
    gallery: [
      // Il camino: è il "fogher" che dà il nome al ristorante — eroe naturale.
      {
        id: 'interno-camino',
        image: '/images/locale/al-fogher-locale-interno-camino.webp',
        mosaic: {slot: 'large'}
      },
      // Colonna destra: il verde del dehors stacca sul caldo della cella
      // grande, poi un'altra sala.
      {
        id: 'esterno-tavoli',
        image: '/images/locale/al-fogher-locale-esterno-tavoli.webp',
        mosaic: {slot: 'normal'}
      },
      {
        id: 'interno-parete',
        image: '/images/locale/al-fogher-locale-interno-parete.webp',
        mosaic: {slot: 'normal'}
      },
      // Fascia in fondo.
      //
      // ⚠️ COMPROMESSO NOTO: 'interno' è uno scatto verticale 2:3 in una cella
      // 2,27:1 — ne resta il 29% dell'altezza. Il soffitto a travi, che è la
      // cosa più caratteristica della sala, va perso: la fascia mostra la
      // credenza e il tavolo, senza aria sopra. Regge, ma è più compressa di
      // com'era 'esterno-tavoli' qui (là tavoli ed edera stavano già in banda
      // orizzontale, quindi il ritaglio lavorava a favore).
      // `focus` a 60% invece del 50% di default: sposta la fascia in basso
      // quel tanto che basta a far leggere il tavolo apparecchiato per intero
      // — a 30-40% il tavolo veniva decapitato. Valori provati a schermo.
      {
        id: 'interno',
        image: '/images/locale/al-fogher-locale-interno.webp',
        mosaic: {slot: 'wide', focus: '50% 60%'}
      },
      // Chiude il dettaglio ravvicinato: cambio di scala dopo tre campi lunghi.
      {
        id: 'interno-bicchiere',
        image: '/images/locale/al-fogher-locale-interno-bicchiere.webp',
        mosaic: {slot: 'normal'}
      }
    ]
  },
  // Cantina: numero etichette (dato). L'unità 'etichette' è nell'i18n (tradotta).
  cellar: {labelCount: 450},
  // Recensioni: dato aggregato REALE dalla scheda Google (fornito da Nicolò).
  // Voto e conteggio invecchiano: da riverificare prima del go-live.
  // `id` aggancia ogni recensione al suo testo in messages/*.json → Reviews.items.
  reviews: {
    rating: 4.5,
    count: 349,
    // TODO: URL della scheda Google Business Profile (non ancora fornito).
    // Il marcatore 'TODO' è intercettato dalla guard → il build di produzione
    // fallisce finché non arriva il link reale.
    googleUrl: 'TODO — URL scheda Google Business Profile',
    // TODO: Recensioni provvisorie — da sostituire con la selezione finale
    // concordata con Damiano.
    // NB: questo è un commento, quindi la guard NON lo intercetta (legge i
    // VALORI del config, non il sorgente). A bloccare il deploy oggi sono
    // `isDraft: true` e il TODO in `googleUrl` qui sopra, che è un valore.
    //
    // Recensioni reali dalla scheda Google. Qui chiave + autore (nome proprio) +
    // voto REALE; i testi stanno in messages/*.json → Reviews.items, per `id`.
    //
    // `rating: 5` è il voto REALE lasciato da ognuno dei tre autori (tutti 5/5):
    // ReviewGrid mostra le stelle piene (ottone del tema) quando il voto c'è. È
    // un dato distinto dalla media della scheda (rating/count qui sopra, 4,5),
    // che resta come testo nell'header: i due possono coesistere.
    items: [
      {id: 'christine-moretti', author: 'Christine Moretti', rating: 5},
      {id: 'rom', author: 'Rom', rating: 5},
      {id: 'astrid-slowing', author: 'Astrid Slowing', rating: 5}
    ]
  },
  // Email di contatto reale (mostrata in Contatti e nel footer come mailto:).
  // Solo questa: NON la vecchia casella tin.it.
  email: 'alfogher.treno@gmail.com',
  // Dati legali dell'impresa, mostrati in piccolo nel footer (obbligo di legge).
  legal: {
    businessName: 'RISTORANTE «AL FOGHER» DI TRENO ANGELO & C. S.a.s.',
    vatNumber: '00579830860',
    // Sede legale (distinta dall'indirizzo di contatto sopra).
    registeredAddress: 'C/da Bellia, SS 117 BIS, bivio per Aidone'
  },
  reservation: {
    location: {
      id: 'piazza-armerina',
      name: 'Al Fogher',
      // Numero WhatsApp REALE per le richieste di prenotazione (mobile del
      // ristorante) — usato dal form modale (ReservationFormModal → wa.me).
      // Diverso dal fisso qui sotto, che resta il canale telefonico.
      whatsappPhone: '393483337561',
      phone: {
        // Numero di telefono reale (fisso del ristorante).
        e164: '+390935684123',
        display: '0935 684123'
      }
    },
    // Entrambi i canali: il form apre WhatsApp col messaggio precompilato, e
    // dentro il modale c'è l'alternativa "Chiama".
    channels: ['whatsapp', 'phone']
  }
};
