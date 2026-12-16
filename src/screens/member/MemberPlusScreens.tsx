import React, { useEffect, useState } from "react";
import {
  Bell,
  Bookmark,
  Check,
  ChevronRight,
  Heart,
  HelpCircle,
  LogOut,
  Plus,
  Settings,
  Shield,
  ShoppingBag,
  User,
  Users,
} from "lucide-react";
import { CollabAvatar } from "../../components/CollaborationArtwork";
import { Modal } from "../../components/Modal";
import type { RouteScreenProps } from "../../routes";
import { useCollaboration } from "../../store/collaborationContext";
import {
  getIdeaImage,
  getTrousseauItemImage,
  MemberPageHeader,
  MemberSurface,
} from "./memberHelpers";

type MemberPlusSubView =
  | "menu"
  | "profile"
  | "spaces"
  | "favorites"
  | "settings"
  | "help";

export function MemberProfileScreen({
  onBack,
  goBack,
  navigate,
}: {
  onBack?: () => void;
  goBack?: () => void;
  navigate: RouteScreenProps["navigate"];
}) {
  const { user, updateProfile, loading, error, clearError } = useCollaboration();
  const [firstName, setFirstName] = useState(
    user?.firstName || user?.name?.split(" ")[0] || ""
  );
  const [lastName, setLastName] = useState(
    user?.lastName || user?.name?.split(" ").slice(1).join(" ") || ""
  );
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setFirstName(user?.firstName || user?.name?.split(" ")[0] || "");
    setLastName(user?.lastName || user?.name?.split(" ").slice(1).join(" ") || "");
    setEmail(user?.email || "");
    setPhone(user?.phone || "");
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setSavedNotice(false);
    const fullName = [firstName.trim(), lastName.trim()].filter(Boolean).join(" ").trim();
    const ok = await updateProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      name: fullName || user?.name,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
    });
    if (ok) {
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3000);
    }
  };

  return (
    <MemberSurface>
      <MemberPageHeader
        title="Mon profil"
        onBack={onBack || goBack || (() => navigate("plus"))}
      />

      {/* Profile Identity Header */}
      <div className="rounded-[24px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-5 text-center space-y-2.5 shadow-xs">
        <div className="flex justify-center">
          <CollabAvatar variant="sister" size="lg" />
        </div>
        <div>
          <h2 className="font-display text-[24px] font-bold text-[#222D23]">
            {user?.name || "Membre FARHATI"}
          </h2>
          <p className="text-xs text-[#6A7468]">
            {user?.email || user?.phone || user?.emailOrPhone}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF3EC] border border-[#CAD7C5] text-[11px] font-semibold text-[#334A34]">
          <Shield className="w-3.5 h-3.5" />
          <span>Votre rôle : Membre</span>
        </span>
      </div>

      {/* Edit Profile Form */}
      <form
        onSubmit={handleSave}
        className="rounded-[24px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-4 space-y-3 shadow-xs"
      >
        <div className="text-xs font-bold text-[#222D23]">
          Informations personnelles
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-[#5A6559] mb-1">
              Prénom
            </label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs text-[#222D23]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#5A6559] mb-1">
              Nom
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs text-[#222D23]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-[#5A6559] mb-1">
            Adresse email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@exemple.com"
            className="w-full min-h-[42px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs text-[#222D23]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-[#5A6559] mb-1">
            Téléphone
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0550..."
            className="w-full min-h-[42px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs text-[#222D23]"
          />
        </div>

        {error && (
          <div className="rounded-xl bg-[#FDF1F2] border border-[#E7B6BC] px-3 py-2 text-xs text-[#9B3B46]">
            {error}
          </div>
        )}

        {savedNotice && (
          <div className="rounded-xl bg-[#EEF3EC] border border-[#CAD7C5] px-3 py-2 text-xs font-semibold text-[#334A34] flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5" />
            <span>Profil mis à jour avec succès.</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="farhati-btn-primary w-full h-[46px] text-xs font-semibold cursor-pointer"
        >
          {loading ? "Enregistrement..." : "Enregistrer mes informations"}
        </button>
      </form>
    </MemberSurface>
  );
}

export function MemberPlusModuleScreen({ navigate }: RouteScreenProps) {
  const {
    user,
    spaces,
    snapshot,
    selectSpace,
    leaveActiveSpace,
    toggleFavorite,
    logoutCollab,
    memberTarget,
    setMemberTarget,
  } = useCollaboration();

  const [subView, setSubView] = useState<MemberPlusSubView>("menu");
  const [favTab, setFavTab] = useState<"ideas" | "trousseau">("ideas");
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [notifAlertsPref, setNotifAlertsPref] = useState(true);

  useEffect(() => {
    if (!memberTarget || memberTarget.tab !== "plus") return;
    if (memberTarget.subView) {
      setSubView(memberTarget.subView as MemberPlusSubView);
    }
    setMemberTarget(null);
  }, [memberTarget, setMemberTarget]);

  const unreadCount =
    snapshot?.notifications.filter((n) => !n.read).length || 0;
  const favItemIds = user?.favorites?.itemIds || [];
  const favIdeaIds = user?.favorites?.ideaIds || [];
  const totalFavorites = favItemIds.length + favIdeaIds.length;

  /* =========================================================================
     ÉCRAN 18 – Mon profil
     ========================================================================= */
  if (subView === "profile") {
    return (
      <MemberProfileScreen
        onBack={() => setSubView("menu")}
        navigate={navigate}
      />
    );
  }

  /* =========================================================================
     ÉCRAN 19 – Mes espaces rejoints
     ========================================================================= */
  if (subView === "spaces") {
    return (
      <MemberSurface>
        <MemberPageHeader
          title="Mes espaces rejoints"
          onBack={() => setSubView("menu")}
          rightSlot={
            <button
              type="button"
              onClick={() => navigate("rejoindre-espace")}
              aria-label="Rejoindre un autre espace"
              className="w-11 h-11 rounded-full bg-[#334A34] text-white flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-5 h-5" />
            </button>
          }
        />

        {spaces.length === 0 ? (
          <div className="rounded-[24px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center space-y-3 shadow-xs">
            <Users className="w-8 h-8 text-[#7A9175] mx-auto" />
            <p className="text-xs text-[#5A6559]">
              Vous n&apos;avez encore rejoint aucun espace de mariage.
            </p>
            <button
              type="button"
              onClick={() => navigate("rejoindre-espace")}
              className="farhati-btn-primary px-6 h-[44px] text-xs font-semibold cursor-pointer"
            >
              Rejoindre un espace
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {spaces.map((sp) => {
              const isActive = snapshot?.space.id === sp.id;
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={async () => {
                    await selectSpace(sp.id);
                    navigate("accueil");
                  }}
                  className={`w-full rounded-[22px] p-4 flex items-center gap-3.5 text-start border transition-all cursor-pointer shadow-xs ${
                    isActive
                      ? "bg-[#FFFDF9] border-[#334A34] ring-2 ring-[#334A34]/20"
                      : "bg-[#FFFDF9]/95 border-[#EADAD3] hover:border-[#C9B7AA]"
                  }`}
                >
                  <CollabAvatar variant="bride" isOwner size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-[19px] font-bold text-[#222D23] truncate">
                        Espace de {sp.ownerName}
                      </span>
                      {isActive && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#334A34] text-white text-[10px] font-semibold shrink-0">
                          Actif
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#5A6559] truncate">
                      {sp.title}
                    </div>
                    <div className="text-[11px] text-[#7A9175] mt-0.5">
                      Rôle : Membre
                      {sp.weddingDate ? ` · Mariage le ${sp.weddingDate}` : ""}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={() => navigate("rejoindre-espace")}
          className="farhati-btn-primary w-full h-[48px] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Rejoindre un autre espace</span>
        </button>
      </MemberSurface>
    );
  }

  /* =========================================================================
     Mes favoris (Inspirations + Trousseau partagé)
     ========================================================================= */
  if (subView === "favorites") {
    const savedIdeas = (snapshot?.ideas || []).filter((i) =>
      favIdeaIds.includes(i.id)
    );
    const savedItems = (snapshot?.trousseau || []).filter((i) =>
      favItemIds.includes(i.id)
    );

    return (
      <MemberSurface>
        <MemberPageHeader
          title="Mes favoris"
          onBack={() => setSubView("menu")}
        />

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setFavTab("ideas")}
            className={`min-h-[40px] rounded-full text-xs font-semibold border cursor-pointer ${
              favTab === "ideas"
                ? "bg-[#334A34] border-[#334A34] text-white"
                : "bg-[#FFFDF9] border-[#E7D8D0] text-[#4E5A4E]"
            }`}
          >
            Inspirations ({savedIdeas.length})
          </button>
          <button
            type="button"
            onClick={() => setFavTab("trousseau")}
            className={`min-h-[40px] rounded-full text-xs font-semibold border cursor-pointer ${
              favTab === "trousseau"
                ? "bg-[#334A34] border-[#334A34] text-white"
                : "bg-[#FFFDF9] border-[#E7D8D0] text-[#4E5A4E]"
            }`}
          >
            Trousseau ({savedItems.length})
          </button>
        </div>

        {favTab === "ideas" ? (
          savedIdeas.length === 0 ? (
            <div className="rounded-[24px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center space-y-3 shadow-xs">
              <Bookmark className="w-8 h-8 text-[#7A9175] mx-auto" />
              <p className="text-xs text-[#5A6559]">
                Aucune inspiration enregistrée dans cet espace.
              </p>
              <button
                type="button"
                onClick={() => {
                  setMemberTarget({ tab: "collaboration", subView: "inspirations" });
                  navigate("collaboration");
                }}
                className="min-h-[40px] px-5 rounded-full bg-[#334A34] text-white text-xs font-semibold cursor-pointer"
              >
                Découvrir les inspirations
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {savedIdeas.map((idea) => (
                <div
                  key={idea.id}
                  className="rounded-[20px] bg-[#FFFDF9] border border-[#EADAD3] overflow-hidden shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMemberTarget({
                        tab: "collaboration",
                        subView: "idea-detail",
                        ideaId: idea.id,
                      });
                      navigate("collaboration");
                    }}
                    className="block w-full aspect-square bg-[#F7EFE7] cursor-pointer"
                  >
                    <img
                      src={getIdeaImage(idea)}
                      alt={idea.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="p-2.5 flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-[#222D23] truncate">
                      {idea.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => void toggleFavorite("idea", idea.id)}
                      aria-label="Retirer"
                      className="text-[#334A34] shrink-0 cursor-pointer"
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : savedItems.length === 0 ? (
          <div className="rounded-[24px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center space-y-3 shadow-xs">
            <ShoppingBag className="w-8 h-8 text-[#7A9175] mx-auto" />
            <p className="text-xs text-[#5A6559]">
              Aucun article du trousseau en favori pour le moment.
            </p>
            <button
              type="button"
              onClick={() => navigate("trousseau")}
              className="min-h-[40px] px-5 rounded-full bg-[#334A34] text-white text-xs font-semibold cursor-pointer"
            >
              Parcourir le trousseau
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {savedItems.map((item) => (
              <div
                key={item.id}
                className="rounded-[20px] bg-[#FFFDF9] border border-[#EADAD3] p-3 flex items-center justify-between gap-3 shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMemberTarget({ tab: "trousseau", itemId: item.id });
                    navigate("trousseau");
                  }}
                  className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
                >
                  <img
                    src={getTrousseauItemImage(item)}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#222D23] truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-[#6A7468] truncate">
                      {item.categoryLabel}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => void toggleFavorite("item", item.id)}
                  aria-label="Retirer des favoris"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#C95A66] cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-current" />
                </button>
              </div>
            ))}
          </div>
        )}
      </MemberSurface>
    );
  }

  /* =========================================================================
     Paramètres Membre
     ========================================================================= */
  if (subView === "settings") {
    return (
      <MemberSurface>
        <MemberPageHeader
          title="Paramètres"
          onBack={() => setSubView("menu")}
        />

        <div className="rounded-[22px] bg-[#FFFDF9]/96 border border-[#EADAD3] divide-y divide-[#F0E6DC] overflow-hidden shadow-xs">
          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#222D23]">
                Alertes de collaboration
              </div>
              <div className="text-[11px] text-[#6A7468]">
                Réponses de la mariée, commentaires et avis
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notifAlertsPref}
              onClick={() => setNotifAlertsPref((p) => !p)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                notifAlertsPref ? "bg-[#334A34]" : "bg-[#D5CDC4]"
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  notifAlertsPref ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#222D23]">
                Statut du compte
              </div>
              <div className="text-[11px] text-[#6A7468]">
                Participante · Membre invité
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3EC] text-[#334A34] text-[10.5px] font-semibold">
              Actif
            </span>
          </div>
        </div>

        {snapshot && (
          <div className="rounded-[22px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-4 space-y-2.5 shadow-xs">
            <div className="text-xs font-bold text-[#222D23]">
              Espace actuel : {snapshot.space.ownerName}
            </div>
            <p className="text-[11px] text-[#6A7468]">
              Vous pouvez quitter cet espace à tout moment. Vous pourrez le rejoindre à nouveau plus tard avec une nouvelle invitation.
            </p>
            <button
              type="button"
              onClick={() => setConfirmLeave(true)}
              className="w-full min-h-[42px] rounded-full bg-[#FDF1F2] border border-[#E7B6BC] text-[#9B3B46] text-xs font-semibold cursor-pointer"
            >
              Quitter cet espace
            </button>
          </div>
        )}

        <Modal
          open={confirmLeave}
          onClose={() => setConfirmLeave(false)}
          title="Quitter cet espace ?"
        >
          <div className="space-y-4">
            <p className="text-xs text-[#4E5A4E]">
              Confirmez-vous vouloir quitter l&apos;espace partagé de{" "}
              <strong>{snapshot?.space.ownerName}</strong> ?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmLeave(false)}
                className="min-h-[40px] px-4 rounded-full border border-[#DFD4C3] text-xs cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={async () => {
                  await leaveActiveSpace();
                  setConfirmLeave(false);
                  setSubView("spaces");
                }}
                className="min-h-[40px] px-5 rounded-full bg-[#9B3B46] text-white text-xs font-semibold cursor-pointer"
              >
                Quitter
              </button>
            </div>
          </div>
        </Modal>
      </MemberSurface>
    );
  }

  /* =========================================================================
     Aide et support
     ========================================================================= */
  if (subView === "help") {
    return (
      <MemberSurface>
        <MemberPageHeader
          title="Aide et support"
          onBack={() => setSubView("menu")}
        />
        <div className="space-y-3">
          {[
            {
              q: "Comment consulter le trousseau de la mariée ?",
              a: "Ouvrez l'onglet Trousseau pour découvrir les catégories et articles que la mariée a choisi de partager avec vous. Vous pouvez donner votre avis sur chaque article.",
            },
            {
              q: "Comment proposer un nouvel article ?",
              a: "Dans Collaboration > Proposer un article (ou via le bouton + du Trousseau), envoyez votre idée avec une photo. Elle restera « En attente » jusqu'à validation par la mariée.",
            },
            {
              q: "Puis-je rejoindre le mariage d'une autre proche ?",
              a: "Oui ! Ouvrez Plus > Mes espaces rejoints puis appuyez sur « Rejoindre un autre espace » pour entrer un autre code ou lien d'invitation.",
            },
          ].map((item) => (
            <div
              key={item.q}
              className="rounded-[20px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-4 space-y-1.5 shadow-xs"
            >
              <h2 className="text-xs font-bold text-[#222D23]">{item.q}</h2>
              <p className="text-xs text-[#5A6559] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </MemberSurface>
    );
  }

  /* =========================================================================
     ÉCRAN 17 – Menu Plus Membre (NO Mon Espace, NO FARHATI AI)
     ========================================================================= */
  const menuRows: Array<{
    id: string;
    label: string;
    subtitle: string;
    badge?: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }> = [
    {
      id: "profile",
      label: "Mon profil",
      subtitle: "Nom, coordonnées et rôle Membre",
      icon: User,
      onClick: () => setSubView("profile"),
    },
    {
      id: "spaces",
      label: "Mes espaces rejoints",
      subtitle: "Changer d'espace ou en rejoindre un autre",
      badge: String(spaces.length),
      icon: Users,
      onClick: () => setSubView("spaces"),
    },
    {
      id: "favorites",
      label: "Mes favoris",
      subtitle: "Inspirations et articles enregistrés",
      badge: totalFavorites > 0 ? String(totalFavorites) : undefined,
      icon: Heart,
      onClick: () => setSubView("favorites"),
    },
    {
      id: "notifications",
      label: "Notifications",
      subtitle: "Avis, suggestions, commentaires et espaces",
      badge: unreadCount > 0 ? String(unreadCount) : undefined,
      icon: Bell,
      onClick: () => {
        setMemberTarget({ tab: "collaboration", subView: "notifications" });
        navigate("collaboration");
      },
    },
    {
      id: "settings",
      label: "Paramètres",
      subtitle: "Préférences d'alertes et gestion d'accès",
      icon: Settings,
      onClick: () => setSubView("settings"),
    },
    {
      id: "help",
      label: "Aide et support",
      subtitle: "Guide d'accompagnement Membre",
      icon: HelpCircle,
      onClick: () => setSubView("help"),
    },
  ];

  return (
    <MemberSurface>
      <MemberPageHeader title="Plus" />

      {/* Member Summary Card */}
      <button
        type="button"
        onClick={() => setSubView("profile")}
        className="w-full rounded-[24px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-4 flex items-center gap-3.5 text-start shadow-xs cursor-pointer"
      >
        <CollabAvatar variant="sister" size="lg" />
        <div className="min-w-0 flex-1">
          <div className="font-display text-[21px] font-bold text-[#222D23] truncate">
            {user?.name || "Membre"}
          </div>
          <div className="text-xs text-[#6A7468] truncate">
            {snapshot
              ? `Espace actif : ${snapshot.space.ownerName}`
              : "Aucun espace rejoint"}
          </div>
          <span className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EEF3EC] text-[#334A34] text-[10.5px] font-semibold">
            Membre
          </span>
        </div>
        <ChevronRight className="w-4 h-4 text-[#7A9175] shrink-0" />
      </button>

      {/* Member Menu Rows (Zero Mon Espace, Zero FARHATI AI) */}
      <div className="rounded-[24px] bg-[#FFFDF9]/96 border border-[#EADAD3] divide-y divide-[#F0E6DC] overflow-hidden shadow-xs">
        {menuRows.map((row) => {
          const Icon = row.icon;
          return (
            <button
              key={row.id}
              type="button"
              onClick={row.onClick}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#FAF4EE] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-[#EEF3EC] text-[#334A34] flex items-center justify-center shrink-0">
                  <Icon className="w-4.5 h-4.5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#222D23] truncate">
                    {row.label}
                  </div>
                  <div className="text-[11px] text-[#6A7468] truncate">
                    {row.subtitle}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {row.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-[#334A34] text-white text-[10px] font-bold">
                    {row.badge}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[#7A9175]" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Déconnexion */}
      <button
        type="button"
        onClick={() => setConfirmLogout(true)}
        className="w-full min-h-[48px] rounded-full bg-[#FFFDF9] border border-[#E7B6BC] text-[#9B3B46] text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-[#FDF1F2] transition-colors cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        <span>Déconnexion</span>
      </button>

      <Modal
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        title="Se déconnecter ?"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#4E5A4E]">
            Voulez-vous vous déconnecter de votre compte FARHATI ?
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmLogout(false)}
              className="min-h-[40px] px-4 rounded-full border border-[#DFD4C3] text-xs cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmLogout(false);
                logoutCollab();
                navigate("connexion");
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#9B3B46] text-white text-xs font-semibold cursor-pointer"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </Modal>
    </MemberSurface>
  );
}
