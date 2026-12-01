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
    livrables: ['Maquette Figma', 'Site responsive (WordPress ou sur mesure)', 'SEO technique de base', 'Formation à la mise à jour'],
    projets: ['camping-audinac', 'les-chemins-de-l-equilibre', 'aero-osteo'],
    faq: [
      { q: 'WordPress ou sur mesure ?', r: "WordPress quand vous voulez tout modifier vous-même. Un site sur mesure quand la vitesse et le design priment. On en parle à l'appel, selon votre usage." },
      { q: 'Je pourrai le modifier seul ?', r: 'Oui. Le back-office est pensé pour une équipe non technique, et je vous montre comment faire à la livraison.' },
      { q: 'Vous faites aussi les photos ?', r: 'Oui, c’est même ce qui fait la différence. Photo, vidéo et drone sont faits par moi, pour le site.' },
    ],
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
      { q: 'Combien de temps pour un audit ?', r: 'Comptez une à deux semaines selon la taille du site.' },
      { q: 'Vous corrigez aussi ?', r: 'Oui si vous le souhaitez : je peux appliquer les corrections ou accompagner la personne qui gère votre site.' },
    ],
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
      { titre: 'Publication et suivi', texte: 'Calendrier mensuel, programmation, puis lecture des chiffres pour ajuster.' },
    ],
    etapes: ['Audit de vos comptes', 'Ligne éditoriale et calendrier', 'Production des contenus', 'Publication et bilan mensuel'],
    livrables: ['Ligne éditoriale', 'Calendrier mensuel', 'Contenus prêts à publier', 'Bilan chiffré'],
    projets: ['camping-audinac', 'rotary-strasbourg-kleber', 'iscom-strasbourg'],
    faq: [
      { q: 'Quels réseaux ?', r: 'Instagram, Facebook et LinkedIn le plus souvent. TikTok si votre public y est.' },
      { q: 'Je dois fournir les photos ?', r: 'Non, je viens les faire. C’est l’avantage d’avoir le photographe et le community manager dans la même personne.' },
    ],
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
    ],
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
      { q: 'Vous vous déplacez ?', r: 'Oui, en Alsace et partout en France. Le camping d’Audinac est en Ariège.' },
    ],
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
        { titre: 'Déplacement', detail: 'Au-delà de 30 km de Benfeld', prix: '0,50 €/km' },
      ],
      note: 'Tarifs HT. Photos et vidéos utilisables sur tous vos supports : réseaux, site, impression. Besoin d’images tous les mois ? L’abonnement (une session par mois) est dégressif, sur devis.',
    },
  },
];
