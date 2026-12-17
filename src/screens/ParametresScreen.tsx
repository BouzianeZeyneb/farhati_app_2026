import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BellRing,
  Bot,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Globe,
  HelpCircle,
  Info,
  KeyRound,
  Lock,
  LogOut,
  RotateCcw,
  Share2,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import type { RouteScreenProps } from "../routes";
import { useFarhatiStore } from "../store/farhatiStore";
import type { Language } from "../types";
import { Modal } from "../components/Modal";
import { FloralCorner } from "../components/FarhatiArtwork";
import { MobileShell } from "../components/MobileShell";

function ForestSwitch({
  checked,
  onToggle,
  ariaLabel,
  isAr,
}: {
  checked: boolean;
  onToggle: () => void;
  ariaLabel: string;
  isAr: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onToggle}
      className={`w-12 h-6.5 rounded-full border p-0.5 shadow-inner transition-all cursor-pointer shrink-0 hover:brightness-105 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--farhati-champagne-soft)] ${
        checked
          ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)]"
          : "bg-[var(--farhati-ivory-deep)] border-[var(--farhati-ivory-border)]"
      }`}
    >
      <div
        className={`w-5 h-5 rounded-full bg-[var(--farhati-white)] shadow-xs transition-transform ${
          checked
            ? isAr
              ? "-translate-x-5.5"
              : "translate-x-5.5"
            : "translate-x-0"
        }`}
      />
    </button>
  );
}

export function ParametresScreen({ navigate }: RouteScreenProps) {
  const {
    data,
    stats,
    updateProfile,
    updateEvent,
    updateTrousseauItem,
    markAllNotificationsRead,
    changePassword,
    resetStore,
    logout,
  } = useFarhatiStore();

  const lang = data.profil.language || "fr";
  const isAr = lang === "ar";
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const Chevron = isAr ? ChevronLeft : ChevronRight;

  // États modaux
  const [pwdOpen, setPwdOpen] = useState(false);
  const [curPwd, setCurPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [pwdFeedback, setPwdFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [helpOpen, setHelpOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  // États dérivés réels et persistants depuis le store
  const eventRemindersEnabled = useMemo(() => {
    if (data.evenements.length === 0) return true;
    return data.evenements.some((ev) => ev.reminderEnabled);
  }, [data.evenements]);

  const familyTrousseauShared = useMemo(() => {
    if (data.trousseau.length === 0) return true;
    return data.trousseau.some((item) => Boolean(item.sharedWithFamily));
  }, [data.trousseau]);

  const toggleAllEventReminders = () => {
    const next = !eventRemindersEnabled;
    data.evenements.forEach((ev) => {
      if (ev.reminderEnabled !== next) {
        updateEvent(ev.id, { reminderEnabled: next });
      }
    });
    showToast(
      next
        ? isAr
          ? "تم تفعيل تذكيرات المواعيد"
          : "Rappels de planning activés"
        : isAr
          ? "تم إيقاف تذكيرات المواعيد"
          : "Rappels de planning désactivés"
    );
  };

  const toggleFamilyTrousseauSharing = () => {
    const next = !familyTrousseauShared;
    data.trousseau.forEach((item) => {
      if (Boolean(item.sharedWithFamily) !== next) {
        updateTrousseauItem(item.id, { sharedWithFamily: next });
      }
    });
    showToast(
      next
        ? isAr
          ? "تم تفعيل مشاركة الجهاز مع العائلة"
          : "Partage familial du trousseau activé"
        : isAr
          ? "أصبح الجهاز خاصاً بكِ فقط"
          : "Trousseau en mode privé"
    );
  };

  const handleLanguageChange = (nextLang: Language) => {
    updateProfile({ language: nextLang });
    showToast(
      nextLang === "ar"
        ? "تم التبديل إلى العربية (RTL)"
        : nextLang === "en"
          ? "Language set to English"
          : "Langue réglée sur Français"
    );
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = changePassword(curPwd, newPwd);
    if (!res.ok) {
      setPwdFeedback({ ok: false, text: res.error });
      return;
    }
    setPwdFeedback({
      ok: true,
      text: isAr
        ? "تم تحديث كلمة المرور بنجاح"
        : "Mot de passe mis à jour avec succès !",
    });
    setCurPwd("");
    setNewPwd("");
  };

  const handleConfirmReset = () => {
    resetStore();
    setResetOpen(false);
    showToast(
      isAr
        ? "تمت استعادة البيانات الأساسية"
        : "Données de démonstration restaurées"
    );
  };

  const handleConfirmLogout = () => {
    setLogoutOpen(false);
    logout();
    navigate("connexion");
  };

  return (
    <MobileShell
      showHeader={false}
      showBack={false}
      showBottomNav={true}
      activeTab="plus"
      onSelectTab={navigate}
    >
      <div className="relative isolate mx-auto w-full max-w-full space-y-6 pb-6">
      {/* En-tête doux */}
      <div className="farhati-animate-up relative isolate flex min-h-[158px] items-center justify-between gap-3 overflow-hidden rounded-[32px] border border-[var(--farhati-champagne-border)] bg-[radial-gradient(ellipse_at_12%_8%,rgba(255,255,255,0.98),transparent_38%),radial-gradient(ellipse_at_94%_92%,rgba(232,207,203,0.5),transparent_42%),linear-gradient(135deg,#FFFDFB_0%,#FBF1EF_56%,#F7F1E7_100%)] px-5 py-6 shadow-[0_24px_58px_-34px_rgba(99,67,71,0.42)] sm:px-7 sm:py-7">
        <FloralCorner position="top-right" className="absolute -top-4 -end-3 z-0 w-32 h-28 opacity-45" />
        <FloralCorner position="bottom-left" className="absolute -bottom-5 -start-4 z-0 w-28 h-24 opacity-30" />
        <div className="relative z-10">
          <button
            type="button"
            onClick={() => navigate("plus")}
            aria-label={isAr ? "العودة إلى القائمة" : lang === "en" ? "Back to menu" : "Retour au menu"}
            className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--farhati-champagne-border)] bg-white/80 text-[var(--farhati-forest)] shadow-sm transition hover:bg-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--farhati-champagne)]"
          >
            <BackArrow className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[var(--farhati-champagne-border)] bg-white/75 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--farhati-champagne-deep)] shadow-sm">
            <span>{isAr ? "رعاية تفاصيلكِ" : "Soin de votre espace"}</span>
          </div>
          <h2 className="font-display text-[30px] font-semibold leading-tight tracking-tight text-[#2B3A30] sm:text-[34px]">
            {isAr ? "الإعدادات" : "Paramètres"}
          </h2>
          <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#6B7A6F] sm:text-[13px]">
            {isAr
              ? "خصّصي تجربتكِ في فرحتي بكل راحة"
              : "Personnalisez votre espace FARHATI en toute sérénité"}
          </p>
        </div>
        <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-[20px] border border-white/85 bg-gradient-to-br from-white/95 via-[#FFF7F3] to-[#F2E4CF] text-[var(--farhati-champagne-deep)] shadow-[0_16px_30px_-16px_rgba(128,91,43,0.52)] ring-1 ring-[var(--farhati-champagne-soft)]/65 sm:h-16 sm:w-16">
          <ShieldCheck className="h-7 w-7" strokeWidth={1.65} />
          <span className="absolute -bottom-1 -end-1 h-4 w-4 rounded-full border-2 border-[#FFF8F5] bg-[var(--farhati-success)] shadow-sm" />
        </span>
      </div>

      {/* Confirmation visuelle */}
      {toastMsg && (
        <div
          role="status"
          className="flex items-center justify-center gap-1.5 rounded-full border border-[var(--farhati-success)]/35 bg-[var(--farhati-success)] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_12px_28px_-16px_rgba(64,104,70,0.62)]"
        >
          <Check className="w-3.5 h-3.5 text-[var(--farhati-champagne-soft)]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* GROUPE 1 : Compte */}
      <section className="farhati-animate-up farhati-delay-1 space-y-2">
        <h3 className="flex items-center gap-2.5 px-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9B7A45] before:h-2 before:w-2 before:shrink-0 before:rounded-full before:bg-[var(--farhati-champagne)] before:ring-4 before:ring-[var(--farhati-champagne-soft)]/40 after:h-px after:flex-1 after:bg-gradient-to-l after:from-[var(--farhati-champagne-soft)] after:to-transparent">
          {isAr ? "الحساب" : "Compte"}
        </h3>
        <div className="divide-y divide-[var(--farhati-champagne-border)]/75 overflow-hidden rounded-[26px] border border-[var(--farhati-champagne-border)] bg-[linear-gradient(145deg,#FFFDF9_0%,#FFF9F7_52%,#F8F3E9_100%)] shadow-[0_18px_42px_-28px_rgba(99,67,71,0.32)]">
          <button
            type="button"
            onClick={() => navigate("profil")}
            className="w-full px-4 py-4 flex items-center justify-between gap-3 text-start transition-all hover:bg-[#FBF0EF] active:bg-[#F7E9E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--farhati-champagne)] cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-white/70 bg-gradient-to-br from-[var(--farhati-sage-light)] to-[#F4F6EF] text-[var(--farhati-forest)] shadow-[0_8px_18px_-12px_rgba(97,76,57,0.45)]">
                <User className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[var(--farhati-ink)] truncate">
                  {data.profil.brideName || (isAr ? "العروس" : "Votre profil")}
                </div>
                <div className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                  {data.session
                    ? data.session.emailOrPhone
                    : isAr
                      ? "تعديل الملف الشخصي والمعلومات"
                      : "Gérer mes informations personnelles"}
                </div>
              </div>
            </div>
            <Chevron className="w-4 h-4 text-[var(--farhati-sage-deep)] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              setPwdFeedback(null);
              setPwdOpen(true);
            }}
            className="w-full px-4 py-4 flex items-center justify-between gap-3 text-start transition-all hover:bg-[#FBF0EF] active:bg-[#F7E9E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--farhati-champagne)] cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-white/70 bg-gradient-to-br from-[var(--farhati-champagne-light)] to-[#FFF9EC] text-[var(--farhati-champagne-deep)] shadow-[0_8px_18px_-12px_rgba(128,91,43,0.42)]">
                <KeyRound className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                  {isAr ? "الأمان وكلمة المرور" : "Sécurité & mot de passe"}
                </div>
                <div className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                  {data.session
                    ? isAr
                      ? "تغيير كلمة المرور الخاصة بكِ"
                      : "Modifier votre mot de passe actuel"
                    : isAr
                      ? "تسجيل الدخول أو إنشاء حساب"
                      : "Créer un compte pour sécuriser vos données"}
                </div>
              </div>
            </div>
            <Chevron className="w-4 h-4 text-[var(--farhati-sage-deep)] shrink-0" />
          </button>
        </div>
      </section>

      {/* GROUPE 2 : Langue et affichage (FR / AR avec RTL immédiat) */}
      <section className="farhati-animate-up farhati-delay-1 space-y-2">
        <h3 className="flex items-center gap-2.5 px-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9B7A45] before:h-2 before:w-2 before:shrink-0 before:rounded-full before:bg-[var(--farhati-champagne)] before:ring-4 before:ring-[var(--farhati-champagne-soft)]/40 after:h-px after:flex-1 after:bg-gradient-to-l after:from-[var(--farhati-champagne-soft)] after:to-transparent">
          {isAr ? "اللغة والعرض" : "Langue et affichage"}
        </h3>
        <div className="space-y-4 rounded-[26px] border border-[var(--farhati-blush-border)] bg-[linear-gradient(145deg,#FFFDFC_0%,#FFF7F6_58%,#F8F3E9_100%)] p-4 shadow-[0_18px_42px_-28px_rgba(99,67,71,0.3)] sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-white/70 bg-gradient-to-br from-[var(--farhati-blush-soft)] to-[#FFF9F7] text-[var(--farhati-blush-ink)] shadow-[0_8px_18px_-12px_rgba(137,79,92,0.38)]">
              <Globe className="w-4 h-4" />
            </span>
            <div>
              <div className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                {isAr ? "لغة التطبيق (RTL / LTR)" : "Langue de l'application"}
              </div>
              <p className="text-[11px] text-[var(--farhati-ink-muted)] mt-0.5">
                {isAr
                  ? "اختيار العربية يفعّل الاتجاه من اليمين إلى اليسار فوراً"
                  : "Le choix de l'arabe active immédiatement l'interface RTL"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { code: "fr", label: "Français", sub: "LTR" },
                { code: "ar", label: "العربية", sub: "RTL" },
                { code: "en", label: "English", sub: "LTR" },
              ] as Array<{ code: Language; label: string; sub: string }>
            ).map((opt) => {
              const active = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => handleLanguageChange(opt.code)}
                  className={`min-h-[50px] px-2 py-2 rounded-2xl border text-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--farhati-champagne)] ${
                    active
                      ? "bg-[var(--farhati-forest)] text-[var(--farhati-white)] border-[var(--farhati-forest)] shadow-[0_10px_22px_-12px_rgba(38,59,44,0.62)] ring-2 ring-[var(--farhati-champagne-soft)]/60"
                      : "bg-white/65 text-[#6B7A6F] border-[var(--farhati-ivory-border)] hover:border-[var(--farhati-champagne)] hover:bg-[#FFF9F7]"
                  }`}
                >
                  <div className="text-xs font-bold leading-tight">
                    {opt.label}
                  </div>
                  <div
                    className={`text-[9.5px] mt-0.5 ${
                      active
                        ? "text-[var(--farhati-champagne-soft)]"
                        : "text-[var(--farhati-ink-muted)]"
                    }`}
                  >
                    {opt.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* GROUPE 3 : Notifications & Rappels */}
      <section className="farhati-animate-up farhati-delay-2 space-y-2">
        <h3 className="flex items-center gap-2.5 px-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9B7A45] before:h-2 before:w-2 before:shrink-0 before:rounded-full before:bg-[var(--farhati-champagne)] before:ring-4 before:ring-[var(--farhati-champagne-soft)]/40 after:h-px after:flex-1 after:bg-gradient-to-l after:from-[var(--farhati-champagne-soft)] after:to-transparent">
          {isAr ? "التنبيهات والتذكيرات" : "Notifications"}
        </h3>
        <div className="divide-y divide-[var(--farhati-blush-border)]/80 overflow-hidden rounded-[26px] border border-[var(--farhati-blush-border)] bg-[linear-gradient(145deg,#FFFDFC_0%,#FFF6F5_58%,#F8F2E8_100%)] shadow-[0_18px_42px_-28px_rgba(99,67,71,0.32)]">
          <div className="px-4 py-4 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-white/70 bg-gradient-to-br from-[var(--farhati-sage-light)] to-[#F4F6EF] text-[var(--farhati-forest)] shadow-[0_8px_18px_-12px_rgba(97,76,57,0.45)]">
                <Bell className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                  {isAr ? "الإشعارات العامة" : "Notifications générales"}
                </div>
                <p className="text-[11px] text-[var(--farhati-ink-muted)] mt-0.5">
                  {isAr
                    ? "استقبال تنبيهات التجهيز والميزانية"
                    : "Alertes douces sur votre avancement et budget"}
                </p>
              </div>
            </div>
            <ForestSwitch
              checked={data.profil.notificationsEnabled ?? true}
              onToggle={() =>
                updateProfile({
                  notificationsEnabled: !(data.profil.notificationsEnabled ?? true),
                })
              }
              ariaLabel={
                isAr ? "تفعيل الإشعارات" : "Activer les notifications"
              }
              isAr={isAr}
            />
          </div>

          <div className="px-4 py-4 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-white/70 bg-gradient-to-br from-[var(--farhati-champagne-light)] to-[#FFF9EC] text-[var(--farhati-champagne-deep)] shadow-[0_8px_18px_-12px_rgba(128,91,43,0.42)]">
                <CalendarClock className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                  {isAr ? "تذكيرات المواعيد والقياس" : "Rappels du planning"}
                </div>
                <p className="text-[11px] text-[var(--farhati-ink-muted)] mt-0.5">
                  {isAr
                    ? `مفعّل على ${data.evenements.filter((e) => e.reminderEnabled).length}/${data.evenements.length} مواعيد`
                    : `Actif sur ${data.evenements.filter((e) => e.reminderEnabled).length}/${data.evenements.length} événements`}
                </p>
              </div>
            </div>
            <ForestSwitch
              checked={eventRemindersEnabled}
              onToggle={toggleAllEventReminders}
              ariaLabel={
                isAr ? "تذكيرات المواعيد" : "Activer les rappels du planning"
              }
              isAr={isAr}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              markAllNotificationsRead();
              showToast(
                isAr
                  ? "تم تحديد جميع التنبيهات كمقروءة"
                  : "Toutes les notifications sont marquées lues"
              );
            }}
            className="w-full px-4 py-4 flex items-center justify-between gap-3 text-start transition-all hover:bg-[#FBF0EF] active:bg-[#F7E9E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--farhati-champagne)] cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-white/70 bg-gradient-to-br from-[var(--farhati-blush-soft)] to-[#FFF9F7] text-[var(--farhati-blush-ink)] shadow-[0_8px_18px_-12px_rgba(137,79,92,0.38)]">
                <BellRing className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                  {isAr ? "تصفية التنبيهات غير المقروءة" : "Marquer tout comme lu"}
                </div>
                <div className="text-[11px] text-[var(--farhati-ink-muted)]">
                  {isAr
                    ? `${stats.unreadNotificationsCount} تنبيهات غير مقروءة`
                    : `${stats.unreadNotificationsCount} non lue(s) actuellement`}
                </div>
              </div>
            </div>
            <span className="flex shrink-0 items-center gap-2">
              {stats.unreadNotificationsCount > 0 && (
                <span className="rounded-full border border-[var(--farhati-blush-border)] bg-white/80 px-2 py-1 text-[10px] font-bold tabular-nums text-[var(--farhati-blush-ink)] shadow-sm">
                  {stats.unreadNotificationsCount > 99 ? "99+" : stats.unreadNotificationsCount}
                </span>
              )}
              <Check className="w-4 h-4 text-[var(--farhati-forest)]" />
            </span>
          </button>
        </div>
      </section>

      {/* GROUPE 4 : Confidentialité et partage */}
      <section className="farhati-animate-up farhati-delay-3 space-y-2">
        <h3 className="flex items-center gap-2.5 px-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9B7A45] before:h-2 before:w-2 before:shrink-0 before:rounded-full before:bg-[var(--farhati-champagne)] before:ring-4 before:ring-[var(--farhati-champagne-soft)]/40 after:h-px after:flex-1 after:bg-gradient-to-l after:from-[var(--farhati-champagne-soft)] after:to-transparent">
          {isAr ? "الخصوصية والمشاركة" : "Confidentialité et partage"}
        </h3>
        <div className="divide-y divide-[var(--farhati-champagne-border)]/75 overflow-hidden rounded-[26px] border border-[var(--farhati-champagne-border)] bg-[linear-gradient(145deg,#FFFDF9_0%,#FFF9F7_54%,#F8F3E9_100%)] shadow-[0_18px_42px_-28px_rgba(99,67,71,0.32)]">
          <div className="px-4 py-4 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-white/70 bg-gradient-to-br from-[var(--farhati-sage-light)] to-[#F4F6EF] text-[var(--farhati-forest)] shadow-[0_8px_18px_-12px_rgba(97,76,57,0.45)]"><ShieldCheck className="w-4 h-4" /></span>
            <div>
              <div className="text-[13px] font-semibold text-[var(--farhati-primary-text)]">{isAr ? "إذن الصور" : "Photos et autorisations"}</div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--farhati-secondary-text)]">{isAr ? "تُستخدم الصورة فقط عند طلب تحليل لوحة الجمال؛ لا تُحفظ دون موافقتك. أذونات الكاميرا تُدار من إعدادات المتصفح أو الجهاز." : "Une photo sert uniquement à l’analyse Palette Beauté que vous demandez et n’est pas conservée sans votre accord. Gérez l’accès caméra dans les réglages du navigateur ou de l’appareil."}</p>
              <button type="button" onClick={() => navigate("palette-beaute")} className="mt-2 text-[11px] font-semibold text-[var(--farhati-forest)] hover:underline">{isAr ? "فتح لوحة الجمال" : "Ouvrir Palette Beauté"} →</button>
            </div>
          </div>
          <div className="px-4 py-4 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-white/70 bg-gradient-to-br from-[var(--farhati-ivory-soft)] to-[#FFFDF8] text-[var(--farhati-forest)] shadow-[0_8px_18px_-12px_rgba(97,76,57,0.4)]">
                <Share2 className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                  {isAr ? "مشاركة الجهاز مع العائلة" : "Partage familial du trousseau"}
                </div>
                <p className="text-[11px] text-[var(--farhati-ink-muted)] mt-0.5">
                  {familyTrousseauShared
                    ? isAr
                      ? "مفتوح للأهل حسب الصلاحيات"
                      : "Visible par vos proches autorisés"
                    : isAr
                      ? "خاص بكِ فقط"
                      : "Strictement privé"}
                </p>
              </div>
            </div>
            <ForestSwitch
              checked={familyTrousseauShared}
              onToggle={toggleFamilyTrousseauSharing}
              ariaLabel={
                isAr ? "مشاركة الجهاز" : "Partager le trousseau avec la famille"
              }
              isAr={isAr}
            />
          </div>

          <button
            type="button"
            onClick={() => navigate("mon-espace")}
            className="w-full px-4 py-4 flex items-center justify-between gap-3 text-start transition-all hover:bg-[#FBF0EF] active:bg-[#F7E9E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--farhati-champagne)] cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-white/70 bg-gradient-to-br from-[var(--farhati-sage-light)] to-[#F4F6EF] text-[var(--farhati-forest)] shadow-[0_8px_18px_-12px_rgba(97,76,57,0.45)]">
                <Users className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                  {isAr ? "صلاحيات العائلة" : "Gérer les accès familiaux"}
                </div>
                <div className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                  {isAr
                    ? "تحديد القوائم المشتركة لكل فرد"
                    : `${data.collaborators.length} membres · contrôle par liste`}
                </div>
              </div>
            </div>
            <Chevron className="w-4 h-4 text-[var(--farhati-sage-deep)] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="w-full px-4 py-4 flex items-center justify-between gap-3 text-start transition-all hover:bg-[#FBF0EF] active:bg-[#F7E9E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--farhati-champagne)] cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-white/70 bg-gradient-to-br from-[var(--farhati-blush-soft)] to-[#FFF9F7] text-[var(--farhati-blush-ink)] shadow-[0_8px_18px_-12px_rgba(137,79,92,0.38)]">
                <RotateCcw className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                  {isAr ? "إعادة ضبط البيانات التجريبية" : "Réinitialiser les données"}
                </div>
                <div className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                  {isAr
                    ? "استعادة القوائم والأرقام الأولية"
                    : "Restaurer l'espace de démonstration initial"}
                </div>
              </div>
            </div>
            <Chevron className="w-4 h-4 text-[var(--farhati-sage-deep)] shrink-0" />
          </button>
        </div>
      </section>

      <section className="relative isolate overflow-hidden rounded-[28px] border border-[var(--farhati-blush-border)] bg-[linear-gradient(135deg,#FFFDFC_0%,#FFF5F5_48%,#F8F2E7_100%)] p-5 shadow-[0_18px_42px_-28px_rgba(99,67,71,0.3)]" aria-label={isAr ? "مظهر التطبيق" : "Apparence FARHATI"}>
        <FloralCorner position="top-right" className="absolute -top-3 -end-3 z-0 w-24 h-20 opacity-25" />
        <div className="relative z-10">
        <h3 className="font-display text-lg font-semibold text-[var(--farhati-primary-text)]">{isAr ? "هوية فرحتي" : "Identité FARHATI"}</h3>
        <p className="mt-1 text-[11px] text-[var(--farhati-secondary-text)]">{isAr ? "لوحة الزفاف الوردية والعاجية مع الأخضر الغابي والذهبي الشامبانيا." : "Rose poudré, ivoire, vert forêt et détails champagne composent le thème actuel."}</p>
        <div className="mt-3 flex gap-2" aria-hidden="true">
          {["#F3D8D9", "#FAF6EE", "#A8B99C", "#344F3A", "#C6A66B"].map((color) => <span key={color} title={color} className="h-8 w-8 rounded-full border border-[var(--farhati-card-border)] shadow-inner ring-2 ring-white/80" style={{ backgroundColor: color }} />)}
        </div>
        </div>
      </section>

      {/* GROUPE 5 : Aide & À propos */}
      <section className="farhati-animate-up farhati-delay-4 space-y-2">
        <h3 className="flex items-center gap-2.5 px-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9B7A45] before:h-2 before:w-2 before:shrink-0 before:rounded-full before:bg-[var(--farhati-champagne)] before:ring-4 before:ring-[var(--farhati-champagne-soft)]/40 after:h-px after:flex-1 after:bg-gradient-to-l after:from-[var(--farhati-champagne-soft)] after:to-transparent">
          {isAr ? "المساعدة والمعلومات" : "Aide et à propos"}
        </h3>
        <div className="divide-y divide-[var(--farhati-champagne-border)]/75 overflow-hidden rounded-[26px] border border-[var(--farhati-champagne-border)] bg-[linear-gradient(145deg,#FFFDF9_0%,#FFF9F7_54%,#F8F3E9_100%)] shadow-[0_18px_42px_-28px_rgba(99,67,71,0.32)]">
          <button
            type="button"
            onClick={() => navigate("farhati-ai")}
            className="w-full px-4 py-4 flex items-center justify-between gap-3 text-start transition-all hover:bg-[#FBF0EF] active:bg-[#F7E9E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--farhati-champagne)] cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-[var(--farhati-forest)]/20 bg-gradient-to-br from-[var(--farhati-forest)] to-[#25392B] text-[var(--farhati-champagne-soft)] shadow-[0_8px_18px_-12px_rgba(37,57,43,0.6)]">
                <Bot className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                  {isAr ? "مساعدة فرحتي AI" : "Assistance FARHATI AI"}
                </div>
                <div className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                  {isAr
                    ? "اسألي المساعد الذكي حول جهازكِ"
                    : "Poser une question personnalisée sur votre préparation"}
                </div>
              </div>
            </div>
            <Chevron className="w-4 h-4 text-[var(--farhati-sage-deep)] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="w-full px-4 py-4 flex items-center justify-between gap-3 text-start transition-all hover:bg-[#FBF0EF] active:bg-[#F7E9E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--farhati-champagne)] cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-white/70 bg-gradient-to-br from-[var(--farhati-sage-light)] to-[#F4F6EF] text-[var(--farhati-forest)] shadow-[0_8px_18px_-12px_rgba(97,76,57,0.45)]">
                <HelpCircle className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                  {isAr ? "دليل المساعدة والدعم" : "Aide"}
                </div>
                <div className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                  {isAr
                    ? "الأسئلة الشائعة واستخدام التطبيق"
                    : "Fonctionnement du trousseau, budget DA et literie"}
                </div>
              </div>
            </div>
            <Chevron className="w-4 h-4 text-[var(--farhati-sage-deep)] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start transition-colors hover:bg-[#FBF0EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--farhati-champagne)] cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-white/70 bg-gradient-to-br from-[var(--farhati-champagne-light)] to-[#FFF9EC] text-[var(--farhati-champagne-deep)] shadow-[0_8px_18px_-12px_rgba(128,91,43,0.42)]">
                <Info className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                  {isAr ? "حول تطبيق فرحتي" : "À propos de FARHATI"}
                </div>
                <div className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                  {isAr
                    ? "الإصدار الجامعي · الخصوصية"
                    : "Version académique · Plan · Organize · Celebrate"}
                </div>
              </div>
            </div>
            <Chevron className="w-4 h-4 text-[var(--farhati-sage-deep)] shrink-0" />
          </button>
        </div>
      </section>

      {/* Déconnexion discrète */}
      <div className="pt-1 flex justify-center">
        <button
          type="button"
          onClick={() => setLogoutOpen(true)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[var(--farhati-blush-deep)] bg-gradient-to-r from-[#F8E4E5] to-[#FFF8F4] px-6 text-xs font-semibold text-[#7A515A] shadow-[0_10px_24px_-16px_rgba(137,79,92,0.48)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-16px_rgba(137,79,92,0.46)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--farhati-champagne)]"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{isAr ? "تسجيل الخروج" : "Se déconnecter"}</span>
        </button>
      </div>

      {/* Modale Mot de passe */}
      <Modal
        open={pwdOpen}
        onClose={() => setPwdOpen(false)}
        title={isAr ? "إعدادات الحساب" : "Sécurité du compte"}
      >
        {data.session ? (
          <form onSubmit={handlePasswordSubmit} className="space-y-3">
            <div className="rounded-2xl bg-[var(--farhati-ivory-soft)] border border-[var(--farhati-ivory-border)] p-3 text-xs text-[var(--farhati-ink-muted)] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[var(--farhati-forest)] shrink-0" />
              <span className="truncate">{data.session.emailOrPhone}</span>
            </div>

            <input
              type="password"
              required
              value={curPwd}
              onChange={(e) => setCurPwd(e.target.value)}
              placeholder={isAr ? "كلمة المرور الحالية" : "Mot de passe actuel"}
              className="w-full min-h-[44px] rounded-2xl border border-[var(--farhati-ivory-border)] bg-gradient-to-r from-[#FFFDF9] to-[#FFF8F7] px-3.5 text-xs text-[var(--farhati-ink)] shadow-inner transition focus:border-[var(--farhati-champagne)] focus:outline-none focus:ring-2 focus:ring-[var(--farhati-champagne-soft)]/60"
            />
            <input
              type="password"
              required
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder={
                isAr
                  ? "كلمة المرور الجديدة (6 أحرف على الأقل)"
                  : "Nouveau mot de passe (min. 6 caractères)"
              }
              className="w-full min-h-[44px] rounded-2xl border border-[var(--farhati-ivory-border)] bg-gradient-to-r from-[#FFFDF9] to-[#FFF8F7] px-3.5 text-xs text-[var(--farhati-ink)] shadow-inner transition focus:border-[var(--farhati-champagne)] focus:outline-none focus:ring-2 focus:ring-[var(--farhati-champagne-soft)]/60"
            />

            {pwdFeedback && (
              <p
                className={`text-xs font-semibold ${
                  pwdFeedback.ok
                    ? "text-[var(--farhati-forest)]"
                    : "text-[var(--farhati-blush-ink)]"
                }`}
              >
                {pwdFeedback.text}
              </p>
            )}

            <button
              type="submit"
              className="farhati-btn-primary w-full min-h-[42px] text-xs font-semibold cursor-pointer"
            >
              {isAr ? "تحديث كلمة المرور" : "Mettre à jour"}
            </button>
          </form>
        ) : (
          <div className="space-y-3 text-center">
            <p className="text-xs text-[var(--farhati-ink-muted)] leading-relaxed">
              {isAr
                ? "أنتِ تستخدمين وضع العرض التجريبي. يمكنكِ إنشاء حساب لحفظ بيانات الدخول."
                : "Vous naviguez en mode invité. Créez un compte ou connectez-vous pour gérer votre mot de passe."}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPwdOpen(false);
                  navigate("connexion");
                }}
                className="farhati-btn-secondary min-h-[40px] text-xs font-semibold cursor-pointer"
              >
                {isAr ? "تسجيل الدخول" : "Connexion"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPwdOpen(false);
                  navigate("inscription");
                }}
                className="farhati-btn-primary min-h-[40px] text-xs font-semibold cursor-pointer"
              >
                {isAr ? "إنشاء حساب" : "Inscription"}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modale Aide */}
      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title={isAr ? "المساعدة والدعم" : "Aide"}
      >
        <div className="space-y-2.5 text-xs text-[var(--farhati-ink-muted)] leading-relaxed">
          <p>
            <strong className="text-[var(--farhati-forest)]">
              • {isAr ? "الحفظ التلقائي :" : "Sauvegarde locale :"}
            </strong>{" "}
            {isAr
              ? "جميع تعديلاتكِ في الجهاز والميزانية والمقاسات تُحفظ تلقائياً."
              : "Toutes vos modifications (trousseau, budget en DA, literie, notes) sont enregistrées automatiquement."}
          </p>
          <p>
            <strong className="text-[var(--farhati-forest)]">
              • {isAr ? "اللغة والاتجاه :" : "Langue & RTL :"}
            </strong>{" "}
            {isAr
              ? "يمكنكِ التبديل بين الفرنسية والعربية من قسم اللغة أعلاه."
              : "Passez du français à l'arabe à tout moment avec adaptation immédiate de l'interface RTL."}
          </p>
          <p>
            <strong className="text-[var(--farhati-forest)]">
              • {isAr ? "الخصوصية :" : "Confidentialité :"}
            </strong>{" "}
            {isAr
              ? "أنتِ من يحدد القوائم المشتركة مع العائلة في مساحتي."
              : "Vous choisissez exactement quelles listes sont visibles par chaque membre de la famille."}
          </p>
        </div>
      </Modal>

      {/* Modale À propos */}
      <Modal
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        title={isAr ? "حول تطبيق فرحتي" : "À propos de FARHATI"}
      >
        <div className="space-y-3 text-xs text-[var(--farhati-ink-muted)] leading-relaxed">
          <p>
            {isAr
              ? "تطبيق فرحتي يرافق العروس خطوة بخطوة لتنظيم جهازها وميزانيتها بالدينار الجزائري ومقاسات أفرشتها ومواعيدها بأسلوب راقٍ ومحترم."
              : "FARHATI — Application intelligente et collaborative d'organisation de trousseau et de mariage, pensée avec une esthétique Bridal Luxury pudique, familiale et professionnelle."}
          </p>
          <div className="rounded-2xl bg-[var(--farhati-champagne-light)] border border-[var(--farhati-champagne-border)] p-3 text-[11px] font-semibold text-[var(--farhati-champagne-deep)] text-center">
            FARHATI · Plan · Organize · Celebrate
          </div>
        </div>
      </Modal>

      {/* Modale Confirmation Réinitialisation */}
      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title={isAr ? "إعادة ضبط البيانات" : "Réinitialiser les données"}
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--farhati-ink-muted)] leading-relaxed">
            {isAr
              ? "هل تريدين استعادة القائمة الأساسية للجهاز والميزانية والمهام الأولية؟"
              : "Souhaitez-vous restaurer les listes de départ (trousseau, budget en DA, planning et tâches) ?"}
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setResetOpen(false)}
              className="min-h-[40px] px-4 rounded-full border border-[var(--farhati-ivory-border)] text-xs font-medium text-[var(--farhati-ink-muted)] cursor-pointer"
            >
              {isAr ? "إلغاء" : "Annuler"}
            </button>
            <button
              type="button"
              onClick={handleConfirmReset}
              className="farhati-btn-primary min-h-[40px] px-5 text-xs font-semibold cursor-pointer"
            >
              {isAr ? "استعادة" : "Réinitialiser"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Modale Confirmation Déconnexion */}
      <Modal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title={isAr ? "تسجيل الخروج" : "Déconnexion"}
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--farhati-ink-muted)] leading-relaxed">
            {isAr
              ? "هل تريدين تسجيل الخروج والعودة إلى شاشة الدخول؟"
              : "Voulez-vous vous déconnecter et revenir à l'écran de connexion ?"}
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setLogoutOpen(false)}
              className="min-h-[40px] px-4 rounded-full border border-[var(--farhati-ivory-border)] text-xs font-medium text-[var(--farhati-ink-muted)] cursor-pointer"
            >
              {isAr ? "إلغاء" : "Annuler"}
            </button>
            <button
              type="button"
              onClick={handleConfirmLogout}
              className="min-h-[40px] px-5 rounded-full bg-[var(--farhati-blush-ink)] text-[var(--farhati-white)] text-xs font-semibold cursor-pointer"
            >
              {isAr ? "تسجيل الخروج" : "Se déconnecter"}
            </button>
          </div>
        </div>
      </Modal>
      </div>
    </MobileShell>
  );
}
