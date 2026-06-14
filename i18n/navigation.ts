import {createNavigation} from 'next-intl/navigation';
import {routing} from './routing';

/**
 * API di navigazione consapevoli del locale (da usare al posto di quelle di
 * next/navigation e next/link): mantengono automaticamente il prefisso di lingua.
 */
export const {Link, redirect, usePathname, useRouter, getPathname} = createNavigation(routing);
