import { copierSignature, telecharger, toast } from './copier.js';

const $ = (s) => document.querySelector(s);
const html = $('#signature').innerHTML.trim();
const texte = $('#texte').content.textContent;
// Sur téléphone, la signature est réduite à l'écran seulement : la copie garde sa vraie taille.
const largeur = $('#signature').firstElementChild.offsetWidth, place = $('#signature').clientWidth;
if (largeur > place) $('#signature').style.zoom = place / largeur;

const essayer = (fn) => async () => { try { await fn(); } catch (e) { toast(e.message); } };

$('#copier').onclick = essayer(async () => { await copierSignature(html, texte); toast('Signature copiée, il reste à la coller'); });
$('#code').onclick = essayer(async () => { await navigator.clipboard.writeText(html); toast('Code HTML copié'); });
$('#fichier').onclick = () => telecharger(html, document.title);
