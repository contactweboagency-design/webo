export interface Offre {
  slug: string;
  pole: string;
  nomCourt: string;
  seoTitle: string;
  description: string;
  titre: string;
  chapo: string;
  pourQui: string;
  piliers: { titre: string; texte: string }[];
  etapes: string[];
  livrables: string[];
  projets: string[];
  faq: { q: string; r: string }[];
  fond: string;
  /** Visuel d'en-tête (composant ServiceVisuel) et son fond, choisi pour contraster avec `fond`. */
  visuel: { type: 'site' | 'seo' | 'reseaux' | 'emailing' | 'images' | 'app' | 'charte'; fond: string };
  /** Situations dans lesquelles le visiteur se reconnaît. */
  constats: string[];
  /** Résultats réels d'un client, avec leur source. */
  preuve?: { titre: string; texte: string; chiffres: { valeur: string; label: string }[]; source: string; lien: string };
  /** Extrait mot pour mot d'un avis Google (auteur = champ `auteur` de data/avis.ts). */
  avis?: { auteur: string; extrait: string };
  /** Forfait mensuel après la mise en ligne. */
  /** Défilé des logos des réseaux sous l'en-tête. */
  logos?: boolean;
  /** Défilé des outils, avant les formules. */
  outils?: boolean | 'seo';
  /** Engagements affichés en pastilles. */
  engagements?: { titre: string; texte: string }[];
  /** Défilé des sites réalisés sous l'en-tête (remplace la section Exemples). */
  sitesDefile?: boolean;
  /** Concepts du Labo à montrer en plus des exemples (slugs de data/labo.ts). */
  labo?: string[];
  /** Titre et texte de la section Labo. */
  laboTitre?: string;
  laboTexte?: string;
  /** Délai indicatif, affiché sous les étapes. */
  delai?: string;
  /** Formules à prix de départ (HT). */
  formules?: { nom: string; prix: string; pour: string; inclus: string[]; reco?: boolean; periode?: string; fixe?: boolean }[];
  /** Prestations à l'unité et note sous les formules. */
  aLaCarte?: { titre: string; prix: string }[];
  formulesNote?: string;
  /** Lien affiché après la note des formules. */
  formulesLien?: { texte: string; href: string };
  forfait?: { titre: string; prix: string; periode: string; intro: string; inclus: string[]; horsForfait: string };
  tarifs?: {
    intro: string;
    grilles: { titre: string; sousTitre: string; lignes: { duree: string; detail?: string; prix: string; reco?: boolean }[]; inclus: string }[];
    montage?: { titre: string; prix: string }[];
    options: { titre: string; detail: string; prix: string }[];
    note: string;
  };
}

export const offres: Offre[] = [
  {
    slug: 'site-wordpress',
    pole: 'Site web',
    nomCourt: 'Site web',
    seoTitle: 'Création de site internet à Strasbourg, WordPress ou sur mesure | Webo',
    description:
      'Création ou refonte de site vitrine à Strasbourg et partout en France : un site rapide, rassurant, optimisé SEO et facile à gérer, pensé pour transformer les visites en demandes.',
    titre: 'Un site qui donne envie de vous choisir.',
    chapo: "Pas juste un « beau site » : un site qui rassure, explique clairement votre offre et transforme les visiteurs en appels, en devis ou en réservations.",
    pourQui: 'Indépendants, thérapeutes, campings, hébergements et petites entreprises qui veulent un site clair, rapide et simple à mettre à jour.',
    piliers: [
      { titre: 'Un design qui met en confiance', texte: "Une mise en page claire, vos vraies photos, une navigation fluide sur mobile. On trouve l'info en deux clics." },
      { titre: 'Une base prête pour Google', texte: 'Arborescence logique, URL propres, balises et titres travaillés sur vos mots-clés, site rapide et sécurisé.' },
      { titre: 'Des contenus qui font agir', texte: 'Avis, réalisations, chiffres, photos et vidéos : les preuves au bon endroit, et des boutons de contact ou de réservation bien visibles.' },
    ],
    etapes: ['Appel de 30 min pour cadrer le besoin', 'Arborescence et maquette validées ensemble', 'Développement, contenus et SEO de base', 'Mise en ligne et prise en main du back-office'],
    livrables: ['Maquette Figma', 'Site responsive (WordPress ou sur mesure)', 'SEO technique de base', 'Formation et tutoriel pour la mise à jour', 'Hébergement et nom de domaine gérés', 'Un site qui vous appartient'],
    projets: ['camping-audinac', 'les-chemins-de-l-equilibre', 'aero-osteo'],
    faq: [
      { q: 'WordPress ou sur mesure ?', r: 'WordPress quand vous voulez tout modifier vous-même. Un site sur mesure quand la vitesse et le design priment. On en parle à l\'appel, selon votre usage.' },
      { q: 'Je pourrai le modifier seul ?', r: 'Oui. Le back-office est pensé pour une équipe non technique, et je vous forme à la livraison, sur WordPress ou sur l\'outil choisi, avec un tutoriel à garder sous la main.' },
      { q: 'À qui appartient le site ?', r: 'À vous. Je le crée et je le gère, mais il reste votre propriété : vous avez la main dessus et vous pouvez le modifier quand vous voulez.' },
      { q: 'Et si je veux changer de prestataire ?', r: 'Aucun problème. Je vous remets le site clés en main et je fais le nécessaire pour que vous le récupériez, ou pour qu\'une autre agence le reprenne. Pas de site supprimé ni de chantage : seuls des frais de transfert s\'appliquent.' },
      { q: 'Qui s\'occupe de l\'hébergement et du nom de domaine ?', r: 'Moi. L\'hébergement, le nom de domaine et la maintenance sont compris dans un forfait de 95 € HT par mois. Je renouvelle votre nom de domaine chaque année, vous n\'avez pas à y penser.' },
      { q: 'Vous faites aussi les photos ?', r: 'Oui, c’est même ce qui fait la différence. Photo, vidéo et drone sont faits par moi, pour le site.' },
      { q: 'Combien coûte un site ?', r: 'À partir de 790 € HT pour un site d\'une page, 1 490 € HT pour un site vitrine jusqu\'à 5 pages et 2 490 € HT pour un site sur mesure. Après l\'appel de 30 min, vous recevez un devis détaillé, sans surprise.' },
      { q: 'J\'ai déjà un site : on repart de zéro ?', r: 'Pas forcément. Je regarde d\'abord ce qui fonctionne, surtout les pages qui ramènent du trafic Google, pour ne rien perdre pendant la refonte.' },
      { q: 'Combien de temps pour créer un site ?', r: 'Deux semaines en moyenne, et c\'est plutôt une fourchette haute. Le délai dépend surtout de la validation des pages et des textes : plus on avance vite ensemble, plus le site est en ligne tôt.' },
      { q: 'Et après la mise en ligne ?', r: 'Le forfait à 95 € HT par mois couvre l\'hébergement, le nom de domaine, les mises à jour et les petites modifications de textes ou d\'ergonomie. Les gros changements, comme une nouvelle page ou des contenus à retravailler, font l\'objet d\'un devis.' },
    ],
    outils: true,
    sitesDefile: true,
    visuel: { type: 'site', fond: 'var(--encre)' },
    constats: [
      'Votre site date et vous n\'osez plus l\'envoyer à vos clients.',
      'Les visiteurs ne trouvent pas vos tarifs, vos horaires ou le bouton pour réserver.',
      'Il est lent ou mal affiché sur téléphone.',
      'Vous dépendez de quelqu\'un pour changer une simple phrase.',
    ],
    preuve: {
      titre: "Le camping d'Audinac, après la refonte",
      texte: "Nouveau site en ligne depuis septembre 2025, pensé pour la réservation et pour Google dès la conception.",
      chiffres: [
        { valeur: '18 400', label: 'clics depuis Google de janvier à septembre 2026' },
        { valeur: '+58 %', label: "de clics sur l'été 2026 par rapport à l'été 2025" },
        { valeur: '9,7', label: 'de position moyenne sur Google, contre 16 en 2025' },
      ],
      source: 'Source : Google Search Console, janvier à septembre 2026.',
      lien: '/projets/camping-audinac',
    },
    avis: { auteur: "Camping Parc d'Audinac les Bains", extrait: 'Il a parfaitement compris nos besoins et a su les traduire en un site moderne, fluide et adapté à nos clients.' },
    formules: [
      { nom: 'Essentiel', prix: '790 €', pour: 'Un site d’une page pour être trouvé et contacté.', inclus: ['Présentation, services, avis, contact', 'Adapté au mobile', 'SEO de base', 'Formation et tutoriel'] },
      { nom: 'Vitrine', prix: '1 490 €', pour: 'Le site complet d’une TPE ou d’un indépendant.', inclus: ['Jusqu’à 5 pages', 'Maquette validée ensemble', 'SEO de base sur vos mots-clés', 'Formation et tutoriel'], reco: true },
      { nom: 'Sur mesure', prix: '2 490 €', pour: 'Quand le site doit faire plus que présenter.', inclus: ['Réservation ou prise de rendez-vous', 'Blog, plusieurs langues', 'Pages et fonctions selon le projet', 'Formation et tutoriel'] },
    ],
    delai: 'Deux semaines en moyenne, selon la rapidité de validation des pages et des textes.',
    forfait: {
      titre: 'Hébergement et maintenance',
      prix: '95 €',
      periode: 'HT par mois',
      intro: 'Une fois le site en ligne, un seul forfait couvre tout ce qui le fait tourner. Vous ne gérez ni serveur, ni renouvellement, ni mises à jour.',
      inclus: [
        'Hébergement du site',
        'Nom de domaine, renouvelé chaque année',
        'Mises à jour du site et des extensions',
        'Petites modifications de textes ou d’ergonomie',
      ],
      horsForfait: 'Les plus gros changements, comme l’ajout d’une page ou des contenus à retravailler, font l’objet d’un devis à part.',
    },
    fond: 'var(--sig)',
  },
  {
    slug: 'services-audit-seo',
    pole: 'SEO',
    nomCourt: 'Audit SEO',
    seoTitle: 'Audit SEO complet : les freins à votre visibilité sur Google | Webo',
    description:
      'Audit SEO technique, contenu et popularité : un diagnostic clair de ce qui bloque votre site sur Google, et un plan d’action priorisé.',
    titre: 'Savoir ce qui vous bloque sur Google.',
    chapo: "Un audit SEO dresse un diagnostic précis : ce qui marche, ce qui vous empêche de remonter, et quoi corriger d'abord. Sans audit, on agit à l'aveugle.",
    pourQui: "Sites qui n'apparaissent pas sur Google, qui ont perdu du trafic, ou avant une refonte pour ne rien casser.",
    piliers: [
      { titre: 'Technique', texte: 'Indexation, vitesse, structure, mobile, erreurs 404 : tout ce qui gêne Google pour explorer vos pages.' },
      { titre: 'Contenu', texte: 'Balises title et meta, structure des titres, mots-clés, doublons : la pertinence de ce que vous proposez.' },
      { titre: 'Popularité', texte: 'Liens entrants, autorité, concurrents : votre poids sur le web face aux autres.' },
    ],
    etapes: ['Échange sur votre contexte et vos objectifs', 'Analyse avec outils SEO et vérification à la main', 'Rapport avec forces, faiblesses et actions priorisées', 'Présentation du rapport et questions'],
    livrables: ['Rapport d’audit', 'Plan d’action priorisé', 'Liste des mots-clés à viser', 'Échange de restitution'],
    projets: ['camping-audinac'],
    faq: [
      { q: 'Combien coûte un audit ?', r: '290 € HT pour un audit express (les 10 priorités), 590 € HT pour un audit complet avec rapport et plan d\'action. Le suivi mensuel commence à 290 € HT par mois.' },
      { q: 'Combien de temps pour un audit ?', r: 'Comptez une à deux semaines selon la taille du site.' },
      { q: 'Vous corrigez aussi ?', r: 'Oui si vous le souhaitez : je peux appliquer les corrections ou accompagner la personne qui gère votre site.' },
      { q: 'Il faut me donner des accès ?', r: 'Idéalement un accès en lecture à Google Search Console et à vos statistiques. Sans eux, l\'audit reste possible, mais moins précis.' },
      { q: 'Mon site est sur Wix, Shopify ou WordPress, ça change quelque chose ?', r: 'L\'audit fonctionne sur tous les outils. Les recommandations sont adaptées à ce que votre outil permet de modifier.' },
      { q: 'Au bout de combien de temps on voit des résultats ?', r: 'Les corrections techniques peuvent jouer en quelques semaines. Pour les contenus et la popularité, comptez plutôt plusieurs mois : le SEO se construit dans la durée.' },
    ],
    outils: 'seo',
    formules: [
      { nom: 'Audit express', prix: '290 €', fixe: true, pour: 'Savoir vite par où commencer.', inclus: ['Les 10 priorités de votre site', 'Échange de 30 min pour les expliquer', 'Actions simples à appliquer'] },
      { nom: 'Audit complet', prix: '590 €', fixe: true, pour: 'Le diagnostic détaillé avant d’agir.', inclus: ['Technique, contenu et popularité', 'Rapport complet', 'Plan d’action priorisé', 'Mots-clés à viser', 'Échange de restitution'], reco: true },
      { nom: 'Suivi mensuel', prix: '290 €', periode: 'HT / mois', pour: 'Corriger, publier et mesurer, chaque mois.', inclus: ['Corrections sur le site', 'Contenus optimisés', 'Bilan mensuel chiffré'] },
    ],
    formulesNote: 'Tous les tarifs sont HT. Le suivi mensuel est ajusté selon la taille du site et le volume de contenus.',
    engagements: [
      { titre: 'Pas de promesse de 1re place', texte: 'Personne ne peut la garantir. Je m’engage sur la méthode et je vous montre les chiffres.' },
      { titre: 'Pas de techniques risquées', texte: 'Ni liens achetés, ni contenus copiés : rien qui puisse vous valoir une pénalité de Google.' },
      { titre: 'Un rapport clair', texte: 'En français, sans jargon, avec des actions concrètes et classées par priorité.' },
      { titre: 'Vos accès restent à vous', texte: 'Search Console, Analytics, fiche Google : tout reste à votre nom.' },
    ],
    visuel: { type: 'seo', fond: 'var(--papier)' },
    constats: [
      'Vos concurrents sortent avant vous sur Google, même sur votre ville.',
      'Votre trafic a baissé sans que vous sachiez pourquoi.',
      'Vous préparez une refonte et vous avez peur de perdre vos positions.',
      'On vous a déjà vendu « du SEO » sans résultat visible.',
    ],
    preuve: {
      titre: "Le camping d'Audinac sur Google",
      texte: 'SEO pensé dès la refonte du site, puis suivi et articles de blog sur les recherches des campeurs.',
      chiffres: [
        { valeur: '× 2,5', label: 'de trafic SEO estimé entre septembre 2025 et novembre 2026' },
        { valeur: '204', label: 'mots-clés dans le top 10 de Google' },
        { valeur: '522 000', label: 'apparitions dans les résultats Google de janvier à septembre 2026' },
      ],
      source: 'Sources : Ranxplorer (novembre 2026) et Google Search Console (janv.–sept. 2026).',
      lien: '/projets/camping-audinac',
    },
    avis: { auteur: "Camping Parc d'Audinac les Bains", extrait: 'Sa réactivité et son souci du détail ont été très appréciables tout au long du projet.' },
    fond: 'var(--vert)',
  },
  {
    slug: 'agence-social-media-a-strasbourg',
    pole: 'Réseaux et mailing',
    nomCourt: 'Réseaux sociaux',
    seoTitle: 'Gestion des réseaux sociaux à Strasbourg : stratégie et contenus | Webo',
    description:
      'Stratégie, création de contenus et gestion de vos réseaux sociaux pour TPE, indépendants, campings et thérapeutes, à Strasbourg et partout en France.',
    titre: 'Des réseaux qui ne sont plus une corvée.',
    chapo: 'Une ligne éditoriale claire, des contenus faits pour chaque réseau, un calendrier tenu. Vous restez visible sans y passer vos soirées.',
    pourQui: 'Entreprises locales, indépendants, thérapeutes, restaurants, campings et hébergements qui postent « quand ils ont le temps ».',
    piliers: [
      { titre: 'Stratégie', texte: 'Objectifs, cibles, réseaux qui comptent vraiment pour vous, ton et rubriques récurrentes.' },
      { titre: 'Contenus', texte: 'Photos, vidéos courtes, carrousels, textes et accroches, faits par moi et dans votre identité.' },
      { titre: 'Validation et suivi', texte: 'Un tableau Airtable partagé : vous y validez chaque post, demandez des modifications et suivez la programmation. Puis lecture des chiffres pour ajuster.' },
    ],
    etapes: [
      'Échange sur vos objectifs, vos besoins et le fonctionnement de votre entreprise',
      'Mise en place de la stratégie',
      'Présentation de la stratégie de contenu',
      'Validation des posts et des modifications sur un tableau Airtable partagé',
      'Programmation, suivi de l’avancement et bilan',
    ],
    livrables: ['Stratégie et ligne éditoriale', 'Présentation de la stratégie de contenu', 'Tableau Airtable pour valider et suivre vos posts', 'Contenus prêts à publier', 'Bilan chiffré'],
    projets: ['camping-audinac', 'rotary-strasbourg-kleber', 'iscom-strasbourg'],
    faq: [
      { q: 'Combien ça coûte ?', r: 'De 390 à 1 290 € HT par mois selon le nombre de réseaux et de contenus, ou à l\'unité dès 40 € HT le post. La stratégie de départ est offerte avec un engagement de 6 mois.' },
      { q: 'Quels réseaux ?', r: 'Instagram, Facebook et LinkedIn le plus souvent. TikTok si votre public y est.' },
      { q: 'Je dois fournir les photos ?', r: 'Non, je viens les faire. C’est l’avantage d’avoir le photographe et le community manager dans la même personne. La formule Complet inclut une séance par mois ; sinon, les tournages photo et vidéo s’ajoutent aux tarifs de la page photo-vidéo.' },
      { q: 'Je valide avant publication ?', r: 'Oui. Tous les posts arrivent dans un tableau Airtable partagé : vous les validez, demandez une modification si besoin, et vous voyez ce qui est programmé et quand. Rien ne part sans votre accord.' },
      { q: 'Vous répondez aux commentaires et aux messages ?', r: 'On le définit ensemble. Souvent, je m\'occupe de la modération et je vous transmets les demandes de clients pour que vous gardiez le lien direct.' },
    ],
    formules: [
      { nom: 'Présence', prix: '390 €', periode: 'HT / mois', fixe: true, pour: 'Rester visible sur votre réseau principal.', inclus: ['1 réseau', '8 posts par mois', 'Validation sur Airtable', 'Bilan mensuel'] },
      { nom: 'Régulier', prix: '690 €', periode: 'HT / mois', fixe: true, pour: 'Publier toutes les semaines, avec de la vidéo.', inclus: ['2 réseaux', '12 posts et 4 reels par mois', 'Validation sur Airtable', 'Bilan mensuel'], reco: true },
      { nom: 'Complet', prix: '1 290 €', periode: 'HT / mois', fixe: true, pour: 'Toute votre com réseaux, images comprises.', inclus: ['3 réseaux', '16 posts, 8 reels et stories', 'Une séance photo ou vidéo par mois', 'Validation sur Airtable', 'Bilan mensuel'] },
    ],
    aLaCarte: [
      { titre: 'Post (visuel et texte)', prix: '40 € HT' },
      { titre: 'Carrousel', prix: '70 € HT' },
      { titre: 'Reel monté', prix: '60 – 120 € HT' },
      { titre: 'Stratégie de départ', prix: '290 € HT' },
      { titre: 'Tournage photo ou vidéo', prix: 'Dès 90 € HT' },
    ],
    formulesNote: 'La stratégie de départ est offerte avec un engagement de 6 mois. Besoin de plus d’images ? Tournages photo et vidéo en supplément, aux tarifs de la page photo-vidéo. Tous les tarifs sont HT.',
    formulesLien: { texte: 'Voir les tarifs photo et vidéo →', href: '/photo-video-drone#tarifs' },
    logos: true,
    visuel: { type: 'reseaux', fond: 'var(--vert)' },
    constats: [
      'Vous postez par à-coups, quand vous avez un moment.',
      'Vos photos ne rendent pas justice à votre lieu ou à votre travail.',
      'Vous ne savez pas quoi dire ni sur quel réseau.',
      'Vous avez des abonnés, mais peu de messages ou de demandes.',
    ],
    avis: { auteur: 'Esteban Brunet', extrait: 'Luc est très organisé, disponible et est un véritable expert dans son domaine.' },
    fond: 'var(--bleu)',
  },
  {
    slug: 'campagne-emailing-pour-pme-et-independants',
    pole: 'Réseaux et mailing',
    nomCourt: 'Emailing',
    seoTitle: 'Campagne emailing pour PME et indépendants | Webo',
    description:
      'Campagnes emailing clé en main : stratégie, rédaction, design et envoi pour relancer vos contacts et fidéliser vos clients. Analyse des résultats incluse.',
    titre: 'Votre fichier clients, enfin utile.',
    chapo: 'Anciens clients, prospects, inscrits à la newsletter : des emails courts et clairs qui ramènent des rendez-vous, des ventes et des réservations.',
    pourQui: "Entreprises et indépendants qui ont une base de contacts mais n'en font rien, ou presque.",
    piliers: [
      { titre: 'Stratégie et ciblage', texte: 'Un objectif par campagne, la bonne cible, la bonne place dans le parcours client : envoi ponctuel, séquence ou automatisation.' },
      { titre: 'Design et rédaction', texte: 'Objet, pré-header, texte, visuels et bouton : un email lisible sur mobile, dans votre charte.' },
      { titre: 'Envoi et analyse', texte: 'Programmation, puis ouvertures, clics, désabonnements et conversions pour améliorer le prochain envoi.' },
    ],
    etapes: ['Objectif et cible de la campagne', 'Nettoyage et segmentation de la liste', 'Rédaction et design', 'Envoi et bilan'],
    livrables: ['Modèle d’email réutilisable', 'Campagne rédigée et programmée', 'Bilan des résultats'],
    projets: ['camping-audinac'],
    faq: [
      { q: 'Quel outil ?', r: 'Celui que vous avez déjà si possible (Brevo, Mailchimp…). Sinon je vous conseille le plus simple pour vous.' },
      { q: 'Et le RGPD ?', r: 'On n’écrit qu’aux contacts qui l’ont accepté, avec un lien de désinscription dans chaque email.' },
      { q: 'À quelle fréquence envoyer ?', r: 'Mieux vaut un email utile par mois qu\'un email vide par semaine. On cale le rythme sur votre actualité : saisons, nouveautés, événements.' },
      { q: 'Je n\'ai presque pas de contacts, ça vaut le coup ?', r: 'On peut commencer par construire la liste : formulaire sur votre site, inscription en boutique ou après une réservation. Les premiers envois suivent.' },
      { q: 'Vous pouvez automatiser des emails ?', r: 'Oui : bienvenue après une inscription, rappel avant un séjour, demande d\'avis après une prestation. Une fois en place, ils partent tout seuls.' },
    ],
    visuel: { type: 'emailing', fond: 'var(--encre)' },
    constats: [
      'Vous avez des centaines de contacts clients qui dorment dans un fichier.',
      'Votre newsletter part une fois par an, quand elle part.',
      'Vos emails finissent en spam ou ne sont pas ouverts.',
      'Vous aimeriez relancer vos anciens clients sans passer pour un vendeur.',
    ],
    avis: { auteur: 'Esteban Brunet', extrait: "Je recommande à 100% l'agence Webo pour vos projets de communication !" },
    fond: 'var(--eclat)',
  },
  {
    slug: 'photo-video-drone',
    pole: 'Photo, vidéo, drone',
    nomCourt: 'Photo, vidéo, drone',
    seoTitle: 'Photographe, vidéaste et drone à Strasbourg pour les pros | Webo',
    description:
      'Photo, vidéo et prises de vue drone pour entreprises, campings, hébergements et indépendants : des images pensées pour votre site, vos réseaux et votre fiche Google.',
    titre: 'Les images qui font vivre votre com.',
    chapo: 'Photos, vidéos et vues drone pensées dès la prise de vue pour votre site, vos réseaux et votre fiche Google. Basé à Strasbourg, je me déplace partout en France.',
    pourQui: 'PME, indépendants, thérapeutes, restaurants, campings, hébergements et événements qui veulent des visuels qui leur ressemblent.',
    piliers: [
      { titre: 'Comprendre votre activité', texte: "Un échange pour savoir qui sont vos clients et l'image que vous voulez renvoyer, puis un style photo cohérent." },
      { titre: 'Mettre en scène', texte: 'Votre lieu, votre équipe, vos prestations, avec une approche naturelle. Et le drone pour montrer le cadre.' },
      { titre: 'Livrer prêt à l’emploi', texte: 'Sélection, retouche, et fichiers en deux versions : haute définition et légère pour le web.' },
    ],
    etapes: ['Échange et repérage', 'Prise de vue sur place', 'Sélection, retouche, montage', 'Livraison en HD et web'],
    livrables: ['Photos retouchées', 'Vidéos courtes et formats réseaux', 'Vues drone', 'Fichiers HD et web'],
    projets: ['camping-audinac', 'odonata', 'cpts-erstein', 'rotary-strasbourg-kleber', 'iscom-strasbourg'],
    faq: [
      { q: 'Le drone, c’est autorisé partout ?', r: 'Non, certaines zones sont réglementées. Je vérifie avant chaque vol et fais les démarches si besoin.' },
      { q: 'Vous vous déplacez ?', r: 'Oui, en Alsace et partout en France. Le camping d’Audinac est en Ariège. Au-delà de 30 km de Strasbourg, le déplacement est facturé 0,50 €/km.' },
      { q: 'En combien de temps je reçois les fichiers ?', r: 'Sous 5 jours ouvrables. En urgence, moins de 48 h, avec un supplément de 30 %.' },
      { q: 'Je peux utiliser les images partout ?', r: 'Oui : réseaux, site, impression. Les droits d\'usage pour vos supports sont compris.' },
    ],
    visuel: { type: 'images', fond: 'var(--encre)' },
    constats: [
      'Votre site et vos réseaux tournent avec des photos de banque d\'images.',
      'Vos photos datent, ou ont été faites au téléphone.',
      'Vous voulez montrer votre lieu vu du ciel.',
      'Il vous faut des vidéos courtes pour Instagram, sans savoir par où commencer.',
    ],
    avis: { auteur: 'Lucas Perrin', extrait: 'Grâce à lui, j’ai pu augmenter les rendements de mes activités. Cela passe par de la captation vidéo fixe et drone, de la photographie et du montage.' },
    fond: 'var(--vert)',
    tarifs: {
      intro: 'Des fourchettes claires pour vous situer. Le prix exact dépend du lieu, du nombre de personnes et des usages prévus : on le fixe ensemble avant la séance.',
      grilles: [
        {
          titre: 'Photo',
          sousTitre: 'Portrait, produit, événement, entreprise',
          lignes: [
            { duree: '1 h', detail: 'Portrait, produit · 20+ photos', prix: '90 – 120 €' },
            { duree: '2 – 3 h', detail: '50+ photos', prix: '200 – 300 €' },
            { duree: '4 h', detail: 'Demi-journée · 80+ photos', prix: '350 – 450 €', reco: true },
            { duree: '8 h', detail: 'Journée complète · 120+ photos', prix: '600 – 800 €' },
          ],
          inclus: 'Tri et retouche, galerie pour les réseaux et l’impression. Livraison sous 5 jours ouvrables.',
        },
        {
          titre: 'Vidéo',
          sousTitre: 'Une session de tournage, du contenu pour des mois',
          lignes: [
            { duree: '2 h', prix: '200 – 300 €' },
            { duree: '4 h', detail: 'Demi-journée', prix: '400 – 550 €', reco: true },
            { duree: '8 h', detail: 'Journée complète', prix: '700 – 950 €' },
          ],
          inclus: 'Rushes prêts à monter : plans variés (larges, détails, interviews), tri des meilleures prises, export vertical et horizontal. Livraison sous 5 jours ouvrables.',
        },
      ],
      montage: [
        { titre: 'Reel vertical de 20 à 60 s', prix: '60 – 120 €' },
        { titre: 'Vidéo de 1 à 2 min', prix: '150 – 300 €' },
        { titre: 'Pack de 5 reels montés', prix: '250 – 400 €' },
        { titre: 'Pack de 10 reels montés', prix: '450 – 700 €' },
      ],
      options: [
        { titre: 'Drone', detail: 'Photos et images aériennes', prix: '100 – 150 €' },
        { titre: 'Urgence moins de 48 h', detail: 'Livraison accélérée', prix: '+30 %' },
        { titre: 'Déplacement', detail: 'Au-delà de 30 km de Strasbourg', prix: '0,50 €/km' },
      ],
      note: 'Tarifs HT. Photos et vidéos utilisables sur tous vos supports : réseaux, site, impression. Besoin d’images tous les mois ? L’abonnement (une session par mois) est dégressif, sur devis.',
    },
  },
  {
    slug: 'creation-application-mobile',
    pole: 'Application',
    nomCourt: 'Application mobile',
    seoTitle: 'Création d’application mobile iOS et Android à Strasbourg | Webo',
    description:
      'Création d’application mobile pour iPhone et Android : concept, maquettes Figma, design, développement Flutter, publication sur les stores et lancement.',
    titre: 'Votre idée, dans la poche de vos clients.',
    chapo: 'Du concept à la publication sur les stores : maquettes, design, développement pour iPhone et Android, puis lancement. Un seul interlocuteur du début à la fin.',
    pourQui: "Entrepreneurs, associations, TPE et créateurs qui ont une idée d'app (jeu, outil, réservation, fidélité) et veulent la voir aboutir sans multiplier les prestataires.",
    piliers: [
      { titre: 'Concept et maquettes', texte: "Les règles, les parcours et tous les écrans dessinés dans Figma : vous voyez l'app et la validez avant la première ligne de code." },
      { titre: 'Design et développement', texte: 'Une charte complète et une seule base de code Flutter pour iPhone et Android : pas besoin de payer deux applications.' },
      { titre: 'Publication et lancement', texte: 'Tests en bêta avec TestFlight et Google Play, publication sur les stores, puis site, emailing et réseaux pour la faire connaître.' },
    ],
    etapes: [
      "Appel de 30 min pour cadrer l'idée",
      'Concept, parcours et maquettes Figma validés ensemble',
      'Développement et tests en bêta (TestFlight, Google Play)',
      'Publication sur les stores et lancement',
    ],
    livrables: ['Maquettes Figma de tous les écrans', "Charte graphique de l'app", 'Application iPhone et Android', 'Publication sur l’App Store et Google Play', 'Accompagnement au lancement : site, emailing, réseaux'],
    projets: ['outsider'],
    labo: ['dehors', 'volte'],
    faq: [
      { q: 'iPhone ou Android ?', r: 'Les deux. Je développe avec Flutter, qui permet une seule base de code pour iOS et Android.' },
      { q: 'Combien coûte une application ?', r: "Ça dépend du nombre d'écrans et des fonctions (comptes, paiement, notifications…). Après l'appel de 30 min, vous recevez un devis détaillé." },
      { q: 'Je pourrai tester l’app avant sa sortie ?', r: 'Oui. Une version bêta est partagée via TestFlight sur iPhone et un test Google Play sur Android, pour la tester en conditions réelles avec vos proches ou vos clients.' },
      { q: 'Vous m’aidez à la faire connaître ?', r: "Oui, c'est l'avantage d'un seul interlocuteur : site de présentation, emailing et réseaux sociaux peuvent accompagner la sortie." },
      { q: 'Vous avez déjà créé une app ?', r: "Oui : Outsider, un jeu de société sur téléphone de 3 à 20 joueurs. Concept, charte, maquettes, développement Flutter, bêta et lancement, tout a été fait par Webo." },
    ],
    visuel: { type: 'app', fond: 'var(--encre)' },
    constats: [
      "Vous avez une idée d'app, sans savoir par où commencer.",
      'On vous a parlé de budgets énormes et de mois de développement.',
      'Vous voulez une app sur iPhone et sur Android, sans payer deux fois.',
      "Une fois l'app faite, il faudra encore la faire connaître.",
    ],
    fond: 'var(--grad)',
  },
  {
    slug: 'creation-charte-graphique',
    pole: 'Identité visuelle',
    nomCourt: 'Charte graphique',
    seoTitle: 'Création de logo et charte graphique à Strasbourg | Webo',
    description:
      'Création de logo et de charte graphique pour TPE, indépendants, soignants et lieux touristiques : couleurs, typographies, déclinaisons et règles prêtes à l’emploi pour le site, les réseaux et le print.',
    titre: 'Une image claire, qui vous ressemble.',
    chapo: 'Logo, couleurs, typographies, photos, ton : une charte simple à appliquer, pensée dès le départ pour votre site, vos réseaux et vos supports.',
    pourQui: "Indépendants, soignants, TPE, associations et lieux touristiques qui se lancent, changent de cap ou ont une image qui ne leur ressemble plus.",
    piliers: [
      { titre: 'Comprendre avant de dessiner', texte: "Votre métier, vos clients, vos valeurs, ce qui vous distingue : la charte part de ce que vous êtes vraiment, pas d'une tendance." },
      { titre: 'Un logo qui marche partout', texte: 'Version principale, en-tête de site, verticale, symbole seul et favicon : lisible du panneau de cabinet à l’avatar Instagram.' },
      { titre: 'Des règles faciles à suivre', texte: 'Couleurs avec leurs codes, typographies gratuites, contrastes vérifiés, exemples à faire et à éviter : vous et vos prestataires savez quoi faire.' },
    ],
    etapes: [
      'Appel de 30 min pour comprendre votre activité',
      'Pistes graphiques présentées et discutées ensemble',
      'Piste choisie affinée, logo et déclinaisons',
      'Charte complète livrée, avec les fichiers prêts à l’emploi',
    ],
    livrables: [
      'Logo et ses déclinaisons (couleur, monochrome, négatif, favicon)',
      'Palette avec codes HEX, RVB et CMJN',
      'Typographies et hiérarchie des titres',
      'Pictogrammes et éléments graphiques',
      'Règles photo et ton des messages',
      'Exemples appliqués : site, carte de visite, réseaux',
      'Fichiers sources (PDF, PNG, SVG) et lien Figma',
    ],
    projets: ['anne-lise-collet'],
    labo: ['dehors', 'l-escale', 'vallee-de-munster'],
    laboTitre: 'D’autres chartes, au Labo',
    laboTexte: 'Des identités créées de A à Z pour des concepts : logo, charte, déclinaisons, supports. Projets fictifs.',
    faq: [
      { q: 'Combien coûte une charte graphique ?', r: "Ça dépend de ce dont vous avez besoin : un logo seul, un logo et sa charte, ou une identité complète avec supports. Après l'appel de 30 min, vous recevez un devis détaillé." },
      { q: 'J’ai déjà un logo, vous pouvez le faire évoluer ?', r: "Oui. Souvent, il suffit de garder ce qui fonctionne et d'affiner le reste : c'est ce qui a été fait pour Anne-Lise Collet, dont la charte v2 garde l'élan de la première version." },
      { q: 'Combien de pistes vais-je voir ?', r: 'Plusieurs pistes sont présentées au départ. On en choisit une ensemble, puis on l’affine jusqu’à la version finale.' },
      { q: 'Je pourrai l’utiliser moi-même ?', r: 'Oui. La charte explique quoi faire et quoi éviter, avec des polices gratuites (Google Fonts) et des fichiers prêts pour Canva, le site et l’imprimeur.' },
      { q: 'Vous pouvez ensuite faire le site et les réseaux ?', r: "Oui, c'est tout l'intérêt : la charte est pensée dès le départ pour le site, les réseaux et le print, et c'est la même personne qui les réalise." },
    ],
    visuel: { type: 'charte', fond: 'var(--vert)' },
    constats: [
      'Votre logo date un peu, ou a été fait à la va-vite.',
      'Site, réseaux et cartes de visite ne se ressemblent pas.',
      'Votre image ne dit plus ce que vous faites aujourd’hui.',
      'Chaque prestataire vous redemande vos couleurs et votre logo.',
    ],
    fond: 'var(--eclat)',
  },
];
