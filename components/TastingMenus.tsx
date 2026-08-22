import type {ReactNode} from 'react';

/*
 * Menù degustazione (proposte dello chef), mostrati SOPRA la carta nella pagina
 * /menu (iniettati nello slot `intro2` di MenuList, così condividono la gabbia
 * stretta). Componente SERVER, presentazionale e i18n-agnostico: il join
 * config (prezzo) + i18n (titoli, portate, note, varianti) lo fa la pagina e
 * passa qui i view-model già pronti.
 *
 * Ogni menù è un blocco "à prezzo fisso": titolo, prezzo, elenco delle portate
 * (senza prezzi singoli) e nota. Il Lunch ha due varianti a scelta, rese in due
 * colonne.
 */

export interface TastingMenuVariantVM {
  id: string;
  label: ReactNode;
  dishes: readonly ReactNode[];
}

export interface TastingMenuVM {
  id: string;
  title: ReactNode;
  /** Prezzo GIÀ formattato e completo — es. '75,00 € a persona'. */
  price: ReactNode;
  /** Nota del menù (es. 'Servito per l'insieme della tavola.'). */
  note?: ReactNode;
  /** Portate in ordine (menù a lista unica). */
  dishes?: readonly ReactNode[];
  /** Varianti a scelta (es. Lunch), ognuna con la sua lista. */
  variants?: readonly TastingMenuVariantVM[];
}

export interface TastingMenusProps {
  eyebrow: ReactNode;
  title: ReactNode;
  menus: readonly TastingMenuVM[];
  /**
   * Livello semantico del titolo "Le proposte dello chef". Default 3, perché il
   * blocco nasce dentro un menù titolato h2. In /menu, dove il titolo del menù è
   * l'h1 della pagina, va passato 2: i titoli dei singoli menù scalano di
   * conseguenza (livello + 1), così la gerarchia non salta un gradino.
   */
  headingLevel?: 2 | 3;
}

function DishList({dishes}: {dishes: readonly ReactNode[]}) {
  return (
    <ul className="mt-5 flex list-none flex-col gap-2.5 p-0">
      {dishes.map((dish, index) => (
        <li key={index} className="font-body text-foreground/85 text-[15px] leading-snug">
          {dish}
        </li>
      ))}
    </ul>
  );
}

export function TastingMenus({eyebrow, title, menus, headingLevel = 3}: TastingMenusProps) {
  const SectionHeading = `h${headingLevel}` as 'h2' | 'h3';
  const MenuHeading = `h${headingLevel + 1}` as 'h3' | 'h4';

  return (
    <section aria-label={typeof title === 'string' ? title : undefined}>
      <div className="text-center">
        <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
          {eyebrow}
        </p>
        <SectionHeading className="font-display text-foreground mt-3 text-2xl font-medium sm:text-3xl">
          {title}
        </SectionHeading>
        <span className="bg-secondary mx-auto mt-5 block h-px w-12" aria-hidden="true" />
      </div>

      <div className="mt-10 flex flex-col gap-8">
        {menus.map((menu) => (
          <article
            key={menu.id}
            className="ring-primary/15 bg-secondary/5 rounded-sm px-6 py-8 text-center ring-1 sm:px-10"
          >
            <MenuHeading className="font-display text-foreground text-2xl font-medium sm:text-[28px]">
              {menu.title}
            </MenuHeading>
            <p className="font-ui text-foreground/70 mt-1 text-sm font-medium tabular-nums">
              {menu.price}
            </p>

            {menu.dishes != null ? <DishList dishes={menu.dishes} /> : null}

            {menu.variants != null ? (
              <div className="mt-6 grid gap-8 sm:grid-cols-2 sm:gap-10">
                {menu.variants.map((variant) => (
                  <div key={variant.id}>
                    <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.2em]">
                      {variant.label}
                    </p>
                    <DishList dishes={variant.dishes} />
                  </div>
                ))}
              </div>
            ) : null}

            {menu.note != null ? (
              <p className="font-body text-muted mt-6 text-xs italic leading-relaxed">{menu.note}</p>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
