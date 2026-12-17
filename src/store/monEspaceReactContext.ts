import { createContext } from "react";
import type { MonEspaceContextValue } from "./monEspaceContext";

export const MonEspaceReactContext = createContext<MonEspaceContextValue | null>(null);
