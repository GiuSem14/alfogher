import {useTranslations} from 'next-intl';
import {isPreview} from '@/lib/preview';

/**
 * Barra di avviso dei deploy di ANTEPRIMA: dice a chi guarda che i contenuti
 * sono provvisori e il menù è di esempio. Componente SERVER.
 *
 * Non compare in produzione né in locale (vedi `isPreview`): è un cartello da
 * cantiere, e in un sito pubblicato sarebbe un difetto.
 *
 * Fissa in cima (`top-0`, h-8) e sopra l'header (z-[55] contro z-50), che a sua
 * volta viene spostato a `top-8` quando la barra c'è — altrimenti, essendo
 * `fixed top-0` anche lui, se la mangerebbe. Resta però SOTTO il menu mobile
 * (z-[60]), che è a tutto schermo e non va bucato.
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
