import {use} from 'react';
import {setRequestLocale} from 'next-intl/server';
import {Container, Heading, Section} from '@repo/ui';
import {Hero} from '@/components/hero/Hero';

// Ancore delle future sezioni: placeholder per far funzionare i link dell'Header
// e dell'Hero e per dare scroll alla pagina. Verranno sostituite dalle sezioni reali.
const PLACEHOLDER_SECTIONS = [
  {id: 'storia', label: 'Storia'},
  {id: 'menu', label: 'Menù'},
  {id: 'cantina', label: 'Cantina'},
  {id: 'eventi', label: 'Eventi'},
  {id: 'contatti', label: 'Contatti'},
  {id: 'prenota', label: 'Prenota'}
] as const;

export default function HomePage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = use(params);
  setRequestLocale(locale);

  return (
    <main>
      <Hero />

      {/* Sezioni segnaposto (in costruzione): servono solo come bersaglio delle
          ancore di navigazione finché non saranno realizzate quelle reali. */}
      {PLACEHOLDER_SECTIONS.map((section) => (
        <Section key={section.id} id={section.id} spacing="lg" className="scroll-mt-20">
          <Container width="md">
            <Heading level={2} className="text-muted">
              {section.label}
            </Heading>
            <p className="font-body text-muted mt-3">Sezione in costruzione.</p>
          </Container>
        </Section>
      ))}
    </main>
  );
}
