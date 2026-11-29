/**
 * Genera l'immagine Open Graph 1200×630 di Al Fogher.
 *
 * Composito deliberato (non un ritaglio): logo chiaro centrato su fondo
 * bordeaux pieno del tema Focolare, e nient'altro. Le foto in public/ sono
 * tutte verticali 2:3 e nessuna regge un ritaglio 1,9:1 senza perdere il
 * soggetto — vedi docs/archivio/audit-pre-produzione-2026-08-21.md §3.4 (storico).
 *
 * Perché NIENTE filetto ottone (c'era, è stato tolto): un elemento decorativo
 * staccato dal logo finisce vicino al bordo, e i client che ritagliano
 * l'anteprima lo taglierebbero da un lato solo — che non si legge come un
 * ritaglio, si legge come un errore di esportazione. Un fondo pieno non ha
 * questo problema: qualunque ritaglio resta corretto.
 *
 * Vincoli:
 *  - logo a 640px di larghezza, perché resti leggibile anche quando l'anteprima
 *    è renderizzata a ~200px in una chat (a quella scala il logo occupa ~107px:
 *    "al Fogher" resta leggibile, "dal 1992" diventa un segno);
 *  - output PNG, non WebP (diversi crawler social non leggono WebP e
 *    mostrerebbero l'anteprima senza immagine).
 *
 * Uso: node scripts/generate-og-image.mjs
 */
import {mkdir} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const APP = root;

// Token del tema Focolare (`--af-primary` in ./app/globals.css).
const BORDEAUX = '#6B1F2A';

const W = 1200;
const H = 630;

// Il logo è 1016×829 (~1,23:1): a 600px di larghezza viene 490px di altezza.
// Margini risultanti: 300px per lato, 70px sopra e sotto.
//
// Perché 600 e non di più: molti client mostrano una miniatura QUADRATA, che è
// il ritaglio centrale 630×630 e tiene solo le x da 285 a 915. A 640px il logo
// arrivava a 920 e in quel ritaglio perdeva ~5px per lato — la "a" di "al" e la
// "r" di "Fogher" tagliate, che non si legge come un ritaglio ma come un errore
// di esportazione. A 600 restano 15px di aria anche lì, e a 200px di larghezza
// in chat la leggibilità è la stessa.
const LOGO_W = 600;

const logo = await sharp(join(APP, 'brand/al-fogher-logo-light-hires.png'))
  .resize({width: LOGO_W})
  .toBuffer();
const {height: logoH} = await sharp(logo).metadata();

const left = Math.round((W - LOGO_W) / 2);
const top = Math.round((H - logoH) / 2);

const out = join(APP, 'public/images/og/al-fogher-og.png');
await mkdir(dirname(out), {recursive: true});

await sharp({create: {width: W, height: H, channels: 4, background: BORDEAUX}})
  .composite([{input: logo, top, left}])
  .png()
  .toFile(out);

console.log(`og:image → ${out}`);
console.log(`logo ${LOGO_W}×${logoH} — margini: ${left}px laterali, ${top}px sopra/sotto`);
// Molti client mostrano una miniatura QUADRATA: è un ritaglio centrale
// 630×630, che tiene le x da 285 a 915. Il margine utile lì è un altro numero,
// ed è quello che decide se il logo si vede intero o a filo.
const squareMargin = left - Math.round((W - H) / 2);
console.log(`margine residuo in un ritaglio quadrato centrale (630×630): ${squareMargin}px per lato`);
