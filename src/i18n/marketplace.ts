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
  allWilayas: string;
  communePlaceholder: string;
  allCategories: string;
  categoriesSectionTitle: string;
  suggestionsSectionTitle: string;
  suggestionsSubtitle: string;
  newestSectionTitle: string;
  allListingsSectionTitle: string;
  emptyListingsTitle: string;
  emptyListingsBody: string;
  publishNowBtn: string;
  viewDetailsBtn: string;
  newBadge: string;
  priceOnRequest: string;
  listingTypes: {
    all: string;
    vente: string;
    location: string;
    service: string;
  };
  priceMinLabel: string;
  priceMaxLabel: string;
  resetFiltersBtn: string;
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
  sortNewest: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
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
  alreadyInTrousseauBadge: string;
  details: {
    address: string;
    distance: string;
    rating: string;
    reviews: string;
    hours: string;
    phone: string;
    whatsapp: string;
    website: string;
    sellerLabel: string;
    priceLabel: string;
    typeLabel: string;
    directionsBtn: string;
    favoriteBtn: string;
    favoritedBtn: string;
    contactBtn: string;
    editBtn: string;
    deleteBtn: string;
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
    sellerNameLabel: string;
    listingTypeLabel: string;
    priceLabel: string;
    pricePlaceholder: string;
    descriptionLabel: string;
    categoriesLabel: string;
    wilayaLabel: string;
    communeLabel: string;
    addressLabel: string;
    phoneLabel: string;
    whatsappLabel: string;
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
    validationError: string;
  };
}

const FR_MARKETPLACE: MarketplaceCopy = {
  title: "Marketplace",
  subtitle: "Boutiques, créatrices & prestataires mariage près de vous",
  plusMenuLabel: "Marketplace",
  tabs: {
    map: "Carte",
    list: "Annonces",
    favorites: "Favoris",
    sellers: "Vendre",
  },
  searchPlaceholder: "Rechercher robe, karakou, salle, bijou...",
  wilayaLabel: "Wilaya",
  allWilayas: "Toutes les wilayas",
  communePlaceholder: "Ville / Commune",
  allCategories: "Toutes",
  categoriesSectionTitle: "Catégories",
  suggestionsSectionTitle: "Suggestions pour vous",
  suggestionsSubtitle: "Adaptées à votre budget, wilaya et trousseau",
  newestSectionTitle: "Nouveautés",
  allListingsSectionTitle: "Toutes les annonces",
  emptyListingsTitle: "Aucune annonce publiée pour le moment",
  emptyListingsBody:
    "Soyez la première vendeuse ou prestataire à publier une robe, un karakou, un bijou ou un service mariage.",
  publishNowBtn: "Publier une annonce",
  viewDetailsBtn: "Voir détails",
  newBadge: "Nouveau",
  priceOnRequest: "Sur devis",
  listingTypes: {
    all: "Tous types",
    vente: "Vente",
    location: "Location",
    service: "Service",
  },
  priceMinLabel: "Prix min (DA)",
  priceMaxLabel: "Prix max (DA)",
  resetFiltersBtn: "Réinitialiser",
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
  sortNewest: "Nouveautés",
  sortPriceAsc: "Prix croissant",
  sortPriceDesc: "Prix décroissant",
  sortDistance: "Distance",
  sortRating: "Note Google",
  nearbyTitle: "À proximité",
  resultsCountSuffix: "annonce(s)",
  loadingPlaces: "Recherche des annonces et prestataires...",
  googleMissingTitle: "Google Places non configuré sur le serveur",
  googleMissingBody:
    "Ajoutez GOOGLE_MAPS_API_KEY dans les secrets serveur pour afficher les établissements Google Places en direct. Les annonces FARHATI restent pleinement actives.",
  emptyResults: "Aucune annonce trouvée pour ces critères.",
  emptyFavorites: "Aucune annonce favorite enregistrée pour le moment.",
  verifiedBadge: "Annonce FARHATI",
  googleBadge: "Google Places",
  openNowBadge: "Ouvert",
  closedBadge: "Fermé",
  kmAway: "km",
  alreadyInTrousseauBadge: "Déjà dans votre Trousseau",
  details: {
    address: "Adresse",
    distance: "Distance",
    rating: "Note",
    reviews: "avis",
    hours: "Horaires",
    phone: "Téléphone",
    whatsapp: "WhatsApp",
    website: "Site web",
    sellerLabel: "Vendeur / Prestataire",
    priceLabel: "Prix",
    typeLabel: "Type",
    directionsBtn: "Itinéraire",
    favoriteBtn: "Favori",
    favoritedBtn: "Enregistré",
    contactBtn: "Contacter",
    editBtn: "Modifier",
    deleteBtn: "Supprimer",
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
    title: "Espace Vendeurs & Prestataires",
    subtitle: "Publiez vos robes, karakous, bijoux, articles de trousseau ou services mariage",
    addBusinessBtn: "Publier une annonce",
    editBusinessTitle: "Modifier mon annonce",
    newBusinessTitle: "Nouvelle annonce Marketplace",
    nameLabel: "Nom du produit ou service",
    sellerNameLabel: "Nom de la boutique / vendeur (optionnel)",
    listingTypeLabel: "Type d'annonce",
    priceLabel: "Prix (DA)",
    pricePlaceholder: "Ex: 35000 (laisser vide si sur devis)",
    descriptionLabel: "Description détaillée",
    categoriesLabel: "Catégories",
    wilayaLabel: "Wilaya",
    communeLabel: "Ville / Commune",
    addressLabel: "Adresse ou quartier",
    phoneLabel: "Téléphone de contact",
    whatsappLabel: "WhatsApp (optionnel)",
    emailLabel: "Email (optionnel)",
    websiteLabel: "Page Instagram / Site (optionnel)",
    hoursLabel: "Horaires (ex: Sam-Jeu 09h-19h)",
    coordinatesLabel: "Position sur la carte",
    useGpsCoordsBtn: "Position GPS",
    useWilayaCoordsBtn: "Centre Wilaya",
    photosLabel: "Photos de l'annonce",
    addPhotoBtn: "Ajouter une photo",
    myBusinessesTitle: "Mes annonces publiées",
    noBusinessesYet: "Vous n'avez pas encore publié d'annonce.",
    deleteConfirm: "Supprimer cette annonce ?",
    validationError: "Veuillez renseigner le nom, la wilaya/ville, le contact et au moins une catégorie.",
  },
};

const EN_MARKETPLACE: MarketplaceCopy = {
  title: "Marketplace",
  subtitle: "Bridal boutiques, artisans & wedding providers near you",
  plusMenuLabel: "Marketplace",
  tabs: {
    map: "Map",
    list: "Listings",
    favorites: "Favorites",
    sellers: "Sell",
  },
  searchPlaceholder: "Search dress, karakou, hall, jewelry...",
  wilayaLabel: "Wilaya",
  allWilayas: "All Wilayas",
  communePlaceholder: "City / Commune",
  allCategories: "All",
  categoriesSectionTitle: "Categories",
  suggestionsSectionTitle: "Suggestions for you",
  suggestionsSubtitle: "Matched to your budget, wilaya & trousseau",
  newestSectionTitle: "New arrivals",
  allListingsSectionTitle: "All listings",
  emptyListingsTitle: "No listings published yet",
  emptyListingsBody:
    "Be the first seller or provider to publish a dress, karakou, jewelry, or wedding service.",
  publishNowBtn: "Publish a listing",
  viewDetailsBtn: "View details",
  newBadge: "New",
  priceOnRequest: "On request",
  listingTypes: {
    all: "All types",
    vente: "Sale",
    location: "Rental",
    service: "Service",
  },
  priceMinLabel: "Min price (DA)",
  priceMaxLabel: "Max price (DA)",
  resetFiltersBtn: "Reset",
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
  sortNewest: "Newest",
  sortPriceAsc: "Price: Low to High",
  sortPriceDesc: "Price: High to Low",
  sortDistance: "Distance",
  sortRating: "Rating",
  nearbyTitle: "Nearby",
  resultsCountSuffix: "listing(s)",
  loadingPlaces: "Searching listings and providers...",
  googleMissingTitle: "Google Places API key not configured",
  googleMissingBody:
    "Set GOOGLE_MAPS_API_KEY in server secrets to retrieve live Google Places listings. Registered FARHATI sellers remain fully available.",
  emptyResults: "No listings found for your filters.",
  emptyFavorites: "No favorite listings saved yet.",
  verifiedBadge: "FARHATI Listing",
  googleBadge: "Google Places",
  openNowBadge: "Open",
  closedBadge: "Closed",
  kmAway: "km",
  alreadyInTrousseauBadge: "Already in Trousseau",
  details: {
    address: "Address",
    distance: "Distance",
    rating: "Rating",
    reviews: "reviews",
    hours: "Opening hours",
    phone: "Phone",
    whatsapp: "WhatsApp",
    website: "Website",
    sellerLabel: "Seller / Provider",
    priceLabel: "Price",
    typeLabel: "Type",
    directionsBtn: "Directions",
    favoriteBtn: "Favorite",
    favoritedBtn: "Saved",
    contactBtn: "Contact",
    editBtn: "Edit",
    deleteBtn: "Delete",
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
    title: "Sellers & Providers Space",
    subtitle: "Publish bridal dresses, karakou, jewelry, trousseau items or services",
    addBusinessBtn: "Publish a listing",
    editBusinessTitle: "Edit listing",
    newBusinessTitle: "New Marketplace listing",
    nameLabel: "Product or service name",
    sellerNameLabel: "Shop / Seller name (optional)",
    listingTypeLabel: "Listing type",
    priceLabel: "Price (DA)",
    pricePlaceholder: "Ex: 35000 (blank if on request)",
    descriptionLabel: "Description",
    categoriesLabel: "Categories",
    wilayaLabel: "Wilaya",
    communeLabel: "City / Commune",
    addressLabel: "Address or neighborhood",
    phoneLabel: "Contact phone",
    whatsappLabel: "WhatsApp (optional)",
    emailLabel: "Email (optional)",
    websiteLabel: "Website / Instagram (optional)",
    hoursLabel: "Opening hours",
    coordinatesLabel: "Map Location",
    useGpsCoordsBtn: "Use GPS",
    useWilayaCoordsBtn: "Wilaya Center",
    photosLabel: "Photos",
    addPhotoBtn: "Add photo",
    myBusinessesTitle: "My published listings",
    noBusinessesYet: "No published listings yet.",
    deleteConfirm: "Delete this listing?",
    validationError: "Please fill in the name, location, contact phone, and at least one category.",
  },
};

const AR_MARKETPLACE: MarketplaceCopy = {
  title: "السوق الذكي",
  subtitle: "محلات الجهاز، قاعات الأفراح ومزودو الخدمات بالقرب منكِ",
  plusMenuLabel: "السوق (Marketplace)",
  tabs: {
    map: "الخريطة",
    list: "الإعلانات",
    favorites: "المفضلة",
    sellers: "نشر إعلان",
  },
  searchPlaceholder: "ابحثي عن فستان، كراكو، قاعة، مجوهرات...",
  wilayaLabel: "الولاية",
  allWilayas: "كل الولايات",
  communePlaceholder: "المدينة / البلدية",
  allCategories: "الكل",
  categoriesSectionTitle: "الفئات",
  suggestionsSectionTitle: "اقتراحات لكِ",
  suggestionsSubtitle: "مخصصة حسب ميزانيتكِ، ولايتكِ وجهازكِ",
  newestSectionTitle: "أحدث الإعلانات",
  allListingsSectionTitle: "كل الإعلانات",
  emptyListingsTitle: "لا توجد إعلانات منشورة حالياً",
  emptyListingsBody:
    "كوني أول بائعة أو مزودة خدمة تنشر فستاناً، كراكو، مجوهرات أو خدمة زفاف.",
  publishNowBtn: "إضافة إعلان",
  viewDetailsBtn: "عرض التفاصيل",
  newBadge: "جديد",
  priceOnRequest: "حسب الطلب",
  listingTypes: {
    all: "كل الأنواع",
    vente: "بيع",
    location: "كراء",
    service: "خدمة",
  },
  priceMinLabel: "أدنى سعر (دج)",
  priceMaxLabel: "أقصى سعر (دج)",
  resetFiltersBtn: "إعادة ضبط",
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
  sortNewest: "الأحدث",
  sortPriceAsc: "الأقل سعراً",
  sortPriceDesc: "الأعلى سعراً",
  sortDistance: "الأقرب",
  sortRating: "الأعلى تقييماً",
  nearbyTitle: "بالقرب منكِ",
  resultsCountSuffix: "إعلان",
  loadingPlaces: "جاري البحث عن الإعلانات...",
  googleMissingTitle: "مفتاح Google Places غير مفعّل على الخادم",
  googleMissingBody:
    "أضيفي GOOGLE_MAPS_API_KEY في إعدادات الخادم لعرض الأماكن الحقيقية من Google Places. إعلانات فرحتي تعمل بشكل كامل.",
  emptyResults: "لم يتم العثور على إعلانات مطابقة.",
  emptyFavorites: "لا توجد إعلانات مفضلة محفوظة بعد.",
  verifiedBadge: "إعلان فرحتي",
  googleBadge: "Google Places",
  openNowBadge: "مفتوح",
  closedBadge: "مغلق",
  kmAway: "كم",
  alreadyInTrousseauBadge: "موجود في جهازكِ",
  details: {
    address: "العنوان",
    distance: "المسافة",
    rating: "التقييم",
    reviews: "تقييم",
    hours: "أوقات العمل",
    phone: "الهاتف",
    whatsapp: "واتساب",
    website: "الموقع الإلكتروني",
    sellerLabel: "البائع / المزود",
    priceLabel: "السعر",
    typeLabel: "النوع",
    directionsBtn: "الاتجاهات",
    favoriteBtn: "مفضلة",
    favoritedBtn: "محفوظ",
    contactBtn: "اتصال",
    editBtn: "تعديل",
    deleteBtn: "حذف",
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
    title: "فضاء البائعين ومزودي الخدمات",
    subtitle: "انشري الفساتين، الكراكو، المجوهرات، مستلزمات الجهاز أو خدمات الزفاف",
    addBusinessBtn: "إضافة إعلان جديد",
    editBusinessTitle: "تعديل الإعلان",
    newBusinessTitle: "إعلان جديد في السوق",
    nameLabel: "اسم المنتج أو الخدمة",
    sellerNameLabel: "اسم المتجر أو البائع (اختياري)",
    listingTypeLabel: "نوع الإعلان",
    priceLabel: "السعر (دج)",
    pricePlaceholder: "مثال: 35000 (اتركيه فارغاً إذا حسب الطلب)",
    descriptionLabel: "وصف تفصيلي",
    categoriesLabel: "الفئات",
    wilayaLabel: "الولاية",
    communeLabel: "المدينة / البلدية",
    addressLabel: "العنوان أو الحي",
    phoneLabel: "رقم الهاتف للتواصل",
    whatsappLabel: "واتساب (اختياري)",
    emailLabel: "البريد الإلكتروني (اختياري)",
    websiteLabel: "إنستغرام أو موقع (اختياري)",
    hoursLabel: "ساعات العمل",
    coordinatesLabel: "الموقع على الخريطة",
    useGpsCoordsBtn: "موقعي GPS",
    useWilayaCoordsBtn: "مركز الولاية",
    photosLabel: "صور الإعلان",
    addPhotoBtn: "إضافة صورة",
    myBusinessesTitle: "إعلاناتي المنشورة",
    noBusinessesYet: "لم تقومي بنشر أي إعلان بعد.",
    deleteConfirm: "حذف هذا الإعلان؟",
    validationError: "يرجى إدخال الاسم، الموقع، رقم الهاتف وفئة واحدة على الأقل.",
  },
};

export function getMarketplaceCopy(lang: Language = "fr"): MarketplaceCopy {
  if (lang === "ar") return AR_MARKETPLACE;
  if (lang === "en") return EN_MARKETPLACE;
  return FR_MARKETPLACE;
}
