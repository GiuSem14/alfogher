'use client';

import Image from 'next/image';
import {useLocale, useTranslations} from 'next-intl';
import {type RestaurantSectionId} from '@/ui';
import {Header as SharedHeader} from '@/ui/client';
import {Link, usePathname} from '@/i18n/navigation';
import {restaurantConfig} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';
import {Logo} from './Logo';
import {LanguageSwitcher} from './LanguageSwitcher';
import {useNavItems} from './use-nav-items';

/**
 * Adapter app-side dell'Header: fa il join i18n + config e monta il componente
 * condiviso `@repo/ui/client`. Confine dei pezzi che restano nell'app — logo,
 * voci di nav (config + i18n), etichette localizzate, selettori lingua, ancora
 * "Prenota", e il menu mobile "a pannello" (marchio + voci con separatori + CTA
 * e azioni in fondo). Il montaggio in `layout.tsx` resta invariato.
 */
export function Header() {
  const t = useTranslations('Header');
  const tCta = useTranslations('Cta');
  const tReservation = useTranslations('Reservation');
  const navItems = useNavItems();
  const pathname = usePathname();
  const locale = useLocale();

  const {identity, social} = restaurantConfig;
  const phone = reservationConfig.location.phone;

  // Trasparente solo sulla HOME, dove sotto c'è l'hero a tutto schermo. Sulle
  // pagine interne (es. /menu) l'header è sempre solido.
  const isHome = pathname === '/';

  const hrefOf = (id: RestaurantSectionId) =>
    restaurantConfig.sections.find((section) => section.id === id)?.href ?? '#';

  // La CTA "Prenota" è un'ancora della HOME: da una pagina interna deve
  // riportare alla home (un '#prenota' su /menu non esiste). Locale esplicito,
  // e niente slash prima dell'ancora: '/it/' non è il canonical, '/it#prenota'
  // è la home stessa — la stessa forma delle ancore della nav (/it#storia).
  const reserveHref = isHome ? hrefOf('reserve') : `/${locale}${hrefOf('reserve')}`;

  const instagramLink = (
    <a
      href={social.instagram}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('instagram')}
      className="text-foreground/80 hover:text-foreground focus-visible:ring-accent inline-flex items-center outline-none focus-visible:ring-2"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    </a>
  );

  return (
    <SharedHeader
      /* Classe-gancio per la barra della chiusura temporanea: in globals.css
         sposta l'header sotto la barra SOLO con html[data-closure='on'].
         Senza chiusura non fa niente. Vedi components/ClosureBar.tsx. */
      className="af-closure-shift"
      transparent={isHome}
      link={Link}
      logo={<Logo />}
      navItems={navItems}
      reserveCta={{href: reserveHref, label: tCta('reserve')}}
      labels={{openMenu: t('openMenu'), closeMenu: t('closeMenu'), mainNav: t('mainNav')}}
      languageSwitcher={<LanguageSwitcher />}
      /* ----- Menu mobile "a pannello" (chiaro con separatori) ----- */
      mobileMenuVariant="panel"
      mobileMenuBrand={
        // Logo scuro (fondo crema del menu). Contiene già "al Fogher · dal 1992".
        <Image
          src="/images/logo/al-fogher-logo-dark.png"
          // Senza `sizes` il browser scaricava la versione da 1080px per un
          // logo alto 56.
          sizes="72px"
          alt={identity.name}
          width={490}
          height={400}
          className="block h-14 w-auto"
        />
      }
      mobileMenuPrimaryCta={
        // "Prenota un tavolo": su home apre il form (intercept su #prenota), da
        // pagine interne riporta alla home. Bordeaux, pieno larghezza.
        <a
          href={reserveHref}
          className="bg-primary text-primary-foreground font-ui hover:bg-primary/90 focus-visible:ring-accent focus-visible:ring-offset-background flex min-h-[52px] w-full items-center justify-center rounded-full px-6 text-[13px] font-medium uppercase tracking-[0.12em] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          {tReservation('form.trigger')}
        </a>
      }
      mobileMenuFooter={
        // Riga azioni: telefono a sinistra, Instagram + lingua a destra.
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <a
            href={`tel:${phone.e164}`}
            className="font-ui text-foreground focus-visible:ring-accent inline-flex items-center gap-2 text-sm font-medium outline-none focus-visible:ring-2"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.5.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.5-1 1-1h3.4c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.5.1.4 0 .8-.2 1l-2.2 2.3z" />
            </svg>
            {phone.display}
          </a>
          <div className="flex items-center gap-4">
            {instagramLink}
            <LanguageSwitcher className="text-base" />
          </div>
        </div>
      }
    />
  );
}
