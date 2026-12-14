import type { Language } from "../types";

export interface MarketplaceCopy {
  title: string;
  subtitle: string;
  plusMenuLabel: string;
  tabs: {
    map: string;
    list: string;
    favorites: string;
    sellers: string;
  };
  searchPlaceholder: string;
  wilayaLabel: string;
  communePlaceholder: string;
  allCategories: string;
  gpsBtn: string;
  gpsActive: string;
  gpsDenied: string;
  manualLocationHint: string;
  filtersBtn: string;
  openNowOnly: string;
  minRatingLabel: string;
  distanceLabel: string;
  distanceAll: string;
  sortByLabel: string;
  sortDistance: string;
  sortRating: string;
  nearbyTitle: string;
  resultsCountSuffix: string;
  loadingPlaces: string;
  googleMissingTitle: string;
  googleMissingBody: string;
  emptyResults: string;
  emptyFavorites: string;
  verifiedBadge: string;
  googleBadge: string;
  openNowBadge: string;
  closedBadge: string;
  kmAway: string;
  details: {
    address: string;
    distance: string;
    rating: string;
    reviews: string;
    hours: string;
    phone: string;
    website: string;
    directionsBtn: string;
    favoriteBtn: string;
    favoritedBtn: string;
    contactBtn: string;
    integrationsTitle: string;
    addToTrousseauBtn: string;
    planBudgetBtn: string;
    schedulePlanningBtn: string;
    trousseauModalTitle: string;
    budgetModalTitle: string;
    planningModalTitle: string;
    itemNameLabel: string;
    estimatedAmountLabel: string;
    recordTypePlanned: string;
    recordTypePaid: string;
    confirmActionBtn: string;
    savedToast: string;
    noHoursAvailable: string;
  };
  seller: {
    title: string;
    subtitle: string;
    addBusinessBtn: string;
    editBusinessTitle: string;
    newBusinessTitle: string;
    nameLabel: string;
    descriptionLabel: string;
    categoriesLabel: string;
    wilayaLabel: string;
    communeLabel: string;
    addressLabel: string;
    phoneLabel: string;
    emailLabel: string;
    websiteLabel: string;
    hoursLabel: string;
    coordinatesLabel: string;
    useGpsCoordsBtn: string;
    useWilayaCoordsBtn: string;
    photosLabel: string;
    addPhotoBtn: string;
    myBusinessesTitle: string;
    noBusinessesYet: string;
    deleteConfirm: string;
  };
}

const FR_MARKETPLACE: MarketplaceCopy = {
  title: "Marketplace",
  subtitle: "Boutiques, créatrices & prestataires mariage près de vous",
  plusMenuLabel: "Marketplace",
  tabs: {
    map: "Carte",
    list: "Liste",
    favorites: "Favoris",
    sellers: "Espace Pro",
  },
  searchPlaceholder: "Rechercher boutique, salle, traiteur...",
  wilayaLabel: "Wilaya",
  communePlaceholder: "Commune (optionnel)",
  allCategories: "Toutes",
  gpsBtn: "Ma position",
  gpsActive: "GPS actif",
  gpsDenied: "Position indisponible : sélectionnez votre Wilaya ou touchez la carte.",
  manualLocationHint: "Touchez la carte pour définir un point ou choisissez une Wilaya",
  filtersBtn: "Filtres",
  openNowOnly: "Ouvert maintenant",
  minRatingLabel: "Note minimale",
  distanceLabel: "Rayon maximal",
  distanceAll: "Toutes distances",
  sortByLabel: "Trier par",
  sortDistance: "Distance",
  sortRating: "Note Google",
  nearbyTitle: "À proximité",
  resultsCountSuffix: "résultat(s)",
  loadingPlaces: "Recherche des prestataires à proximité...",
  googleMissingTitle: "Google Places non configuré sur le serveur",
  googleMissingBody:
    "Ajoutez GOOGLE_MAPS_API_KEY dans les secrets serveur pour afficher les établissements Google Places en direct. Les prestataires inscrits sur FARHATI restent pleinement actifs.",
  emptyResults: "Aucun établissement trouvé pour ces critères.",
  emptyFavorites: "Aucun lieu favori enregistré pour le moment.",
  verifiedBadge: "Vérifié FARHATI",
  googleBadge: "Google Places",
  openNowBadge: "Ouvert",
  closedBadge: "Fermé",
  kmAway: "km",
  details: {
    address: "Adresse",
    distance: "Distance",
    rating: "Note",
    reviews: "avis",
    hours: "Horaires",
    phone: "Téléphone",
    website: "Site web",
    directionsBtn: "Itinéraire",
    favoriteBtn: "Favori",
    favoritedBtn: "Enregistré",
    contactBtn: "Contacter",
    integrationsTitle: "Intégrer à ma préparation FARHATI",
    addToTrousseauBtn: "Ajouter au Trousseau",
    planBudgetBtn: "Prévoir au Budget",
    schedulePlanningBtn: "Prendre RDV Planning",
    trousseauModalTitle: "Ajouter au Trousseau",
    budgetModalTitle: "Enregistrer dans le Budget",
    planningModalTitle: "Planifier un rendez-vous",
    itemNameLabel: "Article ou référence",
    estimatedAmountLabel: "Montant (DA)",
    recordTypePlanned: "Coût estimé (à confirmer plus tard)",
    recordTypePaid: "Dépense confirmée et payée",
    confirmActionBtn: "Confirmer",
    savedToast: "Ajouté à votre préparation FARHATI !",
    noHoursAvailable: "Horaires non communiqués",
  },
  seller: {
    title: "Prestataires & Vendeurs FARHATI",
    subtitle: "Créez et gérez votre fiche professionnelle visible sur la carte",
    addBusinessBtn: "Inscrire mon commerce / service",
    editBusinessTitle: "Modifier ma fiche pro",
    newBusinessTitle: "Nouvelle fiche professionnelle",
    nameLabel: "Nom de l'établissement",
    descriptionLabel: "Description des services / produits",
    categoriesLabel: "Catégories",
    wilayaLabel: "Wilaya",
    communeLabel: "Commune",
    addressLabel: "Adresse complète",
    phoneLabel: "Téléphone",
    emailLabel: "Email (optionnel)",
    websiteLabel: "Site web ou page (optionnel)",
    hoursLabel: "Horaires (ex: Sam-Jeu 09h-19h)",
    coordinatesLabel: "Localisation GPS",
    useGpsCoordsBtn: "Position GPS",
    useWilayaCoordsBtn: "Centre Wilaya",
    photosLabel: "Photos du commerce",
    addPhotoBtn: "Ajouter une photo",
    myBusinessesTitle: "Mes fiches enregistrées",
    noBusinessesYet: "Vous n'avez pas encore enregistré de fiche professionnelle.",
    deleteConfirm: "Supprimer cette fiche ?",
  },
};

const EN_MARKETPLACE: MarketplaceCopy = {
  title: "Marketplace",
  subtitle: "Bridal boutiques, artisans & wedding providers near you",
  plusMenuLabel: "Marketplace",
  tabs: {
    map: "Map",
    list: "List",
    favorites: "Favorites",
    sellers: "Pro Space",
  },
  searchPlaceholder: "Search shop, hall, caterer...",
  wilayaLabel: "Wilaya",
  communePlaceholder: "Commune (optional)",
  allCategories: "All",
  gpsBtn: "My location",
  gpsActive: "GPS active",
  gpsDenied: "Location unavailable: select a Wilaya or tap the map.",
  manualLocationHint: "Tap the map to set your search center or pick a Wilaya",
  filtersBtn: "Filters",
  openNowOnly: "Open Now",
  minRatingLabel: "Minimum rating",
  distanceLabel: "Max distance",
  distanceAll: "Any distance",
  sortByLabel: "Sort by",
  sortDistance: "Distance",
  sortRating: "Rating",
  nearbyTitle: "Nearby",
  resultsCountSuffix: "result(s)",
  loadingPlaces: "Searching nearby wedding providers...",
  googleMissingTitle: "Google Places API key not configured",
  googleMissingBody:
    "Set GOOGLE_MAPS_API_KEY in server secrets to retrieve live Google Places listings. Registered FARHATI sellers remain fully available.",
  emptyResults: "No businesses found for your filters.",
  emptyFavorites: "No favorite places saved yet.",
  verifiedBadge: "FARHATI Verified",
  googleBadge: "Google Places",
  openNowBadge: "Open",
  closedBadge: "Closed",
  kmAway: "km",
  details: {
    address: "Address",
    distance: "Distance",
    rating: "Rating",
    reviews: "reviews",
    hours: "Opening hours",
    phone: "Phone",
    website: "Website",
    directionsBtn: "Directions",
    favoriteBtn: "Favorite",
    favoritedBtn: "Saved",
    contactBtn: "Contact",
    integrationsTitle: "Connect with FARHATI modules",
    addToTrousseauBtn: "Add to Trousseau",
    planBudgetBtn: "Plan in Budget",
    schedulePlanningBtn: "Schedule in Planning",
    trousseauModalTitle: "Add to Trousseau",
    budgetModalTitle: "Record in Budget",
    planningModalTitle: "Schedule Appointment",
    itemNameLabel: "Item or reference",
    estimatedAmountLabel: "Amount (DA)",
    recordTypePlanned: "Planned cost (estimated)",
    recordTypePaid: "Confirmed paid expense",
    confirmActionBtn: "Confirm",
    savedToast: "Saved to your FARHATI plan!",
    noHoursAvailable: "Hours unavailable",
  },
  seller: {
    title: "FARHATI Sellers & Providers",
    subtitle: "Create and manage your local bridal business listing",
    addBusinessBtn: "Register my business",
    editBusinessTitle: "Edit business profile",
    newBusinessTitle: "New business profile",
    nameLabel: "Business name",
    descriptionLabel: "Description",
    categoriesLabel: "Categories",
    wilayaLabel: "Wilaya",
    communeLabel: "Commune",
    addressLabel: "Full address",
    phoneLabel: "Phone",
    emailLabel: "Email (optional)",
    websiteLabel: "Website (optional)",
    hoursLabel: "Opening hours",
    coordinatesLabel: "GPS Coordinates",
    useGpsCoordsBtn: "Use GPS",
    useWilayaCoordsBtn: "Wilaya Center",
    photosLabel: "Photos",
    addPhotoBtn: "Add photo",
    myBusinessesTitle: "My registered businesses",
    noBusinessesYet: "No registered businesses yet.",
    deleteConfirm: "Delete this business?",
  },
};

const AR_MARKETPLACE: MarketplaceCopy = {
  title: "السوق الذكي",
  subtitle: "محلات الجهاز، قاعات الأفراح ومزودو الخدمات بالقرب منكِ",
  plusMenuLabel: "السوق (Marketplace)",
  tabs: {
    map: "الخريطة",
    list: "القائمة",
    favorites: "المفضلة",
    sellers: "فضاء التجار",
  },
  searchPlaceholder: "ابحثي عن محل، قاعة، مصورة...",
  wilayaLabel: "الولاية",
  communePlaceholder: "البلدية (اختياري)",
  allCategories: "الكل",
  gpsBtn: "موقعي",
  gpsActive: "GPS مفعل",
  gpsDenied: "تعذر تحديد الموقع: اختاري الولاية أو اضغطي على الخريطة.",
  manualLocationHint: "اضغطي على الخريطة لتحديد الموقع أو اختاري الولاية",
  filtersBtn: "تصفية",
  openNowOnly: "مفتوح الآن",
  minRatingLabel: "الحد الأدنى للتقييم",
  distanceLabel: "المسافة القصوى",
  distanceAll: "كل المسافات",
  sortByLabel: "الترتيب حسب",
  sortDistance: "الأقرب",
  sortRating: "الأعلى تقييماً",
  nearbyTitle: "بالقرب منكِ",
  resultsCountSuffix: "نتيجة",
  loadingPlaces: "جاري البحث عن مزودي الخدمات...",
  googleMissingTitle: "مفتاح Google Places غير مفعّل على الخادم",
  googleMissingBody:
    "أضيفي GOOGLE_MAPS_API_KEY في إعدادات الخادم لعرض الأماكن الحقيقية من Google Places. المتاجر المسجلة في فرحتي تعمل بشكل كامل.",
  emptyResults: "لم يتم العثور على نتائج مطابقة.",
  emptyFavorites: "لا توجد أماكن مفضلة محفوظة بعد.",
  verifiedBadge: "موثق فرحتي",
  googleBadge: "Google Places",
  openNowBadge: "مفتوح",
  closedBadge: "مغلق",
  kmAway: "كم",
  details: {
    address: "العنوان",
    distance: "المسافة",
    rating: "التقييم",
    reviews: "تقييم",
    hours: "أوقات العمل",
    phone: "الهاتف",
    website: "الموقع الإلكتروني",
    directionsBtn: "الاتجاهات",
    favoriteBtn: "مفضلة",
    favoritedBtn: "محفوظ",
    contactBtn: "اتصال",
    integrationsTitle: "ربط مع تحضيرات فرحتي",
    addToTrousseauBtn: "إضافة للجهاز",
    planBudgetBtn: "تسجيل في الميزانية",
    schedulePlanningBtn: "حجز موعد في التخطيط",
    trousseauModalTitle: "إضافة إلى الجهاز",
    budgetModalTitle: "تسجيل في الميزانية",
    planningModalTitle: "تحديد موعد في التخطيط",
    itemNameLabel: "المنتج أو المرجع",
    estimatedAmountLabel: "المبلغ (دج)",
    recordTypePlanned: "تكلفة مقدرة (تؤكد لاحقاً)",
    recordTypePaid: "مصروف مؤكد ومدفوع",
    confirmActionBtn: "تأكيد",
    savedToast: "تمت الإضافة إلى تحضيرات فرحتي!",
    noHoursAvailable: "أوقات العمل غير متوفرة",
  },
  seller: {
    title: "تجار ومزودو خدمات فرحتي",
    subtitle: "أنشئي وأديري ملف متجركِ ليظهر على الخريطة",
    addBusinessBtn: "تسجيل متجري / خدمتي",
    editBusinessTitle: "تعديل الملف التجاري",
    newBusinessTitle: "ملف تجاري جديد",
    nameLabel: "اسم المحل أو الخدمة",
    descriptionLabel: "وصف المنتجات والخدمات",
    categoriesLabel: "الفئات",
    wilayaLabel: "الولاية",
    communeLabel: "البلدية",
    addressLabel: "العنوان الكامل",
    phoneLabel: "رقم الهاتف",
    emailLabel: "البريد الإلكتروني (اختياري)",
    websiteLabel: "الموقع الإلكتروني (اختياري)",
    hoursLabel: "ساعات العمل",
    coordinatesLabel: "الإحداثيات الجغرافية",
    useGpsCoordsBtn: "موقعي GPS",
    useWilayaCoordsBtn: "مركز الولاية",
    photosLabel: "صور المحل",
    addPhotoBtn: "إضافة صورة",
    myBusinessesTitle: "ملفاتي المسجلة",
    noBusinessesYet: "لم تقومي بتسجيل أي ملف تجاري بعد.",
    deleteConfirm: "حذف هذا الملف؟",
  },
};

export function getMarketplaceCopy(lang: Language = "fr"): MarketplaceCopy {
  if (lang === "ar") return AR_MARKETPLACE;
  if (lang === "en") return EN_MARKETPLACE;
  return FR_MARKETPLACE;
}
