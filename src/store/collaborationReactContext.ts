import { createContext } from "react";
import type { CollaborationContextValue } from "./collaborationContext";

export const CollaborationReactContext = createContext<CollaborationContextValue | null>(null);
