import React from "react";
import { ComingSoonScreen } from "./components/ComingSoonScreen";
import { GentleReminderProvider } from "./components/GentleReminderContext";
import { MobileShell } from "./components/MobileShell";
import { NavigationProvider, useNavigation } from "./routes";
import { FarhatiStoreProvider } from "./store/farhatiStore";

function FarhatiRouterOutlet() {
  const { currentRoute, navigate, goBack } = useNavigation();
  const ActiveScreen = currentRoute.component;

  if (!currentRoute.showHeader && !currentRoute.showBottomNav && ActiveScreen) {
    return <ActiveScreen navigate={navigate} goBack={goBack} />;
  }

  const isBlushShell =
    currentRoute.id === "accueil" ||
    currentRoute.id === "taches" ||
    currentRoute.id === "notes" ||
    currentRoute.id === "plus" ||
    currentRoute.id === "marketplace" ||
    currentRoute.id === "profil" ||
    currentRoute.id === "budget" ||
    currentRoute.id === "budget-detail" ||
    currentRoute.id === "planning" ||
    currentRoute.id === "farhati-ai" ||
    currentRoute.id === "beaute-soins" ||
    currentRoute.id === "style" ||
    currentRoute.id === "invites" ||
    currentRoute.id === "valises";

  const isChatViewport = currentRoute.id === "farhati-ai";

  return (
    <MobileShell
      title={currentRoute.title}
      showHeader={currentRoute.showHeader}
      showBack={true}
      onBack={goBack}
      showBottomNav={currentRoute.showBottomNav}
      activeTab={currentRoute.navTab}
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
            currentRoute.id === "onboarding-4" ||
            currentRoute.id === "commencer"
              ? "Passer"
              : undefined
          }
          onSecondaryAction={
            currentRoute.id === "onboarding-2" ||
            currentRoute.id === "onboarding-3" ||
            currentRoute.id === "onboarding-4" ||
            currentRoute.id === "commencer"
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
      <NavigationProvider>
        <GentleReminderProvider>
          <FarhatiRouterOutlet />
        </GentleReminderProvider>
      </NavigationProvider>
    </FarhatiStoreProvider>
  );
}
