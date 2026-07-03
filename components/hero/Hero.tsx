import Image from 'next/image';
import {useTranslations} from 'next-intl';

/**
 * Hero della Home (tema Focolare).
 * Immagine full-bleed con overlay scuro/bordeaux per la leggibilità, lockup
 * tipografico centrale e due CTA. Le animazioni d'ingresso sono solo CSS
 * (utility `rt-hero-*` da @repo/config-tailwind/animations.css, applicate col
 * variant `motion-safe:`), orchestrate in sequenza.
 */
export function Hero() {
  const t = useTranslations('Hero');

  return (
    <section className="relative flex h-screen min-h-[600px] w-full items-end overflow-hidden">
      {/* Sfondo fotografico. `priority` perché è l'elemento LCP della pagina. */}
      <Image
        src="/images/hero/hero-home.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      {/* Overlay scuro radiale + tinta primaria (vedi .af-hero-overlay). */}
      <div className="af-hero-overlay absolute inset-0" aria-hidden="true" />

      {/* Contenuto: centrato orizzontalmente, ancorato nella fascia bassa. */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-6 pb-[18vh] text-center sm:pb-[14vh]">
        <h1 className="motion-safe:rt-hero-lockup text-background font-display text-[clamp(60px,12vw,180px)] italic leading-[0.95]">
          Al Fogher
        </h1>

        {/* Linea sottile in ottone/terracotta. */}
        <span className="motion-safe:rt-hero-rule bg-accent mt-6 block h-px w-20" aria-hidden="true" />

        <p className="motion-safe:rt-hero-location text-background/85 font-ui mt-6 text-[12px] font-medium uppercase tracking-[0.28em] sm:text-[14px]">
          {t('location')}
        </p>

        <p className="motion-safe:rt-hero-tagline text-background/90 font-display mt-7 max-w-[600px] text-[clamp(20px,3vw,28px)] leading-snug">
          {t('tagline')}
        </p>

        <div className="motion-safe:rt-hero-ctas mt-10 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row">
          {/* CTA primario: bottone pieno bordeaux. */}
          <a
            href="#prenota"
            className="bg-primary text-primary-foreground font-ui hover:bg-primary/90 focus-visible:ring-accent focus-visible:ring-offset-surface-dark inline-flex min-h-[52px] w-full max-w-xs items-center justify-center rounded-full px-8 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:w-auto"
          >
            {t('ctaPrimary')}
          </a>

          {/* CTA secondario: ghost con bordo chiaro sopra l'immagine. */}
          <a
            href="#storia"
            className="border-background/40 text-background font-ui hover:bg-background/10 focus-visible:ring-accent focus-visible:ring-offset-surface-dark inline-flex min-h-[52px] w-full max-w-xs items-center justify-center rounded-full border px-8 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:w-auto"
          >
            {t('ctaSecondary')}
          </a>
        </div>
      </div>
    </section>
  );
}
