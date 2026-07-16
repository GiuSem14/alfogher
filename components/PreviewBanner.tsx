import {useTranslations} from 'next-intl';
import {isPreview} from '@/lib/preview';

/**
 * Barra di avviso dei deploy di ANTEPRIMA: dice a chi guarda che i contenuti
 * sono provvisori e il menù è di esempio. Componente SERVER.
 *
 * ⚠️ ATTUALMENTE NON MONTATO (rimosso su richiesta). Il file resta per poterlo
 * rimettere senza riscriverlo. NB: finché è smontato, l'unica protezione contro
 * il menù finto è la guard (`menu.isSample`), che blocca il build di produzione
 * ma non avverte chi guarda una preview.
 *
 * PER RIMONTARLO servono TRE cose, non solo il render — il banner è `fixed
 * top-0` come l'header, e da solo gli finirebbe sotto:
 *  1. `app/[locale]/layout.tsx`: rendere <PreviewBanner /> prima di <Header />;
 *  2. l'header va spostato a `top-8`: l'Header dell'app è un CLIENT component e
 *     non può leggere `isPreview` (server-only, vedi lib/preview.ts) → il flag
 *     va passato dal layout come prop e girato a <SharedHeader className="top-8">
 *     (la prop `className` esiste già in @repo/ui);
 *  3. `app/[locale]/menu/page.tsx`: `pt-20` → `pt-28`, per compensare l'header
 *     sceso di 32px (senza, il contenuto del menù finisce sotto l'header).
 * Il commit 704d4c4 contiene la versione montata e funzionante.
 *
 * Non compare in produzione né in locale (vedi `isPreview`): è un cartello da
 * cantiere, e in un sito pubblicato sarebbe un difetto.
 *
 * Fissa in cima (`top-0`, h-8) e sopra l'header (z-[55] contro z-50). Resta però
 * SOTTO il menu mobile (z-[60]), che è a tutto schermo e non va bucato.
 */
export function PreviewBanner() {
  const t = useTranslations('Preview');

  if (!isPreview) return null;

  return (
    <p className="bg-accent text-background font-ui fixed inset-x-0 top-0 z-[55] flex h-8 items-center justify-center px-4 text-center text-[11px] font-semibold uppercase tracking-[0.16em]">
      {t('banner')}
    </p>
  );
}
