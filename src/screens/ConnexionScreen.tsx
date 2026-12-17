import React, { useEffect, useState } from "react";
import { Eye, EyeOff, Heart, Lock, Mail } from "lucide-react";
import ringsPhoto from "../assets/images/farhati_wedding_rings_1796687922708.jpg";
import floralCorner from "../assets/images/floral_roses_bottom_left.png";
import type { RouteId } from "../routes";
import { useCollaboration } from "../store/collaborationContext";

export function ConnexionScreen({
  navigate,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  const {
    loginAccount,
    setSelectedProfileType,
    pendingInviteToken,
    loading,
    error,
    clearError,
  } = useCollaboration();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!identifier.trim() || !password.trim()) {
      setErrorMsg("Veuillez remplir tous les champs");
      return;
    }

    setErrorMsg(null);
    const result = await loginAccount({
      identifier: identifier.trim(),
      password,
      rememberMe,
    });
    if (!result.ok || !result.user) return;

    if (result.user.profileType === "MEMBRE") {
      if (pendingInviteToken || !result.spaces || result.spaces.length === 0) {
        navigate("rejoindre-espace");
      } else {
        navigate("accueil");
      }
      return;
    }

    navigate("trousseau");
  };

  return (
    <main className="min-h-[100dvh] w-full flex items-center justify-center bg-[radial-gradient(ellipse_at_50%_27%,#fffaf7_0%,#f9e9e7_60%,#f3dcda_100%)] sm:px-4 sm:py-4">
      <section
        aria-label="Connexion FARHATI"
        className="relative isolate h-[100dvh] min-h-[640px] w-full max-w-[430px] overflow-hidden bg-[#f8e9e6] sm:h-[min(94dvh,900px)] sm:min-h-[700px] sm:rounded-[34px] sm:border sm:border-[#e6cecb] sm:shadow-[0_24px_65px_-24px_rgba(78,55,51,.28)]"
      >
        <div className="absolute inset-0 bg-[linear-gradient(160deg,#fff8f5_0%,#f6e4e2_54%,#f9e9e5_100%)]" />

        <header className="absolute inset-x-0 top-[5.5%] z-10 flex flex-col items-center text-[#425344]">
          <svg viewBox="0 0 64 42" className="h-9 w-14 text-[#bf8b70]" aria-hidden="true">
            <path d="M31.8 37C27 32.6 14 25 14 16.5 14 10.7 18.2 7 23.3 7c4 0 7 2.5 8.7 6 1.8-3.5 4.8-6 8.8-6 5.1 0 9.2 3.7 9.2 9.5 0 8.5-13 16.1-17.2 20.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" />
            <path d="M32 34c-3.3-3-9.8-6.8-9.8-12.6 0-3.6 2.4-5.9 5.4-5.9 2.1 0 3.8 1.2 4.6 3 1-1.8 2.7-3 4.8-3 3 0 5.3 2.3 5.3 5.9C42.3 27.2 35.6 31 32 34Z" fill="none" stroke="currentColor" strokeWidth="1.3" />
          </svg>
          <span className="mt-0.5 font-serif text-[19px] tracking-[0.2em]">FARHATI</span>
        </header>

        <div className="absolute inset-x-0 top-[15%] h-[30%] overflow-hidden">
          <img src={ringsPhoto} alt="Deux alliances dorées parmi des roses blanches" className="h-full w-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#f8e9e6]/20 via-transparent to-[#f8e9e6]/15" />
        </div>

        <div className="absolute inset-x-0 bottom-0 top-[37%] rounded-t-[34px] bg-[#fffdf8] shadow-[0_-12px_30px_-24px_rgba(88,55,53,.25)]">
          <svg className="pointer-events-none absolute -top-[27px] left-0 h-9 w-full" viewBox="0 0 430 40" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 24C65 2 114 2 174 22c49 17 78 18 127 0C350 2 389 4 430 23V40H0Z" fill="#fffdf8" />
          </svg>

          <img src={floralCorner} alt="" aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 z-0 w-[28%] max-w-[128px] opacity-90" />
          <img src={floralCorner} alt="" aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 z-0 w-[28%] max-w-[128px] -scale-x-100 opacity-90" />

          <div className="relative z-10 flex h-full flex-col px-6 pb-7 pt-7 sm:px-8">
            <div className="text-center">
              <h1 className="font-serif text-[25px] font-semibold leading-tight tracking-[-0.035em] text-[#354337]">
                Heureuse de vous retrouver ! <Heart className="mb-1 inline h-[18px] w-[18px] text-[#c48f79]" strokeWidth={1.7} />
              </h1>
              <p className="mx-auto mt-2 max-w-[310px] text-[13px] leading-[1.45] text-[#59645a]">
                Connectez-vous pour retrouver votre espace et continuer à organiser votre mariage.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-2.5">
              <label className="flex h-[46px] items-center rounded-full border border-[#ead8d5] bg-[#fffdfa] px-3 shadow-[0_3px_9px_-6px_rgba(105,68,66,.28)] focus-within:border-[#c99c89]">
                <Mail className="h-[17px] w-[17px] shrink-0 text-[#49594e]" strokeWidth={1.7} />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                    if (error) clearError();
                  }}
                  placeholder="Adresse e-mail"
                  autoComplete="username"
                  aria-label="Adresse e-mail ou téléphone"
                  className="w-full bg-transparent px-2.5 text-[13px] text-[#384239] placeholder:text-[#8a8581] focus:outline-none"
                />
              </label>

              <label className="flex h-[46px] items-center rounded-full border border-[#ead8d5] bg-[#fffdfa] px-3 shadow-[0_3px_9px_-6px_rgba(105,68,66,.28)] focus-within:border-[#c99c89]">
                <Lock className="h-[17px] w-[17px] shrink-0 text-[#49594e]" strokeWidth={1.7} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                    if (error) clearError();
                  }}
                  placeholder="Mot de passe"
                  autoComplete="current-password"
                  className="w-full bg-transparent px-2.5 text-[13px] text-[#384239] placeholder:text-[#8a8581] focus:outline-none"
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#657067]">
                  {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
              </label>

              <div className="flex justify-end">
                <button type="button" onClick={() => navigate("mot-de-passe-oublie")} className="py-0.5 text-[11px] font-semibold text-[#405142] hover:underline">
                  Mot de passe oublié ?
                </button>
              </div>

              {(errorMsg || error) && (
                <div role="alert" className="rounded-xl border border-[#e7b6bc] bg-[#fdf1f2] px-3 py-2 text-center text-[12px] font-medium text-[#9b3b46]">
                  {errorMsg || error}
                </div>
              )}

              <button type="submit" disabled={loading} className="mt-0.5 inline-flex h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#34463a] text-[14px] font-medium text-white shadow-[0_5px_14px_-8px_rgba(30,49,36,.6)] transition-colors hover:bg-[#293a30] disabled:opacity-70">
                {loading ? "Connexion..." : <>Se connecter <span aria-hidden="true" className="text-[18px] leading-none">→</span></>}
              </button>
            </form>

            <footer className="mt-auto flex flex-col items-center pb-1 pt-5 text-center">
              <div className="mb-4 flex w-full items-center justify-center gap-3 text-[#c48f79]">
                <span className="h-px w-12 bg-[#e8d4ca]" />
                <Heart className="h-4 w-4" strokeWidth={1.6} />
                <span className="h-px w-12 bg-[#e8d4ca]" />
              </div>
              <p className="text-[11.5px] text-[#59645a]">
                Vous n&apos;avez pas encore de compte ?{" "}
                <button type="button" onClick={() => { setSelectedProfileType(null); navigate("commencer"); }} className="font-bold text-[#354337] hover:underline">
                  Créer un compte
                </button>
              </p>
            </footer>
          </div>
        </div>
      </section>
    </main>
  );
}
