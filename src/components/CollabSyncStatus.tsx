import React from "react";
import { RefreshCw, WifiOff, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import type { SyncStatus } from "../types/collaboration";

export function CollabSyncPill({
  syncStatus,
  isOfflineMode,
}: {
  syncStatus: SyncStatus;
  isOfflineMode?: boolean;
}) {
  if (syncStatus === "loading") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5EBDC] text-[#7D6027] text-[11px] font-semibold">
        <Loader2 className="w-3 h-3 animate-spin" />
        <span>Synchronisation...</span>
      </span>
    );
  }

  if (syncStatus === "offline" || isOfflineMode) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF1F2] border border-[#E7B6BC] text-[#9B3B46] text-[11px] font-semibold">
        <WifiOff className="w-3 h-3" />
        <span>Hors ligne</span>
      </span>
    );
  }

  if (syncStatus === "unavailable") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF1F2] border border-[#E7B6BC] text-[#9B3B46] text-[11px] font-semibold">
        <AlertCircle className="w-3 h-3" />
        <span>Service indisponible</span>
      </span>
    );
  }

  if (syncStatus === "sync_error") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF1F2] border border-[#E7B6BC] text-[#9B3B46] text-[11px] font-semibold">
        <AlertCircle className="w-3 h-3" />
        <span>Erreur de synchro</span>
      </span>
    );
  }

  if (syncStatus === "synced") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF3EC] text-[#334A34] text-[11px] font-semibold">
        <CheckCircle2 className="w-3 h-3" />
        <span>Synchronisé</span>
      </span>
    );
  }

  if (syncStatus === "connected") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF3EC] text-[#334A34] text-[11px] font-semibold">
        <CheckCircle2 className="w-3 h-3" />
        <span>Connecté</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F3ECE0] text-[#6B5A42] text-[11px] font-semibold">
      <span>Non connecté</span>
    </span>
  );
}

export function CollabSyncAlertBanner({
  syncStatus,
  syncError,
  isOfflineMode,
  onRetry,
}: {
  syncStatus: SyncStatus;
  syncError: string | null;
  isOfflineMode: boolean;
  onRetry: () => void;
}) {
  const showBanner =
    syncStatus === "offline" ||
    syncStatus === "unavailable" ||
    syncStatus === "sync_error" ||
    isOfflineMode;

  if (!showBanner) return null;

  const message =
    syncError ||
    (syncStatus === "offline"
      ? "Vous êtes hors ligne. Vérifiez votre connexion Internet."
      : "Le service FARHATI est indisponible. Vérifiez votre connexion.");

  return (
    <div
      role="status"
      className="rounded-[18px] bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-xs text-[#9B3B46]"
    >
      <div className="flex items-start gap-2 min-w-0">
        {syncStatus === "offline" ? (
          <WifiOff className="w-4 h-4 shrink-0 mt-0.5" />
        ) : (
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
        )}
        <div className="min-w-0">
          <p className="font-semibold leading-snug">{message}</p>
          {isOfflineMode && (
            <p className="text-[11px] opacity-85 mt-0.5">
              Affichage des dernières données enregistrées localement.
            </p>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="px-3 py-1.5 rounded-full bg-white border border-[#E7B6BC] text-[#9B3B46] hover:bg-[#FAF0F1] text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
      >
        <RefreshCw className="w-3 h-3" />
        <span>Réessayer</span>
      </button>
    </div>
  );
}
