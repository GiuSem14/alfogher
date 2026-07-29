'use client';

import Image from 'next/image';
import {useTranslations} from 'next-intl';
import {cn} from '@repo/ui';
import {Link} from '@/i18n/navigation';

/*
 * Marchio nell'header: il logo di Al Fogher (emblema + wordmark + "dal 1992").
 *
 * Restano DUE immagini nel DOM — una scura e una chiara — e a scegliere è il CSS
 * in base a `data-solid` sul tag <header> (lo espone il componente condiviso di
 * @repo/ui). Header trasparente sopra l'hero (solo la home, in cima) → logo
 * CHIARO; header solido (dopo lo scroll, e sempre sulle pagine interne come
 * /menu) → logo SCURO, leggibile sul crema. È lo stesso comportamento del
 * vecchio lockup testuale, che seguiva `text-current`. Le regole di visibilità
 * stanno in app/globals.css (sezione "marchio"). Cliccabile: torna alla home.
 *
 * PNG trasparenti 490×400: a ~48-56px di resa bastano e avanzano per restare
 * nitidi anche in retina; next/image li serve ottimizzati (WebP) alla misura.
 */
const LOGO = {w: 490, h: 400};

export function Logo({className}: {className?: string}) {
  const t = useTranslations('Header');

  return (
    <Link
      href="/"
      aria-label={t('home')}
      className={cn(
        'group inline-flex items-center',
        'focus-visible:ring-accent focus-visible:ring-offset-background rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        className
      )}
    >
      {(
        [
          ['dark', 'af-logo-dark'],
          ['light', 'af-logo-light']
        ] as const
      ).map(([tint, cls]) => (
        <Image
          key={tint}
          src={`/images/logo/al-fogher-logo-${tint}.png`}
          alt=""
          width={LOGO.w}
          height={LOGO.h}
          priority
          sizes="72px"
          className={cn(cls, 'block h-12 w-auto lg:h-14')}
        />
      ))}
    </Link>
  );
}
