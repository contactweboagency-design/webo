import type { ImageMetadata } from 'astro';
import katiaConference from '../assets/projets/katia-conference.jpg';
import katiaCarte from '../assets/projets/katia-carte.jpg';
import alAvant from '../assets/projets/anne-lise-avant.jpg';
import alApres from '../assets/projets/anne-lise-apres.jpg';
import alConfiance from '../assets/projets/anne-lise-confiance.jpg';
import alConsult from '../assets/projets/anne-lise-consultations.jpg';
import alLivre from '../assets/projets/anne-lise-livre.jpg';
import alCharte from '../assets/projets/anne-lise-charte-couverture.jpg';
import alCouv from '../assets/projets/anne-lise-couverture.jpg';
import alResume from '../assets/projets/anne-lise-charte-resume.jpg';
import alLogos from '../assets/projets/anne-lise-charte-logos.jpg';
import cptsCouverture from '../assets/projets/cpts-couverture.jpg';
import cptsInterview from '../assets/projets/cpts-interview.jpg';
import cptsInterview2 from '../assets/projets/cpts-interview-2.jpg';
import cptsConference from '../assets/projets/cpts-conference.jpg';
import rotaryGroupe from '../assets/projets/rotary-groupe.jpg';
import rotaryGala from '../assets/projets/rotary-gala.jpg';
import rotaryFanion from '../assets/projets/rotary-fanion.jpg';
import camConference from '../assets/projets/cam-conference.jpg';
import camIntervenant from '../assets/projets/cam-intervenant.jpg';
import camTableRonde from '../assets/projets/cam-table-ronde.jpg';
import odoCouverture from '../assets/projets/odonata-couverture.jpg';
import odoPilote from '../assets/projets/odonata-pilote-flotte.jpg';
import odoAntenne from '../assets/projets/odonata-antenne-gnss.jpg';
import odoPreparation from '../assets/projets/odonata-preparation-drone.jpg';
import odoPlan from '../assets/projets/odonata-plan-de-vol.jpg';
import odoSoleil from '../assets/projets/odonata-coucher-soleil.jpg';
import odoCiel from '../assets/projets/odonata-drones-ciel.jpg';
import odoDecollage from '../assets/projets/odonata-decollage-nuit.jpg';
import odoViolet from '../assets/projets/odonata-nuit-violet.jpg';
import odonataDrone from '../assets/projets/odonata-drone.jpg';
import odonataTournage from '../assets/projets/odonata-tournage.jpg';
import hiphopGraff from '../assets/projets/hiphop-graff.jpg';
import hiphopDanse from '../assets/projets/hiphop-danse.jpg';
import hh2Battle from '../assets/projets/hh2-battle.jpg';
import hh2Mc from '../assets/projets/hh2-mc.jpg';
import hh2Public from '../assets/projets/hh2-public.jpg';
import hh2Danseur from '../assets/projets/hh2-danseur.jpg';
import hh2Applaudit from '../assets/projets/hh2-applaudit.jpg';
import hh2Freeze from '../assets/projets/hh2-freeze.jpg';
import hh2Platine from '../assets/projets/hh2-platine.jpg';
import hh2Break from '../assets/projets/hh2-break.jpg';
import hh2Cagoule from '../assets/projets/hh2-cagoule.jpg';
import hh2Portrait from '../assets/projets/hh2-portrait.jpg';
import outsiderMockup from '../assets/projets/outsider-cover.jpg';
import outBienvenue from '../assets/projets/outsider-bienvenue.png';
import outRoles from '../assets/projets/outsider-roles.png';
import outRegleOr from '../assets/projets/outsider-regle-or.png';
import outFin from '../assets/projets/outsider-fin.png';
import outTirage from '../assets/projets/outsider-tirage.png';
import outYeux from '../assets/projets/outsider-yeux.png';
import outRevelation from '../assets/projets/outsider-revelation.png';
import outRevenez from '../assets/projets/outsider-revenez.png';
import outBuzz from '../assets/projets/outsider-buzz.png';
import outProposition from '../assets/projets/outsider-proposition.png';
import outVictoire from '../assets/projets/outsider-victoire.png';
import outScores from '../assets/projets/outsider-scores.png';
import outPodium from '../assets/projets/outsider-podium.png';
import outsiderApp from '../assets/projets/outsider-ecrans.jpg';
import iscomClasseCmd from '../assets/projets/iscom-classe-cmd.jpg';
import iscomCouverture from '../assets/projets/iscom-couverture.jpg';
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
import a26PiscineVuePyrenees from '../assets/projets/a26-piscine-vue-pyrenees.jpg';
import a26PiscineAmbiance from '../assets/projets/a26-piscine-ambiance.jpg';
import a26BaladeCheval from '../assets/projets/a26-balade-cheval.jpg';
import a26ChaletTerrasse from '../assets/projets/a26-chalet-terrasse.jpg';
import a26EmplacementTente from '../assets/projets/a26-emplacement-tente.jpg';
import a26BarLaMarmotte from '../assets/projets/a26-bar-la-marmotte.jpg';
import a26EtangPeche from '../assets/projets/a26-etang-peche.jpg';
import a26NatureVelo from '../assets/projets/a26-nature-velo.jpg';
import a26ThermesColonnade from '../assets/projets/a26-thermes-colonnade.jpg';
import a26PetitDejeuner from '../assets/projets/a26-petit-dejeuner.jpg';
import a26Ludotheque from '../assets/projets/a26-ludotheque.jpg';
import igPostChaletPremium from '../assets/instagram/audinac-post-chalet-premium.jpg';
import igPostMobilHomePremium from '../assets/instagram/audinac-post-mobil-home-premium.jpg';
import igPostTroisChambres from '../assets/instagram/audinac-post-3-chambres.jpg';
import igPostBulle from '../assets/instagram/audinac-post-bulle.jpg';
import igPostConcerts from '../assets/instagram/audinac-post-concerts.jpg';
import igStoryPiscine from '../assets/instagram/audinac-story-piscine.jpg';
import igStoryChevaux from '../assets/instagram/audinac-story-chevaux.jpg';
import igStoryVelo from '../assets/instagram/audinac-story-velo.jpg';
import igStoryProduitsLocaux from '../assets/instagram/audinac-story-produits-locaux.jpg';
import igStoryPeche from '../assets/instagram/audinac-story-peche.jpg';
import igStoryConcert from '../assets/instagram/audinac-story-concert.jpg';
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
  reels?: { label: string; id: string; integrable?: false; poster?: ImageMetadata }[];
  /** Résultats chiffrés, avec leur source. */
  resultats?: { titre: string; intro: string; chiffres: { valeur: string; label: string }[]; source: string };
  /** Contenus créés pour Instagram : réels intégrés et visuels (posts, stories). */
  instagram?: { compte: string; reels: { label: string; id: string }[]; visuels: Visuel[] };
  /** Comparateur avant / après du site. */
  avantApres?: { avant: Visuel; apres: Visuel; labelApres?: string; legende?: string };
  /** Écrans d'app, affichés en rangées de téléphones. */
  ecrans?: { titre: string; texte?: string; images: Visuel[] }[];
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
    lien: 'https://camping-audinaclesbains.com',
    site: { src: siteAudinac, alt: "Page d'accueil du site du camping : « Camping Ariège, Parc d'Audinac les Bains », note 4,6/5", url: 'camping-audinaclesbains.com' },
    mockup: { land: mkAudinacLand, port: mkAudinacPort, alt: "Le site du camping d'Audinac sur ordinateur et sur téléphone" },
    lienLabel: 'Voir le site du camping',
    seoTitle: "Création de site internet pour camping : Camping Parc d'Audinac les Bains",
    description:
      "Création de site internet pour camping en Ariège : refonte du site du Camping Parc d'Audinac les Bains, réservation en ligne, SEO, photo, vidéo, drone, réseaux et newsletters.",
    chiffre: { valeur: '+25 %', label: "de chiffre d'affaires, porté par les réservations en direct (source : CRM du camping)" },
    contexte: [
      "Camping 4 étoiles au cœur des Pyrénées ariégeoises, le Parc d'Audinac les Bains voulait une présence en ligne à la hauteur de son ambiance et de son cadre.",
      "Depuis 2024, je gère toute sa communication : le site, les photos, la vidéo, le drone, les réseaux sociaux et les newsletters. Un seul interlocuteur, une seule ligne visuelle sur tous les supports.",
    ],
    prestations: [
      'Refonte complète du site, responsive, avec réservation en ligne intégrée',
      'Campagnes photo des hébergements, des emplacements, de la piscine et des paysages',
      'Prises de vue drone et vidéos pour le site et les réseaux',
      'Gestion des comptes Instagram et Facebook : réels, posts et stories',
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
    resultats: {
      titre: 'Les résultats sur Google',
      intro: "Le nouveau site est en ligne depuis septembre 2025. Bilan SEO de janvier à septembre 2026, comparé à 2025.",
      chiffres: [
        { valeur: '18 400', label: 'clics depuis Google de janvier à septembre 2026' },
        { valeur: '+58 %', label: "de clics sur l'été 2026 par rapport à l'été 2025, à période égale" },
        { valeur: '522 000', label: 'apparitions dans les résultats Google sur la même période' },
        { valeur: '9,7', label: 'de position moyenne, contre 16 en 2025' },
        { valeur: '× 2,5', label: 'de trafic SEO estimé entre septembre 2025 et novembre 2026' },
        { valeur: '204', label: 'mots-clés dans le top 10 de Google' },
      ],
      source: 'Sources : Google Search Console (janv.–sept. 2026) et Ranxplorer (novembre 2026).',
    },
    instagram: {
      compte: 'campingaudinac',
      reels: [
        { label: 'Le meilleur emplacement en Ariège', id: 'Da8Hd6yB0ke' },
        { label: 'Piscine, sauna, pêche, montagne', id: 'DbbDPs3uCTh' },
        { label: 'Une piscine avec cette vue', id: 'DgIj4QEjEnn' },
      ],
      visuels: [
        { src: igPostChaletPremium, alt: 'Post Instagram : « Le chalet qui change tout pour vos vacances »' },
        { src: igPostMobilHomePremium, alt: 'Post Instagram : Mobil-Home Premium, 40 m² de pur confort' },
        { src: igPostTroisChambres, alt: 'Post Instagram : Mobil-Home 3 chambres climatisé' },
        { src: igPostBulle, alt: 'Post Instagram : la Bulle Géopod, dormir sous les étoiles' },
        { src: igPostConcerts, alt: 'Post Instagram : planning des concerts de l’été 2026' },
        { src: igStoryPiscine, alt: 'Story : la piscine chauffée, ouverte de 10 h à 20 h' },
        { src: igStoryChevaux, alt: 'Story : balades avec les chevaux' },
        { src: igStoryVelo, alt: 'Story : le camping labellisé Accueil Vélo' },
        { src: igStoryProduitsLocaux, alt: 'Story : les producteurs locaux au camping' },
        { src: igStoryPeche, alt: 'Story : animation pêche pour les enfants' },
        { src: igStoryConcert, alt: 'Story : soirée concert au camping' },
      ],
    },
    galerie: [
      { src: a26PiscineVuePyrenees, alt: 'La piscine du camping avec vue sur les montagnes des Pyrénées' },
      { src: a26PiscineAmbiance, alt: 'Familles dans la piscine du camping en plein été' },
      { src: a26BaladeCheval, alt: 'Balade à cheval dans une allée ombragée du camping' },
      { src: a26ChaletTerrasse, alt: 'Chalet en bois avec sa terrasse couverte, sous les arbres' },
      { src: a26EmplacementTente, alt: 'Grande tente sur un emplacement ombragé' },
      { src: a26BarLaMarmotte, alt: 'Service en terrasse au bar La Marmotte' },
      { src: a26EtangPeche, alt: "Pêcheurs installés au bord de l'étang du camping" },
      { src: a26NatureVelo, alt: 'Enfants à vélo sur les chemins du camping' },
      { src: a26ThermesColonnade, alt: "Campeurs devant la colonnade de l'ancienne station thermale" },
      { src: a26PetitDejeuner, alt: 'Petit-déjeuner servi en terrasse : jus d’orange et viennoiseries' },
      { src: a26Ludotheque, alt: 'Une enfant joue aux Lego dans la ludothèque du camping' },
    ],
  },
  {
    slug: 'les-chemins-de-l-equilibre',
    numero: '02',
    titre: "Les Chemins de l'Équilibre",
    client: 'Katia Muller, thérapeute',
    presta: 'Site, photo, vidéo',
    categories: ['web', 'photo-video'],
    lieu: 'Strasbourg',
    annee: '2026',
    teinte: '#FFD9C2',
    lien: 'https://www.les-chemins-de-lequilibre.fr',
    site: { src: siteChemins, alt: "Page d'accueil des Chemins de l'Équilibre : « Photothérapie et soins transgénérationnels à Strasbourg »", url: 'les-chemins-de-lequilibre.fr' },
    mockup: { land: mkCheminsLand, port: mkCheminsPort, alt: "Le site des Chemins de l'Équilibre sur ordinateur et sur téléphone" },
    reels: [
      { label: 'Le Shiatsu, une heure pour soi', id: 'Dfojlo2upHi', integrable: false },
      { label: 'La méditation des 7 générations', id: 'DcvGfzKO0sH', integrable: false, poster: katiaCarte },
      { label: 'Extrait de conférence : le prénom', id: 'DbA-f2ctBOr', integrable: false, poster: katiaConference },
    ],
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
      'Réalisation et montage de vidéos pour Instagram : offres, ateliers et extraits de conférence',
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
    image: cptsCouverture,
    alt: 'Tournage d’une interview : une professionnelle de santé assise en salle de réunion, filmée par un appareil photo sur trépied au premier plan',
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
      { src: cptsInterview, alt: 'Professionnelle de santé interviewée face caméra dans un bureau lumineux' },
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
    image: iscomCouverture,
    alt: "Brochures « Start ISCOM. » aux couleurs vives posées sur une table du salon étudiant de l'ISCOM Strasbourg",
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
      { src: iscomClasseCmd, alt: "Photo de classe d'une promotion de 5e année de l'ISCOM Strasbourg, assise sur fond noir et qui fait des cœurs avec les mains" },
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
    image: odoCouverture,
    alt: 'Un membre de l’équipe Odonata en gilet jaune tient un drone lumineux vert, de nuit, au milieu de la piste de test',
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
    galerie: [
      { src: odonataTournage, alt: 'Flotte de drones allumés en vert dans un champ, à la tombée de la nuit' },
      { src: odonataDrone, alt: 'Drone lumineux vert posé sur la piste avant un test de vol de nuit' },
      { src: odoPilote, alt: 'Un pilote Odonata en gilet jaune, à côté d’une pile de drones empilés', pos: 'center 20%' },
      { src: odoAntenne, alt: 'Installation de l’antenne GNSS sur son mât avant le vol', pos: 'center 30%' },
      { src: odoPreparation, alt: 'Préparation d’un drone posé sur son tapis, dans un champ', pos: 'center 55%' },
      { src: odoPlan, alt: 'Plan de vol des drones affiché sur un ordinateur portable', pos: 'center 40%' },
      { src: odoSoleil, alt: 'Silhouette d’un membre de l’équipe face au coucher de soleil' },
      { src: odoCiel, alt: 'Drones en formation dans le ciel bleu du crépuscule', pos: 'center 45%' },
      { src: odoDecollage, alt: 'Drones lumineux alignés au sol, de nuit, avant le décollage', pos: 'center 70%' },
      { src: odoViolet, alt: 'Drones éclairés en violet au sol, de nuit', pos: 'center 60%' },
    ],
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
    presta: 'Photo et vidéo événementielles',
    categories: ['photo-video'],
    lieu: 'Toulouse, 2 éditions',
    annee: '2024 → 2025',
    teinte: '#FFD0C4',
    image: hh2Battle,
    alt: 'Battle de breakdance sur le damier, le public assis tout autour',
    lien: 'https://whereismyhiphop.fr',
    lienLabel: 'Voir le site de l’événement',
    reels: [{ label: "L'aftermovie de la 2e édition", id: 'DKFUGOUJ50H' }],
    posts: [{ label: 'Le carrousel photo de la 2e édition', url: 'https://www.instagram.com/p/DJ61cdcIcNT/' }],
    seoTitle: "Where's My Hip Hop : photo et vidéo d'un festival hip-hop à Toulouse",
    description: "Reportage photo et aftermovie de Where's My Hip Hop, festival hip-hop de Soundworkerz à Toulouse : battles, open mic, DJ, graff et conférences.",
    contexte: [
      "Where's My Hip Hop est un événement dédié à la culture hip-hop, organisé à Toulouse par l'association Soundworkerz. Pour la première édition, en 2024, l'organisation voulait un reportage photo du deuxième jour : l'ambiance, les artistes et le public.",
      "Pour la deuxième édition, en mai 2025 sur le campus Ynov Toulouse, j'ai couvert les deux jours en photo et en vidéo : ateliers, battles de danse, open mic, DJ, graff et conférences. L'organisation a publié l'aftermovie et un carrousel de photos, et a mis toute la galerie à disposition des participants. Webo faisait aussi partie des partenaires de l'événement.",
    ],
    prestations: ['Reportage photo sur deux jours : scène, battles, ateliers, public', 'Tournage et montage de l’aftermovie', 'Sélection et retouche de plus de 900 photos', 'Visuels prêts pour les réseaux et la communication'],
    objectifs: ["Garder l'énergie de l'événement d'une édition à l'autre", 'Fournir des visuels et une vidéo pour les réseaux', 'Permettre à chaque participant de retrouver son passage'],
    galerie: [
      { src: hh2Mc, alt: 'MC en chemise violette et casquette, micro en main, devant le public' },
      { src: hh2Break, alt: 'Deux danseurs en plein mouvement au sol pendant un atelier breakdance' },
      { src: hh2Cagoule, alt: 'Rappeur cagoulé au micro pendant l’open mic' },
      { src: hh2Platine, alt: 'Mains sur une platine vinyle pendant l’atelier DJ' },
      { src: hh2Public, alt: 'Le public assis autour du cercle de danse' },
      { src: hh2Danseur, alt: 'Danseur en veste noire qui harangue le public' },
      { src: hh2Applaudit, alt: 'Une spectatrice applaudit, de profil' },
      { src: hh2Freeze, alt: 'Danseur en freeze, le jury debout derrière lui' },
      { src: hh2Portrait, alt: 'Portrait peint exposé sur un chevalet pendant le festival' },
      { src: hiphopGraff, alt: 'Graffeuse en train de peindre une fresque bleue et orange, 1re édition' },
      { src: hiphopDanse, alt: 'Danseur en sweat clair au milieu du cercle, 1re édition' },
    ],
  },
  {
    slug: 'outsider',
    numero: '09',
    titre: 'Outsider',
    client: 'Projet maison',
    presta: 'App mobile : concept, design, développement, lancement',
    categories: ['web'],
    lieu: 'iPhone et Android',
    annee: '2025 → 2026',
    teinte: '#E4E4E4',
    statut: 'En bêta',
    image: outsiderMockup,
    alt: 'Trois écrans de l’app Outsider : les rôles, le bouton BUZZ et le podium',
    lien: 'https://outsider-app.com',
    lienLabel: 'Voir le site de l’app',
    seoTitle: 'Outsider, la règle d’or : jeu de société sur mobile conçu par Webo',
    description: 'Outsider, un jeu de société sur téléphone de 3 à 20 joueurs : concept, charte, maquettes Figma, app Flutter, site et lancement, réalisés par Webo.',
    contexte: [
      "Outsider : la règle d'or est un jeu de société sur téléphone, de 3 à 20 joueurs, où il faut deviner la règle que tout le monde connaît… sauf toi.",
      "À chaque manche, l'app désigne au hasard les outsiders (un ou plusieurs) et les initiés. Les initiés découvrent en secret la règle d'or du moment, par exemple « claquer des doigts chaque fois qu'on te parle ». Les outsiders ne la connaissent pas : ils observent, discutent, testent et proposent autant d'idées qu'ils veulent pour la trouver avant la fin du temps.",
      "Une manche dure 5 minutes, avec un indice automatique à 01:40. Les rôles sont tirés au sort à chaque fois, donc personne n'a deux fois la même situation. Seuls les outsiders marquent, ce qui évite la triche des initiés : si la règle est trouvée, tous les outsiders marquent, sinon personne. L'app garde le score de chaque joueur, des profils locaux, les amis déjà rencontrés en jeu et des statistiques.",
    ],
    prestations: [
      'Concept et règles du jeu',
      'Direction artistique et charte graphique',
      'Maquettes Figma',
      'Application Flutter iOS et Android',
      'Publication TestFlight et Google Play',
      'Site web',
      'E-mailing Brevo',
      'Lancement des réseaux : LinkedIn, Instagram, TikTok, Facebook, YouTube',
    ],
    approche: [
      "Un seul téléphone suffit : le jeu est pensé pour les soirées chill entre amis et en famille. Le ton est convivial et fun, avec deux mascottes, l'outsider et l'initié, aux expressions variées.",
      "J'ai créé une charte complète : logo, typographie Josefin Sans, palette, icônes, composants et écrans. 81 règles d'or sont prévues au lancement, sans alcool et pour tous les publics. Des packs de règles et de nouveaux modes, comme des rôles spéciaux pour les initiés, suivront.",
    ],
    resultats: {
      titre: 'Le jeu en bref',
      intro: "Outsider est en bêta. Pas de limite de manches : on joue jusqu'à ce que le groupe s'arrête.",
      chiffres: [
        { valeur: '3 à 20', label: 'joueurs autour d’un seul téléphone' },
        { valeur: '5 min', label: 'par manche, avec un indice automatique à 01:40' },
        { valeur: '81', label: 'règles d’or au lancement, pour tous les publics' },
      ],
      source: 'Maquettes et contenus de la version bêta.',
    },
    ecrans: [
      { titre: 'Le tutoriel', texte: 'Quatre écrans pour comprendre le jeu, chacun dans une couleur de la charte.', images: [
        { src: outBienvenue, alt: "Écran Bienvenue du tutoriel d'Outsider" },
        { src: outRoles, alt: 'Écran Les rôles : initié contre outsider' },
        { src: outRegleOr, alt: "Écran La règle d'or" },
        { src: outFin, alt: 'Écran Fin de partie avec le bouton BUZZ' }
      ] },
      { titre: 'Une manche', texte: 'Du tirage au sort au résultat : l’app guide le groupe à chaque étape.', images: [
        { src: outTirage, alt: "Tirage de l'outsider de la manche" },
        { src: outYeux, alt: 'Outsiders, fermez les yeux' },
        { src: outRevelation, alt: "Révélation de la règle d'or aux initiés" },
        { src: outRevenez, alt: 'Outsiders, revenez : compte à rebours' },
        { src: outBuzz, alt: 'Partie en cours avec le chrono et le bouton BUZZ' },
        { src: outProposition, alt: "Pop-up : l'outsider propose une règle" },
        { src: outVictoire, alt: 'Les outsiders gagnent la manche' }
      ] },
      { titre: 'Scores et fin de partie', images: [
        { src: outScores, alt: 'Tableau des scores de la manche' },
        { src: outPodium, alt: 'Podium de fin de partie' }
      ] },
    ],
    galerie: [{ src: outsiderApp, alt: 'Cinq écrans d’une manche d’Outsider, du tirage aux scores' }],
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
    client: 'Anne-Lise Collet, diététicienne-nutritionniste',
    presta: 'Charte graphique, refonte du site WordPress',
    categories: ['web', 'seo'],
    lieu: 'Ottrott, près d’Obernai',
    annee: '2026',
    teinte: '#FBF5EC',
    statut: 'En cours',
    image: alCouv,
    alt: 'Nouveau logo d’Anne-Lise Collet à l’orange, au-dessus d’une photo d’elle en trail dans les vignes, cadrée en arche',
    seoTitle: 'Anne-Lise Collet : nouvelle identité et refonte du site d’une diététicienne',
    description:
      'Nouvelle identité visuelle et refonte du site WordPress d’Anne-Lise Collet, diététicienne-nutritionniste à Ottrott et en visio. Projet en cours : charte validée, maquette de l’accueil prête.',
    avantApres: {
      avant: { src: alAvant, alt: 'Ancienne page d’accueil : logo « Choisir naturopathie », photo encadrée de violet et long texte de présentation' },
      apres: { src: alApres, alt: 'Nouvelle page d’accueil en maquette : bandeau Doctolib, logo Anne-Lise Collet et accroche « Bien manger, simplement. »' },
      labelApres: 'Après (maquette)',
      legende: 'Faites glisser pour comparer le site actuel et la maquette de la nouvelle page d’accueil. Le nouveau site n’est pas encore en ligne.',
    },
    contexte: [
      "Anne-Lise est diététicienne-nutritionniste à Ottrott, près d'Obernai, et consulte aussi en visio. Sportive, traileuse et autrice d'un livre sur la nutrition du sportif, elle avait un site encore marqué par la naturopathie : un logo « Choisir naturopathie », un menu chargé et un message peu lisible pour un patient qui cherche une diététicienne.",
    ],
    prestations: [
      'Nouvelle identité : logo à l’orange et sa feuille, quatre déclinaisons, palette, typographies et pictogrammes',
      'Charte graphique complète, du ton des textes aux règles photo',
      'Maquette de la page d’accueil et des sections clés dans Figma',
      'Refonte du site WordPress, avec prise de rendez-vous Doctolib mise en avant',
    ],
    approche: [
      "Partir de ce qu'elle est vraiment : une soignante diplômée, sportive, bienveillante. D'où l'accroche « Bien manger, simplement. », des couleurs prises sur le terrain (abricot, vert vigne, framboise) et ses vraies photos, en lumière naturelle, plutôt que des images de balance ou de régime.",
      "Sur le site, le chemin vers le rendez-vous est court : un bandeau Doctolib, un bouton orange toujours visible, et les consultations présentées en quatre cartes simples.",
    ],
    galerie: [
      { src: alCharte, alt: 'Couverture de la charte graphique : logo Anne-Lise Collet et photo d’Anne-Lise en trail dans les vignes', entier: true },
      { src: alLogos, alt: 'Les quatre déclinaisons du logo : principale, en-tête de site, verticale et symbole seul', entier: true },
      { src: alResume, alt: 'La charte en une page : logo, cinq couleurs, typographies, accroche, valeurs et ce qu’il faut éviter', entier: true },
      { src: alConfiance, alt: 'Maquette de la section « Une alimentation simple, plaisir et durable », avec Anne-Lise à son bureau', entier: true },
      { src: alConsult, alt: 'Maquette de la section consultations : rééquilibrage, confort digestif, nutrition du sportif, santé de la femme', entier: true },
      { src: alLivre, alt: 'Maquette de la section consacrée à son livre « Naturellement bien dans mes baskets »', entier: true },
    ],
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
