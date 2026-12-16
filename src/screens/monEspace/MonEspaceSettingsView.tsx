import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  Clock,
  Download,
  Fingerprint,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  FarhatiBlushHeader,
  FarhatiBlushSurface,
} from "../../components/FarhatiBlushUI";
import { Modal } from "../../components/Modal";
import { useMonEspace } from "../../store/monEspaceContext";
import type { AutoLockMinutes } from "../../types/monEspace";

export function MonEspaceSettingsView({ onBack }: { onBack: () => void }) {
  const {
    meta,
    vaultData,
    biometricCapability,
    lockNow,
    changePin,
    toggleBiometrics,
    updateLockSettings,
    wipeAllData,
  } = useMonEspace();

  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinSuccess, setPinSuccess] = useState<string | null>(null);

  const [bioMessage, setBioMessage] = useState<string | null>(null);
  const [wipeModalOpen, setWipeModalOpen] = useState(false);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    setPinSuccess(null);

    if (!/^\d{4}$/.test(currentPin) || !/^\d{4}$/.test(newPin)) {
      setPinError("Les codes PIN doivent contenir exactement 4 chiffres.");
      return;
    }
    if (newPin !== confirmPin) {
      setPinError("La confirmation du nouveau code PIN ne correspond pas.");
      return;
    }

    const res = await changePin(currentPin, newPin);
    if (!res.ok) {
      setPinError(res.error);
      return;
    }

    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
    setPinSuccess("Votre code PIN a été modifié et vos données ont été rechiffrées.");
    window.setTimeout(() => {
      setPinModalOpen(false);
      setPinSuccess(null);
    }, 1200);
  };

  const handleToggleBiometric = async () => {
    setBioMessage(null);
    const next = !(meta?.biometricEnabled ?? false);
    const res = await toggleBiometrics(next);
    if (!res.ok) {
      setBioMessage(res.error);
    } else if (next) {
      setBioMessage("Empreinte digitale activée pour déverrouiller Mon Espace.");
    } else {
      setBioMessage("Authentification biométrique désactivée.");
    }
  };

  const handleExport = () => {
    if (!vaultData) return;
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        source: "FARHATI - Mon Espace",
        data: vaultData,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `farhati-mon-espace-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore download errors in restricted containers
    }
  };

  return (
    <FarhatiBlushSurface className="pb-4">
      <div className="relative z-10 space-y-4">
        {/* Top Bar */}
        <FarhatiBlushHeader
          title="Paramètres Mon Espace"
          onBack={onBack}
          backAriaLabel="Retour à Mon Espace"
        />

        {/* Section 1: Sécurité & Confidentialité */}
        <section className="space-y-2">
          <h2 className="text-[13px] font-semibold text-[var(--farhati-forest)] px-1">
            Sécurité &amp; Confidentialité
          </h2>

          <div className="farhati-blush-card divide-y divide-[var(--farhati-blush-border)]/70 overflow-hidden">
            {/* Immediate Lock */}
            <button
              type="button"
              onClick={lockNow}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF3EE] text-start cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#EEF3EC] text-[#334A34] flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-[#222D23]">
                    Verrouiller immédiatement
                  </div>
                  <div className="text-[11px] text-[#6A7468]">
                    Ferme l&apos;accès et efface les données déchiffrées de la mémoire
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#334A34] shrink-0">
                Verrouiller
              </span>
            </button>

            {/* Change PIN */}
            <button
              type="button"
              onClick={() => {
                setPinError(null);
                setPinSuccess(null);
                setCurrentPin("");
                setNewPin("");
                setConfirmPin("");
                setPinModalOpen(true);
              }}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF3EE] text-start cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FAF1EC] text-[#334A34] flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-[#222D23]">
                    Changer le code PIN
                  </div>
                  <div className="text-[11px] text-[#6A7468]">
                    Rechiffrer votre espace avec un nouveau code à 4 chiffres
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#7A9175] shrink-0" />
            </button>

            {/* Biometric Auth Toggle */}
            <div className="px-4 py-3.5 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#FAF1EC] text-[#334A34] flex items-center justify-center shrink-0">
                    <Fingerprint className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold text-[#222D23]">
                      Utiliser l&apos;empreinte digitale
                    </div>
                    <div className="text-[11px] text-[#6A7468]">
                      {biometricCapability.available
                        ? biometricCapability.label
                        : "Non disponible — code PIN utilisé en secours"}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(meta?.biometricEnabled)}
                  onClick={() => void handleToggleBiometric()}
                  className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    meta?.biometricEnabled ? "bg-[#334A34]" : "bg-[#D5CBB9]"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      meta?.biometricEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {bioMessage && (
                <p className="text-[11.5px] text-[#334A34] bg-[#F3EFE8] rounded-xl px-3 py-1.5">
                  {bioMessage}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Section 2: Verrouillage automatique & Sortie */}
        <section className="space-y-2">
          <h2 className="text-[13px] font-semibold text-[#334A34] px-1">
            Options de verrouillage
          </h2>

          <div className="farhati-blush-card divide-y divide-[var(--farhati-blush-border)]/70 overflow-hidden">
            {/* Auto-lock duration */}
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FAF1EC] text-[#334A34] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-[#222D23]">
                    Verrouillage automatique
                  </div>
                  <div className="text-[11px] text-[#6A7468]">
                    Après une période d&apos;inactivité
                  </div>
                </div>
              </div>

              <select
                aria-label="Délai de verrouillage automatique"
                value={meta?.autoLockMinutes ?? 5}
                onChange={(e) =>
                  void updateLockSettings({
                    autoLockMinutes: Number(e.target.value) as AutoLockMinutes,
                  })
                }
                className="min-h-[36px] px-3 rounded-full bg-[#FAF6EF] border border-[#DFD4C3] text-xs font-semibold text-[#2B352C] shrink-0"
              >
                <option value={1}>Après 1 min</option>
                <option value={5}>Après 5 min</option>
                <option value={15}>Après 15 min</option>
                <option value={0}>Jamais</option>
              </select>
            </div>

            {/* Lock on exit */}
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FAF1EC] text-[#334A34] flex items-center justify-center shrink-0">
                  <LogOut className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-[#222D23]">
                    Verrouiller en quittant
                  </div>
                  <div className="text-[11px] text-[#6A7468]">
                    Redemander l&apos;authentification à chaque sortie du module
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={meta?.lockOnExit ?? true}
                onClick={() =>
                  void updateLockSettings({
                    lockOnExit: !(meta?.lockOnExit ?? true),
                  })
                }
                className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                  meta?.lockOnExit ?? true ? "bg-[#334A34]" : "bg-[#D5CBB9]"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    meta?.lockOnExit ?? true ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Section 3: Gestion des données */}
        <section className="space-y-2">
          <h2 className="text-[13px] font-semibold text-[#334A34] px-1">
            Gestion des données
          </h2>

          <div className="farhati-blush-card divide-y divide-[var(--farhati-blush-border)]/70 overflow-hidden">
            <button
              type="button"
              onClick={handleExport}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF3EE] text-start cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FAF1EC] text-[#334A34] flex items-center justify-center shrink-0">
                  <Download className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-[#222D23]">
                    Exporter mes données
                  </div>
                  <div className="text-[11px] text-[#6A7468]">
                    Sauvegarde locale de votre journal, notes et souvenirs
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#7A9175] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setWipeModalOpen(true)}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FDF1F2] text-start cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FDF1F2] text-[#9B3B46] flex items-center justify-center shrink-0">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-[#9B3B46]">
                    Supprimer mes données personnelles
                  </div>
                  <div className="text-[11px] text-[#8E5B61]">
                    Efface le coffre chiffré et réinitialise le code PIN
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C86A72] shrink-0" />
            </button>
          </div>
        </section>

        <div className="rounded-[18px] bg-[#EEF3EC]/85 border border-[#D3DFCE] px-3.5 py-2.5 flex items-center gap-2.5 text-[11.5px] text-[#334A34]">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            Protection active : AES-256-GCM local, PIN dérivé via PBKDF2 (jamais stocké en clair).
          </span>
        </div>
      </div>

      {/* Change PIN Modal */}
      <Modal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        title="Modifier le code PIN"
      >
        <form onSubmit={handlePinSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Code PIN actuel (4 chiffres)
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              required
              value={currentPin}
              onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ""))}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm tracking-[0.4em] text-[#2B352C]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Nouveau code PIN (4 chiffres)
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              required
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm tracking-[0.4em] text-[#2B352C]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Confirmer le nouveau code PIN
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              required
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm tracking-[0.4em] text-[#2B352C]"
            />
          </div>

          {pinError && (
            <p className="text-xs font-medium text-[#9B3B46] bg-[#FDF1F2] border border-[#E7B6BC] rounded-xl px-3 py-2">
              {pinError}
            </p>
          )}
          {pinSuccess && (
            <p className="text-xs font-medium text-[#334A34] bg-[#EEF3EC] border border-[#C9D8C5] rounded-xl px-3 py-2">
              {pinSuccess}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPinModalOpen(false)}
              className="min-h-[44px] px-5 rounded-full border border-[#DFD4C3] text-sm font-medium text-[#5A6559] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-full bg-[#334A34] text-white text-sm font-medium cursor-pointer"
            >
              Valider
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete All Data Confirmation Modal */}
      <Modal
        open={wipeModalOpen}
        onClose={() => setWipeModalOpen(false)}
        title="Supprimer mes données"
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#9B3B46] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-[#6E2A33] leading-relaxed">
              Cette action effacera définitivement votre journal, vos inspirations, vos préférences, vos notes privées, vos souvenirs ainsi que votre code PIN. Les autres modules de FARHATI ne seront pas affectés.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setWipeModalOpen(false)}
              className="min-h-[44px] px-5 rounded-full border border-[#DFD4C3] text-sm font-medium text-[#5A6559] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={async () => {
                setWipeModalOpen(false);
                await wipeAllData();
              }}
              className="min-h-[44px] px-5 rounded-full bg-[#9B3B46] text-white text-sm font-semibold cursor-pointer"
            >
              Tout supprimer
            </button>
          </div>
        </div>
      </Modal>
    </FarhatiBlushSurface>
  );
}
