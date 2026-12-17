import React, { createContext, useContext } from "react";
import type { RouteDefinition, RouteId } from "./routes";

export interface NavigationContextValue {
  currentRoute: RouteDefinition;
  history: RouteId[];
  navigate: (to: RouteId) => void;
  goBack: () => void;
}

export const NavigationContext = createContext<NavigationContextValue | null>(null);

export function useNavigation(): NavigationContextValue {
  const context = useContext(NavigationContext);
  if (!context) throw new Error("useNavigation doit être utilisé à l’intérieur de NavigationProvider");
  return context;
}
