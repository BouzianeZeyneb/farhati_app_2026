import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { BottomNavTabId } from "./components/BottomNavBar";
import { AProposScreen } from "./screens/AProposScreen";
import { AccueilScreen } from "./screens/AccueilScreen";
import { BienvenueScreen } from "./screens/BienvenueScreen";
import { ConfidentialiteScreen } from "./screens/ConfidentialiteScreen";
import { ConnexionScreen } from "./screens/ConnexionScreen";
import { InscriptionScreen } from "./screens/InscriptionScreen";
import { MesInformationsScreen } from "./screens/MesInformationsScreen";
import { NoteEditorScreen } from "./screens/NoteEditorScreen";
import { NotesScreen } from "./screens/NotesScreen";
import { NotificationsScreen } from "./screens/NotificationsScreen";
import { SplashScreen } from "./screens/OnboardingScreens";
import { PlusScreen } from "./screens/PlusScreen";
import { ProfilScreen } from "./screens/ProfilScreen";
import { TachesScreen } from "./screens/TachesScreen";

export type RouteId =
  | "splash"
  | "bienvenue"
  | "onboarding-2"
  | "onboarding-3"
  | "onboarding-4"
  | "commencer"
  | "connexion"
  | "mot-de-passe-oublie"
  | "reinitialisation"
  | "inscription"
  | "accueil"
  | "notifications"
  | "farhati-ai"
  | "trousseau"
  | "taches"
  | "inspiration"
  | "plus"
  | "budget"
  | "planning"
  | "literie"
  | "notes"
  | "note-editeur"
  | "mon-espace"
  | "profil"
  | "mes-informations"
  | "confidentialite"
  | "a-propos";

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
      "Votre accès personnalisé vers la connexion FARHATI sera bientôt disponible.",
    showBottomNav: false,
    showHeader: true,
    navTab: "accueil",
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
      "La récupération sécurisée de votre mot de passe sera bientôt disponible.",
    showBottomNav: false,
    showHeader: true,
    navTab: "accueil",
  },
  {
    id: "reinitialisation",
    title: "Réinitialisation",
    description:
      "La réinitialisation de votre mot de passe sera bientôt disponible.",
    showBottomNav: false,
    showHeader: true,
    navTab: "accueil",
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
    id: "notifications",
    title: "Notifications",
    description: "Vos rappels d'échéances et alertes personnalisées.",
    showBottomNav: false,
    showHeader: false,
    navTab: "accueil",
    component: NotificationsScreen,
  },
  {
    id: "farhati-ai",
    title: "FARHATI AI",
    description:
      "Conseillère intelligente pour organiser votre trousseau et vos préparatifs.",
    showBottomNav: true,
    showHeader: true,
    navTab: "farhati-ai",
  },
  {
    id: "trousseau",
    title: "Trousseau",
    description:
      "Suivi complet des articles de votre trousseau, quantités et montants en DA.",
    showBottomNav: true,
    showHeader: true,
    navTab: "trousseau",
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
  },
  {
    id: "plus",
    title: "Plus",
    description:
      "Accès au budget, planning, literie, notes, espace familial et profil.",
    showBottomNav: true,
    showHeader: false,
    navTab: "plus",
    component: PlusScreen,
  },
  {
    id: "budget",
    title: "Budget",
    description:
      "Suivi précis de vos dépenses et du montant restant en dinars algériens (DA).",
    showBottomNav: true,
    showHeader: true,
    navTab: "plus",
  },
  {
    id: "planning",
    title: "Planning",
    description:
      "Calendrier de vos rendez-vous, essayages et cérémonies familiales.",
    showBottomNav: true,
    showHeader: true,
    navTab: "plus",
  },
  {
    id: "literie",
    title: "Literie & Maison",
    description:
      "Organisation dédiée au linge de maison, literie et décoration intérieure.",
    showBottomNav: true,
    showHeader: true,
    navTab: "trousseau",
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
      "Partage familial et coordination avec vos proches de confiance.",
    showBottomNav: true,
    showHeader: true,
    navTab: "plus",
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
    const clean = window.location.hash.replace(/^#\/?/, "").trim();
    if (isRouteId(clean)) return clean;
  } catch {
    // Ignore hash access errors
  }
  return "splash";
}

interface NavigationContextValue {
  currentRoute: RouteDefinition;
  history: RouteId[];
  navigate: (to: RouteId) => void;
  goBack: () => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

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
      if (window.location.hash !== targetHash) {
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

export function useNavigation(): NavigationContextValue {
  const ctx = useContext(NavigationContext);
  if (!ctx) {
    throw new Error(
      "useNavigation doit être utilisé à l'intérieur de NavigationProvider"
    );
  }
  return ctx;
}
