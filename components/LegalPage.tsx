import type {ReactNode} from 'react';
import {Container, Heading, Section} from '@repo/ui';

/**
 * Impaginazione condivisa delle pagine legali (privacy policy, cookie policy).
 *
 * Componente SERVER e senza dati propri: riceve una struttura già risolta
 * dall'i18n. Le due pagine differiscono solo per il namespace dei testi, quindi
 * l'impaginazione sta qui una volta sola — se cambia il ritmo tipografico
 * cambia per entrambe, e non possono divergere.
 *
 * Gerarchia: h1 il titolo della pagina, h2 ogni sezione. Nient'altro, così non
 * si aprono salti di livello a seconda di quanti paragrafi ha una sezione.
 */

export interface LegalLink {
  label: string;
  href: string;
}

export interface LegalSection {
  heading: string;
  /** Paragrafi della sezione. */
  paragraphs?: readonly string[];
  /** Elenco puntato (diritti, tipi di dato, …). */
  list?: readonly string[];
  /** Rimandi esterni (informative di terzi, Garante). Sempre in nuova scheda. */
  links?: readonly LegalLink[];
}

export interface LegalPageProps {
  title: string;
  /** Riga "Ultimo aggiornamento: …". Obbligatoria per legge di fatto: un'informativa senza data non si può datare. */
  updated: string;
  intro?: string;
  sections: readonly LegalSection[];
  /**
   * Slot in fondo alla pagina. Serve alla cookie policy, che deve offrire il
   * modo di revocare il consenso e non solo raccontarlo: il bottone è un
   * componente client, e questa pagina resta server.
   */
  afterSections?: ReactNode;
}

const linkClass =
  'text-primary focus-visible:ring-accent rounded-sm font-medium underline underline-offset-2 outline-none focus-visible:ring-2';

export function LegalPage({title, updated, intro, sections, afterSections}: LegalPageProps) {
  return (
    // pt-20 = altezza dell'header fisso (stesso accorgimento di /menu e della 404).
    <main className="af-closure-pad pt-20">
      <Section spacing="lg">
        {/* width="sm": misura di lettura stretta. Un'informativa lunga su righe
            larghe non la legge nessuno, ed è un testo che deve essere leggibile
            per davvero, non solo presente. */}
        <Container width="sm">
          <Heading level={1} visualSize="xl">
            {title}
          </Heading>
          <p className="font-ui text-muted mt-4 text-sm">{updated}</p>
          {intro ? (
            <p className="font-body text-foreground/85 mt-8 text-lg leading-relaxed">{intro}</p>
          ) : null}

          <div className="mt-12 flex flex-col gap-10">
            {sections.map((section, index) => (
              <section key={index}>
                <Heading level={2} visualSize="md" className="text-foreground">
                  {section.heading}
                </Heading>

                {section.paragraphs?.map((paragraph, i) => (
                  <p
                    key={i}
                    className="font-body text-foreground/85 mt-4 text-base leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}

                {section.list != null && section.list.length > 0 ? (
                  <ul className="mt-4 flex list-none flex-col gap-2 p-0">
                    {section.list.map((item, i) => (
                      <li
                        key={i}
                        className="font-body text-foreground/85 border-secondary/40 border-l-2 pl-4 text-base leading-relaxed"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {section.links != null && section.links.length > 0 ? (
                  <ul className="mt-4 flex list-none flex-col gap-1.5 p-0">
                    {section.links.map((link, i) => (
                      <li key={i} className="font-body text-base">
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={linkClass}
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          {afterSections != null ? <div className="mt-12">{afterSections}</div> : null}
        </Container>
      </Section>
    </main>
  );
}
