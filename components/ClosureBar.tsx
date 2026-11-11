import {getTranslations} from 'next-intl/server';
import {restaurantConfig} from '@/lib/restaurant-config';
import {
  closureMessageValues,
  CLOSURE_TIME_ZONE,
  type TemporaryClosure
} from '@/lib/temporary-closure';

/*
 * Barra della CHIUSURA TEMPORANEA, fissa in cima a tutte le pagine.
 *
 * Tutto è comandato da UN attributo: `data-closure="on"` sull'<html>, scritto
 * da SiteShell quando al build la chiusura è ancora da annunciare. Da lì, in
 * app/globals.css (blocco "CHIUSURA TEMPORANEA"):
 *  - la barra si vede solo con l'attributo;
 *  - l'header (fisso, `top-0`) scende dell'altezza della barra, invece di
 *    finirle sopra;
 *  - `scroll-padding-top` aggiunge la stessa altezza alle ancore (#prenota…),
 *    che altrimenti finirebbero sotto la barra.
 *
 * Lo SCRIPT INLINE qui sotto toglie l'attributo se oggi (fuso Europe/Rome) è
 * dopo `until`. Gira mentre il browser legge l'HTML, prima del primo disegno:
 * niente lampo della barra e niente salto dell'header il giorno della
 * riapertura. L'<html> ha già `suppressHydrationWarning`, quindi React non
 * protesta per l'attributo tolto. Senza JavaScript la barra resta fino al
 * deploy successivo: è il caso peggiore, e dice una cosa al massimo scaduta,
 * non falsa su un giorno di chiusura.
 *
 * Il calcolo di "oggi" ripete `todayInRestaurantTimeZone` di
 * lib/temporary-closure.ts: le due versioni vanno tenute uguali.
 */
export async function ClosureBar({locale, closure}: {locale: string; closure: TemporaryClosure}) {
  const t = await getTranslations({locale, namespace: 'Closure'});
  const text = t('bar', closureMessageValues(closure, restaurantConfig.hours, locale));

  // Valori fissati qui, non letti da fuori: JSON.stringify li rende stringhe JS
  // sicure dentro lo script.
  const script = `(function(){try{var t=new Intl.DateTimeFormat("en-CA",{timeZone:${JSON.stringify(
    CLOSURE_TIME_ZONE
  )},year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());if(t>${JSON.stringify(
    closure.until
  )})document.documentElement.removeAttribute("data-closure")}catch(e){}})();`;

  return (
    <>
      <script dangerouslySetInnerHTML={{__html: script}} />
      <div className="af-closure-bar bg-primary text-primary-foreground font-ui fixed inset-x-0 top-0 z-50 items-center justify-center px-4 text-center text-[13px] leading-snug tracking-[0.02em]">
        <p>{text}</p>
      </div>
    </>
  );
}
