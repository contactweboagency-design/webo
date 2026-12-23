// Textes des pages fixes, modifiables dans Pages CMS (menu « Pages »).
import { fichier } from './contenu';
import accueilJson from '../content/pages/accueil.json';
import aProposJson from '../content/pages/a-propos.json';
import contactJson from '../content/pages/contact.json';
import projetsJson from '../content/pages/projets.json';
import laboJson from '../content/pages/labo.json';
import journalJson from '../content/pages/journal.json';
import mentionsJson from '../content/pages/mentions-legales.json';
import piedJson from '../content/pages/pied-de-page.json';
import auditJson from '../content/pages/audit-gratuit.json';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Page = any;
const lire = (m: unknown): Page => fichier<Page>(m) ?? {};

export const accueil = lire(accueilJson);
export const aPropos = lire(aProposJson);
export const contact = lire(contactJson);
export const pageProjets = lire(projetsJson);
export const pageLabo = lire(laboJson);
export const pageJournal = lire(journalJson);
export const mentions = lire(mentionsJson);
export const pied = lire(piedJson);
export const auditGratuit = lire(auditJson);
