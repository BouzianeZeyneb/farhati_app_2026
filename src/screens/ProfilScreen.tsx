import React, { useMemo, useState } from "react";
import {
  Bell,
  CalendarClock,
  CalendarDays,
  Camera,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Globe,
  Heart,
  HelpCircle,
  Info,
  LogOut,
  Mail,
  MapPin,
  Palette,
  Pencil,
  Settings,
  ShoppingBag,
  Sparkles,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { formatShortDate } from "../i18n";
import type { RouteScreenProps } from "../routes";
import { formatDA, useFarhatiStore } from "../store/farhatiStore";
import { FamilyAvatarSVG, FloralCorner } from "../components/FarhatiArtwork";
import { Modal } from "../components/Modal";

export function ProfilScreen({ navigate }: RouteScreenProps) {
  const { data, stats, updateProfile, updatePreferences, logout } =
    useFarhatiStore();

  const lang = data.profil.language || "fr";
  const isAr = lang === "ar";
  const Chevron = isAr ? ChevronLeft : ChevronRight;

  // Modales réelles
  const [editInfoOpen, setEditInfoOpen] = useState(false);
  const [brideName, setBrideName] = useState(data.profil.brideName);
  const [city, setCity] = useState(data.profil.city);
  const [weddingDate, setWeddingDate] = useState(data.profil.weddingDate);

  const [prefsOpen, setPrefsOpen] = useState(false);
  const [colorsText, setColorsText] = useState(
    data.preferences.favoriteColors.join(", ")
  );
  const [modestStyle, setModestStyle] = useState(data.preferences.modestStyle);
  const [skincareNote, setSkincareNote] = useState(
    data.preferences.skincareHairNote
  );

  const [helpOpen, setHelpOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const currentAccount = useMemo(() => {
    if (!data.session) return null;
    return (
      data.accounts.find((a) => a.id === data.session?.accountId) || null
    );
  }, [data.accounts, data.session]);

  const userEmail =
    currentAccount?.email ||
    data.session?.emailOrPhone ||
    (isAr ? "وضع العرض (بدون حساب)" : "Mode invité (non connecté)");

  const daysUntilWedding = useMemo(() => {
    if (!data.profil.weddingDate) return null;
    const target = new Date(`${data.profil.weddingDate}T00:00:00`);
    if (Number.isNaN(target.getTime())) return null;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.ceil(
      (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
  }, [data.profil.weddingDate]);

  const savedInspirationsCount = useMemo(
    () => data.inspirations.filter((item) => item.saved).length,
    [data.inspirations]
  );

  const savedBeautyRecommendations = useMemo(
    () => data.customLists.flatMap((list) => list.items.filter((item) => /#[0-9a-f]{6}/i.test(item.label)).map((item) => item.label)),
    [data.customLists]
  );

  const languageBadgeLabel =
    lang === "ar" ? "العربية" : lang === "en" ? "English" : "Français";

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateProfile({ avatarDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const openEditInfo = () => {
    setBrideName(data.profil.brideName);
    setCity(data.profil.city);
    setWeddingDate(data.profil.weddingDate);
    setEditInfoOpen(true);
  };

  const handleSaveInfo = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      brideName: brideName.trim() || data.profil.brideName,
      city: city.trim() || data.profil.city,
      weddingDate,
    });
    setEditInfoOpen(false);
  };

  const openPrefsModal = () => {
    setColorsText(data.preferences.favoriteColors.join(", "));
    setModestStyle(data.preferences.modestStyle);
    setSkincareNote(data.preferences.skincareHairNote);
    setPrefsOpen(true);
  };

  const handleSavePrefs = (e: React.FormEvent) => {
    e.preventDefault();
    updatePreferences({
      favoriteColors: colorsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      modestStyle: modestStyle.trim() || data.preferences.modestStyle,
      skincareHairNote: skincareNote.trim(),
    });
    setPrefsOpen(false);
  };

  const confirmLogout = () => {
    setLogoutConfirmOpen(false);
    logout();
    navigate("connexion");
  };

  const achievements = [
    {
      id: "trousseau",
      route: "trousseau" as const,
      icon: ShoppingBag,
      value: `${stats.trousseauPurchasedCount}/${stats.trousseauTotalItems}`,
      label: isAr ? "مشتريات الجهاز" : "Articles achetés",
      tint: "bg-[var(--farhati-sage-light)] text-[var(--farhati-forest)]",
    },
    {
      id: "taches",
      route: "taches" as const,
      icon: CheckSquare,
      value: `${stats.tasksCompletedCount}/${stats.tasksTotalCount}`,
      label: isAr ? "المهام المنجزة" : "Tâches terminées",
      tint: "bg-[var(--farhati-ivory-soft)] text-[var(--farhati-sage-deep)]",
    },
    {
      id: "budget",
      route: "budget" as const,
      icon: Wallet,
      value: `${stats.budgetUsedPercent}%`,
      sub: formatDA(stats.totalSpentDA),
      label: isAr ? "الميزانية المستهلكة" : "Budget utilisé",
      tint: "bg-[var(--farhati-champagne-light)] text-[var(--farhati-champagne-deep)]",
    },
    {
      id: "inspiration",
      route: "inspiration" as const,
      icon: Heart,
      value: `${savedInspirationsCount}`,
      label: isAr ? "إلهامات مفضلة" : "Coups de cœur",
      tint: "bg-[var(--farhati-blush-soft)] text-[var(--farhati-blush-ink)]",
    },
  ];

  return (
    <div className="relative isolate space-y-5 pb-5">
      {/* 1. En-tête Premium : Dégradé ivoire / rose poudré + motifs floraux discrets */}
      <section className="farhati-animate-up relative isolate overflow-hidden flex flex-col items-center rounded-[32px] border border-[var(--farhati-champagne-border)] bg-[radial-gradient(ellipse_at_12%_8%,rgba(255,255,255,0.96),transparent_38%),radial-gradient(ellipse_at_92%_88%,rgba(232,207,203,0.42),transparent_42%),linear-gradient(135deg,#FFFDFB_0%,#FBF2F0_54%,#F7F1E7_100%)] p-6 text-center shadow-[0_24px_58px_-34px_rgba(99,67,71,0.42)] sm:p-8">
        <FloralCorner
          position="top-left"
          className="absolute w-28 h-24 opacity-45"
        />
        <FloralCorner
          position="bottom-right"
          className="absolute w-28 h-24 opacity-35"
        />

        <div className="relative z-10 flex w-full flex-col items-center">
          {/* Grande photo de profil ronde cerclée d'or champagne */}
          <div className="relative rounded-full bg-gradient-to-br from-[#F7E8C7] via-[var(--farhati-champagne)] to-[#A98243] p-1.5 shadow-[0_14px_32px_-12px_rgba(128,91,43,0.55)] ring-4 ring-white/60">
            <div className="rounded-full bg-[var(--farhati-ivory-light)] p-1">
              {data.profil.avatarDataUrl ? (
                <img
                  src={data.profil.avatarDataUrl}
                  alt={data.profil.brideName || "Mariée"}
                  className="h-28 w-28 rounded-full object-cover sm:h-32 sm:w-32"
                />
              ) : (
                <FamilyAvatarSVG variant="bride" className="h-28 w-28 sm:h-32 sm:w-32" />
              )}
            </div>

            <label
              aria-label={isAr ? "تغيير الصورة" : "Modifier la photo"}
              className="absolute bottom-0 end-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[var(--farhati-ivory-light)] bg-[var(--farhati-forest)] text-[var(--farhati-white)] shadow-lg transition-all hover:scale-105 hover:bg-[var(--farhati-forest-deep)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--farhati-champagne-soft)]"
            >
              <Camera className="w-4 h-4" />
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>
          </div>

          <label className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--farhati-champagne-border)] bg-white/70 px-3.5 py-1.5 text-[11px] font-semibold text-[var(--farhati-champagne-deep)] shadow-sm transition hover:bg-white hover:shadow-md">
            <span>{isAr ? "تعديل الصورة الشخصية" : "Modifier la photo"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </label>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--farhati-champagne-border)] bg-white/60 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--farhati-champagne-deep)]">
            <Sparkles className="h-3 w-3" />
            <span>{isAr ? "مساحة العروس" : "Votre espace bridal"}</span>
            <Sparkles className="h-3 w-3" />
          </div>
          <h2 className="mt-2 font-display text-[30px] font-semibold leading-tight tracking-tight text-[#2B3A30] sm:text-[36px]">
            {data.profil.brideName || (isAr ? "العروس" : "Votre profil")}
          </h2>

          {/* Badges élégants : date du mariage, ville, langue */}
          <p className="mt-1 max-w-md text-xs leading-relaxed text-[#6B7A6F] sm:text-sm">
            {isAr ? "كل تفصيلة جميلة تبدأ بحلمكِ." : "Un espace précieux pour préparer le plus beau chapitre."}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--farhati-champagne-border)] bg-white/75 px-3.5 py-2 text-[11px] font-medium text-[#2B3A30] shadow-sm">
              <CalendarDays className="w-3 h-3 text-[var(--farhati-champagne-deep)]" />
              <span>
                {data.profil.weddingDate
                  ? formatShortDate(data.profil.weddingDate, lang)
                  : isAr
                    ? "تاريخ غير محدد"
                    : "Date à définir"}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--farhati-blush-border)] bg-white/75 px-3.5 py-2 text-[11px] font-medium text-[#6B7A6F] shadow-sm">
              <MapPin className="w-3 h-3 text-[var(--farhati-sage-deep)]" />
              <span>{data.profil.city || (isAr ? "المدينة" : "Ville à renseigner")}</span>
            </span>

            <button
              type="button"
              onClick={() => navigate("parametres")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--farhati-blush-border)] bg-gradient-to-r from-[#F9E9E8] to-[#FFF8F4] px-3.5 py-2 text-[11px] font-semibold text-[#7A515A] shadow-sm transition hover:border-[var(--farhati-champagne)] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--farhati-champagne)]"
            >
              <Globe className="w-3 h-3" />
              <span>{languageBadgeLabel}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Carte héroïque vert forêt : compte à rebours & pourcentage global */}
      <section className="farhati-animate-up farhati-delay-1 relative isolate overflow-hidden rounded-[30px] border border-white/15 bg-[radial-gradient(ellipse_at_95%_8%,rgba(233,217,181,0.24),transparent_38%),linear-gradient(135deg,#405C43_0%,#314A36_55%,#263B2C_100%)] p-5 text-[var(--farhati-white)] shadow-[0_24px_54px_-30px_rgba(37,57,43,0.72)] sm:p-7">
        <FloralCorner
          position="top-right"
          className="absolute w-28 h-24 opacity-30"
        />

        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--farhati-champagne-soft)]">
                <CalendarClock className="w-3.5 h-3.5" />
                <span>
                  {isAr ? "العد التنازلي للزفاف" : "Compte à rebours"}
                </span>
              </span>
              <div className="font-display text-xl font-bold leading-snug">
                {daysUntilWedding === null
                  ? isAr
                    ? "أضيفي تاريخ زفافكِ"
                    : "Définissez votre date du jour J"
                  : daysUntilWedding > 0
                    ? isAr
                      ? `متبقي ${daysUntilWedding} يوماً لليوم الكبير`
                      : `J-${daysUntilWedding} avant votre grand jour`
                    : daysUntilWedding === 0
                      ? isAr
                        ? "اليوم هو يوم زفافكِ ♡"
                        : "C'est aujourd'hui ♡"
                      : isAr
                        ? "بارك الله لكما ♡"
                        : "Un mariage inoubliable ♡"}
              </div>
            </div>

            <div className="w-15 h-15 rounded-2xl bg-[var(--farhati-ivory-light)]/12 border border-[var(--farhati-champagne-soft)]/45 flex flex-col items-center justify-center shrink-0">
              <span className="text-lg font-bold tabular-nums leading-none">
                {stats.overallPreparationPercent}%
              </span>
              <span className="text-[9.5px] text-[var(--farhati-champagne-soft)] mt-0.5">
                {isAr ? "جاهزة" : "prêt"}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="h-2 rounded-full bg-[var(--farhati-ivory-light)]/18 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--farhati-champagne-soft)] to-[var(--farhati-champagne)] transition-all duration-700"
                style={{
                  width: `${Math.min(100, Math.max(0, stats.overallPreparationPercent))}%`,
                }}
              />
            </div>
            <p className="text-[11px] text-[var(--farhati-sage-soft)]">
              {isAr
                ? "كل تفصيل يتم بإتقان وطمأنينة قلب"
                : "Votre préparation avance avec douceur et sérénité"}
            </p>
          </div>
        </div>
      </section>

      <section className="farhati-animate-up farhati-delay-2 relative isolate overflow-hidden rounded-[28px] border border-[var(--farhati-champagne-border)] bg-[linear-gradient(145deg,#FFFDF9_0%,#FFF8F7_54%,#F7F1E7_100%)] p-5 shadow-[0_18px_42px_-28px_rgba(99,67,71,0.3)] sm:p-6">
        <FloralCorner position="top-right" className="absolute -top-2 -end-2 z-0 w-20 h-16 opacity-25" />
        <div className="relative z-10 flex items-center justify-between gap-2"><div><h3 className="font-display text-[19px] font-bold text-[var(--farhati-primary-text)]">{isAr ? "ألواني وتوصياتي" : "Mes palettes & inspirations"}</h3><p className="text-[11px] text-[var(--farhati-secondary-text)]">{isAr ? "المحفوظة في قوائمك الحالية" : "Enregistrées dans vos listes actuelles"}</p></div><Heart className="h-4 w-4 text-[var(--farhati-champagne)]" /></div>
        {data.preferences.favoriteColors.length > 0 && <div className="relative z-10 flex flex-wrap gap-1.5">{data.preferences.favoriteColors.map((color) => <span key={color} className="rounded-full border border-[var(--farhati-card-border)] bg-[var(--farhati-cream)] px-2.5 py-1 text-[10px] text-[var(--farhati-primary-text)]">{color}</span>)}</div>}
        {savedBeautyRecommendations.length > 0 ? <div className="relative z-10 flex flex-wrap gap-2">{savedBeautyRecommendations.slice(0, 6).map((recommendation, index) => { const hex = recommendation.match(/#[0-9a-f]{6}/i)?.[0]; return <span key={`${recommendation}-${index}`} className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--farhati-card-border)] bg-[var(--farhati-cream)] px-2 py-1 text-[10px] text-[var(--farhati-primary-text)]"><span className="h-4 w-4 rounded-full border border-white/70" style={{ backgroundColor: hex }} />{recommendation}</span>; })}</div> : <p className="relative z-10 text-[11px] text-[var(--farhati-secondary-text)]">{isAr ? "احفظي توصية من لوحة الجمال لتظهر هنا." : "Enregistrez une recommandation Palette Beauté pour la retrouver ici."}</p>}
        <div className="relative z-10 flex gap-3"><button type="button" onClick={() => navigate("palette-beaute")} className="text-[11px] font-semibold text-[var(--farhati-forest)] hover:underline">{isAr ? "لوحة الجمال" : "Palette Beauté"} →</button><button type="button" onClick={() => navigate("inspiration")} className="text-[11px] font-semibold text-[var(--farhati-forest)] hover:underline">{isAr ? "الإلهام" : "Inspirations"} →</button></div>
      </section>

      {/* 3. Mes réalisations (statistiques réelles) */}
      <section className="farhati-animate-up farhati-delay-2 space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="font-display text-[19px] font-bold text-[var(--farhati-forest)]">
            {isAr ? "إنجازاتي" : "Mes réalisations"}
          </h3>
          <Sparkles className="w-4 h-4 text-[var(--farhati-champagne)]" />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {achievements.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.route)}
                className="group flex cursor-pointer items-center gap-3 rounded-[24px] border border-[var(--farhati-champagne-border)] bg-[linear-gradient(145deg,#FFFDF9_0%,#FBF5EF_100%)] p-3.5 text-start shadow-[0_10px_24px_-20px_rgba(72,83,62,0.55)] transition-all hover:-translate-y-0.5 hover:border-[var(--farhati-champagne)] hover:shadow-[0_16px_30px_-20px_rgba(72,83,62,0.48)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--farhati-champagne)]"
              >
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.tint}`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </span>
                <div className="min-w-0">
                  <div className="text-base font-bold text-[var(--farhati-ink)] tabular-nums leading-tight">
                    {item.value}
                  </div>
                  <div className="text-[11px] text-[var(--farhati-ink-muted)] truncate mt-0.5">
                    {item.label}
                  </div>
                  {item.sub && (
                    <div className="text-[10px] font-semibold text-[var(--farhati-champagne-deep)] tabular-nums truncate">
                      {item.sub}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Mes informations personnelles (édition réelle) */}
      <section className="farhati-animate-up farhati-delay-2 rounded-[28px] border border-[var(--farhati-blush-border)] bg-[linear-gradient(145deg,#FFFDFC_0%,#FFF8F7_54%,#F8F2E8_100%)] p-5 shadow-[0_18px_42px_-28px_rgba(99,67,71,0.28)] sm:p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-[19px] font-bold text-[var(--farhati-forest)]">
            {isAr ? "معلوماتي الشخصية" : "Mes informations"}
          </h3>
          <button
            type="button"
            onClick={openEditInfo}
            className="min-h-[34px] px-3 rounded-full bg-[var(--farhati-ivory-soft)] border border-[var(--farhati-champagne-border)] text-[11.5px] font-semibold text-[var(--farhati-forest)] inline-flex items-center gap-1.5 farhati-pressable cursor-pointer"
          >
            <Pencil className="w-3 h-3 text-[var(--farhati-champagne-deep)]" />
            <span>{isAr ? "تعديل" : "Modifier"}</span>
          </button>
        </div>

        <div className="divide-y divide-[var(--farhati-champagne-border)]/70 text-xs">
          <div className="flex items-center justify-between gap-3 py-3.5">
            <span className="inline-flex items-center gap-2 text-[var(--farhati-ink-muted)]">
              <User className="w-3.5 h-3.5 text-[var(--farhati-sage-deep)]" />
              <span>{isAr ? "الاسم" : "Nom"}</span>
            </span>
            <span className="font-semibold text-[var(--farhati-ink)] truncate">
              {data.profil.brideName || (isAr ? "العروس" : "Votre profil")}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 py-3.5">
            <span className="inline-flex items-center gap-2 text-[var(--farhati-ink-muted)]">
              <Mail className="w-3.5 h-3.5 text-[var(--farhati-sage-deep)]" />
              <span>{isAr ? "البريد الإلكتروني" : "E-mail"}</span>
            </span>
            <span className="font-semibold text-[var(--farhati-ink)] truncate max-w-[190px]">
              {userEmail}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 py-3.5">
            <span className="inline-flex items-center gap-2 text-[var(--farhati-ink-muted)]">
              <CalendarDays className="w-3.5 h-3.5 text-[var(--farhati-sage-deep)]" />
              <span>{isAr ? "تاريخ الزفاف" : "Date du mariage"}</span>
            </span>
            <span className="font-semibold text-[var(--farhati-forest)]">
              {data.profil.weddingDate
                ? formatShortDate(data.profil.weddingDate, lang)
                : isAr
                  ? "غير محدد"
                  : "À définir"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 py-3.5">
            <span className="inline-flex items-center gap-2 text-[var(--farhati-ink-muted)]">
              <MapPin className="w-3.5 h-3.5 text-[var(--farhati-sage-deep)]" />
              <span>{isAr ? "المدينة" : "Ville"}</span>
            </span>
            <span className="font-semibold text-[var(--farhati-ink)]">
              {data.profil.city || (isAr ? "المدينة" : "Ville à renseigner")}
            </span>
          </div>
        </div>
      </section>

      {/* 5. Cartes d'actions arrondies avec icônes fines */}
      <section className="farhati-animate-up farhati-delay-3 space-y-2.5">
        {[
          {
            id: "preferences",
            icon: Palette,
            title: isAr ? "تفضيلاتي الشخصية" : "Mes préférences",
            subtitle: data.preferences.favoriteColors.slice(0, 3).join(" · "),
            iconBg: "bg-[var(--farhati-blush-soft)] text-[var(--farhati-blush-ink)]",
            onClick: openPrefsModal,
          },
          {
            id: "parametres",
            icon: Settings,
            title: isAr ? "الإعدادات واللغة" : "Paramètres",
            subtitle: isAr
              ? "الحساب، اللغة، الخصوصية والتنبيهات"
              : "Compte, langue FR/AR, confidentialité",
            iconBg: "bg-[var(--farhati-champagne-light)] text-[var(--farhati-champagne-deep)]",
            onClick: () => navigate("parametres"),
          },
          {
            id: "notifications",
            icon: Bell,
            title: isAr ? "الإشعارات والتذكيرات" : "Notifications",
            subtitle: data.profil.notificationsEnabled
              ? isAr
                ? `مفعّلة (${stats.unreadNotificationsCount} غير مقروءة)`
                : `Activées (${stats.unreadNotificationsCount} non lues)`
              : isAr
                ? "متوقفة"
                : "Désactivées",
            iconBg: "bg-[var(--farhati-sage-light)] text-[var(--farhati-forest)]",
            onClick: () => navigate("parametres"),
          },
          {
            id: "famille",
            icon: Users,
            title: isAr ? "المشاركة مع العائلة" : "Partage avec la famille",
            subtitle: isAr
              ? `${data.collaborators.length} أفراد في مساحتكِ`
              : `${data.collaborators.length} proches associés`,
            iconBg: "bg-[var(--farhati-ivory-soft)] text-[var(--farhati-sage-deep)]",
            onClick: () => navigate("mon-espace"),
          },
          {
            id: "aide",
            icon: HelpCircle,
            title: isAr ? "المساعدة والدعم" : "Aide",
            subtitle: isAr
              ? "دليل الاستخدام السريع لـ FARHATI"
              : "Guide d'utilisation & conseils",
            iconBg: "bg-[var(--farhati-sage-light)] text-[var(--farhati-forest)]",
            onClick: () => setHelpOpen(true),
          },
          {
            id: "apropos",
            icon: Info,
            title: isAr ? "حول تطبيق فرحتي" : "À propos de FARHATI",
            subtitle: isAr
              ? "مساعدتكِ الجامعية والأنيقة للتحضير"
              : "Votre alliée élégante & pudique",
            iconBg: "bg-[var(--farhati-champagne-light)] text-[var(--farhati-champagne-deep)]",
            onClick: () => setAboutOpen(true),
          },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              type="button"
              onClick={action.onClick}
              className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-[23px] border border-[var(--farhati-champagne-border)] bg-[linear-gradient(125deg,#FFFDFC_0%,#FFF8F7_52%,#FAF5EB_100%)] p-3.5 text-start shadow-[0_10px_24px_-20px_rgba(99,67,71,0.45)] transition-all hover:-translate-y-0.5 hover:border-[var(--farhati-champagne)] hover:shadow-[0_16px_30px_-20px_rgba(99,67,71,0.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--farhati-champagne)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${action.iconBg}`}
                >
                  <Icon className="w-[18px] h-[18px] stroke-[1.75]" />
                </span>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[var(--farhati-ink)] truncate">
                    {action.title}
                  </div>
                  <div className="text-[11px] text-[var(--farhati-ink-muted)] truncate mt-0.5">
                    {action.subtitle}
                  </div>
                </div>
              </div>
              <Chevron className="w-4 h-4 text-[var(--farhati-sage-deep)] shrink-0" />
            </button>
          );
        })}
      </section>

      {/* 6. Bouton Déconnexion discret et élégant avec confirmation */}
      <div className="farhati-animate-up farhati-delay-4 pt-2 flex justify-center">
        <button
          type="button"
          onClick={() => setLogoutConfirmOpen(true)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[var(--farhati-blush-deep)] bg-gradient-to-r from-[#F8E4E5] to-[#FFF8F4] px-6 text-xs font-semibold text-[#7A515A] shadow-[0_10px_24px_-16px_rgba(137,79,92,0.48)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-16px_rgba(137,79,92,0.46)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--farhati-champagne)]"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{isAr ? "تسجيل الخروج" : "Se déconnecter"}</span>
        </button>
      </div>

      {/* Modale Édition Informations Personnelles */}
      <Modal
        open={editInfoOpen}
        onClose={() => setEditInfoOpen(false)}
        title={isAr ? "تعديل معلوماتي" : "Modifier mes informations"}
      >
        <form onSubmit={handleSaveInfo} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1">
              {isAr ? "الاسم الكامل" : "Nom de la mariée"}
            </label>
            <input
              type="text"
              required
              value={brideName}
              onChange={(e) => setBrideName(e.target.value)}
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-sm text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1">
              {isAr ? "تاريخ الزفاف" : "Date du mariage"}
            </label>
            <input
              type="date"
              value={weddingDate}
              onChange={(e) => setWeddingDate(e.target.value)}
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-sm text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1">
              {isAr ? "المدينة / الولاية" : "Ville"}
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-sm text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditInfoOpen(false)}
              className="min-h-[40px] px-4 rounded-full border border-[var(--farhati-ivory-border)] text-xs font-medium text-[var(--farhati-ink-muted)] cursor-pointer"
            >
              {isAr ? "إلغاء" : "Annuler"}
            </button>
            <button
              type="submit"
              className="farhati-btn-primary min-h-[40px] px-5 text-xs font-semibold cursor-pointer"
            >
              {isAr ? "حفظ التغييرات" : "Enregistrer"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modale Préférences Personnelles */}
      <Modal
        open={prefsOpen}
        onClose={() => setPrefsOpen(false)}
        title={isAr ? "تفضيلاتي الشخصية" : "Mes préférences"}
      >
        <form onSubmit={handleSavePrefs} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1">
              {isAr
                ? "الألوان المفضلة (مفصولة بفاصلة)"
                : "Palette de couleurs (séparées par virgule)"}
            </label>
            <input
              type="text"
              value={colorsText}
              onChange={(e) => setColorsText(e.target.value)}
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-xs text-[var(--farhati-ink)]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1">
              {isAr ? "الأسلوب المحتشم المفضل" : "Style vestimentaire modeste"}
            </label>
            <input
              type="text"
              value={modestStyle}
              onChange={(e) => setModestStyle(e.target.value)}
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-xs text-[var(--farhati-ink)]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1">
              {isAr ? "روتين العناية بالبشرة والشعر" : "Routine soins peau & cheveux"}
            </label>
            <textarea
              rows={2}
              value={skincareNote}
              onChange={(e) => setSkincareNote(e.target.value)}
              className="w-full p-3 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-xs text-[var(--farhati-ink)]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPrefsOpen(false)}
              className="min-h-[40px] px-4 rounded-full border border-[var(--farhati-ivory-border)] text-xs font-medium text-[var(--farhati-ink-muted)] cursor-pointer"
            >
              {isAr ? "إلغاء" : "Annuler"}
            </button>
            <button
              type="submit"
              className="farhati-btn-primary min-h-[40px] px-5 text-xs font-semibold cursor-pointer"
            >
              {isAr ? "حفظ" : "Enregistrer"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modale Aide */}
      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title={isAr ? "المساعدة والدعم" : "Aide & conseils"}
      >
        <div className="space-y-2.5 text-xs text-[var(--farhati-ink-muted)] leading-relaxed">
          <p>
            <strong className="text-[var(--farhati-forest)]">
              1. Mon Trousseau & Literie :
            </strong>{" "}
            {isAr
              ? "أضيفي أو عدّلي أي غرض، وتتبّعي الكميات المتوفرة والناقصة ومقاسات الأفرشة."
              : "Suivez vos quantités recommandées, possédées et manquantes ainsi que les mesures exactes de votre literie."}
          </p>
          <p>
            <strong className="text-[var(--farhati-forest)]">
              2. Mon Budget (DA) :
            </strong>{" "}
            {isAr
              ? "تُجمع مشتريات الجهاز ونفقات الزفاف تلقائياً بالدينار الجزائري."
              : "Vos achats du trousseau et dépenses de cérémonie sont consolidés automatiquement en Dinars Algériens."}
          </p>
          <p>
            <strong className="text-[var(--farhati-forest)]">
              3. FARHATI AI :
            </strong>{" "}
            {isAr
              ? "مساعدتكِ الذكية لتحليل بياناتكِ الحقيقية واقتراح حلول عملية."
              : "Votre assistante intelligente analyse vos données réelles pour vous accompagner sereinement."}
          </p>
        </div>
      </Modal>

      {/* Modale À propos */}
      <Modal
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        title={isAr ? "حول فرحتي" : "À propos de FARHATI"}
      >
        <div className="space-y-3 text-xs text-[var(--farhati-ink-muted)] leading-relaxed">
          <p>
            {isAr
              ? "فرحتي (FARHATI) هو تطبيق مخصص لمساعدة العروس على تنظيم جهازها وميزانيتها بالدينار الجزائري ومواعيد زفافها بأسلوب أنيق ومحتشم وعائلي."
              : "FARHATI — Plan · Organize · Celebrate. Application conçue pour accompagner la future mariée avec élégance, pudeur et sérénité dans l'organisation de son trousseau et de son mariage."}
          </p>
          <div className="rounded-2xl bg-[var(--farhati-ivory-soft)] border border-[var(--farhati-champagne-border)] p-3 text-[11px] text-[var(--farhati-forest)] font-medium">
            {isAr
              ? "إصدار العرض الجامعي · خصوصية محترمة 100%"
              : "Édition présentation universitaire · Respect total de la confidentialité"}
          </div>
        </div>
      </Modal>

      {/* Modale Confirmation Déconnexion */}
      <Modal
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        title={isAr ? "تأكيد تسجيل الخروج" : "Déconnexion"}
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--farhati-ink-muted)] leading-relaxed">
            {isAr
              ? "هل أنتِ متأكدة من رغبتكِ في تسجيل الخروج؟ ستبقى جميع بيانات تحضيراتكِ محفوظة محلياً."
              : "Souhaitez-vous vraiment vous déconnecter ? Vos données de préparation restent sauvegardées en toute sécurité."}
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setLogoutConfirmOpen(false)}
              className="min-h-[40px] px-4 rounded-full border border-[var(--farhati-ivory-border)] text-xs font-medium text-[var(--farhati-ink-muted)] cursor-pointer"
            >
              {isAr ? "البقاء متصلة" : "Rester connectée"}
            </button>
            <button
              type="button"
              onClick={confirmLogout}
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
