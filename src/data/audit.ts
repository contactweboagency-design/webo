// Offre « audit gratuit » : textes dans src/content/pages/audit-gratuit.json (Pages CMS > « Offre : audit gratuit »).
import { auditGratuit } from './pages';

export const AUDIT_URL = '/audit-gratuit';
/** Date de fin (AAAA-MM-JJ) ou chaîne vide : pas de date affichée, popup sans limite. */
export const AUDIT_FIN: string = (auditGratuit.fin ?? '').trim();
export const AUDIT_POPUP: boolean = auditGratuit.popupActif !== false;

/** « 31 janvier 2027 » à partir de « 2027-01-31 ». */
export function dateLongue(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
