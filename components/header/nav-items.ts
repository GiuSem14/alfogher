/**
 * Voci di navigazione principali del sito.
 * `key` corrisponde alla chiave di traduzione nel namespace "Nav"; `href` punta
 * per ora alle sezioni della home (ancore). Quando le sezioni/pagine reali
 * esisteranno, basterà aggiornare qui gli href.
 */
export interface NavItem {
  key: 'menu' | 'story' | 'wines' | 'events' | 'contact';
  href: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {key: 'menu', href: '#menu'},
  {key: 'story', href: '#storia'},
  {key: 'wines', href: '#cantina'},
  {key: 'events', href: '#eventi'},
  {key: 'contact', href: '#contatti'}
];
