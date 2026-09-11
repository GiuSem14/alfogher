import type {Metadata} from 'next';
import {use} from 'react';
import {notFound} from 'next/navigation';
import {hasLocale, useTranslations} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {LegalPage, type LegalSection} from '@/components/LegalPage';
import {buildLegalMetadata} from '@/lib/seo';

/*
 * Informativa privacy (art. 13 GDPR).
 *
 * Il testo vive interamente nell'i18n (namespace `Privacy`), come ogni altro
 * testo del sito: qui c'è solo il montaggio. È una scelta che conta più del
 * solito su questa pagina — un'informativa va riletta e corretta da chi ha
 * responsabilità legale, e deve poterlo fare senza aprire un file .tsx.
 *
 * ⛔ QUANDO CAMBIANO I CAMPI DEL MODULO DI PRENOTAZIONE, QUESTO DOCUMENTO VA
 * RILETTO PER INTERO.
 *
 * I campi non stanno solo nell'elenco puntato di `sections[1].list`: sono
 * nominati anche in prosa, dentro frasi che parlano d'altro —
 * `sections[3].paragraphs[2]` dice quali servono davvero, e
 * `sections[4].paragraphs[2]` distingue ciò che arriva dal modulo da ciò che
 * arriva da WhatsApp. Un grep sugli elenchi non le trova.
 *
 * È successo aggiungendo il Telefono: gli elenchi erano stati corretti subito,
 * ma una frase continuava a dire che il numero "non lo chiede il modulo" —
 * vera fino al giorno prima. In un'informativa una frase invecchiata così non
 * è un refuso: è una dichiarazione sbagliata su un trattamento di dati.
 *
 * Vale per ENTRAMBE le lingue: it.json ed en.json vanno riletti tutti e due.
 */

// Pre-genera /it/privacy e /en/privacy come statiche.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  return buildLegalMetadata({locale, path: '/privacy', key: 'privacy'});
}

export default function PrivacyPage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = use(params);
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const t = useTranslations('Privacy');

  return (
    <LegalPage
      title={t('title')}
      updated={t('updated')}
      intro={t('intro')}
      sections={t.raw('sections') as LegalSection[]}
    />
  );
}
