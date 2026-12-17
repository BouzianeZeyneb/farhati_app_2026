import { createContext } from "react";
import type { FarhatiStoreContextValue } from "./farhatiStore";

export const FarhatiStoreContext = createContext<FarhatiStoreContextValue | null>(null);
