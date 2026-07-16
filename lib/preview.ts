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
