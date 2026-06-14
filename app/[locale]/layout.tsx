import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {ThemeProvider} from '@/components/ThemeProvider';
import {ThemeSwitcher} from '@/components/ThemeSwitcher';
import '../globals.css';

// Pre-genera le pagine statiche per ogni locale supportato.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

// Metadata SEO di base, localizzati. Verranno arricchiti (Open Graph, dati
// strutturati Restaurant, ecc.) nelle fasi successive.
export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Metadata'});

  return {
    title: {
      default: t('title'),
      template: `%s · ${t('title')}`
    },
    description: t('description')
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;

  // Locale non supportato → 404.
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Abilita il rendering statico delle pagine localizzate.
  setRequestLocale(locale);

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="bg-background text-foreground font-body antialiased">
        <NextIntlClientProvider>
          <ThemeProvider>
            {children}
            <ThemeSwitcher />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
