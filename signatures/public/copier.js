// Copie d'une signature avec sa mise en forme, et petits outils communs à l'admin et à la page d'installation.
export function toast(texte) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = texte; t.setAttribute('role', 'status');
  document.body.append(t);
  setTimeout(() => t.remove(), 3500);
}
/** Met la signature dans le presse-papiers, prête à être collée dans une messagerie. */
export async function copierSignature(html, texte) {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([texte], { type: 'text/plain' }) })]);
  } catch {
    // Navigateur ancien ou accès refusé : on intercepte une copie classique.
    const poser = (e) => { e.preventDefault(); e.clipboardData.setData('text/html', html); e.clipboardData.setData('text/plain', texte); };
    document.addEventListener('copy', poser, { once: true });
    const ok = document.execCommand('copy');
    document.removeEventListener('copy', poser);
    if (!ok) throw new Error('La copie est bloquée par ce navigateur. Sélectionne la signature à la souris, puis copie-la.');
  }
}
function enregistrerFichier(contenu, type, nom, extension) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([contenu], { type }));
  a.download = `${nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'signature'}.${extension}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export const telechargerJson = (donnees, nom) => enregistrerFichier(JSON.stringify(donnees), 'application/json', nom, 'json');
export function telecharger(html, nom) {
  const page = `<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8"><title>${nom}</title></head><body>${html}</body></html>`;
  enregistrerFichier(page, 'text/html', nom, 'htm');
}
