'use client';

import {useTranslations} from 'next-intl';
import {cn} from '@repo/ui';
import {Link} from '@/i18n/navigation';

/**
 * Lockup testuale del marchio (placeholder in attesa del logo vettoriale):
 * "Al Fogher" in serif italico + riga di servizio "PIAZZA ARMERINA · 1992".
 * Eredita il colore corrente (`text-current`) per adattarsi allo stato
 * trasparente/solido dell'Header.
 */
export function Logo({className}: {className?: string}) {
  const t = useTranslations('Header');

  return (
    <Link
      href="/"
      aria-label={t('home')}
      className={cn(
        'group inline-flex flex-col leading-none text-current',
        'focus-visible:ring-accent focus-visible:ring-offset-background rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        className
      )}
    >
      <span className="font-display text-[22px] italic lg:text-[28px]">Al Fogher</span>
      <span className="font-ui mt-1 text-[10px] font-medium uppercase tracking-[0.22em] opacity-70 lg:text-[11px]">
        Piazza Armerina · 1992
      </span>
    </Link>
  );
}
