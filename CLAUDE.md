# Al Fogher — contesto per chi lavora sul codice

Se qualcosa qui non torna col codice, **credi al codice** e correggi questo file.

## Il sito

|               | Al Fogher                                                                      |
| ------------- | ------------------------------------------------------------------------------ |
| Dominio       | https://alfogher.it (primario) · alfogher.com e www → redirect                  |
| In produzione | dal 22 agosto 2026 (`c99fa93` nel monorepo)                                     |
| Dove          | Piazza Armerina (EN) — indirizzo in contrada Bellia, comune di Aidone           |
| Cucina        | Angelo Treno, in un ex casello ferroviario dal 1992; con lui il figlio Niccolò  |
| Rotte         | `/it` `/en`, `/menu`, `/privacy`, `/cookie-policy`                              |
| Tema          | uno solo, "Il Focolare", in `app/globals.css`                                   |
| Font          | Cormorant Garamond, Lora, Inter                                                 |
| Prenotazione  | `ReservationFormModal` in `ui/reservation/` → WhatsApp, più telefono            |

Il nome si scrive **Niccolò**, con due c: è la grafia di tutto ciò che va a schermo.

Le persone di riferimento lato cliente **non sono verificabili nel codice**: **Damiano**
segue le decisioni operative ed è lui che conferma orari, prezzi e dati. I commenti ⚠️ nel
codice che aspettano una conferma nominano quindi Damiano.

Due cose che NON sono nel sito, e non vanno scritte nei testi senza conferma del cliente:
«Selezione Michelin» e «Le Soste di Ulisse». La guida Michelin compare solo dentro la
recensione di un cliente. La cantina dichiara 450 etichette (`cellar.labelCount`), non 400.

Nel sito **non** esistono: sezione Cantina con flag «acquistabile», sezione Eventi,
newsletter, e-commerce, pagina QR. Non sono installati Framer Motion, GSAP, Lenis, Sanity,
Payload né Resend.

## Da dove viene questo repo

Fino al 29 novembre 2026 il sito era `apps/al-fogher` del monorepo `ristoranti-treno`,
insieme a 3No, con componenti in comune nel pacchetto `packages/ui`. Quel giorno i due siti
sono stati separati: ognuno ha il suo repo e **non condividono più niente**.

- La storia dei commit del sito è stata portata qui con `git filter-repo`. Gli hash sono
  diversi da quelli del monorepo; i messaggi sono gli stessi. Il monorepo resta su GitHub,
  archiviato.
- `packages/ui` è diventato `ui/` (vedi `ui/README.md`); i CSS di `packages/config-tailwind`
  sono `app/tailwind-shared.css` e `app/animations.css`; le configurazioni TypeScript
  condivise sono confluite in `tsconfig.json`.
- **Molti commenti parlano ancora di `@repo/ui`, `packages/ui`, "componente condiviso" o di
  3No.** Raccontano perché il codice è fatto così quando era condiviso; non descrivono
  vincoli di oggi. Quando tocchi un file, aggiorna i commenti del codice che cambi.

## Cose specifiche

- **Chiusura temporanea** (ferie, pausa): unica fonte `lib/temporary-closure.ts`
  (`from`/`until`, comprese, fuso Europe/Rome; `null` = nessuna chiusura). Accende una barra
  fissa in cima a tutte le pagine (`components/ClosureBar.tsx`) e toglie gli orari
  prenotabili per quelle date nel form (`closedPeriod`, prop facoltativa di
  `ReservationFormModal`). La barra si spegne **da sola** dopo `until`: le pagine sono
  statiche, quindi lo decide uno script inline nel browser che toglie `data-closure="on"`
  dall'<html>; header, ancore e pagine senza hero scendono dell'altezza della barra solo con
  quell'attributo (`app/globals.css`, blocco «CHIUSURA TEMPORANEA»). Prima chiusura: 10
  novembre – 3 dicembre 2026; oggi `temporaryClosure` è `null`.
- **Giorni singoli di chiusura** (festività): `closedDates` nello stesso file. Niente barra;
  il form toglie gli orari di quel giorno (prop `closedDates`, avviso
  `Reservation.form.closedDate`) e il JSON-LD li dichiara come orari speciali. Oggi: 24
  dicembre 2026.
- **Orari dal 4 dicembre 2026** (Damiano): lunedì e martedì chiuso, mercoledì e domenica
  solo pranzo (12:00–14:30), da giovedì a sabato pranzo e cena (12:00–14:30, 19:00–23:00).
  Nei turni chiusi si apre per gruppi da almeno 6 persone, su prenotazione telefonica: lo
  dicono `Contatti.intro` e `Reservation.form.closedDay`, non `hours`, che resta l'orario
  aperto a tutti (JSON-LD e scheda Google).
- Gli orari prenotabili del modulo sono derivati da `hours` del config
  (`lib/booking-slots.ts`), non scritti a mano.
- **Carta**: dicembre 2026 ("Menù Dic. 26" del cliente). Prezzi e id in
  `restaurantConfig.menu`, nomi e descrizioni in `Menu.dishes` / `Menu.tasting`.

## Come si pubblica

- Progetto Vercel: `ristoranti-treno-al-fogher` (team `giusem14s-projects`). **Push su
  `main` = produzione.**
- **Anteprima**: `git push origin main:anteprima --force-with-lease`. Il ramo `anteprima`
  produce un deploy di preview.
- Il build lo descrive `vercel.json`: install `pnpm install --frozen-lockfile`, build
  `pnpm build`, output `.next`, framework `nextjs`. Root Directory del progetto: la radice
  del repo. (Nel monorepo Al Fogher non aveva `vercel.json` e usava i comandi rilevati da
  Vercel per Turborepo: non valgono più.)
- `NEXT_PUBLIC_SITE_URL` è obbligatoria in produzione: senza, `lib/site-url.ts` fa fallire
  il build. `VERCEL_ENV` decide indicizzazione, guard e redirect canonici.
- **Dopo ogni push verifica sul dominio vero.** Per sapere se il deploy è pronto usa l'API
  di Vercel; per provare il sito, poche richieste o una navigazione.

## Le reti di sicurezza

**Guard di build.** `assertConfigReadyForProduction` (`ui/guard`) blocca il build di
produzione se il config del ristorante contiene ancora dei segnaposto. In più
`lib/config-checks.ts`, chiamato da `next.config.ts` solo quando
`VERCEL_ENV === 'production'`: `reviews.writeUrl` deve essere https e diverso da
`googleUrl`; `hours` deve generare almeno un orario prenotabile. `pnpm check-config` elenca
le stesse cose a mano.

**Flag di verifica**, tutti a posto oggi: `isDraft` = `false`, `menu.isSample` = `false`
(in `lib/restaurant-config.ts`). Sono tipati `boolean` e non come letterali, di proposito.
**Non si cambia un flag per far passare un build**: sono la rete. Se un dato torna incerto,
il flag torna `false`.

## Cosa non si tocca senza pensarci due volte

Queste cose, se sbagliate, **non rompono il build**: rompono il sito in produzione in
silenzio.

- **`isProductionDeploy`** in `lib/preview.ts`. Decide robots.txt, il meta robots e i
  redirect canonici. Un errore mette il sito in `noindex` e Google lo toglie dall'indice.
  Dopo ogni modifica, controlla robots.txt sul dominio vero.
- **`/_next/` in `app/robots.ts`**: non va bloccato. Lì stanno CSS, JS e foto: bloccati (fino
  al 16 dicembre 2026), Google riceveva la pagina senza grafica e senza immagini.
- **Le intestazioni di sicurezza** in `next.config.ts`. Un riquadro (`iframe`) di un servizio
  nuovo resta bianco finché il suo dominio non entra in `frame-src`.
- **Il nome del cookie di consenso**: `al-fogher-consenso-cookie`. Cambiarlo azzera la
  scelta di tutti i visitatori; e se il banner e il gate di Google Maps leggessero nomi
  diversi, la mappa non si caricherebbe più.
- **Gli asset in `public/`.** Alcuni percorsi si costruiscono a runtime
  (`components/header/Logo.tsx`): un file che sembra orfano può essere in uso. Prima di
  cancellare, cerca anche i frammenti del nome e i template `` `…${…}` ``. E alcune foto non
  referenziate sono **riserve scritte nel config** (per esempio la foto di scambio del
  mosaico): sono decisioni, non residui.
- **I testi legali.** Privacy e cookie policy descrivono ciò che il sito fa davvero, e il
  committente li approva prima che vadano online. Qualunque modifica a cosa il sito
  raccoglie o carica va riportata nell'informativa: la testata di
  `ui/reservation/ReservationFormModal.tsx` lo dice per i campi del form. Date attuali:
  privacy 16 settembre 2026, cookie policy 22 agosto 2026.
- **Il campo `channels`** della config di prenotazione: lo legge `buildRestaurantJsonLd`
  per dichiarare `acceptsReservations` nei dati strutturati.

## Convenzioni che ci sono costate

**I colori li decidono i token**: variabili `--af-*` in `:root`, mappate sui `--color-*`
dal blocco `@theme inline` di `app/globals.css`. Per una variante si ridefinisce il token,
oppure si passa una classe (`cn` usa tailwind-merge, quindi la classe passata vince su
quella del componente).

**Gli allergeni non si deducono mai.** Al Fogher non riporta allergeni piatto per piatto:
rimanda al personale di sala (`Menu.notes`).

**I contrasti si misurano, non si stimano.** Sul browser, sull'elemento renderizzato, con
l'alpha composto sullo sfondo vero. Soglie: 4,5:1 per il testo, 3:1 per testo grande e per
il contorno dei controlli (WCAG 1.4.11).

**Un commento falso costa più di un commento assente.** Quando cambi il codice, cambia i
commenti che lo descrivono. Se non puoi verificare una cosa, scrivi che non è verificata.

**Non inventare le ragioni del cliente.** Se un dato o una scelta non ha una motivazione
scritta, si chiede: non se ne scrive una plausibile.

**Verifica prima di affermare, anche nei commenti.**

### Codice

- TypeScript strict, niente `any`. Import con l'alias `@/` (i componenti di base:
  `@/ui` e `@/ui/client`).
- Tutti i testi visibili stanno in `messages/it.json` ed `en.json`, con le chiavi allineate
  fra le due lingue.
- **Non lanciare `pnpm format`**: il codice non è formattato con Prettier, e formattarlo
  tutto produrrebbe un diff non revisionabile. Formatta solo i file che tocchi, e controlla
  il diff.
- Prima di un commit: `pnpm check-config`, `pnpm check-tokens`, `pnpm typecheck`,
  `pnpm lint`, `pnpm build`. Gli stessi comandi girano su GitHub a ogni push
  (`.github/workflows/check.yml`): un ramo rosso non va su `main`.
- Il messaggio di commit si prepara in un file e si committa con `git commit -F
  commitfile.txt` (`commitfile.txt` è nel `.gitignore`).

## Lezioni pratiche sull'ambiente di sviluppo

- **pnpm gira tramite Corepack**: Smart App Control, attivo sulla macchina di sviluppo,
  blocca il pnpm standalone. Gli shim stanno in `%LOCALAPPDATA%\corepack-shims` (in Git
  Bash: `/c/Users/semin/AppData/Local/corepack-shims`). Se `pnpm` non si trova, la cartella
  è sparita: si ricrea con `mkdir -p` più `corepack enable --install-directory <cartella>
  pnpm` (successo il 29 novembre 2026).
- Nel Bash di Windows gli heredoc perdono i backslash: gli script con `\n` o `\\` vanno
  scritti su file.
- Non lanciare `next build` mentre `next dev` è acceso: condividono `.next` e il server di
  sviluppo si rompe.
- Per le rotte statiche misura il build, non il dev server, che può servire una versione
  vecchia.
- Non interrogare il dominio in produzione con cicli di curl: su alfogher.it ha fatto
  scattare la protezione bot di Vercel.
- In un ambiente senza accesso a Google Fonts il build fallisce su `next/font`: per provarlo
  lo stesso si può usare `NEXT_FONT_GOOGLE_MOCKED_RESPONSES` con un modulo che restituisce
  un CSS finto (solo per verifiche locali, mai in CI o su Vercel).

## Documenti

- `README.md` — avvio, comandi, mappa delle cartelle.
- `ui/README.md` — i componenti di base e il contratto di tema.
- `docs/immagini.md` — pipeline delle foto, icone, immagini per i social.
