import type {RestaurantAddress, RestaurantConfig} from '@/ui';

// Indirizzo POSTALE, ricopiato dalla scheda Google Business Profile e
// confermato dal cliente. È la fonte del `PostalAddress` del JSON-LD: NAP
// identico a quello del GBP, che è la condizione perché Google riconosca sito
// e scheda come la stessa attività. Separato dal config perché `displayLines`
// (in `restaurantConfig.address`) si deriva da questi campi.
const postalAddress = {
  // Allineato alla scheda Google il 24 settembre 2026.
  street: 'Viale Conte Ruggero (ex SS 117 bis), Contrada Bellia, incrocio SS 288',
  // ⚠️ 94015 è il CAP della scheda Google, non quello anagrafico di Aidone
  // (94010). SCELTA CONSAPEVOLE: la coerenza col GBP ha la precedenza. Non
  // "correggerlo".
  postalCode: '94015',
  locality: 'Aidone',
  region: 'EN',
  country: 'IT'
} satisfies Omit<RestaurantAddress, 'displayLines'>;

/*
 * Contratto dati per-ristorante di Al Fogher (dati, non testi: le stringhe
 * localizzate vivono in messages/*.json e arrivano ai componenti come props).
 *
 * Fonte di verità unica della config: il blocco `reservation` qui sotto è
 * ri-esportato da lib/reservation-config.ts (composizione RestaurantConfig ⊃
 * ReservationConfig). Ancore e chiavi sezione coincidono col namespace "Nav".
 *
 * Tutti i campi qui sotto sono CONFERMATI dal cliente (agosto 2026): indirizzo,
 * CAP, coordinate, orari, mappa, email, telefono e WhatsApp. `isDraft` è quindi
 * false e il build di produzione non è più bloccato dalla guard — vedi
 * docs/archivio/audit-pre-produzione-2026-08-21.md (storico).
 */
export const restaurantConfig: RestaurantConfig = {
  // Dati reali e verificati col cliente → la guard di @repo/ui/guard lascia
  // passare il build di produzione. Rialzare a true se un dato torna incerto.
  isDraft: false,
  identity: {
    name: 'Al Fogher',
    // Comune usato nel LOCKUP del brand ("Piazza Armerina · 1992"): il ristorante
    // è conosciuto così. È volutamente diverso da `address.locality` (Aidone),
    // che è il dato POSTALE della scheda Google — vedi lì.
    locality: 'Piazza Armerina',
    foundedYear: 1992
  },
  // Fascia di prezzo per schema.org (`priceRange`). Confermata dal cliente.
  priceRange: '€40–80',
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
    instagram: 'https://www.instagram.com/al_fogher_ristorante_/',
    // Scheda TripAdvisor reale. Oggi NON è mostrata a schermo (il footer rende
    // solo Instagram): serve al `sameAs` del JSON-LD, dove elencare i profili
    // ufficiali aiuta Google a collegare sito e attività — utile in particolare
    // col Business Profile sospeso.
    tripadvisor:
      'https://www.tripadvisor.it/Restaurant_Review-g580232-d1914817-Reviews-Al_Fogher-Piazza_Armerina_Province_of_Enna_Sicily.html'
  },
  hours: {
    // Orari dalla riapertura del 4 dicembre 2026 (Damiano, 2/12/2026). Giorno
    // assente = chiuso → lunedì e martedì chiusi. Mercoledì e domenica solo
    // pranzo; giovedì–sabato pranzo e cena. Orari delle fasce invariati.
    // Nei turni chiusi si apre per gruppi da almeno 6 persone, su prenotazione
    // telefonica: lo dicono i testi (Contatti.intro, Reservation.form.closedDay),
    // non questi orari, che restano quelli aperti a tutti (JSON-LD e scheda
    // Google).
    wednesday: [{service: 'lunch', opens: '12:00', closes: '14:30'}],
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
    ...postalAddress,
    // Come l'indirizzo va MOSTRATO: derivato dai campi postali qui sopra, senza
    // una seconda copia scritta a mano. Va nel footer, in Contatti e nel testo
    // di destinazione del link "come arrivare" (buildDirectionsUrl). Il JSON-LD
    // legge i campi postali; i dati fiscali restano su `legal`.
    displayLines: [
      postalAddress.street,
      `${postalAddress.postalCode} ${postalAddress.locality} (${postalAddress.region})`
    ]
  },
  // Coordinate reali del casello: alimentano `geo` nel JSON-LD. Il link "come
  // arrivare" (buildDirectionsUrl) NON le usa finché c'è `map.placeId`: la
  // destinazione è il place_id, con `displayLines` come testo di riserva. Le
  // coordinate entrerebbero nel link solo senza place_id.
  //
  // ⚠️ I valori precedenti — 37.684492, 14.434945 — erano sbagliati di
  // ~31 km, e sono rimasti online: mandavano i clienti in aperta campagna e
  // dichiaravano a Google una posizione che contraddiceva il Business Profile.
  // Questi sono a ~3,1 km da Piazza Armerina e coincidono col centro
  // dell'embed qui sotto. Se un giorno vanno cambiati, si cambiano QUI e basta.
  geo: {latitude: 37.411117, longitude: 14.383366},
  map: {
    // Niente `directionsUrl` scritto a mano: il link si deriva da `placeId`
    // (e da `geo` solo se `placeId` manca). Era proprio la sua query string a contenere una seconda copia
    // delle coordinate, corretta separatamente e quindi divergibile.
    placeId: 'ChIJrVoSQ90eERMRx-ADf1aDC9o',
    // Embed reale della mappa (Niccolò) — pin corretto su "Al Fogher".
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
      {id: 'niccolo-taglia', src: '/images/sous-chef/al-fogher-sous-chef-niccolo-taglia.webp'},
      {id: 'niccolo-annusa', src: '/images/sous-chef/al-fogher-sous-chef-niccolo-annusa.webp'},
      {id: 'niccolo-impiatta', src: '/images/sous-chef/al-fogher-sous-chef-niccolo-impiatta.webp'}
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
    // Carta di dicembre 2026 ("Menù Dic. 26", italiano e inglese, dal cliente;
    // confermata da Damiano). Dove le due lingue avevano prezzi diversi vale
    // la risposta di Damiano del 4/12/2026: moscardino 22 €, merluzzo 28 €.
    tastingMenus: [
      {id: 'non-solo-mediterraneo', price: 85},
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
          {id: 'tartar-vitello', price: 20},
          {id: 'polpette-tradizione', price: 18},
          {id: 'veli-vitello', price: 20},
          {id: 'insalata-moscardino', price: 22}
        ]
      },
      {
        id: 'primi',
        dishes: [
          {id: 'macco-fave', price: 20},
          {id: 'maccheroni', price: 20},
          {id: 'tagliatelle-triglie', price: 22},
          {id: 'minestra-crostacei', price: 25}
        ]
      },
      {
        id: 'secondi-pesce',
        dishes: [
          {id: 'lingotto-storione', price: 30},
          {id: 'supreme-orata', price: 25},
          {id: 'merluzzo', price: 28}
        ]
      },
      {
        id: 'secondi-carne',
        dishes: [
          {id: 'tornedo-rossini', price: 35},
          {id: 'faraona', price: 25},
          {id: 'agnello', price: 25}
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
  // Recensioni.
  //
  // NIENTE voto medio né conteggio: erano 4,5 su 349, oggi Google ne conta 348.
  // È un dato che invecchia da solo e che nessuna guard può smascherare, quindi
  // non lo pubblichiamo più — il numero aggiornato sta su Google, a un click da
  // `googleUrl`. Per lo stesso motivo il JSON-LD non dichiara `aggregateRating`:
  // Google richiede che i dati strutturati corrispondano a contenuto visibile.
  //
  // Recensioni reali dalla scheda Google. Qui chiave + autore (nome proprio) +
  // voto REALE; i testi stanno in messages/*.json → Reviews.items, per `id`.
  //
  // `rating: 5` è il voto REALE lasciato da ognuno dei tre autori (tutti 5/5):
  // ReviewGrid mostra le stelle piene (ottone del tema) quando il voto c'è.
  reviews: {
    // Link diretto alle recensioni della scheda Google (per place_id), non alla
    // scheda intera: la CTA promette "leggi le recensioni" e ci porta davvero.
    googleUrl: 'https://search.google.com/local/reviews?placeid=ChIJrVoSQ90eERMRx-ADf1aDC9o',
    // Form di SCRITTURA di una recensione: risorsa diversa da `googleUrl`, non
    // una variante. Quello porta a leggere l'elenco, questo apre direttamente
    // la finestra "scrivi una recensione" sulla scheda. Le due CTA della
    // sezione puntano una per ciascuno.
    writeUrl: 'https://g.page/r/CcfgA39WgwvaEBM/review',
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
