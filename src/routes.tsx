import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { NavigationContext, type NavigationContextValue } from "./navigationContext";
import type { BottomNavTabId } from "./components/BottomNavBar";
import { AProposScreen } from "./screens/AProposScreen";
import { AccueilScreen } from "./screens/AccueilScreen";
import {
  AccountConfirmedScreen,
  CommencerScreen,
  CreatePasswordScreen,
  ForgotPasswordScreen,
  JoinSpaceOnboardingScreen,
  ResetLinkSentScreen,
  VerifyEmailScreen,
  VerifyPhoneScreen,
} from "./screens/AuthFlowScreens";
import { BeauteSoinsScreen, StyleScreen } from "./screens/BeautyStyleScreens";
import { BienvenueScreen } from "./screens/BienvenueScreen";
import {
  LanguageRouteScreen,
} from "./screens/BrideRouteScreens";
import { BudgetAIScreen } from "./screens/BudgetAIScreen";
import { BudgetDetailScreen } from "./screens/BudgetDetailScreen";
import { CollaborationScreen } from "./screens/CollaborationScreen";
import { ConfidentialiteScreen } from "./screens/ConfidentialiteScreen";
import { ConnexionScreen } from "./screens/ConnexionScreen";
import { FarhatiAIScreen } from "./screens/FarhatiAIScreen";
import { InscriptionScreen } from "./screens/InscriptionScreen";
import { MarketplaceScreen } from "./screens/MarketplaceScreen";
import { MesInformationsScreen } from "./screens/MesInformationsScreen";
import { MonEspaceScreen } from "./screens/MonEspaceScreen";
import { NoteEditorScreen } from "./screens/NoteEditorScreen";
import { NotesScreen } from "./screens/NotesScreen";
import { NotificationsScreen } from "./screens/NotificationsScreen";
import { SplashScreen } from "./screens/OnboardingScreens";
import { PlusMenuScreen } from "./screens/PlusMenuScreen";
import { SmartPlanningScreen } from "./screens/SmartPlanningScreen";
import { TachesScreen } from "./screens/TachesScreen";
import { InviteEditorScreen } from "./screens/InviteEditorScreen";
import { InvitesScreen } from "./screens/InvitesScreen";
import { TablesScreen } from "./screens/TablesScreen";
import { ModeJourJScreen } from "./screens/PlusNewModulesScreens";
import { ValiseDetailsScreen } from "./screens/ValiseDetailsScreen";
import { ValiseEditorScreen } from "./screens/ValiseEditorScreen";
import { ValisesScreen } from "./screens/ValisesScreen";
import { ProfilScreen } from "./screens/ProfilScreen";
import { InspirationsGalleryScreen } from "./screens/InspirationsGalleryScreen";
import { ParametresScreen } from "./screens/ParametresScreen";
import { PaletteBeauteScreen } from "./screens/PaletteBeauteScreen";
import {
  TrousseauCategoriesScreen,
  TrousseauCategoryDetailScreen,
  TrousseauDashboardScreen,
  TrousseauItemDetailScreen,
  TrousseauItemFormScreen,
  TrousseauManageCategoriesScreen,
} from "./screens/TrousseauModuleScreen";
import {
  TrousseauLookDetailsScreen,
  TrousseauLooksScreen,
  TrousseauSavedLooksScreen,
} from "./screens/TrousseauLooksScreen";
import { TrousseauColorHarmonyScreen } from "./screens/TrousseauColorHarmonyScreen";

export type RouteId =
  | "splash"
  | "bienvenue"
  | "onboarding-2"
  | "onboarding-3"
  | "onboarding-4"
  | "commencer"
  | "connexion"
  | "mot-de-passe-oublie"
  | "lien-envoye"
  | "creation-mot-de-passe"
  | "reinitialisation"
  | "verification-email"
  | "verification-telephone"
  | "confirmation-compte"
  | "rejoindre-espace"
  | "inscription"
  | "accueil"
  | "farhati-ai"
  | "trousseau"
  | "trousseau-categories"
  | "trousseau-looks"
  | "trousseau-mes-looks"
  | "trousseau-look-details"
  | "trousseau-harmonie-couleurs"
  | "trousseau-categorie"
  | "trousseau-article"
  | "trousseau-article-edition"
  | "trousseau-gerer-categories"
  | "taches"
  | "inspiration"
  | "plus"
  | "budget"
  | "budget-detail"
  | "planning"
  | "beaute-soins"
  | "style"
  | "marketplace"
  | "invites"
  | "invite-editeur"
  | "tables"
  | "valises"
  | "valise-cartons"
  | "valise-details"
  | "valise-editeur"
  | "mode-jour-j"
  | "notifications"
  | "literie"
  | "notes"
  | "note-editeur"
  | "mon-espace"
  | "collaboration"
  | "profil"
  | "parametres"
  | "palette-beaute"
  | "mes-informations"
  | "confidentialite"
  | "a-propos"
  | "langue";

export interface RouteScreenProps {
  navigate: (to: RouteId) => void;
  goBack: () => void;
}

export interface RouteDefinition {
  id: RouteId;
  title: string;
  description: string;
  showBottomNav: boolean;
  showHeader: boolean;
  navTab: BottomNavTabId;
  component?: React.ComponentType<RouteScreenProps>;
}

function SplashRouteScreen({ navigate }: RouteScreenProps) {
  return <SplashScreen onStart={() => navigate("bienvenue")} />;
}

/**
 * Registre central unique des écrans FARHATI.
 * Pour ajouter un écran plus tard : importer son composant et renseigner `component`.
 */
export const APP_ROUTES: RouteDefinition[] = [
  {
    id: "splash",
    title: "FARHATI",
    description: "Page d'accueil principale",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: SplashRouteScreen,
  },
  {
    id: "bienvenue",
    title: "Bienvenue",
    description: "Présentation de votre alliée FARHATI.",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: BienvenueScreen,
  },
  {
    id: "onboarding-2",
    title: "Présentation (2/4)",
    description:
      "La suite de la présentation guidée FARHATI sera bientôt disponible.",
    showBottomNav: false,
    showHeader: true,
    navTab: "accueil",
  },
  {
    id: "onboarding-3",
    title: "Présentation (3/4)",
    description:
      "Cette étape de présentation FARHATI sera bientôt disponible.",
    showBottomNav: false,
    showHeader: true,
    navTab: "accueil",
  },
  {
    id: "onboarding-4",
    title: "Présentation (4/4)",
    description:
      "Cette étape de présentation FARHATI sera bientôt disponible.",
    showBottomNav: false,
    showHeader: true,
    navTab: "accueil",
  },
  {
    id: "commencer",
    title: "Commencer",
    description:
      "Choisissez votre profil Mariée ou Membre pour accéder à FARHATI.",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: CommencerScreen,
  },
  {
    id: "connexion",
    title: "Connexion",
    description: "Connectez-vous pour retrouver votre préparation de mariage.",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: ConnexionScreen,
  },
  {
    id: "mot-de-passe-oublie",
    title: "Mot de passe oublié",
    description:
      "Recevez un lien ou un code pour réinitialiser votre mot de passe.",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: ForgotPasswordScreen,
  },
  {
    id: "lien-envoye",
    title: "Lien envoyé",
    description: "Vérifiez votre boîte mail ou SMS pour réinitialiser votre mot de passe.",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: ResetLinkSentScreen,
  },
  {
    id: "creation-mot-de-passe",
    title: "Nouveau mot de passe",
    description: "Choisissez un nouveau mot de passe sécurisé.",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: CreatePasswordScreen,
  },
  {
    id: "reinitialisation",
    title: "Réinitialisation",
    description: "Créez un nouveau mot de passe sécurisé pour votre compte FARHATI.",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: CreatePasswordScreen,
  },
  {
    id: "verification-email",
    title: "Vérifiez votre email",
    description: "Saisissez le code à 6 chiffres envoyé à votre adresse email.",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: VerifyEmailScreen,
  },
  {
    id: "verification-telephone",
    title: "Vérifiez votre numéro",
    description: "Saisissez le code à 6 chiffres envoyé par SMS.",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: VerifyPhoneScreen,
  },
  {
    id: "confirmation-compte",
    title: "Confirmation",
    description: "Votre compte FARHATI est prêt.",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: AccountConfirmedScreen,
  },
  {
    id: "rejoindre-espace",
    title: "Rejoindre un espace",
    description: "Rejoignez l'espace de collaboration de la mariée.",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: JoinSpaceOnboardingScreen,
  },
  {
    id: "inscription",
    title: "Inscription",
    description:
      "Créez votre compte FARHATI et commencez votre préparation de mariage.",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: InscriptionScreen,
  },
  {
    id: "accueil",
    title: "Accueil",
    description:
      "Tableau de bord relié à votre trousseau et à votre budget en DA.",
    showBottomNav: true,
    showHeader: false,
    navTab: "accueil",
    component: AccueilScreen,
  },
  {
    id: "farhati-ai",
    title: "FARHATI AI",
    description:
      "Conseillère intelligente pour organiser votre trousseau et vos préparatifs.",
    showBottomNav: true,
    showHeader: false,
    navTab: "farhati-ai",
    component: FarhatiAIScreen,
  },
  {
    id: "trousseau",
    title: "Mon Trousseau",
    description:
      "Vue générale et progression globale de votre trousseau de mariage.",
    showBottomNav: true,
    showHeader: false,
    navTab: "trousseau",
    component: TrousseauDashboardScreen,
  },
  {
    id: "trousseau-categories",
    title: "Mes catégories",
    description:
      "Organisez votre trousseau selon vos envies et vos besoins.",
    showBottomNav: true,
    showHeader: false,
    navTab: "trousseau",
    component: TrousseauCategoriesScreen,
  },
  {
    id: "trousseau-looks",
    title: "Mix & Match · Créer un Look",
    description: "Composez une tenue avec les articles de votre trousseau.",
    showBottomNav: true,
    showHeader: false,
    navTab: "trousseau",
    component: TrousseauLooksScreen,
  },
  {
    id: "trousseau-mes-looks",
    title: "Mes Looks",
    description: "Retrouvez vos tenues préférées et modifiez-les à tout moment.",
    showBottomNav: true,
    showHeader: false,
    navTab: "trousseau",
    component: TrousseauSavedLooksScreen,
  },
  {
    id: "trousseau-look-details",
    title: "Détails du Look",
    description: "Toutes les pièces qui composent cette tenue.",
    showBottomNav: true,
    showHeader: false,
    navTab: "trousseau",
    component: TrousseauLookDetailsScreen,
  },
  {
    id: "trousseau-harmonie-couleurs",
    title: "Harmonie des couleurs",
    description: "Palette, associations et conseils à partir des couleurs de vos articles.",
    showBottomNav: true,
    showHeader: false,
    navTab: "trousseau",
    component: TrousseauColorHarmonyScreen,
  },
  {
    id: "trousseau-categorie",
    title: "Détail catégorie",
    description:
      "Articles, quantités, variantes et statuts d'une catégorie du trousseau.",
    showBottomNav: true,
    showHeader: false,
    navTab: "trousseau",
    component: TrousseauCategoryDetailScreen,
  },
  {
    id: "trousseau-article",
    title: "Détails de l'article",
    description:
      "Consultation et suivi des variantes et statuts d'un article.",
    showBottomNav: true,
    showHeader: false,
    navTab: "trousseau",
    component: TrousseauItemDetailScreen,
  },
  {
    id: "trousseau-article-edition",
    title: "Article du trousseau",
    description:
      "Ajouter ou modifier un article avec variantes de couleurs et tailles.",
    showBottomNav: true,
    showHeader: false,
    navTab: "trousseau",
    component: TrousseauItemFormScreen,
  },
  {
    id: "trousseau-gerer-categories",
    title: "Gérer les catégories",
    description:
      "Ajouter, modifier, supprimer ou réorganiser les catégories du trousseau.",
    showBottomNav: true,
    showHeader: false,
    navTab: "trousseau",
    component: TrousseauManageCategoriesScreen,
  },
  {
    id: "taches",
    title: "Mes tâches",
    description:
      "Checklist détaillée pour suivre sereinement chaque étape du mariage.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: TachesScreen,
  },
  {
    id: "inspiration",
    title: "Inspiration",
    description:
      "Galerie élégante de tenues modestes, décoration florale et art de vivre.",
    showBottomNav: true,
    showHeader: true,
    navTab: "plus",
    component: InspirationsGalleryScreen,
  },
  {
    id: "plus",
    title: "Plus",
    description:
      "Accès à la collaboration, budget, planning, tâches, inspiration, marketplace, invités, Mode Jour J, Mon Espace et notifications.",
    showBottomNav: true,
    showHeader: true,
    navTab: "plus",
    component: PlusMenuScreen,
  },
  {
    id: "budget",
    title: "Budget AI",
    description:
      "Suivi précis de vos dépenses et du montant restant en dinars algériens (DA).",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: BudgetAIScreen,
  },
  {
    id: "budget-detail",
    title: "Détail du budget",
    description:
      "Dépenses, coûts estimés, plafonds par catégorie, statistiques et alertes.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: BudgetDetailScreen,
  },
  {
    id: "planning",
    title: "Smart Planning",
    description:
      "Calendrier de vos rendez-vous, essayages, tâches prioritaires et compte à rebours.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: SmartPlanningScreen,
  },
  {
    id: "beaute-soins",
    title: "Beauté & Soins",
    description: "Routine skincare et mise en beauté pour le mariage.",
    showBottomNav: true,
    showHeader: false,
    navTab: "accueil",
    component: BeauteSoinsScreen,
  },
  {
    id: "style",
    title: "Style",
    description: "Conseils morphologie, tenues et couleurs.",
    showBottomNav: true,
    showHeader: false,
    navTab: "accueil",
    component: StyleScreen,
  },
  {
    id: "marketplace",
    title: "Marketplace",
    description:
      "Boutiques mariage, prestataires locaux et découverte sur carte interactive.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: MarketplaceScreen,
  },
  {
    id: "invites",
    title: "Invités",
    description:
      "Liste complète des invités, catégories, présences et affectation aux tables.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: InvitesScreen,
  },
  {
    id: "invite-editeur",
    title: "Ajouter un invité",
    description:
      "Ajoutez ou modifiez un invité, ses accompagnants, son statut et sa table.",
    showBottomNav: false,
    showHeader: false,
    navTab: "plus",
    component: InviteEditorScreen,
  },
  {
    id: "tables",
    title: "Gestion des tables",
    description:
      "Organisez vos tables et suivez le nombre de places occupées.",
    showBottomNav: false,
    showHeader: false,
    navTab: "plus",
    component: TablesScreen,
  },
  {
    id: "valises",
    title: "Mes valises & cartons",
    description:
      "Organisez vos valises, vos cartons, leurs articles et leurs statuts de préparation.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: ValisesScreen,
  },
  {
    id: "valise-cartons",
    title: "Mes valises & cartons",
    description:
      "Organisez vos valises, vos cartons, leurs articles et leurs statuts de préparation.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: ValisesScreen,
  },
  {
    id: "valise-details",
    title: "Détails du contenant",
    description:
      "Consultez et gérez le contenu, les quantités et le statut de votre contenant.",
    showBottomNav: false,
    showHeader: false,
    navTab: "plus",
    component: ValiseDetailsScreen,
  },
  {
    id: "valise-editeur",
    title: "Ajouter une valise / un carton",
    description:
      "Ajoutez ou modifiez une valise ou un carton dans votre préparation.",
    showBottomNav: false,
    showHeader: false,
    navTab: "plus",
    component: ValiseEditorScreen,
  },
  {
    id: "mode-jour-j",
    title: "Mode Jour J",
    description:
      "Compte à rebours, déroulé heure par heure et trousse d'urgence du grand jour.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: ModeJourJScreen,
  },
  {
    id: "notifications",
    title: "Notifications",
    description:
      "Rappels importants, alertes budget et activité de votre espace.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: NotificationsScreen,
  },
  {
    id: "literie",
    title: "Ma Literie",
    description:
      "Organisation dédiée au linge de maison, literie et décoration intérieure.",
    showBottomNav: true,
    showHeader: false,
    navTab: "trousseau",
    component: TrousseauCategoryDetailScreen,
  },
  {
    id: "notes",
    title: "Notes",
    description:
      "Carnet personnel pour conserver vos idées, adresses et mesures.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: NotesScreen,
  },
  {
    id: "note-editeur",
    title: "Éditeur de note",
    description: "Rédaction et édition de note personnelle.",
    showBottomNav: false,
    showHeader: false,
    navTab: "plus",
    component: NoteEditorScreen,
  },
  {
    id: "mon-espace",
    title: "Mon Espace",
    description:
      "Espace personnel entièrement privé protégé par code PIN et biométrie.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: MonEspaceScreen,
  },
  {
    id: "collaboration",
    title: "Collaboration",
    description:
      "Préparez votre mariage avec vos proches en gardant le contrôle total.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: CollaborationScreen,
  },
  {
    id: "profil",
    title: "Mon profil",
    description:
      "Votre profil personnel, vos statistiques et vos préférences FARHATI.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: ProfilScreen,
  },
  {
    id: "parametres",
    title: "Paramètres",
    description: "Gérez vos préférences et les réglages de votre compte.",
    showBottomNav: false,
    showHeader: false,
    navTab: "plus",
    component: ParametresScreen,
  },
  {
    id: "palette-beaute",
    title: "Palette Beauté",
    description: "Conservez vos inspirations et vos couleurs beauté.",
    showBottomNav: true,
    showHeader: true,
    navTab: "plus",
    component: PaletteBeauteScreen,
  },
  {
    id: "mes-informations",
    title: "Mes informations",
    description:
      "Modifiez vos informations personnelles et votre mot de passe.",
    showBottomNav: false,
    showHeader: false,
    navTab: "plus",
    component: MesInformationsScreen,
  },
  {
    id: "confidentialite",
    title: "Confidentialité",
    description: "Protection et stockage local de vos données personnelles.",
    showBottomNav: false,
    showHeader: false,
    navTab: "plus",
    component: ConfidentialiteScreen,
  },
  {
    id: "a-propos",
    title: "À propos de Farhati",
    description: "Informations et version de l'application FARHATI.",
    showBottomNav: false,
    showHeader: false,
    navTab: "plus",
    component: AProposScreen,
  },
  {
    id: "langue",
    title: "Langue",
    description: "Choisissez la langue de votre interface FARHATI.",
    showBottomNav: true,
    showHeader: true,
    navTab: "plus",
    component: LanguageRouteScreen,
  },
];

const ROUTE_MAP: Record<RouteId, RouteDefinition> = APP_ROUTES.reduce(
  (acc, route) => {
    acc[route.id] = route;
    return acc;
  },
  {} as Record<RouteId, RouteDefinition>
);

export function getRouteById(id: RouteId): RouteDefinition {
  return ROUTE_MAP[id] || ROUTE_MAP.splash;
}

export function isRouteId(value: string): value is RouteId {
  return value in ROUTE_MAP;
}

function readInitialRouteFromHash(): RouteId {
  try {
    const raw = window.location.hash.replace(/^#\/?/, "").trim();
    const clean = raw.split("?")[0] || "";
    if (isRouteId(clean)) return clean;
  } catch {
    // Ignore hash access errors
  }
  return "splash";
}

export function NavigationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [history, setHistory] = useState<RouteId[]>(() => [
    readInitialRouteFromHash(),
  ]);

  const currentId = history[history.length - 1] || "splash";
  const currentRoute = getRouteById(currentId);

  const syncHash = useCallback((id: RouteId) => {
    try {
      const targetHash = `#/${id}`;
      const currentBase = (window.location.hash || "").split("?")[0];
      if (currentBase !== targetHash) {
        window.history.replaceState(null, "", targetHash);
      }
    } catch {
      // Ignore history API restrictions in sandboxed iframes
    }
  }, []);

  useEffect(() => {
    syncHash(currentId);
  }, [currentId, syncHash]);

  useEffect(() => {
    const onHashChange = () => {
      const next = readInitialRouteFromHash();
      setHistory((prev) => {
        if (prev[prev.length - 1] === next) return prev;
        return [...prev, next];
      });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = useCallback((to: RouteId) => {
    setHistory((prev) => {
      if (prev[prev.length - 1] === to) return prev;
      return [...prev, to];
    });
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length > 1) {
        return prev.slice(0, -1);
      }
      if (prev[0] !== "splash") {
        return ["splash"];
      }
      return prev;
    });
  }, []);

  const value = useMemo<NavigationContextValue>(
    () => ({
      currentRoute,
      history,
      navigate,
      goBack,
    }),
    [currentRoute, history, navigate, goBack]
  );

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}

// Keep the shared navigation context stable during route-table hot updates.
export { useNavigation } from "./navigationContext";
