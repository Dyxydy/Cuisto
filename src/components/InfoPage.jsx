import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChefHat, Mail } from 'lucide-react';
import Footer from './Footer';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';

const pages = {
  legal: {
    eyebrow: 'Informations', title: 'Mentions légales', intro: 'Les informations relatives à l’éditeur et à l’hébergement du site doivent être accessibles aux visiteurs.',
    sections: [
      ['Éditeur du site', 'Cuist’O est édité par [nom ou raison sociale à compléter], [forme juridique à compléter], au capital de [montant à compléter], immatriculé(e) sous le numéro [SIREN / RCS à compléter]. Adresse du siège : [adresse complète à compléter].'],
      ['Directeur de la publication', '[Nom du directeur ou de la directrice de la publication à compléter].'],
      ['Hébergement', 'Site hébergé par [nom de l’hébergeur à compléter], [adresse de l’hébergeur à compléter], [téléphone ou contact de l’hébergeur à compléter].'],
      ['Nous contacter', 'Pour toute question concernant le site, utilisez le formulaire de la page Contact & Support.'],
      ['Propriété intellectuelle', 'Les textes, visuels, marques et éléments graphiques du site sont protégés. Toute reproduction ou réutilisation doit respecter les droits applicables et, le cas échéant, obtenir l’autorisation préalable de leur titulaire.'],
    ],
    notice: 'Avant publication, remplacez les champs entre crochets par les informations exactes de l’éditeur et de l’hébergeur.'
  },
  privacy: {
    eyebrow: 'Vos données', title: 'Politique de confidentialité', intro: 'Cette page décrit les traitements à documenter pour Cuist’O. Les durées et coordonnées doivent être confirmées par le responsable du service avant publication.',
    sections: [
      ['Responsable du traitement', '[Nom et coordonnées du responsable du traitement à compléter]. Pour toute demande concernant vos données, écrivez via Contact & Support.'],
      ['Données traitées', 'Selon les fonctionnalités utilisées, le service peut traiter les informations de compte (comme l’adresse e-mail et le nom de profil), les recettes et favoris que vous enregistrez, ainsi que les données que vous saisissez dans le formulaire de contact.'],
      ['Finalités et fondements', 'Les données de compte servent à fournir les fonctionnalités demandées. Les messages servent à répondre aux demandes d’assistance. Le fondement juridique applicable à chaque traitement, ainsi que les éventuelles mesures d’audience ou autres traitements, doivent être précisés par l’éditeur.'],
      ['Prestataires et transferts', 'L’authentification et certaines fonctions de l’application reposent sur Supabase. Des recettes peuvent être envoyées à un prestataire d’intelligence artificielle pour produire une réponse. Le formulaire de contact est transmis au service d’envoi configuré par l’éditeur. Les prestataires, lieux d’hébergement et garanties de transfert doivent être confirmés avant mise en production.'],
      ['Durée de conservation', 'Les durées de conservation ne sont pas définies dans l’application et doivent être fixées par l’éditeur, notamment pour les comptes, les messages d’assistance et les journaux techniques.'],
      ['Vos droits', 'Dans les conditions prévues par la réglementation, vous pouvez demander l’accès à vos données, leur rectification, leur effacement, la limitation du traitement, vous opposer à certains traitements ou demander la portabilité des données. Vous pouvez également saisir la CNIL.'],
      ['Cookies et stockage local', 'L’application peut utiliser le stockage du navigateur pour mémoriser certaines préférences ou données de l’application. Les traceurs effectivement utilisés et leur durée doivent être vérifiés et décrits par l’éditeur.'],
    ],
    notice: 'Cette politique est un modèle à valider : les responsables, prestataires, bases légales, durées et traceurs doivent refléter les traitements réellement mis en place.'
  },
  terms: {
    eyebrow: 'Règles du service', title: 'Conditions générales d’utilisation et de vente', intro: 'Conditions applicables à l’accès et à l’utilisation de Cuist’O, à compléter et valider avant ouverture au public.',
    sections: [
      ['Éditeur et objet', 'Cuist’O est un service culinaire permettant notamment de découvrir des recettes, de préparer des menus et d’organiser des listes de courses. L’identité et les coordonnées complètes de l’éditeur figurent dans les Mentions légales.'],
      ['Accès et compte', 'L’accès au service nécessite une connexion Internet et un navigateur compatible. Certaines fonctions requièrent un compte personnel. L’utilisateur s’engage à fournir des informations exactes et à préserver la confidentialité de ses identifiants.'],
      ['Utilisation du service', 'L’utilisateur s’engage à utiliser le service conformément aux lois applicables, à ne pas perturber son fonctionnement et à ne pas publier de contenu illicite ou portant atteinte aux droits d’autrui. L’éditeur peut suspendre l’accès en cas d’utilisation abusive ou de nécessité de sécurité.'],
      ['Recettes et informations alimentaires', 'Les recettes, quantités, durées et informations nutritionnelles sont fournies à titre indicatif. Elles peuvent comporter des erreurs et ne remplacent pas un avis médical ou nutritionnel. L’utilisateur doit vérifier les ingrédients, allergènes, températures et conditions de conservation avant toute préparation ou consommation.'],
      ['Disponibilité et responsabilité', 'L’éditeur s’efforce de maintenir le service disponible et peut le faire évoluer ou le suspendre pour maintenance. Dans les limites permises par la loi, l’éditeur ne garantit pas l’absence d’interruption ni l’exactitude de tout contenu généré ou affiché. Les droits impératifs du consommateur restent applicables.'],
      ['Prix et conditions de vente', 'Aucune offre payante ni commande n’est actuellement présentée sur le site. Si une fonctionnalité payante est proposée, son prix, ses modalités de paiement, de renouvellement, de résiliation et les informations relatives au droit de rétractation seront présentés avant toute commande et les présentes conditions seront mises à jour.'],
      ['Droit applicable et contact', 'Les présentes conditions sont soumises au droit français, sous réserve des règles impératives applicables. Pour toute question ou réclamation, utilisez la page Contact & Support.'],
    ],
    notice: 'Ces conditions doivent être adaptées au statut de l’éditeur, aux fonctions réellement proposées et à toute future offre payante.'
  }
};

export default function InfoPage({ page }) {
  const isContact = page === 'contact';
  const is404 = page === 'not-found';
  const content = pages[page];
  const title = is404 ? 'Cette page est introuvable' : isContact ? 'Contact & Support' : content.title;
  const intro = is404 ? 'La page demandée n’existe pas ou a peut-être été déplacée.' : isContact ? 'La page Contact & Support est momentanément inaccessible. Merci de réessayer un peu plus tard.' : content.intro;

  return <div className="app-shell info-shell min-vh-100 d-flex flex-column">
    <header className="info-header container"><Link to="/" aria-label="Cuist’O, accueil"><Logo /></Link><ThemeToggle /></header>
    <main className="info-main container">
      <div className="info-heading"><span className="info-eyebrow"><ChefHat size={15} />{is404 ? 'Erreur 404' : isContact ? 'On vous écoute' : content.eyebrow}</span><h1>{title}</h1><p>{intro}</p></div>
      {is404 ? <div className="not-found-actions"><Link className="contact-submit" to="/"><ArrowLeft size={17} />Retour à l’accueil</Link><Link className="info-inline-link" to="/contact">Voir la disponibilité du support <ArrowRight size={15} /></Link></div>
        : isContact ? <section className="contact-card" aria-labelledby="contact-unavailable-title"><div className="contact-card-heading"><span className="contact-icon"><Mail size={20} /></span><div><h2 id="contact-unavailable-title">Support temporairement indisponible</h2><p>Le formulaire de contact n’est pas accessible pour le moment.</p></div></div></section>
        : <div className="info-legal-content"><aside className="info-notice">{content.notice}</aside>{content.sections.map(([heading, body]) => <section className="info-section" key={heading}><h2>{heading}</h2><p>{body}</p></section>)}</div>}
      {!is404 && <Link className="info-back-link" to="/"><ArrowLeft size={15} />Retour à l’accueil</Link>}
    </main>
    <Footer isOpen />
  </div>;
}
