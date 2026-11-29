# Al Fogher — alfogher.it

Sito di **Al Fogher**, ristorante a Piazza Armerina (EN), in un ex casello ferroviario dal
1992. In produzione su https://alfogher.it dal 22 agosto 2026.

Next.js 15 (App Router) · React 19 · TypeScript strict · Tailwind CSS v4 · next-intl
(italiano e inglese) · pnpm · ospitato su Vercel.

Fino al 29 novembre 2026 il sito viveva in `apps/al-fogher` del monorepo
`ristoranti-treno`, insieme a 3No. La storia dei commit del sito è stata portata qui così
com'era.

## Avvio in locale

Servono Node ≥ 20 e pnpm 10 (la versione esatta è in `package.json`, campo
`packageManager`). Su Windows pnpm passa da Corepack: vedi `CLAUDE.md`.

```bash
pnpm install
pnpm dev
```

Il sito parte su http://localhost:3000.

## Comandi

| Comando                | Cosa fa                                                                           |
| ---------------------- | --------------------------------------------------------------------------------- |
| `pnpm dev`             | sviluppo                                                                          |
| `pnpm build`           | build di produzione                                                               |
| `pnpm typecheck`       | TypeScript                                                                        |
| `pnpm lint`            | ESLint, più il controllo dei token di tema                                        |
| `pnpm check-config`    | elenca i dati ancora segnaposto nel config del ristorante; errore se ne trova     |
| `pnpm check-tokens`    | verifica che `app/globals.css` definisca tutti i token di tema richiesti da `ui/` |
| `pnpm images:optimize` | converte i master fotografici in WebP ottimizzati — vedi `docs/immagini.md`       |
| `pnpm icons`           | rigenera favicon e icone dal logo                                                 |
| `pnpm og`              | rigenera l'immagine per i social (1200×630)                                       |

⚠️ **Non lanciare `pnpm format`.** Il codice non è formattato con Prettier e riformattarlo
tutto in un colpo produrrebbe un diff enorme e non revisionabile.

## Cartelle

```
app/          rotte (/it, /en, /menu, /privacy, /cookie-policy) e CSS
components/   componenti del sito
ui/           componenti di base: header, hero, sezioni, modulo di prenotazione (vedi ui/README.md)
lib/          config del ristorante, orari prenotabili, chiusura temporanea, SEO
i18n/         configurazione di next-intl
messages/     tutti i testi, it.json ed en.json
public/       asset serviti
brand/        sorgenti dei loghi (non serviti)
scripts/      controlli e generatori (immagini, icone, OG)
docs/         pipeline delle immagini
CLAUDE.md     contesto, vincoli e convenzioni — leggilo prima di toccare il codice
```
