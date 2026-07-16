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
    {id: 'contact', href: '#contatti'},
    {id: 'reserve', href: '#prenota', inNav: false}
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
    isSample: true,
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
    courses: [
      // NB: i piatti con foto sono descritti a partire da ciò che la foto
      // mostra davvero (vedi gli alt in messages/*.json), non viceversa: un
      // nome che contraddice l'immagine si nota subito.
      {
        id: 'antipasti',
        dishes: [
          {id: 'parmigiana', price: 14, image: '/images/menu/al-fogher-menu-melanzana.webp'},
          {
            id: 'insalata-mare-agrumi',
            price: 18,
            image: '/images/menu/al-fogher-menu-pesce-agrumi.webp'
          },
          {id: 'sarde-beccafico', price: 16}
        ]
      },
      {
        id: 'primi',
        dishes: [
          {id: 'spaghetti-bottarga', price: 18, image: '/images/menu/al-fogher-menu-pasta.webp'},
          {id: 'zuppa-legumi', price: 16, image: '/images/menu/al-fogher-menu-zuppa.webp'},
          {id: 'spaghetti-ricci', price: 24}
        ]
      },
      {
        id: 'secondi',
        dishes: [
          {id: 'pescato-cartoccio', price: 28, image: '/images/menu/al-fogher-menu-pesce.webp'},
          {id: 'guancia-manzo', price: 26, image: '/images/menu/al-fogher-menu-carne.webp'},
          {id: 'maialino-nebrodi', price: 25}
        ]
      },
      {
        id: 'dolci',
        dishes: [
          {id: 'cassata', price: 10},
          {id: 'cannolo', price: 9},
          {id: 'granita-mandorla', price: 8}
        ]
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
    // Recensioni reali dalla scheda Google (fornite da Nicolò). Qui chiave +
    // autore (nome proprio) + voto reale; i testi stanno in messages/*.json →
    // Reviews.items, agganciati per `id`.
    //
    // Selezione: solo recensioni con 5 stelle piene, perché la card mostra le
    // stelle. Escluse per questo motivo Christine Moretti (voti misti: ambiente
    // 3) e Aki Okuda (nessun voto lasciato): mostrarle a 5 stelle avrebbe
    // attribuito loro un voto che non hanno dato.
    items: [
      {id: 'vittoria-s', author: 'Vittoria S.', rating: 5},
      {id: 'linda-naegeli', author: 'Linda Naegeli', rating: 5},
      {id: 'rom', author: 'Rom', rating: 5},
      {id: 'rosanna-piazza', author: 'Rosanna Piazza', rating: 5}
    ]
  },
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
