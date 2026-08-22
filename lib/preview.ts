/**
 * `true` solo nei deploy di ANTEPRIMA su Vercel (branch diversi da produzione).
 *
 * Legge `VERCEL_ENV`, che Vercel valorizza da sé: 'production' | 'preview' |
 * 'development'. Quindi:
 *  - deploy di produzione → false (il banner non deve MAI apparire al pubblico);
 *  - deploy di preview     → true;
 *  - `next dev` in locale  → false (variabile assente).
 *
 * ⚠️ Variabile SERVER-ONLY: non è `NEXT_PUBLIC_*`, quindi non esiste nel bundle
 * client. Va letta in un componente server e passata giù come prop (vedi
 * layout.tsx → Header). Leggerla da un client component darebbe sempre false.
 *
 * Il valore è calcolato al BUILD: ogni deploy ha il suo, coerente per tutte le
 * pagine statiche.
 */
export const isPreview = process.env.VERCEL_ENV === 'preview';

/**
 * `true` solo nei deploy di PRODUZIONE su Vercel. Complementare a `isPreview`,
 * e non il suo contrario: un `next build` in locale non è né l'uno né l'altro.
 *
 * Discrimina l'indicizzazione (vedi lib/seo.ts e app/robots.ts): la produzione
 * è indicizzabile, anteprime e build locali no.
 *
 * ⚠️ Server-only come `isPreview`, per lo stesso motivo. Vive qui — modulo senza
 * dipendenze — anche perché lo legge il middleware, che gira su runtime edge.
 */
export const isProductionDeploy = process.env.VERCEL_ENV === 'production';
