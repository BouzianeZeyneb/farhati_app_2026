import React, { useMemo, useState } from "react";
import {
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
      className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 border ${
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
    <div className="space-y-4 pb-3">
      {/* En-tête doux */}
      <div className="farhati-animate-up farhati-blush-banner relative isolate overflow-hidden px-4 py-3.5 flex items-center justify-between gap-3">
        <FloralCorner position="top-right" className="absolute -top-3 -end-2 z-0 w-24 h-20 opacity-30" />
        <div className="relative z-10">
          <h2 className="font-display text-2xl font-bold text-[var(--farhati-forest)] leading-tight">
            {isAr ? "الإعدادات" : "Paramètres"}
          </h2>
          <p className="text-[11.5px] text-[var(--farhati-ink-muted)] mt-0.5">
            {isAr
              ? "خصّصي تجربتكِ في فرحتي بكل راحة"
              : "Personnalisez votre espace FARHATI en toute sérénité"}
          </p>
        </div>
        <span className="relative z-10 w-10 h-10 rounded-full bg-[var(--farhati-ivory-light)] border border-[var(--farhati-champagne-border)] text-[var(--farhati-champagne-deep)] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </span>
      </div>

      {/* Confirmation visuelle */}
      {toastMsg && (
        <div
          role="status"
          className="rounded-full bg-[var(--farhati-forest)] text-[var(--farhati-white)] px-4 py-2 text-xs font-medium flex items-center justify-center gap-1.5 shadow-sm"
        >
          <Check className="w-3.5 h-3.5 text-[var(--farhati-champagne-soft)]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* GROUPE 1 : Compte */}
      <section className="farhati-animate-up farhati-delay-1 space-y-2">
        <h3 className="px-1 text-[11px] font-bold uppercase tracking-wider text-[var(--farhati-champagne-deep)]">
          {isAr ? "الحساب" : "Compte"}
        </h3>
        <div className="farhati-luxury-card divide-y divide-[var(--farhati-ivory-deep)] overflow-hidden">
          <button
            type="button"
            onClick={() => navigate("profil")}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[var(--farhati-ivory-soft)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-sage-light)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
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
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[var(--farhati-ivory-soft)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-champagne-light)] text-[var(--farhati-champagne-deep)] flex items-center justify-center shrink-0">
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
        <h3 className="px-1 text-[11px] font-bold uppercase tracking-wider text-[var(--farhati-champagne-deep)]">
          {isAr ? "اللغة والعرض" : "Langue et affichage"}
        </h3>
        <div className="farhati-luxury-card p-4 space-y-3">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-[var(--farhati-blush-soft)] text-[var(--farhati-blush-ink)] flex items-center justify-center shrink-0">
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
                  className={`min-h-[46px] px-2 py-2 rounded-2xl border text-center transition-all cursor-pointer ${
                    active
                      ? "bg-[var(--farhati-forest)] text-[var(--farhati-white)] border-[var(--farhati-forest)] shadow-xs"
                      : "bg-[var(--farhati-ivory-soft)] text-[var(--farhati-ink)] border-[var(--farhati-ivory-border)] hover:border-[var(--farhati-champagne)]"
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
        <h3 className="px-1 text-[11px] font-bold uppercase tracking-wider text-[var(--farhati-champagne-deep)]">
          {isAr ? "التنبيهات والتذكيرات" : "Notifications"}
        </h3>
        <div className="farhati-luxury-card divide-y divide-[var(--farhati-ivory-deep)] overflow-hidden">
          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-sage-light)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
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
              checked={data.profil.notificationsEnabled}
              onToggle={() =>
                updateProfile({
                  notificationsEnabled: !data.profil.notificationsEnabled,
                })
              }
              ariaLabel={
                isAr ? "تفعيل الإشعارات" : "Activer les notifications"
              }
              isAr={isAr}
            />
          </div>

          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-champagne-light)] text-[var(--farhati-champagne-deep)] flex items-center justify-center shrink-0">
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
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[var(--farhati-ivory-soft)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-blush-soft)] text-[var(--farhati-blush-ink)] flex items-center justify-center shrink-0">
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
            <Check className="w-4 h-4 text-[var(--farhati-forest)] shrink-0" />
          </button>
        </div>
      </section>

      {/* GROUPE 4 : Confidentialité et partage */}
      <section className="farhati-animate-up farhati-delay-3 space-y-2">
        <h3 className="px-1 text-[11px] font-bold uppercase tracking-wider text-[var(--farhati-champagne-deep)]">
          {isAr ? "الخصوصية والمشاركة" : "Confidentialité et partage"}
        </h3>
        <div className="farhati-luxury-card divide-y divide-[var(--farhati-ivory-deep)] overflow-hidden">
          <div className="px-4 py-3.5 flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-[var(--farhati-sage-light)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0"><ShieldCheck className="w-4 h-4" /></span>
            <div>
              <div className="text-[13px] font-semibold text-[var(--farhati-primary-text)]">{isAr ? "إذن الصور" : "Photos et autorisations"}</div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--farhati-secondary-text)]">{isAr ? "تُستخدم الصورة فقط عند طلب تحليل لوحة الجمال؛ لا تُحفظ دون موافقتك. أذونات الكاميرا تُدار من إعدادات المتصفح أو الجهاز." : "Une photo sert uniquement à l’analyse Palette Beauté que vous demandez et n’est pas conservée sans votre accord. Gérez l’accès caméra dans les réglages du navigateur ou de l’appareil."}</p>
              <button type="button" onClick={() => navigate("palette-beaute")} className="mt-2 text-[11px] font-semibold text-[var(--farhati-forest)] hover:underline">{isAr ? "فتح لوحة الجمال" : "Ouvrir Palette Beauté"} →</button>
            </div>
          </div>
          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-ivory-soft)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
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
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[var(--farhati-ivory-soft)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-sage-light)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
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
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[var(--farhati-ivory-soft)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-blush-soft)] text-[var(--farhati-blush-ink)] flex items-center justify-center shrink-0">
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

      <section className="farhati-luxury-card p-4" aria-label={isAr ? "مظهر التطبيق" : "Apparence FARHATI"}>
        <h3 className="font-display text-lg font-semibold text-[var(--farhati-primary-text)]">{isAr ? "هوية فرحتي" : "Identité FARHATI"}</h3>
        <p className="mt-1 text-[11px] text-[var(--farhati-secondary-text)]">{isAr ? "لوحة الزفاف الوردية والعاجية مع الأخضر الغابي والذهبي الشامبانيا." : "Rose poudré, ivoire, vert forêt et détails champagne composent le thème actuel."}</p>
        <div className="mt-3 flex gap-2" aria-hidden="true">
          {["#F3D8D9", "#FAF6EE", "#A8B99C", "#344F3A", "#C6A66B"].map((color) => <span key={color} title={color} className="h-7 w-7 rounded-full border border-[var(--farhati-card-border)]" style={{ backgroundColor: color }} />)}
        </div>
      </section>

      {/* GROUPE 5 : Aide & À propos */}
      <section className="farhati-animate-up farhati-delay-4 space-y-2">
        <h3 className="px-1 text-[11px] font-bold uppercase tracking-wider text-[var(--farhati-champagne-deep)]">
          {isAr ? "المساعدة والمعلومات" : "Aide et à propos"}
        </h3>
        <div className="farhati-luxury-card divide-y divide-[var(--farhati-ivory-deep)] overflow-hidden">
          <button
            type="button"
            onClick={() => navigate("farhati-ai")}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[var(--farhati-ivory-soft)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-forest)] text-[var(--farhati-champagne-soft)] flex items-center justify-center shrink-0">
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
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[var(--farhati-ivory-soft)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-sage-light)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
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
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[var(--farhati-ivory-soft)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-champagne-light)] text-[var(--farhati-champagne-deep)] flex items-center justify-center shrink-0">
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
          className="min-h-[42px] px-6 rounded-full bg-[var(--farhati-blush-light)] border border-[var(--farhati-blush-deep)] text-xs font-semibold text-[var(--farhati-blush-ink)] hover:bg-[var(--farhati-blush-soft)] inline-flex items-center gap-2 farhati-pressable cursor-pointer"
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
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-xs text-[var(--farhati-ink)]"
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
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-xs text-[var(--farhati-ink)]"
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
  );
}
