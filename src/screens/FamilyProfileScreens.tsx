import React, { useState } from "react";
import {
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Globe,
  HelpCircle,
  Info,
  Plus,
  RotateCcw,
  Share2,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  Wallet,
  CheckSquare,
} from "lucide-react";
import type {
  AppNotification,
  BrideProfile,
  CollaboratorMember,
  CollaboratorRole,
  FarhatiState,
  Language,
  ScreenId,
} from "../types";
import { TRANSLATIONS, formatShortDate } from "../i18n";
import { FamilyAvatarSVG } from "../components/FarhatiArtwork";
import { Modal } from "../components/Modal";

/* Screen 10: Collaborators & Family Sharing */
export function CollaboratorsScreen({
  state,
  onAddMember,
  onUpdateRole,
  onToggleListShare,
  onRemoveMember,
  onNavigate,
  onShowConfirmation,
}: {
  state: FarhatiState;
  onAddMember: (member: Omit<CollaboratorMember, "id">) => void;
  onUpdateRole: (id: string, role: CollaboratorRole) => void;
  onToggleListShare: (
    memberId: string,
    list: "trousseau" | "budget" | "planning" | "checklist"
  ) => void;
  onRemoveMember: (id: string) => void;
  onNavigate: (screen: ScreenId) => void;
  onShowConfirmation: (msg: string) => void;
}) {
  const lang = state.language;
  const t = TRANSLATIONS[lang];
  const isRtl = lang === "ar";
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [role, setRole] = useState<CollaboratorRole>("editor");
  const [copied, setCopied] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMember({
      name: name.trim(),
      relation: relation.trim() || "Famille",
      role,
      avatar: "sister",
      sharedLists: ["trousseau", "planning"],
    });
    setName("");
    setRelation("");
    setModalOpen(false);
    onShowConfirmation(`${name.trim()} · ${t.collaborators.sharedLists}`);
  };

  const handleShareLink = async () => {
    const shareText = `FARHATI — ${state.profile.name} (${formatShortDate(
      state.profile.weddingDate,
      lang
    )})`;
    try {
      await navigator.clipboard.writeText(window.location.href + " | " + shareText);
    } catch {
      // Clipboard may be restricted in sandboxed preview
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const listsMeta: Array<{
    key: "trousseau" | "budget" | "planning" | "checklist";
    label: string;
    count: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      key: "trousseau",
      label: t.nav.trousseau,
      count: `${state.trousseau.length} ${t.common.items}`,
      icon: ShoppingBag,
    },
    {
      key: "budget",
      label: t.nav.budget,
      count: `${state.expenses.length} ${t.common.items}`,
      icon: Wallet,
    },
    {
      key: "planning",
      label: t.nav.planning,
      count: `${state.events.length} ${t.common.events}`,
      icon: CalendarDays,
    },
    {
      key: "checklist",
      label: t.nav.checklist,
      count: `${state.tasks.length} ${t.common.tasks}`,
      icon: CheckSquare,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#334A34]">
            {t.collaborators.title}
          </h2>
          <p className="text-xs text-[#6B7468] mt-1">{t.collaborators.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleShareLink}
            className="min-h-[44px] px-4 py-2 rounded-full border border-[#334A34]/30 text-[#334A34] hover:bg-[#F3ECE0] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" />
            <span>
              {copied ? t.collaborators.linkCopied : t.collaborators.copyLink}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="min-h-[44px] px-5 py-2 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t.collaborators.addMember}</span>
          </button>
        </div>
      </div>

      {/* Family Portraits Strip matching Reference Screen 10 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {state.collaborators.map((member) => (
          <div
            key={member.id}
            className="farhati-card rounded-3xl p-5 flex flex-col items-center text-center gap-3"
          >
            <div className="relative">
              <FamilyAvatarSVG variant={member.avatar} className="w-16 h-16" />
              {member.role === "owner" && (
                <span className="absolute -top-2 -end-1 w-6 h-6 rounded-full bg-[#FFFDF9] border border-[#C7A35A] flex items-center justify-center text-[#C7A35A]">
                  <Crown className="w-3.5 h-3.5" />
                </span>
              )}
            </div>

            <div>
              <h3 className="font-semibold text-sm text-[#2B352C]">{member.name}</h3>
              <p className="text-xs text-[#6B7468]">
                {member.relation} · {t.collaborators.roles[member.role]}
              </p>
            </div>

            {/* Per-member Shared List Toggles */}
            <div className="w-full pt-3 border-t border-[#EDE4D5] flex flex-wrap justify-center gap-1.5">
              {(["trousseau", "budget", "planning", "checklist"] as const).map(
                (lk) => {
                  const active = member.sharedLists.includes(lk);
                  return (
                    <button
                      key={lk}
                      type="button"
                      disabled={member.role === "owner"}
                      onClick={() => onToggleListShare(member.id, lk)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#334A34] text-white"
                          : "bg-[#F3ECE0] text-[#6B7468]"
                      }`}
                    >
                      {t.nav[lk]}
                    </button>
                  );
                }
              )}
            </div>

            {member.role !== "owner" && (
              <div className="w-full flex items-center justify-between gap-2 pt-2">
                <select
                  value={member.role}
                  onChange={(e) =>
                    onUpdateRole(member.id, e.target.value as CollaboratorRole)
                  }
                  className="text-xs bg-[#FAF6EF] border border-[#DFD4C3] rounded-full px-3 py-1.5 text-[#334A34]"
                >
                  <option value="admin">{t.collaborators.roles.admin}</option>
                  <option value="editor">{t.collaborators.roles.editor}</option>
                  <option value="viewer">{t.collaborators.roles.viewer}</option>
                </select>
                <button
                  type="button"
                  onClick={() => onRemoveMember(member.id)}
                  aria-label={t.common.delete}
                  className="min-h-[34px] min-w-[34px] rounded-full flex items-center justify-center text-[#8B5E5E] hover:bg-[#FDF2F2] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Shared Lists Summary matching Reference Screen 10 */}
      <div className="farhati-card rounded-3xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EDE4D5]">
          <h3 className="font-display text-2xl font-semibold text-[#334A34]">
            {t.collaborators.sharedLists}
          </h3>
        </div>
        <div className="divide-y divide-[#EDE4D5]">
          {listsMeta.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className="w-full px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#FAF6EF]/80 transition-colors text-start cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF2EB] text-[#334A34] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-[#2B352C]">
                      {item.label}
                    </div>
                    <div className="text-xs text-[#6B7468] tabular-nums">
                      {item.count}
                    </div>
                  </div>
                </div>
                <Chevron className="w-4 h-4 text-[#7A9175]" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Add Member Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.collaborators.addMember}
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {t.collaborators.memberName}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {t.collaborators.relation}
            </label>
            <input
              type="text"
              required
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as CollaboratorRole)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
            >
              <option value="admin">{t.collaborators.roles.admin}</option>
              <option value="editor">{t.collaborators.roles.editor}</option>
              <option value="viewer">{t.collaborators.roles.viewer}</option>
            </select>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px] px-5 rounded-full border border-[#DFD4C3] text-sm font-medium text-[#5A6559] hover:bg-[#F3ECE0] cursor-pointer"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium cursor-pointer"
            >
              {t.common.save}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* Screen 11: Profile & Preferences */
export function ProfileScreen({
  state,
  onUpdateProfile,
  onNavigate,
  onResetDemo,
  onShowConfirmation,
}: {
  state: FarhatiState;
  onUpdateProfile: (profile: BrideProfile) => void;
  onNavigate: (screen: ScreenId) => void;
  onResetDemo: () => void;
  onShowConfirmation: (msg: string) => void;
}) {
  const lang = state.language;
  const t = TRANSLATIONS[lang];
  const isRtl = lang === "ar";
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  const [prefOpen, setPrefOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [name, setName] = useState(state.profile.name);
  const [city, setCity] = useState(state.profile.city);
  const [weddingDate, setWeddingDate] = useState(state.profile.weddingDate);

  const handleSavePrefs = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...state.profile,
      name: name.trim() || state.profile.name,
      city: city.trim() || state.profile.city,
      weddingDate,
    });
    setPrefOpen(false);
    onShowConfirmation(t.profile.preferences);
  };

  const langDisplay =
    lang === "ar" ? "العربية" : lang === "en" ? "English" : "Français";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header Profile Card */}
      <div className="farhati-card rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center">
        <FamilyAvatarSVG variant="bride" className="w-24 h-24" />
        <h2 className="font-display text-3xl font-semibold text-[#334A34] mt-4">
          {state.profile.name}
        </h2>
        <p className="text-xs text-[#6B7468] mt-1">
          {state.profile.city} · {formatShortDate(state.profile.weddingDate, lang)}
        </p>
      </div>

      {/* Settings Menu matching Reference Screen 11 */}
      <div className="farhati-card rounded-3xl divide-y divide-[#EDE4D5] overflow-hidden">
        <button
          type="button"
          onClick={() => {
            setName(state.profile.name);
            setCity(state.profile.city);
            setWeddingDate(state.profile.weddingDate);
            setPrefOpen(true);
          }}
          className="w-full px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#FAF6EF] text-start cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <SlidersHorizontal className="w-5 h-5 text-[#334A34]" />
            <span className="text-sm font-medium text-[#2B352C]">
              {t.profile.preferences}
            </span>
          </div>
          <Chevron className="w-4 h-4 text-[#7A9175]" />
        </button>

        <div className="px-6 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate("notifications")}
            className="flex items-center gap-3.5 text-start cursor-pointer"
          >
            <Bell className="w-5 h-5 text-[#334A34]" />
            <span className="text-sm font-medium text-[#2B352C]">
              {t.profile.notifications}
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={state.profile.notificationsEnabled}
            onClick={() =>
              onUpdateProfile({
                ...state.profile,
                notificationsEnabled: !state.profile.notificationsEnabled,
              })
            }
            className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
              state.profile.notificationsEnabled ? "bg-[#334A34]" : "bg-[#D5CBB9]"
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                state.profile.notificationsEnabled
                  ? isRtl
                    ? "-translate-x-5"
                    : "translate-x-5"
                  : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("language")}
          className="w-full px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#FAF6EF] text-start cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <Globe className="w-5 h-5 text-[#334A34]" />
            <span className="text-sm font-medium text-[#2B352C]">
              {t.profile.language}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#6B7468]">
            <span>{langDisplay}</span>
            <Chevron className="w-4 h-4 text-[#7A9175]" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setAboutOpen(true)}
          className="w-full px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#FAF6EF] text-start cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <Info className="w-5 h-5 text-[#334A34]" />
            <span className="text-sm font-medium text-[#2B352C]">
              {t.profile.about}
            </span>
          </div>
          <Chevron className="w-4 h-4 text-[#7A9175]" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate("welcome")}
          className="w-full px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#FAF6EF] text-start cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <HelpCircle className="w-5 h-5 text-[#334A34]" />
            <span className="text-sm font-medium text-[#2B352C]">
              {t.profile.help}
            </span>
          </div>
          <Chevron className="w-4 h-4 text-[#7A9175]" />
        </button>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={onResetDemo}
          className="min-h-[46px] px-7 py-2.5 rounded-full border border-[#334A34]/25 text-[#334A34] hover:bg-[#EFE7DA] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t.profile.resetDemo}</span>
        </button>
      </div>

      {/* Preferences Modal */}
      <Modal
        open={prefOpen}
        onClose={() => setPrefOpen(false)}
        title={t.profile.preferences}
      >
        <form onSubmit={handleSavePrefs} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {t.profile.brideName}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {t.profile.city}
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {t.profile.weddingDate}
            </label>
            <input
              type="date"
              required
              value={weddingDate}
              onChange={(e) => setWeddingDate(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPrefOpen(false)}
              className="min-h-[44px] px-5 rounded-full border border-[#DFD4C3] text-sm font-medium text-[#5A6559] cursor-pointer"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-full bg-[#334A34] text-white text-sm font-medium cursor-pointer"
            >
              {t.profile.saveChanges}
            </button>
          </div>
        </form>
      </Modal>

      {/* About Modal */}
      <Modal
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        title={t.profile.about}
      >
        <p className="text-sm text-[#4F594E] leading-relaxed">
          {t.profile.aboutDesc}
        </p>
      </Modal>
    </div>
  );
}

/* Screen 12: Language Selection */
export function LanguageScreen({
  lang,
  onSelectLanguage,
  onConfirm,
}: {
  lang: Language;
  onSelectLanguage: (l: Language) => void;
  onConfirm: () => void;
}) {
  const t = TRANSLATIONS[lang];
  const [pendingLang, setPendingLang] = useState<Language>(lang);

  const options: Array<{ code: Language; label: string; native: string; badge: string }> = [
    { code: "fr", label: "Français", native: "Français (LTR)", badge: "FR" },
    { code: "ar", label: "العربية", native: "العربية — واجهة كاملة من اليمين لليسار (RTL)", badge: "AR" },
    { code: "en", label: "English", native: "English (LTR)", badge: "EN" },
  ];

  const handleConfirm = () => {
    onSelectLanguage(pendingLang);
    onConfirm();
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="text-center">
        <h2 className="font-display text-3xl font-semibold text-[#334A34]">
          {t.languageScreen.title}
        </h2>
        <p className="text-sm text-[#6B7468] mt-1">{t.languageScreen.subtitle}</p>
      </div>

      <div className="space-y-3">
        {options.map((opt) => {
          const active = pendingLang === opt.code;
          return (
            <button
              key={opt.code}
              type="button"
              onClick={() => {
                setPendingLang(opt.code);
                onSelectLanguage(opt.code);
              }}
              className={`w-full farhati-card rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 transition-all cursor-pointer ${
                active ? "border-[#334A34] ring-1 ring-[#334A34]" : ""
              }`}
            >
              <div className="flex items-center gap-4 text-start">
                <span className="w-11 h-11 rounded-full bg-[#EEF2EB] text-[#334A34] font-bold text-xs flex items-center justify-center shrink-0">
                  {opt.badge}
                </span>
                <div>
                  <div className="font-semibold text-base text-[#2B352C]">
                    {opt.label}
                  </div>
                  <div className="text-xs text-[#6B7468]">{opt.native}</div>
                </div>
              </div>

              <span
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  active
                    ? "bg-[#334A34] border-[#334A34] text-white"
                    : "border-[#C2B8A6] bg-white"
                }`}
              >
                {active && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-[#6B7468] text-center">
        {t.languageScreen.rtlNote}
      </p>

      <button
        type="button"
        onClick={handleConfirm}
        className="w-full min-h-[48px] rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium cursor-pointer shadow-sm"
      >
        {t.languageScreen.confirm}
      </button>
    </div>
  );
}

/* Screen 13: Notifications & Reminders */
export function NotificationsScreen({
  lang,
  notifications,
  onToggleRead,
  onMarkAllRead,
  onAddReminder,
  onDeleteNotification,
}: {
  lang: Language;
  notifications: AppNotification[];
  onToggleRead: (id: string) => void;
  onMarkAllRead: () => void;
  onAddReminder: (n: Omit<AppNotification, "id">) => void;
  onDeleteNotification: (id: string) => void;
}) {
  const t = TRANSLATIONS[lang];
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("2026-05-15");

  const filtered =
    filter === "unread"
      ? notifications.filter((n) => !n.read)
      : notifications;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddReminder({
      title: title.trim(),
      message: message.trim() || title.trim(),
      date,
      read: false,
      type: "reminder",
    });
    setTitle("");
    setMessage("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="font-display text-3xl font-semibold text-[#334A34]">
          {t.notificationsScreen.title}
        </h2>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onMarkAllRead}
            className="min-h-[42px] px-4 rounded-full border border-[#334A34]/30 text-[#334A34] hover:bg-[#F3ECE0] text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {t.notificationsScreen.markAllRead}
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="min-h-[42px] px-5 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.notificationsScreen.addReminder}</span>
          </button>
        </div>
      </div>

      <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#EFE7DA] border border-[#E2D6C3]">
        {(["all", "unread"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`min-h-[38px] px-5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              filter === tab
                ? "bg-[#334A34] text-white"
                : "text-[#5A6559] hover:text-[#334A34]"
            }`}
          >
            {t.filters[tab]}
          </button>
        ))}
      </div>

      <div className="farhati-card rounded-3xl divide-y divide-[#EDE4D5] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#6B7468]">
            {t.notificationsScreen.empty}
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className={`p-5 flex items-start justify-between gap-4 transition-colors ${
                item.read ? "bg-transparent" : "bg-[#FAF6EF]"
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleRead(item.id)}
                className="flex items-start gap-3.5 text-start flex-1 cursor-pointer"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    item.read
                      ? "bg-[#F3ECE0] text-[#7A9175]"
                      : "bg-[#334A34] text-white"
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm text-[#2B352C]">
                      {item.title}
                    </h3>
                    {!item.read && (
                      <span className="text-[11px] font-semibold text-[#8F6F30]">
                        · {t.filters.unread}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[#6B7468] mt-1 leading-relaxed">
                    {item.message}
                  </p>
                  <div className="text-[11px] text-[#7A9175] mt-1.5">
                    {formatShortDate(item.date, lang)}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onDeleteNotification(item.id)}
                aria-label={t.common.delete}
                className="min-h-[38px] min-w-[38px] rounded-full flex items-center justify-center text-[#8B5E5E] hover:bg-[#FDF2F2] cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add Reminder Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.notificationsScreen.addReminder}
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {t.notes.noteTitle}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {t.notes.noteContent}
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {t.planning.date}
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px] px-5 rounded-full border border-[#DFD4C3] text-sm font-medium text-[#5A6559] cursor-pointer"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-full bg-[#334A34] text-white text-sm font-medium cursor-pointer"
            >
              {t.common.save}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
