import { independentColoristResearch } from "./research"
import type { NichePageContent } from "@/content/niches/types"

export const content: NichePageContent = {
  meta: {
    title: "Perelai pour coloristes indépendants",
    description: "Une méthode plus sereine pour gérer vos rendez-vous de coloration, vos demandes de réservation et votre trésorerie.",
    ogImageAlt: "Espace de travail Perelai pour une coloriste indépendante, affichant des visites de coloration, un calendrier et un aperçu financier",
  },
  hero: {
    eyebrow: "Pour les coloristes indépendants",
    h1: "Quand un double rendez-vous peut ruiner toute votre journée.",
    subhead: "Planifiez vos retouches de racines, balayages et patines. Retrouvez les notes de la dernière coloration et les paiements enregistrés avant le prochain rendez-vous.",
    mock: "colorist-workspace",
  },
  pains: [
    { title: "Préparer une correction de couleur", body: "Quand une cliente vous envoie des photos pour une correction, réservez d’abord un diagnostic. Gardez vos observations dans sa fiche pour les retrouver si elle revient." },
    { title: "Bloquer le bon créneau pour un balayage", body: "Entre l’application, la pose et le rinçage, un balayage exige un créneau plus long qu’une simple retouche. Donnez à chaque service la durée qui convient à votre pratique." },
    { title: "Les produits de coloration ont aussi un coût", body: "Associez la dépense de décolorant et de matériel jetable au balayage correspondant. Si la cliente règle en plusieurs fois, consultez le montant restant dû sur sa commande ouverte." },
  ],
  dayInLife: {
    title: "Du diagnostic à l’entretien de la couleur.",
    body: "Entre un diagnostic le matin et une patine en fin de journée, gardez le détail de chaque visite. Vous pourrez reprendre vos notes de coloration lors du prochain rendez-vous.",
    steps: [
      { title: "Diagnostic et touche d'essai", body: "Démarrez la Visite avec la prestation qui définit le plan de coloration." },
      { title: "Une durée adaptée à chaque coloration", body: "Prévoyez le temps de pose dans le créneau d’un balayage. Attribuez une durée propre à la retouche de racines pour préparer votre planning." },
      { title: "Soin protecteur en complément", body: "Si vous ajoutez un soin protecteur ou un supplément pour cheveux longs, rattachez-le à la coloration correspondante." },
      { title: "Clôturer la visite avant la suivante", body: "Enregistrez le paiement de la coloration. Une visite encore à régler reste dans la boîte de réception opérationnelle jusqu’à ce que vous vous en occupiez." },
    ],
  },
  terminology: [
    { theirWord: "Une coloration des racines, un balayage ou une patine", perelaiWord: "Visite", why: "Retrouvez le travail réalisé et les notes prises au fauteuil avant de préparer l’entretien de la couleur." },
    { theirWord: "Soin traitant, supplément cheveux longs ou coiffage", perelaiWord: "Options", why: "Associe le travail supplémentaire à la Visite qui le nécessite." },
    { theirWord: "Produits de coloration et matériel jetable", perelaiWord: "Dépenses associées", why: "Affiche les coûts à côté de la prestation à laquelle ils appartiennent." },
    { theirWord: "Un ensemble prépayé de séances d’entretien de couleur", perelaiWord: "Forfait", why: "Le solde prépayé se déduit au fur et à mesure de l'utilisation des Visites." },
    { theirWord: "« Elle me paiera la prochaine fois »", perelaiWord: "Commande", why: "Suivez les montants dus sans pour autant les qualifier de factures." },
    { theirWord: "Informer un client que son paiement a été reçu", perelaiWord: "Confirmation de paiement", why: "Envoyez une confirmation que votre client peut consulter via un lien." },
    { theirWord: "Ce qui nécessite encore votre décision après le dernier client", perelaiWord: "Élément de la boîte opérationnelle", why: "Reste présent jusqu'à ce que vous le résolviez, et pas simplement jusqu'à ce que vous le lisiez." },
  ],
  setup: {
    title: "Préparez votre carte de coloriste.",
    body: "Les retouches de racines et les balayages figurent déjà dans le modèle. Adaptez leurs tarifs et leurs durées à ce que vous proposez au fauteuil.",
    steps: [
      { title: "Ouvrez l'espace de travail pour coloriste", body: "Si vous arrivez depuis cette page, le modèle pour coloriste indépendant apparaîtra en premier lors de la configuration." },
      { title: "Personnalisez la liste", body: "Commencez avec Diagnostic & Touche d'essai, Couleur de racines, Couleur dimensionnelle / Balayage, Correction de couleur, Gloss & Patine, et Coupe & Coiffage. Adaptez selon vos besoins." },
      { title: "Invitez vos habituées à réserver leur retouche", body: "Importez leurs coordonnées depuis un fichier vCard. Elles pourront choisir le créneau de leur prochaine retouche depuis votre lien de réservation." },
    ],
  },
  faq: [
    { q: "Mes prestations de couleur sont-elles déjà configurées ?", a: "Oui. Le modèle pour coloriste indépendant démarre avec six prestations modifiables, dont Couleur de racines, Couleur dimensionnelle / Balayage, Correction de couleur, Gloss & Patine, et Coupe & Coiffage. Il inclut aussi Soin traitant, Supplément cheveux longs et Coiffage comme options." },
    { q: "Les clients peuvent-ils arrêter de réserver via mes DMs ?", a: "Partagez un lien de réservation dans votre bio ou envoyez-le par message. Les clients choisissent une prestation, un membre de l'équipe et un créneau." },
    { q: "Que se passe-t-il si quelqu'un ne vient pas ?", a: "Si une cliente manque son balayage, le créneau réservé ne compte pas en lui-même comme un paiement reçu. Les paiements sont enregistrés séparément." },
    { q: "Puis-je suivre les dépenses de mes journées de coloration ?", a: "Oui. Associez les produits de coloration et les consommables aux visites concernées. Pour la période choisie, consultez le chiffre d’affaires, les dépenses enregistrées et le bénéfice calculé." },
    { q: "Puis-je commencer par mes prochains rendez-vous de couleur ?", a: "Oui. Importez les coordonnées utiles via vCard et adaptez d’abord les services que vous proposerez cette semaine. Vous pourrez compléter le reste de votre carte ensuite." },
  ],
  labels: {
    terminologyTitle: "Les termes de votre fauteuil ont leur place dans Perelai.",
    inYourChair: "Au fauteuil",
    inPerelai: "Dans Perelai",
    whyItMatters: "Pourquoi c'est important",
    mocksTitle: "Données de coloriste telles qu'affichées dans le produit.",
    mocksBody: "Ces données d'exemple utilisent les prestations, options et dépenses associées issues du modèle pour coloriste indépendant.",
    faqTitle: "Questions que se posent les coloristes avant de sauter le pas.",
  },
  whatItIsNot: {
    title: "Clarté sur ce que ce n'est pas.",
    body: "Perelai est conçu pour gérer la clientèle, les réservations et les finances de votre activité de coloration. Il n'a pas vocation à remplacer des outils spécialisés.",
    items: [
      { title: "Pas un logiciel de comptabilité", body: "Il enregistre ce qui est réservé, réalisé et payé pour rendre la trésorerie visible. Ce n'est ni un bilan fiscal ni un conseil financier." },
      { title: "Pas une plateforme de mise en relation", body: "Votre lien de réservation est le vôtre." },
      { title: "Pas un système de dossier médical", body: "Il ne fournit pas de dossiers cliniques, de suivi de diagnostic ni de gestion de patients." },
    ],
  },
  cta: {
    title: "Gardez votre journée de coloration sous contrôle sans avoir à la reconstituer plus tard.",
    body: "Créez un espace de travail qui commence par vos prestations de couleur et rassemble visites, trésorerie et suivis en un seul endroit.",
    label: "Créer un espace de travail",
    microcopy: "Vous recevrez un e-mail de confirmation pour finaliser la configuration.",
  },
  research: independentColoristResearch,
}
