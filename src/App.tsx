import React, { useEffect } from "react";
import { ComingSoonScreen } from "./components/ComingSoonScreen";
import { GentleReminderProvider } from "./components/GentleReminderContext";
import { MobileShell } from "./components/MobileShell";
import {
  NavigationProvider,
  useNavigation,
  type RouteId,
  type RouteScreenProps,
} from "./routes";
import { MemberCollaborationModuleScreen } from "./screens/member/MemberCollaborationModuleScreen";
import { MemberHomeScreen } from "./screens/member/MemberHomeScreen";
import {
  MemberPlusModuleScreen,
  MemberProfileScreen,
} from "./screens/member/MemberPlusScreens";
import { MemberTrousseauModuleScreen } from "./screens/member/MemberTrousseauScreens";
import { FarhatiStoreProvider, useFarhatiStore } from "./store/farhatiStore";
import { MonEspaceProvider } from "./store/monEspaceContext";
import {
  CollaborationProvider,
  useCollaboration,
} from "./store/collaborationContext";

const BRIDE_ONLY_ROUTES: RouteId[] = [
  "farhati-ai",
  "mon-espace",
  "budget",
  "budget-detail",
  "literie",
  "notes",
  "note-editeur",
  "taches",
  "trousseau-categories",
  "trousseau-categorie",
  "trousseau-article",
  "trousseau-article-edition",
  "trousseau-gerer-categories",
  "planning",
  "beaute-soins",
  "style",
  "inspiration",
  "marketplace",
  "invites",
  "invite-editeur",
  "tables",
  "valises",
  "valise-cartons",
  "valise-details",
  "valise-editeur",
  "mode-jour-j",
  "notifications",
  "mes-informations",
  "confidentialite",
  "a-propos",
  "langue",
];

function FarhatiRouterOutlet() {
  const { currentRoute, navigate, goBack } = useNavigation();
  const { user } = useCollaboration();
  const { syncExternalSession } = useFarhatiStore();
  const isMemberSession = user?.profileType === "MEMBRE";

  useEffect(() => {
    if (user) {
      syncExternalSession({
        accountId: user.id,
        emailOrPhone: user.email || user.phone || "",
        name: user.name,
        rememberMe: true,
        loggedInAt: new Date().toISOString(),
      });
    }
  }, [user, syncExternalSession]);

  useEffect(() => {
    if (isMemberSession && BRIDE_ONLY_ROUTES.includes(currentRoute.id)) {
      navigate("accueil");
    }
  }, [isMemberSession, currentRoute.id, navigate]);

  if (isMemberSession && BRIDE_ONLY_ROUTES.includes(currentRoute.id)) {
    return null;
  }

  let ActiveScreen = currentRoute.component;
  if (isMemberSession) {
    if (currentRoute.id === "accueil") {
      ActiveScreen = MemberHomeScreen;
    } else if (currentRoute.id === "trousseau") {
      ActiveScreen = MemberTrousseauModuleScreen;
    } else if (currentRoute.id === "collaboration") {
      ActiveScreen = MemberCollaborationModuleScreen;
    } else if (currentRoute.id === "plus") {
      ActiveScreen = MemberPlusModuleScreen;
    } else if (currentRoute.id === "profil") {
      ActiveScreen = MemberProfileScreen;
    }
  }

  if (!currentRoute.showHeader && !currentRoute.showBottomNav && ActiveScreen) {
    return <ActiveScreen navigate={navigate} goBack={goBack} />;
  }

  const showMemberManagedHeader =
    isMemberSession &&
    (currentRoute.id === "accueil" ||
      currentRoute.id === "trousseau" ||
      currentRoute.id === "collaboration" ||
      currentRoute.id === "plus" ||
      currentRoute.id === "profil");

  const activeNavTab =
    isMemberSession && currentRoute.id === "collaboration"
      ? "collaboration"
      : currentRoute.navTab;

  const isBlushShell = isMemberSession
    ? currentRoute.id === "accueil" ||
      currentRoute.id === "trousseau" ||
      currentRoute.id === "collaboration"
    : currentRoute.id === "accueil" ||
      currentRoute.id === "trousseau" ||
      currentRoute.id === "trousseau-categories" ||
      currentRoute.id === "trousseau-categorie" ||
      currentRoute.id === "trousseau-article" ||
      currentRoute.id === "trousseau-article-edition" ||
      currentRoute.id === "trousseau-gerer-categories" ||
      currentRoute.id === "literie" ||
      currentRoute.id === "mon-espace" ||
      currentRoute.id === "mode-jour-j" ||
      currentRoute.id === "invites" ||
      currentRoute.id === "invite-editeur" ||
      currentRoute.id === "tables" ||
      currentRoute.id === "valises" ||
      currentRoute.id === "valise-cartons" ||
      currentRoute.id === "valise-details" ||
      currentRoute.id === "valise-editeur" ||
      currentRoute.id === "collaboration" ||
      currentRoute.id === "notes" ||
      currentRoute.id === "notifications" ||
      currentRoute.id === "taches" ||
      currentRoute.id === "planning" ||
      currentRoute.id === "budget" ||
      currentRoute.id === "budget-detail" ||
      currentRoute.id === "farhati-ai" ||
      currentRoute.id === "beaute-soins" ||
      currentRoute.id === "style" ||
      currentRoute.id === "marketplace" ||
      currentRoute.id === "profil";

  const isChatViewport = !isMemberSession && currentRoute.id === "farhati-ai";

  return (
    <MobileShell
      title={currentRoute.title}
      showHeader={showMemberManagedHeader ? false : currentRoute.showHeader}
      showBack={true}
      onBack={goBack}
      showBottomNav={currentRoute.showBottomNav}
      activeTab={activeNavTab}
      navMode={isMemberSession ? "member" : "bride"}
      onSelectTab={(tab) => navigate(tab)}
      shellBgClassName={isBlushShell ? "farhati-blush-bg" : undefined}
      mainClassName={
        isChatViewport
          ? "relative flex-1 flex flex-col overflow-hidden px-4 pt-3 pb-2.5"
          : isBlushShell
            ? "relative flex-1 flex flex-col overflow-y-auto overflow-x-hidden px-4 pt-3 pb-3.5"
            : undefined
      }
    >
      {ActiveScreen ? (
        <ActiveScreen navigate={navigate} goBack={goBack} />
      ) : (
        <ComingSoonScreen
          title={currentRoute.title}
          description={currentRoute.description}
          onBack={goBack}
          secondaryActionLabel={
            currentRoute.id === "onboarding-2" ||
            currentRoute.id === "onboarding-3" ||
            currentRoute.id === "onboarding-4"
              ? "Passer"
              : undefined
          }
          onSecondaryAction={
            currentRoute.id === "onboarding-2" ||
            currentRoute.id === "onboarding-3" ||
            currentRoute.id === "onboarding-4"
              ? () => navigate("connexion")
              : undefined
          }
        />
      )}
    </MobileShell>
  );
}

export default function App() {
  return (
    <FarhatiStoreProvider>
      <MonEspaceProvider>
        <CollaborationProvider>
          <NavigationProvider>
            <GentleReminderProvider>
              <FarhatiRouterOutlet />
            </GentleReminderProvider>
          </NavigationProvider>
        </CollaborationProvider>
      </MonEspaceProvider>
    </FarhatiStoreProvider>
  );
}
