import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';

// Middleware di next-intl: gestisce il rilevamento del locale e i redirect
// verso l'URL con prefisso di lingua corretto.
export default createMiddleware(routing);

export const config = {
  // Esegue su tutti i percorsi tranne API, asset interni di Next e file statici.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
