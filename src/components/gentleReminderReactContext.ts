import { createContext } from "react";
import type { GentleReminderContextValue } from "./GentleReminderContext";

export const GentleReminderReactContext = createContext<GentleReminderContextValue | null>(null);
