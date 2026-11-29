/**
 * Genera il set di icone di Al Fogher a partire dal logo vettorializzato in PNG.
 *
 * Sorgente: `al-fogher-logo-dark-hires.png`, di cui si ritaglia il MARCHIO
 * PITTORICO in alto (il focolare col fuoco — il "fogher" che dà il nome al
 * ristorante). Il lockup completo contiene anche "al Fogher · dal 1992": a 16px
 * sarebbe una macchia illeggibile, mentre la sagoma del focolare resta
 * riconoscibile anche in una linguetta di browser.
 *
 * Fondo crema opaco (#F5F0E8, il `background` del tema Focolare) e non
 * trasparente: iOS non gestisce l'alpha nell'apple-touch-icon e ci metterebbe un
 * nero, e una tinta piena stacca meglio sulle chrome scure.
 *
 * Output:
 *   ./app/favicon.ico        16 + 32 + 48 px (PNG dentro ICO)
 *   ./public/icon-192.png
 *   ./public/icon-512.png
 *   ./public/apple-touch-icon.png   180×180
 *
 * Uso: node scripts/generate-icons.mjs
 */
import {writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const APP = root;

const CREMA = '#F5F0E8';
const SOURCE = join(APP, 'brand/al-fogher-logo-dark-hires.png');

// Riquadro del marchio pittorico dentro il logo 1016×829, misurato sui pixel
// opachi (sotto y≈395 comincia il fregio, poi il wordmark).
const MARK = {left: 372, top: 0, width: 280, height: 400};

/** Il marchio, centrato in un quadrato con un margine del 12% per lato. */
async function renderSquare(size) {
  const inner = Math.round(size * 0.76);
  const mark = await sharp(SOURCE)
    .extract(MARK)
    .resize({width: inner, height: inner, fit: 'contain', background: {r: 0, g: 0, b: 0, alpha: 0}})
    .toBuffer();

  return sharp({create: {width: size, height: size, channels: 4, background: CREMA}})
    .composite([{input: mark, gravity: 'center'}])
    .png()
    .toBuffer();
}

/**
 * Assembla un .ico multi-risoluzione con payload PNG (formato "Vista", capito
 * da ogni browser in circolazione). Sharp non scrive .ico, ma il contenitore
 * sono 6 byte di header + 16 per immagine.
 */
function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // riservato
  header.writeUInt16LE(1, 2); // tipo: 1 = icona
  header.writeUInt16LE(images.length, 4);

  let offset = 6 + images.length * 16;
  const entries = [];
  for (const {size, data} of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size === 256 ? 0 : size, 0); // larghezza (0 = 256)
    entry.writeUInt8(size === 256 ? 0 : size, 1); // altezza
    entry.writeUInt8(0, 2); // palette: nessuna
    entry.writeUInt8(0, 3); // riservato
    entry.writeUInt16LE(1, 4); // piani
    entry.writeUInt16LE(32, 6); // bit per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += data.length;
  }

  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

const icoSizes = [16, 32, 48];
const ico = buildIco(
  await Promise.all(icoSizes.map(async (size) => ({size, data: await renderSquare(size)})))
);
await writeFile(join(APP, 'app/favicon.ico'), ico);

const files = [
  ['public/icon-192.png', 192],
  ['public/icon-512.png', 512],
  ['public/apple-touch-icon.png', 180]
];
for (const [target, size] of files) {
  await writeFile(join(APP, target), await renderSquare(size));
}

console.log(`favicon.ico (${icoSizes.join(', ')} px) + ${files.map(([f]) => f).join(', ')}`);
