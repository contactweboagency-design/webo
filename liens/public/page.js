// Compte les ouvertures et les clics. Ni cookie, ni identifiant, ni service tiers.
const envoyer = (quoi, cle) => navigator.sendBeacon('/api/mesure', JSON.stringify({
  page: location.pathname, quoi, cle, ref: document.referrer, utm: new URLSearchParams(location.search).get('utm_source') || '',
}));
envoyer('vue');
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-c]');
  if (a) envoyer('clic', a.dataset.c);
});
