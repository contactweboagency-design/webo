import type { ImageMetadata } from 'astro';
import audinacTerrasse from '../assets/projets/audinac-terrasse.jpg';
import audinacAccueil from '../assets/projets/audinac-accueil.jpg';
import audinacChalet from '../assets/projets/audinac-chalet.jpg';
import audinacDrone from '../assets/projets/audinac-drone.jpg';
import audinacEmplacement from '../assets/projets/audinac-emplacement.jpg';
import audinacVelo from '../assets/projets/audinac-velo.jpg';
import katiaConference from '../assets/projets/katia-conference.jpg';
import katiaCarte from '../assets/projets/katia-carte.jpg';
import cptsInterview from '../assets/projets/cpts-interview.jpg';
import cptsInterview2 from '../assets/projets/cpts-interview-2.jpg';
import cptsConference from '../assets/projets/cpts-conference.jpg';
import rotaryGroupe from '../assets/projets/rotary-groupe.jpg';
import rotaryGala from '../assets/projets/rotary-gala.jpg';
import rotaryFanion from '../assets/projets/rotary-fanion.jpg';
import camConference from '../assets/projets/cam-conference.jpg';
import camIntervenant from '../assets/projets/cam-intervenant.jpg';
import camTableRonde from '../assets/projets/cam-table-ronde.jpg';
import odonataDrone from '../assets/projets/odonata-drone.jpg';
import odonataTournage from '../assets/projets/odonata-tournage.jpg';
import hiphopGraff from '../assets/projets/hiphop-graff.jpg';
import hiphopDanse from '../assets/projets/hiphop-danse.jpg';
import outsiderMockup from '../assets/projets/outsider-mockup.jpg';
import outsiderApp from '../assets/projets/outsider-app.jpg';
import iscomClasseCmd from '../assets/projets/iscom-classe-cmd.jpg';
import iscomClasseEir from '../assets/projets/iscom-classe-eir.jpg';
import iscomConference from '../assets/projets/iscom-conference.jpg';
import iscomConference2 from '../assets/projets/iscom-conference-2.jpg';
import iscomSalon from '../assets/projets/iscom-salon.jpg';
import iscomSalon2 from '../assets/projets/iscom-salon-2.jpg';
import iscom24hEcran from '../assets/projets/iscom-24h-ecran.jpg';
import iscom24hCartes from '../assets/projets/iscom-24h-cartes.jpg';
import iscom24hEquipe from '../assets/projets/iscom-24h-equipe.jpg';
import iscom24hAtelier from '../assets/projets/iscom-24h-atelier.jpg';
import iscom24hPresentation from '../assets/projets/iscom-24h-presentation.jpg';
import siteAudinac from '../assets/sites/camping-audinac.png';
import siteChemins from '../assets/sites/chemins-equilibre.png';
import siteAero from '../assets/sites/aero-osteo.png';
import mkAudinacLand from '../assets/mockups/audinac-land.jpg';
import mkAudinacPort from '../assets/mockups/audinac-port.jpg';
import mkCheminsLand from '../assets/mockups/chemins-land.jpg';
import mkCheminsPort from '../assets/mockups/chemins-port.jpg';
import mkAeroLand from '../assets/mockups/aero-land.jpg';
import mkAeroPort from '../assets/mockups/aero-port.jpg';

export type Categorie = 'web' | 'photo-video' | 'reseaux' | 'seo';
export const categories: Record<Categorie, string> = {
  web: 'Site web',
  seo: 'SEO',
  reseaux: 'Réseaux et mailing',
  'photo-video': 'Photo, vidéo, drone',
};

export interface Visuel { src: ImageMetadata; alt: string; }

export interface Projet {
  slug: string;
  numero: string;
  titre: string;
  client: string;
  presta: string;
  categories: Categorie[];
  lieu: string;
  annee: string;
  teinte: string;
  image?: ImageMetadata;
  alt?: string;
  lien?: string;
  lienLabel?: string;
  youtube?: string;
  /** Capture de la page d'accueil du site livré. */
  site?: { src: ImageMetadata; alt: string; url: string };
  /** Mockup HD (ordinateur + téléphone) du site en ligne. */
  mockup?: { land: ImageMetadata; port: ImageMetadata; alt: string };
  statut?: string;
  /** Pas encore d'étude de cas publiée : la carte ne mène nulle part. */
  sansPage?: boolean;
  seoTitle?: string;
  description: string;
  chiffre?: { valeur: string; label: string };
  contexte?: string[];
  prestations?: string[];
  objectifs?: string[];
  approche?: string[];
  galerie?: Visuel[];
  /** Publications Instagram liées au projet. */
  posts?: { label: string; url: string }[];
  /** Réels Instagram intégrés en haut de la page (identifiant du post). */
  reels?: { label: string; id: string }[];
}

export const projets: Projet[] = [
  {
    slug: 'camping-audinac',
    numero: '01',
    titre: "Camping Parc d'Audinac les Bains",
    client: "Camping Parc d'Audinac les Bains",
    presta: 'Toute la com : site, photo, vidéo, drone, réseaux, mailing',
    categories: ['web', 'seo', 'reseaux', 'photo-video'],
    lieu: 'Ariège',
    annee: '2024 → 2026',
    teinte: '#E6F5C2',
    youtube: '_eoFKhpcFds',
    image: audinacTerrasse,
    alt: 'Vacanciers à table sous la terrasse couverte du camping, en plein été',
    lien: 'https://camping-audinaclesbains.com',
    site: { src: siteAudinac, alt: "Page d'accueil du site du camping : « Camping Ariège, Parc d'Audinac les Bains », note 4,6/5", url: 'camping-audinaclesbains.com' },
    mockup: { land: mkAudinacLand, port: mkAudinacPort, alt: "Le site du camping d'Audinac sur ordinateur et sur téléphone" },
    lienLabel: 'Voir le site du camping',
    seoTitle: "Création de site internet pour camping : Camping Parc d'Audinac les Bains",
    description:
      "Création de site internet pour camping en Ariège : refonte du site du Camping Parc d'Audinac les Bains, réservation en ligne, SEO, photo, vidéo, drone, réseaux et newsletters.",
    chiffre: { valeur: '+25 %', label: "de chiffre d'affaires, porté par les réservations en direct sur le site" },
    contexte: [
      "Camping 4 étoiles au cœur des Pyrénées ariégeoises, le Parc d'Audinac les Bains voulait une présence en ligne à la hauteur de son ambiance et de son cadre.",
      "Depuis 2024, je gère toute sa communication : le site, les photos, la vidéo, le drone, les réseaux sociaux et les newsletters. Un seul interlocuteur, une seule ligne visuelle sur tous les supports.",
    ],
    prestations: [
      'Refonte complète du site, responsive, avec réservation en ligne intégrée',
      'Campagnes photo des hébergements, des emplacements, de la piscine et des paysages',
      'Prises de vue drone et vidéos pour le site et les réseaux',
      'Gestion des comptes Instagram et Facebook',
      'Newsletters pour fidéliser les clients et pousser les offres de saison',
      "SEO et articles de blog pour remonter sur les recherches des campeurs",
    ],
    objectifs: [
      'Moderniser l’image du camping avec un site clair et immersif',
      'Simplifier la réservation pour faire monter les ventes en direct',
      'Valoriser les hébergements, les services et les activités',
      'Gagner en visibilité sur Google et sur les réseaux',
    ],
    approche: [
      "Tout a commencé en 2024 par les photos : des séances à différents moments de la journée pour avoir la meilleure lumière, avec de vrais campeurs et l'équipe. Ces images ont ensuite nourri tous les supports.",
      "En 2025, j'ai refait le site de A à Z après une analyse des besoins et de la clientèle. Navigation simple, réservation accessible depuis chaque page, SEO pensé dès la conception.",
    ],
    galerie: [
      { src: audinacDrone, alt: 'Vue aérienne du camping et des montagnes ariégeoises au printemps' },
      { src: audinacAccueil, alt: "L'accueil du camping, ses parasols et ses jardinières fleuries" },
      { src: audinacChalet, alt: 'Chalet en bois entouré de pelouse, avec un chemin de dalles' },
      { src: audinacEmplacement, alt: 'Emplacement de camping avec une tente et une voiture, à l’ombre des arbres' },
      { src: audinacVelo, alt: 'Vélos de randonneurs chargés de sacoches devant une tente' },
    ],
  },
  {
    slug: 'les-chemins-de-l-equilibre',
    numero: '02',
    titre: "Les Chemins de l'Équilibre",
    client: 'Katia Muller, thérapeute',
    presta: 'Site, photo',
    categories: ['web', 'photo-video'],
    lieu: 'Strasbourg',
    annee: '2026',
    teinte: '#FFD9C2',
    lien: 'https://www.les-chemins-de-lequilibre.fr',
    site: { src: siteChemins, alt: "Page d'accueil des Chemins de l'Équilibre : « Photothérapie et soins transgénérationnels à Strasbourg »", url: 'les-chemins-de-lequilibre.fr' },
    mockup: { land: mkCheminsLand, port: mkCheminsPort, alt: "Le site des Chemins de l'Équilibre sur ordinateur et sur téléphone" },
    lienLabel: 'Voir le site',
    description:
      "Site WordPress et photos pour Les Chemins de l'Équilibre, cabinet de thérapie à Strasbourg : un site qui rassure, présente les accompagnements et pousse à la prise de rendez-vous.",
    contexte: [
      "Katia Muller accompagne ses patients à Strasbourg. Elle avait besoin d'un site qui rassure dès la première visite, explique clairement ses accompagnements et ses offres de saison, et donne envie de prendre rendez-vous.",
    ],
    prestations: [
      'Conception et intégration du site WordPress',
      'Mise en avant des avis Google et des offres saisonnières',
      'Reportage photo de sa conférence de mars 2026',
    ],
    approche: [
      "Dans le bien-être, la confiance passe avant tout. Le site met en avant la personne, sa méthode et les retours de ses patients, avec un ton doux et des appels à l'action simples.",
    ],
    galerie: [
      { src: katiaConference, alt: 'Pendant la conférence de Katia Muller, en mars 2026' },
      { src: katiaCarte, alt: 'Une participante tient une carte de méditation pendant la conférence' },
    ],
  },
  {
    slug: 'cpts-erstein',
    numero: '03',
    titre: 'CPTS Erstein',
    client: 'CPTS du territoire d’Erstein',
    presta: 'Vidéo interview, photo',
    categories: ['photo-video'],
    lieu: 'Erstein',
    annee: '2026',
    teinte: '#D9DBFA',
    image: cptsInterview,
    alt: 'Professionnelle de santé interviewée face caméra dans un bureau lumineux',
    youtube: 'ipY0CKBeO8M',
    description:
      'Vidéo interview et reportage photo pour la CPTS Erstein : faire connaître la communauté de santé du territoire par la parole de ses professionnels.',
    contexte: [
      "La CPTS (communauté professionnelle territoriale de santé) d'Erstein réunit médecins, infirmiers, pharmaciens et autres soignants du territoire. Elle voulait faire comprendre son rôle avec des visages et des mots simples.",
    ],
    prestations: [
      'Tournage d’interviews de professionnels de santé',
      'Montage d’une vidéo diffusée sur YouTube et les réseaux',
      'Reportage photo d’une soirée de présentation',
    ],
    approche: [
      "Des soignants qui ne sont pas habitués à la caméra : l'enjeu était de les mettre à l'aise, dans leur cabinet, pour qu'ils parlent comme à un patient. La lumière naturelle et un cadrage sobre font le reste.",
    ],
    galerie: [
      { src: cptsInterview2, alt: 'Médecin interviewé à son bureau' },
      { src: cptsConference, alt: 'Public assistant à une présentation de la CPTS dans une salle de réunion' },
    ],
  },
  {
    slug: 'rotary-strasbourg-kleber',
    numero: '04',
    titre: 'Rotary Club Strasbourg Kléber',
    client: 'Rotary Club Strasbourg Kléber',
    presta: 'Communication, photo, vidéo',
    categories: ['photo-video', 'reseaux'],
    lieu: 'Strasbourg',
    annee: '2026',
    teinte: '#EFE3CF',
    image: rotaryGroupe,
    alt: 'Photo de groupe des membres du Rotary devant un hôtel particulier pour les 40 ans du club',
    description:
      'Communication, photo et vidéo pour le Rotary Club Strasbourg Kléber, dont la soirée de gala des 40 ans du club.',
    contexte: [
      'Pour ses 40 ans, le Rotary Club Strasbourg Kléber a organisé une soirée de gala. Je couvre la communication du club, en photo et en vidéo, pour garder une trace de ces moments et les partager avec les membres et le public.',
    ],
    prestations: [
      'Reportage photo du gala des 40 ans',
      'Photo de groupe des membres et des invités',
      'Contenus pour la communication du club',
    ],
    galerie: [
      { src: rotaryGala, alt: 'Remise d’insigne entre deux membres du Rotary pendant le gala' },
      { src: rotaryFanion, alt: 'Fanion du Rotary Club Strasbourg Kléber sur une table de gala' },
    ],
  },
  {
    slug: 'iscom-strasbourg',
    numero: '05',
    titre: 'ISCOM Strasbourg',
    client: 'ISCOM Strasbourg',
    presta: 'Ambassadeur : photo, vidéo, réseaux',
    categories: ['photo-video', 'reseaux'],
    lieu: 'Strasbourg',
    annee: '2025 → 2026',
    teinte: '#E4E0F5',
    image: iscomClasseCmd,
    alt: "Photo de classe d'une promotion de 5e année de l'ISCOM Strasbourg, assise sur fond noir et qui fait des cœurs avec les mains",
    seoTitle: "ISCOM Strasbourg : photo, vidéo et réseaux pour une école",
    description:
      "Ambassadeur de l'ISCOM Strasbourg : salon étudiant, 24h Créa, gala, conférence et photos de classe, en photo, en vidéo et pour les réseaux de l'école.",
    chiffre: { valeur: '5', label: "temps forts de l'école couverts en photo et en vidéo" },
    contexte: [
      "Étudiant à l'ISCOM Strasbourg, je suis aussi l'ambassadeur de l'école. Concrètement, je couvre ses temps forts en photo et en vidéo, et je produis des contenus que l'école et le BDE publient sur leurs réseaux.",
      "Une école de communication vit de ses images : salon, événements, soirées, promotions. Il faut des photos qui donnent envie d'y entrer, et des réels qui donnent envie d'y être.",
    ],
    prestations: [
      "Salon étudiant du 11 octobre 2025 : le stand ISCOM × YOU et les échanges avec les futurs étudiants",
      "24h Créa : 24 heures de reportage sur un défi créatif en équipe, publié en collaboration avec l'ISCOM",
      'Gala ISCOM Strasbourg 2025 avec le BDE : réel et galerie photo de la soirée',
      "Conférence au Grand Forum 2025, que j'ai animée",
      'Photos de classe retouchées des promotions de 1re et de 5e année',
    ],
    approche: [
      "Je connais les lieux et les gens, alors on oublie vite l'appareil. Les photos restent naturelles, et les réels sont montés pour être partagés : les étudiants se taguent, l'école reprend les publications.",
    ],
    galerie: [
      { src: iscomConference, alt: "Conférence au Grand Forum, sous des voûtes gothiques éclairées en violet" },
      { src: iscomConference2, alt: 'Deux intervenants sur scène face au public pendant la conférence' },
      { src: iscomSalon, alt: "Deux étudiantes en t-shirt violet sur le stand ISCOM × YOU du salon étudiant" },
      { src: iscomSalon2, alt: 'Accueil des visiteurs sur le stand ISCOM au salon étudiant' },
      { src: iscom24hEcran, alt: "Pendant les 24h Créa, un ours dessiné sur un ordinateur portable" },
      { src: iscom24hCartes, alt: 'Cartes du jeu imaginé par une équipe pendant les 24h Créa' },
      { src: iscom24hEquipe, alt: 'Une équipe concentrée sur ses ordinateurs pendant les 24h Créa' },
      { src: iscom24hAtelier, alt: "Une intervenante échange avec une étudiante pendant les 24h Créa" },
      { src: iscom24hPresentation, alt: 'Une intervenante échange avec les étudiants pendant les 24h Créa' },
      { src: iscomClasseEir, alt: "Photo de classe en plongée d'une promotion de l'ISCOM, serrée dans un escalier" },
    ],
    reels: [
      { label: 'Les 24h Créa', id: 'Df9-NYin-eT' },
      { label: 'Le gala 2025', id: 'DS2DAbPDQ-v' },
    ],
    posts: [
      { label: 'Les photos du gala 2025', url: 'https://www.instagram.com/p/DSkt46LDYsd/' },
      { label: 'La vidéo du projet Munstercard', url: 'https://www.instagram.com/p/DXwm79YIZHs/' },
    ],
  },
  {
    slug: 'odonata',
    numero: '06',
    titre: 'Odonata',
    client: 'Odonata, spectacles de drones lumineux',
    presta: 'Photo, vidéo trailer',
    categories: ['photo-video'],
    lieu: 'Toulouse',
    annee: '2025',
    teinte: '#D7F7D0',
    image: odonataDrone,
    alt: 'Drone lumineux vert posé sur la piste avant un test de vol de nuit',
    youtube: '3qvEoh0qgfk',
    lien: 'https://odonata.show',
    lienLabel: 'Voir le site d’Odonata',
    seoTitle: "Odonata : photo et vidéo d'une start-up qui illumine le ciel",
    description:
      'Photo des bancs d’essais et trailer vidéo pour Odonata, start-up toulousaine qui fabrique ses drones et conçoit des spectacles lumineux sur mesure.',
    contexte: [
      "Fondée en 2022 à Toulouse par deux ingénieurs en aéronautique, Odonata fait partie des rares entreprises françaises qui fabriquent leurs propres drones et conçoivent leurs spectacles de A à Z, de la trajectoire de vol à la synchronisation des LED.",
    ],
    prestations: [
      'Photos des sessions sur banc d’essais de vol, au plus près des prototypes',
      'Tournage, direction artistique et montage du trailer officiel',
    ],
    objectifs: [
      'Valoriser une technologie maison avec des visuels professionnels',
      'Produire des contenus prêts pour le site, les réseaux et les présentations',
      'Rendre spectaculaire un processus très technique',
      'Rassurer prospects et partenaires événementiels',
    ],
    approche: [
      "Avant de déclencher, j'ai pris le temps de comprendre comment fonctionne un drone show : la programmation des trajectoires, la logique des formations, les contraintes des tests. Ça permet d'anticiper le bon moment et le bon angle, et de raconter la vision d'Odonata plutôt que de simplement la filmer.",
    ],
    galerie: [{ src: odonataTournage, alt: 'Flotte de drones allumés en vert dans un champ, à la tombée de la nuit' }],
  },
  {
    slug: 'groupe-cam',
    numero: '07',
    titre: 'Groupe CAM',
    client: 'Groupe CAM, BTP',
    presta: 'Reportage photo événementiel',
    categories: ['photo-video'],
    lieu: 'Conférence',
    annee: '2026',
    teinte: '#FFE7B8',
    image: camConference,
    alt: 'Intervenant au micro lors d’une conférence du Groupe CAM',
    description: 'Reportage photo de la conférence du Groupe CAM, entreprise du BTP : intervenants, table ronde et public.',
    contexte: [
      'Le Groupe CAM, acteur du BTP, organisait une conférence avec intervenants et table ronde. Il fallait des images pour la communication interne, le site et LinkedIn.',
    ],
    prestations: ['Reportage photo de la conférence', 'Portraits des intervenants en situation', 'Sélection et retouche, livraison rapide pour LinkedIn'],
    galerie: [
      { src: camIntervenant, alt: 'Jeune intervenant au pupitre pendant la conférence' },
      { src: camTableRonde, alt: 'Table ronde de quatre intervenants face au public' },
    ],
  },
  {
    slug: 'wheres-my-hip-hop',
    numero: '08',
    titre: "Where's My Hip Hop",
    client: 'Soundworkerz',
    presta: 'Reportage photo événementiel',
    categories: ['photo-video'],
    lieu: '1re édition',
    annee: '2024',
    teinte: '#FFD0C4',
    image: hiphopGraff,
    alt: 'Graffeuse en train de peindre une fresque bleue et orange',
    lien: 'https://whereismyhiphop.fr',
    lienLabel: 'Voir le site de l’événement',
    seoTitle: "Where's My Hip Hop : reportage photo événementiel",
    description: "Reportage photo de la première édition de Where's My Hip Hop : scène, backstage, graff et public.",
    contexte: [
      "Where's My Hip Hop est un événement dédié à la culture hip-hop. Pour sa première édition, l'organisation voulait un reportage photo du deuxième jour : l'ambiance, les artistes et le public.",
    ],
    prestations: ['Reportage en conditions live : scène, backstage, public', 'Sélection et retouche', 'Galerie prête pour les réseaux et la communication'],
    objectifs: ["Garder l'énergie de la première édition", 'Fournir des visuels pour les réseaux', 'Constituer une banque d’images pour les éditions suivantes'],
    galerie: [{ src: hiphopDanse, alt: 'Danseur en sweat clair au milieu du cercle' }],
  },
  {
    slug: 'outsider',
    numero: '09',
    titre: 'Outsider',
    client: 'Projet maison',
    presta: 'App mobile : design et développement',
    categories: ['web'],
    lieu: 'iPhone et Android',
    annee: '2025',
    teinte: '#E4E4E4',
    image: outsiderMockup,
    alt: 'iPhone posé sur un socle en béton, logo Outsider à l’écran',
    lien: 'https://outsider-app.com',
    lienLabel: 'Voir le site de l’app',
    description: 'Outsider, jeu de soirée pour iPhone et Android, conçu, développé et lancé par Webo.',
    contexte: [
      "Outsider est un jeu de soirée pour iPhone et Android, que j'ai conçu, développé et publié. Un projet produit de bout en bout : idée, design, développement, publication sur les stores.",
    ],
    prestations: ['Design de l’interface', 'Développement de l’app', 'Publication sur l’App Store et Google Play'],
    galerie: [{ src: outsiderApp, alt: 'Main tenant un téléphone affichant une partie d’Outsider' }],
  },
  {
    slug: 'aero-osteo',
    numero: '10',
    titre: 'AERO Ostéo',
    client: 'Association AERO Ostéo',
    presta: 'Site WordPress',
    categories: ['web'],
    lieu: 'Toulouse',
    annee: '2025',
    teinte: '#D4ECFF',
    lien: 'https://aero-osteo.com',
    site: { src: siteAero, alt: "Page d'accueil du site d'AERO Ostéo : « Association de formation ostéopathique certifiée »", url: 'aero-osteo.com' },
    mockup: { land: mkAeroLand, port: mkAeroPort, alt: "Le site d'AERO Ostéo sur ordinateur et sur téléphone" },
    lienLabel: 'Voir le site',
    seoTitle: 'Création du site internet WordPress : AERO Ostéo',
    description:
      "Création du site WordPress d'AERO Ostéo, association d'ostéopathie liée à l'aéronautique : maquette Figma, intégration sur mesure et back-office simple pour l'équipe.",
    contexte: [
      "AERO Ostéo est une association dédiée à l'ostéopathie dans le monde de l'aéronautique. Elle voulait remplacer son ancien site par un site moderne, que l'équipe puisse mettre à jour seule.",
    ],
    prestations: [
      'Maquette UI/UX sur Figma, validée avec l’association',
      'Intégration WordPress fidèle à la maquette',
      'Back-office pensé pour une équipe non technique',
      'Responsive et performances',
    ],
    objectifs: [
      'Moderniser l’image de l’association',
      'Reprendre la main sur le contenu sans compétences techniques',
      'Faciliter la navigation et la prise de contact',
      'Un site qui peut grandir avec l’association',
    ],
    approche: [
      "J'ai d'abord traduit les ambitions de l'association en maquette Figma, ajustée avec l'équipe avant la moindre ligne de code. Ça évite les allers-retours coûteux en développement.",
      "Ensuite, une intégration WordPress où chaque bloc se modifie facilement. Le but : que l'association soit autonome après la livraison.",
    ],
  },
  {
    slug: 'anne-lise-collet',
    numero: '11',
    titre: 'Anne-Lise Collet',
    client: 'Anne-Lise Collet, diététicienne',
    presta: 'Refonte du site WordPress',
    categories: ['web', 'seo'],
    lieu: 'Diététique',
    annee: '2026',
    teinte: '#F0E6FF',
    statut: 'En cours',
    sansPage: true,
    description: 'Refonte du site WordPress d’une diététicienne. Avant / après à venir à la mise en ligne.',
  },
  {
    slug: 'soriavie',
    numero: '12',
    titre: 'Soriavie',
    client: 'Soriavie, phytothérapie',
    presta: 'Maquette e-commerce, charte, vidéo',
    categories: ['web', 'photo-video'],
    lieu: 'France',
    annee: '2026',
    teinte: '#DDF2E3',
    statut: 'Étude de cas à venir',
    sansPage: true,
    description: 'Maquettes e-commerce, charte graphique et vidéo grand public pour Soriavie, distributeur de phytothérapie.',
  },
];

export const projetsALaUne = ['camping-audinac', 'les-chemins-de-l-equilibre', 'cpts-erstein', 'rotary-strasbourg-kleber'].map(
  (s) => projets.find((p) => p.slug === s)!,
);
