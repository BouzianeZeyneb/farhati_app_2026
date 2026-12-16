import type { Language } from "../types";
import type { TrousseauStatusValue } from "../utils/trousseauVariants";

export interface TrousseauCopy {
  dir: "ltr" | "rtl";
  phrases: {
    welcome: string;
    intro: string;
    categoriesSubtitle: string;
    itemAdded: string;
    itemPurchased: string;
    categoryCompleted: string;
    emptyList: string;
    trousseauCompleted: string;
  };
  dashboard: {
    screenTitle: string;
    heroBadge: string;
    boughtPieces: string;
    toBuyPieces: string;
    progress: string;
    reservedPieces: string;
    summaryTitle: string;
    piecesRatio: (bought: number, total: number) => string;
    categoriesAndRemaining: (cats: number, remaining: number, itemsCount: number) => string;
    seeCategoriesBtn: string;
    addArticleAction: string;
    manageCategoriesBtn: string;
    allCategoriesLabel: string;
    exploreLabel: string;
    quickAddInCategory: string;
    recentTitle: string;
    filterAllCats: string;
    filterInProgress: string;
    filterCompleted: string;
    noCategoryMatches: string;
  };
  categoriesView: {
    backToDashboard: string;
    title: string;
    searchPlaceholder: string;
    piecesCount: (bought: number, total: number) => string;
    itemsCount: (count: number) => string;
    addCategoryBtn: string;
    newCategoryModalTitle: string;
    newCategoryNameLabel: string;
    newCategoryPlaceholder: string;
    renameCategoryTitle: string;
    createBtn: string;
    deleteCategoryConfirm: (name: string) => string;
  };
  manageCategories: {
    backToCategories: string;
    title: string;
    subtitle: string;
    addSectionTitle: string;
    listSectionTitle: string;
    moveUpAria: string;
    moveDownAria: string;
    cannotDeleteLast: string;
  };
  categoryItems: {
    backToCategories: string;
    addBtn: string;
    filterAll: string;
    noFilterMatches: string;
    addItemBtn: string;
    qtyLabel: string;
    ownedLabel: string;
    remainingLabel: string;
    variantsSummary: (count: number) => string;
    beddingPoeticLine1: string;
    beddingPoeticLine2: string;
    beddingMeasuresTitle: string;
    beddingBedLabel: string;
    beddingMattressLabel: string;
    beddingModalTitle: string;
    beddingBedInput: string;
    beddingMattressInput: string;
    remarkPrefix: string;
  };
  detail: {
    backToList: string;
    title: string;
    totalQtyLabel: string;
    statusBreakdownTitle: string;
    variantsTitle: string;
    colorLabel: string;
    sizeLabel: string;
    descriptionLabel: string;
    noDescription: string;
    remarkLabel: string;
    noRemark: string;
    changeStatusTitle: string;
    actionsTitle: string;
    editBtn: string;
    deleteBtn: string;
    backBtn: string;
    notSpecified: string;
  };
  form: {
    addTitle: string;
    editTitle: string;
    choosePhoto: string;
    changePhoto: string;
    optionalPhoto: string;
    removePhoto: string;
    imageTooLarge: string;
    itemNameLabel: string;
    itemNamePlaceholder: string;
    categoryLabel: string;
    totalQtyLabel: string;
    simpleModeHint: string;
    colorLabel: string;
    colorPlaceholder: string;
    sizeLabel: string;
    sizePlaceholder: string;
    statusLabel: string;
    addVariantBtn: string;
    variantsSectionTitle: string;
    variantRowLabel: (index: number) => string;
    variantQtyLabel: string;
    removeVariantAria: string;
    allocationTotal: string;
    allocationAllocated: string;
    allocationRemaining: string;
    allocationExact: string;
    allocationIncomplete: (remaining: number) => string;
    allocationExceeded: (excess: number) => string;
    duplicateWarning: string;
    mergeDuplicatesBtn: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    errNameRequired: string;
    errIncompleteAllocation: string;
    errExceededAllocation: string;
    cancelBtn: string;
    saveBtn: string;
  };
  statuses: Record<TrousseauStatusValue, string>;
  categoryLabels: Record<string, string>;
  categorySubtitles: Record<string, string>;
}

const FR_COPY: TrousseauCopy = {
  dir: "ltr",
  phrases: {
    welcome: "Votre trousseau, une histoire de bonheur ♡",
    intro: "Chaque détail compte, chaque choix raconte votre histoire.",
    categoriesSubtitle: "Choisissez chaque pièce à votre rythme.",
    itemAdded: "Une nouvelle pièce rejoint votre jolie histoire ♡",
    itemPurchased: "Un joli choix de plus dans votre trousseau !",
    categoryCompleted: "Bravo ! Cette catégorie est complète ♡",
    emptyList: "Tout commence par une première pièce.",
    trousseauCompleted: "Votre trousseau est prêt, une belle histoire commence !",
  },
  dashboard: {
    screenTitle: "Mon Trousseau",
    heroBadge: "Trousseau de la mariée algérienne",
    boughtPieces: "Pièces achetées",
    toBuyPieces: "À acheter",
    progress: "Progression",
    reservedPieces: "Réservées",
    summaryTitle: "Avancement du trousseau",
    piecesRatio: (bought, total) => `${bought} / ${total} pièces`,
    categoriesAndRemaining: (cats, remaining, itemsCount) =>
      `${cats} catégories · ${itemsCount} articles · ${remaining} pièce(s) restante(s)`,
    seeCategoriesBtn: "Voir mes catégories",
    addArticleAction: "Ajouter un article",
    manageCategoriesBtn: "Gérer",
    allCategoriesLabel: "Mes catégories du trousseau",
    exploreLabel: "Consulter",
    quickAddInCategory: "Ajouter dans cette catégorie",
    recentTitle: "Pièces récentes",
    filterAllCats: "Toutes",
    filterInProgress: "En cours",
    filterCompleted: "Complètes",
    noCategoryMatches: "Aucune catégorie ne correspond à votre recherche.",
  },
  categoriesView: {
    backToDashboard: "Retour à Mon Trousseau",
    title: "Mes catégories",
    searchPlaceholder: "Rechercher une catégorie...",
    piecesCount: (bought, total) => `${bought}/${total} pièces achetées`,
    itemsCount: (count) => `${count} ${count <= 1 ? "article" : "articles"}`,
    addCategoryBtn: "Ajouter une catégorie",
    newCategoryModalTitle: "Nouvelle catégorie",
    newCategoryNameLabel: "Nom de la catégorie",
    newCategoryPlaceholder: "Ex : Couture sur mesure, Coffrets...",
    renameCategoryTitle: "Renommer la catégorie",
    createBtn: "Créer",
    deleteCategoryConfirm: (name) => `Supprimer la catégorie « ${name} » ?`,
  },
  manageCategories: {
    backToCategories: "Retour aux catégories",
    title: "Gérer les catégories",
    subtitle: "Ajoutez, renommez, supprimez ou réorganisez vos catégories selon vos envies.",
    addSectionTitle: "Ajouter une catégorie",
    listSectionTitle: "Ordre et personnalisation",
    moveUpAria: "Monter la catégorie",
    moveDownAria: "Descendre la catégorie",
    cannotDeleteLast: "Conservez au moins une catégorie.",
  },
  categoryItems: {
    backToCategories: "Retour aux catégories",
    addBtn: "Ajouter",
    filterAll: "Tout",
    noFilterMatches: "Aucun article ne correspond à ce statut.",
    addItemBtn: "Ajouter un article",
    qtyLabel: "Qté totale",
    ownedLabel: "Achetées",
    remainingLabel: "Restantes",
    variantsSummary: (count) => `${count} variante${count > 1 ? "s" : ""}`,
    beddingPoeticLine1: "Un sommeil paisible pour",
    beddingPoeticLine2: "une vie encore plus belle ♡",
    beddingMeasuresTitle: "Mes mesures",
    beddingBedLabel: "Lit",
    beddingMattressLabel: "Matelas",
    beddingModalTitle: "Mes mesures · Ma Literie",
    beddingBedInput: "Dimensions du lit",
    beddingMattressInput: "Dimensions du matelas",
    remarkPrefix: "Note",
  },
  detail: {
    backToList: "Retour à la liste",
    title: "Détails de l'article",
    totalQtyLabel: "Quantité totale",
    statusBreakdownTitle: "Répartition par statut",
    variantsTitle: "Variantes (couleur, taille & statut)",
    colorLabel: "Couleur",
    sizeLabel: "Taille",
    descriptionLabel: "Description",
    noDescription: "Aucune description ajoutée.",
    remarkLabel: "Note",
    noRemark: "Aucune note ajoutée.",
    changeStatusTitle: "Changer le statut",
    actionsTitle: "Actions",
    editBtn: "Modifier",
    deleteBtn: "Supprimer",
    backBtn: "Retour",
    notSpecified: "Non précisée",
  },
  form: {
    addTitle: "Ajouter un article",
    editTitle: "Modifier l'article",
    choosePhoto: "Choisir une photo",
    changePhoto: "Changer la photo",
    optionalPhoto: "Photo facultative",
    removePhoto: "Retirer",
    imageTooLarge: "Image trop lourde (maximum 2 Mo).",
    itemNameLabel: "Nom de l'article *",
    itemNamePlaceholder: "Ex : Robe élégante, Hijab, Karakou...",
    categoryLabel: "Catégorie *",
    totalQtyLabel: "Quantité totale *",
    simpleModeHint:
      "Quantité simple activée. Cliquez sur « Ajouter une variante » pour répartir par couleurs ou tailles.",
    colorLabel: "Couleur (facultative)",
    colorPlaceholder: "Ex : Beige, Vert sauge...",
    sizeLabel: "Taille (facultative)",
    sizePlaceholder: "Ex : M, L, 38, Standard...",
    statusLabel: "Statut de l'article",
    addVariantBtn: "Ajouter une variante",
    variantsSectionTitle: "Répartition par variantes",
    variantRowLabel: (index) => `Variante ${index}`,
    variantQtyLabel: "Quantité",
    removeVariantAria: "Supprimer cette variante",
    allocationTotal: "Quantité totale",
    allocationAllocated: "Réparties",
    allocationRemaining: "Restantes à répartir",
    allocationExact: "Répartition complète ♡",
    allocationIncomplete: (rem) => `Il reste ${rem} pièce(s) à répartir`,
    allocationExceeded: (exc) => `Dépassement de ${exc} pièce(s)`,
    duplicateWarning: "Variante identique détectée : regrouper les quantités ?",
    mergeDuplicatesBtn: "Regrouper les quantités",
    descriptionLabel: "Description (facultative)",
    descriptionPlaceholder: "Matière, style, coupe ou détail...",
    notesLabel: "Note (facultative)",
    notesPlaceholder: "Ex : Mesures, boutique ou remarque personnelle...",
    errNameRequired: "Veuillez saisir le nom de l'article.",
    errIncompleteAllocation:
      "La somme des variantes est inférieure à la quantité totale. Répartissez les pièces restantes.",
    errExceededAllocation:
      "La somme des variantes dépasse la quantité totale. Ajustez les quantités.",
    cancelBtn: "Annuler",
    saveBtn: "Enregistrer",
  },
  statuses: {
    a_acheter: "À acheter",
    achete: "Acheté",
    reserve: "Réservé",
  },
  categoryLabels: {
    vetements_robes: "Vêtements & Robes",
    tenues_traditionnelles: "Tenues Traditionnelles",
    hijabs_accessoires: "Hijabs & Accessoires",
    chaussures_sacs: "Chaussures & Sacs",
    ma_literie: "Ma Literie",
    bain_linge: "Bain & Linge",
    beaute_soins: "Beauté & Soins",
    vaisselle_cuisine: "Vaisselle & Cuisine",
    maison_decoration: "Maison & Décoration",
    organisation_rangement: "Organisation & Rangement",
  },
  categorySubtitles: {
    tenues_traditionnelles: "Karakou, Blouza, Caftan, Gandoura, Chedda...",
  },
};

const AR_COPY: TrousseauCopy = {
  dir: "rtl",
  phrases: {
    welcome: "كل تفصيل في جهازك حكاية فرح وبداية حياة أجمل ♡",
    intro: "اختاري كل قطعة على ذوقك وبالطريقة التي تحبينها.",
    categoriesSubtitle: "اختاري بعناية، فكل قطعة تحمل جزءاً من حكايتك.",
    itemAdded: "قطعة جديدة تنضم إلى حكاية جهازك ♡",
    itemPurchased: "اختيار جميل آخر يكتمل به جهازك!",
    categoryCompleted: "أحسنتِ! اكتملت هذه الفئة، خطوة جميلة نحو فرحتك.",
    emptyList: "كل حكاية جميلة تبدأ بقطعة واحدة.",
    trousseauCompleted: "اكتمل جهازك، وتبدأ حكاية جديدة مليئة بالفرح ♡",
  },
  dashboard: {
    screenTitle: "جهازي",
    heroBadge: "جهاز العروس الجزائرية",
    boughtPieces: "قطع تم شراؤها",
    toBuyPieces: "للشراء",
    progress: "نسبة التقدم",
    reservedPieces: "محجوزة",
    summaryTitle: "تقدم تجهيز الجهاز",
    piecesRatio: (bought, total) => `${bought} / ${total} قطعة`,
    categoriesAndRemaining: (cats, remaining, itemsCount) =>
      `${cats} فئات · ${itemsCount} صنف · المتبقي ${remaining} قطعة`,
    seeCategoriesBtn: "عرض الفئات",
    addArticleAction: "إضافة قطعة",
    manageCategoriesBtn: "إدارة الفئات",
    allCategoriesLabel: "فئات جهازي",
    exploreLabel: "عرض",
    quickAddInCategory: "إضافة إلى هذه الفئة",
    recentTitle: "أحدث القطع",
    filterAllCats: "الكل",
    filterInProgress: "قيد التحضير",
    filterCompleted: "مكتملة",
    noCategoryMatches: "لا توجد فئة تطابق بحثك.",
  },
  categoriesView: {
    backToDashboard: "العودة إلى جهازي",
    title: "فئات الجهاز",
    searchPlaceholder: "ابحثي عن فئة...",
    piecesCount: (bought, total) => `${bought}/${total} قطعة مشتراة`,
    itemsCount: (count) => `${count} ${count <= 1 ? "قطعة" : "أصناف"}`,
    addCategoryBtn: "إضافة فئة جديدة",
    newCategoryModalTitle: "فئة جديدة",
    newCategoryNameLabel: "اسم الفئة",
    newCategoryPlaceholder: "مثال: خياطة خاصة، هدايا...",
    renameCategoryTitle: "تعديل اسم الفئة",
    createBtn: "إضافة",
    deleteCategoryConfirm: (name) => `هل تريدين حذف فئة « ${name} »؟`,
  },
  manageCategories: {
    backToCategories: "العودة إلى الفئات",
    title: "إدارة الفئات",
    subtitle: "أضيفي أو عدّلي أو احذفي أو رتّبي فئات جهازك كما يناسبك.",
    addSectionTitle: "إضافة فئة جديدة",
    listSectionTitle: "ترتيب وتخصيص الفئات",
    moveUpAria: "رفع الفئة للأعلى",
    moveDownAria: "إنزال الفئة للأسفل",
    cannotDeleteLast: "يجب الإبقاء على فئة واحدة على الأقل.",
  },
  categoryItems: {
    backToCategories: "العودة إلى الفئات",
    addBtn: "إضافة",
    filterAll: "الكل",
    noFilterMatches: "لا توجد عناصر مطابقة لهذه الحالة.",
    addItemBtn: "إضافة قطعة",
    qtyLabel: "الكمية الكلية",
    ownedLabel: "تم شراؤها",
    remainingLabel: "المتبقي",
    variantsSummary: (count) => `${count} خيارات`,
    beddingPoeticLine1: "نوم هانئ لبداية",
    beddingPoeticLine2: "حياة أكثر جمالاً ♡",
    beddingMeasuresTitle: "مقاساتي",
    beddingBedLabel: "السرير",
    beddingMattressLabel: "المرتبة",
    beddingModalTitle: "مقاساتي · المفروشات",
    beddingBedInput: "أبعاد السرير",
    beddingMattressInput: "أبعاد المرتبة",
    remarkPrefix: "ملاحظة",
  },
  detail: {
    backToList: "العودة إلى القائمة",
    title: "تفاصيل القطعة",
    totalQtyLabel: "الكمية الكلية",
    statusBreakdownTitle: "توزيع الكميات حسب الحالة",
    variantsTitle: "الخيارات (اللون، المقاس والحالة)",
    colorLabel: "اللون",
    sizeLabel: "المقاس",
    descriptionLabel: "الوصف",
    noDescription: "لا يوجد وصف مضاف.",
    remarkLabel: "ملاحظة",
    noRemark: "لا توجد ملاحظة مضافة.",
    changeStatusTitle: "تغيير الحالة",
    actionsTitle: "إجراءات",
    editBtn: "تعديل",
    deleteBtn: "حذف",
    backBtn: "رجوع",
    notSpecified: "غير محدد",
  },
  form: {
    addTitle: "إضافة قطعة",
    editTitle: "تعديل القطعة",
    choosePhoto: "اختيار صورة",
    changePhoto: "تغيير الصورة",
    optionalPhoto: "صورة اختيارية",
    removePhoto: "إزالة",
    imageTooLarge: "حجم الصورة كبير جداً (الحد الأقصى 2 ميغابايت).",
    itemNameLabel: "اسم القطعة *",
    itemNamePlaceholder: "مثال: فستان أنيق، حجاب، كراكو...",
    categoryLabel: "الفئة *",
    totalQtyLabel: "الكمية الكلية *",
    simpleModeHint:
      "كمية بسيطة مفعلة. اضغطي على « إضافة خيار » لتوزيع القطع حسب اللون أو المقاس.",
    colorLabel: "اللون (اختياري)",
    colorPlaceholder: "مثال: بيج، أخضر مريمية...",
    sizeLabel: "المقاس (اختياري)",
    sizePlaceholder: "مثال: M، L، 38...",
    statusLabel: "حالة القطعة",
    addVariantBtn: "إضافة خيار",
    variantsSectionTitle: "توزيع الخيارات",
    variantRowLabel: (index) => `خيار ${index}`,
    variantQtyLabel: "الكمية",
    removeVariantAria: "حذف هذا الخيار",
    allocationTotal: "الكمية الكلية",
    allocationAllocated: "الموزعة",
    allocationRemaining: "المتبقي للتوزيع",
    allocationExact: "اكتمل التوزيع ♡",
    allocationIncomplete: (rem) => `تبقى ${rem} قطعة للتوزيع`,
    allocationExceeded: (exc) => `تجاوز بـ ${exc} قطعة`,
    duplicateWarning: "تم اكتشاف خيار متطابق: هل تريدين دمج الكميات؟",
    mergeDuplicatesBtn: "دمج الكميات",
    descriptionLabel: "الوصف (اختياري)",
    descriptionPlaceholder: "القماش، القصة أو التفاصيل...",
    notesLabel: "ملاحظة (اختيارية)",
    notesPlaceholder: "مثال: المقاسات، المتجر أو تذكير...",
    errNameRequired: "يرجى إدخال اسم القطعة.",
    errIncompleteAllocation:
      "مجموع الخيارات أقل من الكمية الكلية. يرجى توزيع القطع المتبقية.",
    errExceededAllocation:
      "مجموع الخيارات يتجاوز الكمية الكلية. يرجى تعديل الكميات.",
    cancelBtn: "إلغاء",
    saveBtn: "حفظ",
  },
  statuses: {
    a_acheter: "للشراء",
    achete: "تم الشراء",
    reserve: "محجوز",
  },
  categoryLabels: {
    vetements_robes: "ملابس وفساتين",
    tenues_traditionnelles: "أزياء تقليدية",
    hijabs_accessoires: "حجاب وإكسسوارات",
    chaussures_sacs: "أحذية وحقائب",
    ma_literie: "مفروشاتي",
    bain_linge: "الحمام والمناشف",
    beaute_soins: "الجمال والعناية",
    vaisselle_cuisine: "الأواني والمطبخ",
    maison_decoration: "المنزل والديكور",
    organisation_rangement: "التنظيم والترتيب",
  },
  categorySubtitles: {
    tenues_traditionnelles: "كراكو، بلوزة، قفطان، قندورة، شدة...",
  },
};

export function getTrousseauCopy(lang: Language): TrousseauCopy {
  return lang === "ar" ? AR_COPY : FR_COPY;
}

export function getLocalizedCategoryLabel(
  cat: { id: string; label: string; isRenamed?: boolean },
  lang: Language
): string {
  if (cat.isRenamed) return cat.label;
  const copy = getTrousseauCopy(lang);
  return copy.categoryLabels[cat.id] || cat.label;
}
