import type { Language } from "../types";
import type { StoreBudgetCategory, StoreTaskCategory, StoreTaskPriority } from "../store/farhatiStore";

export interface ModulesCopy {
  common: {
    back: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    add: string;
    close: string;
    search: string;
    all: string;
    none: string;
    confirmDelete: string;
    optional: string;
    photo: string;
    choosePhoto: string;
    removePhoto: string;
    currency: string;
  };
  budget: {
    screenTitle: string;
    detailScreenTitle: string;
    totalBudgetLabel: string;
    editTotalHint: string;
    editTotalTitle: string;
    totalBudgetInputLabel: string;
    spentLabel: string;
    remainingLabel: string;
    usedPercentSuffix: string;
    alert50Title: string;
    alert50Body: string;
    alert100Title: string;
    alert100Body: string;
    breakdownTitle: string;
    tipsTitle: string;
    tipsDefaultTitle: string;
    tipsDefaultBody: string;
    tipsAction: string;
    viewDetailBtn: string;
    includesTrousseauNote: string;
    categories: Record<StoreBudgetCategory, string>;
    tabs: {
      details: string;
      expenses: string;
      estimated: string;
      categories: string;
      stats: string;
      alerts: string;
    };
    detailsSummaryTitle: string;
    trousseauSpentLabel: string;
    expensesSpentLabel: string;
    estimatedPendingLabel: string;
    projectedRemainingLabel: string;
    recentActivityTitle: string;
    addExpenseBtn: string;
    editExpenseTitle: string;
    newExpenseTitle: string;
    expenseTitleLabel: string;
    categoryLabel: string;
    amountLabel: string;
    dateLabel: string;
    vendorLabel: string;
    noteLabel: string;
    receiptLabel: string;
    paidLabel: string;
    unpaidLabel: string;
    noExpenses: string;
    addEstimatedBtn: string;
    editEstimatedTitle: string;
    newEstimatedTitle: string;
    estimatedAmountLabel: string;
    markPurchasedBtn: string;
    purchasedBadge: string;
    noEstimated: string;
    categoryCapLabel: string;
    editCapBtn: string;
    capExceededBadge: string;
    noCapSet: string;
    statsTitle: string;
    statsPaidVsUnpaid: string;
    statsAvgExpense: string;
    statsTopCategory: string;
    statsTrousseauShare: string;
    alertsTitle: string;
    noAlertsTitle: string;
    noAlertsBody: string;
    capAlertPrefix: string;
    unpaidAlertPrefix: string;
  };
  planning: {
    screenTitle: string;
    tabs: {
      overview: string;
      calendar: string;
      tasks: string;
      priority: string;
      completed: string;
      reminders: string;
      countdown: string;
    };
    weddingDateLabel: string;
    setWeddingDateBtn: string;
    editWeddingDateTitle: string;
    weddingDateNotSet: string;
    globalProgressTitle: string;
    priorityTasksTitle: string;
    importantRemindersTitle: string;
    noPriorityTasks: string;
    noReminders: string;
    addEventBtn: string;
    editEventTitle: string;
    newEventTitle: string;
    eventTitleLabel: string;
    eventDateLabel: string;
    eventTimeLabel: string;
    eventLocationLabel: string;
    eventNotesLabel: string;
    noEventsDay: string;
    allEventsLabel: string;
    searchTasksPlaceholder: string;
    addTaskBtn: string;
    editTaskTitle: string;
    newTaskTitle: string;
    taskTitleLabel: string;
    taskDueDateLabel: string;
    taskCategoryLabel: string;
    taskPriorityLabel: string;
    taskReminderLabel: string;
    statusFilters: {
      all: string;
      pending: string;
      done: string;
    };
    priorities: Record<StoreTaskPriority, string>;
    taskCategories: Record<StoreTaskCategory, string>;
    noTasksMatch: string;
    noCompletedTasks: string;
    completedCountLabel: string;
    restoreTask: string;
    remindersSettingsTitle: string;
    remindDayBefore: string;
    remindSameDay: string;
    reminderTime: string;
    upcomingItemsTitle: string;
    countdownTitle: string;
    daysLabel: string;
    hoursLabel: string;
    minutesLabel: string;
    secondsLabel: string;
    weddingDayReached: string;
    milestonesTitle: string;
    milestoneDone: string;
    milestoneUpcoming: string;
    daysLeftPrefix: string;
  };
  ai: {
    screenTitle: string;
    subtitle: string;
    newChatBtn: string;
    suggestionsTitle: string;
    quickQuestionsTitle: string;
    morphologyBtn: string;
    skincareBtn: string;
    inputPlaceholder: string;
    addPhotoAria: string;
    sendAria: string;
    thinking: string;
    welcomeTitle: string;
    welcomeBody: string;
    photoAttachedLabel: string;
    quickQuestions: string[];
    skincareModalTitle: string;
    skinTypeLabel: string;
    skinNeedsLabel: string;
    skinOptionalPhotoLabel: string;
    generateRoutineBtn: string;
    skinTypes: string[];
    skinNeeds: string[];
    morphologyPromptPrefix: string;
    beautyScreenTitle: string;
    styleScreenTitle: string;
    beautyShortcutLabel: string;
    styleShortcutLabel: string;
  };
}

const FR_COPY: ModulesCopy = {
  common: {
    back: "Retour",
    save: "Enregistrer",
    cancel: "Annuler",
    delete: "Supprimer",
    edit: "Modifier",
    add: "Ajouter",
    close: "Fermer",
    search: "Rechercher...",
    all: "Tout",
    none: "Aucun",
    confirmDelete: "Confirmer la suppression ?",
    optional: "Optionnel",
    photo: "Photo",
    choosePhoto: "Choisir une photo",
    removePhoto: "Retirer la photo",
    currency: "DA",
  },
  budget: {
    screenTitle: "Budget AI",
    detailScreenTitle: "Détail du budget",
    totalBudgetLabel: "Budget total",
    editTotalHint: "Toucher pour modifier",
    editTotalTitle: "Modifier le budget total",
    totalBudgetInputLabel: "Montant total prévu (DA)",
    spentLabel: "Dépensés",
    remainingLabel: "Reste",
    usedPercentSuffix: "utilisé",
    alert50Title: "Alerte budget : seuil des 50% dépassé",
    alert50Body:
      "Vous avez déjà engagé plus de la moitié de votre budget. Surveillez vos prochaines dépenses.",
    alert100Title: "Dépassement critique : 100% dépassé !",
    alert100Body:
      "Vos dépenses dépassent votre budget total. Ajustez le plafond ou optimisez vos postes restants.",
    breakdownTitle: "Répartition",
    tipsTitle: "Mes conseils",
    tipsDefaultTitle: "Économisez jusqu'à 15% via les achats groupés",
    tipsDefaultBody:
      "Regroupez vos achats de tenues, parfums et linge de maison chez les mêmes artisans ou grossistes pour négocier une remise globale.",
    tipsAction: "Demander conseil à FARHATI AI",
    viewDetailBtn: "Voir le détail",
    includesTrousseauNote: "Inclut les articles achetés du trousseau",
    categories: {
      trousseau: "Vêtements & Robes",
      beaute: "Beauté & Soins",
      decoration: "Maison & Déco",
      salle: "Salle & Réception",
      traiteur: "Traiteur & Gâteaux",
      autre: "Autres",
    },
    tabs: {
      details: "Détails",
      expenses: "Dépenses",
      estimated: "Coûts estimés",
      categories: "Catégories",
      stats: "Statistiques",
      alerts: "Alertes",
    },
    detailsSummaryTitle: "Synthèse financière",
    trousseauSpentLabel: "Trousseau acheté",
    expensesSpentLabel: "Dépenses enregistrées",
    estimatedPendingLabel: "Coûts estimés à prévoir",
    projectedRemainingLabel: "Reste prévisionnel",
    recentActivityTitle: "Dernières dépenses",
    addExpenseBtn: "Ajouter une dépense",
    editExpenseTitle: "Modifier la dépense",
    newExpenseTitle: "Nouvelle dépense",
    expenseTitleLabel: "Libellé",
    categoryLabel: "Catégorie",
    amountLabel: "Montant (DA)",
    dateLabel: "Date",
    vendorLabel: "Fournisseur",
    noteLabel: "Note",
    receiptLabel: "Reçu photo",
    paidLabel: "Payée",
    unpaidLabel: "En attente",
    noExpenses: "Aucune dépense enregistrée pour le moment.",
    addEstimatedBtn: "Ajouter un coût estimé",
    editEstimatedTitle: "Modifier l'estimation",
    newEstimatedTitle: "Nouveau coût estimé",
    estimatedAmountLabel: "Coût estimé (DA)",
    markPurchasedBtn: "Marquer acheté",
    purchasedBadge: "Acheté",
    noEstimated: "Aucun coût estimé pour le moment.",
    categoryCapLabel: "Plafond",
    editCapBtn: "Définir plafond",
    capExceededBadge: "Plafond dépassé",
    noCapSet: "Aucun plafond défini",
    statsTitle: "Statistiques du budget",
    statsPaidVsUnpaid: "Payé vs En attente",
    statsAvgExpense: "Dépense moyenne",
    statsTopCategory: "Poste principal",
    statsTrousseauShare: "Part du trousseau",
    alertsTitle: "Alertes & Vigilance",
    noAlertsTitle: "Budget maîtrisé",
    noAlertsBody:
      "Aucune alerte critique pour le moment. Votre préparation reste équilibrée.",
    capAlertPrefix: "Plafond dépassé sur",
    unpaidAlertPrefix: "Dépense à régler",
  },
  planning: {
    screenTitle: "Smart Planning",
    tabs: {
      overview: "Aperçu",
      calendar: "Calendrier",
      tasks: "Tâches",
      priority: "Prioritaires",
      completed: "Terminées",
      reminders: "Rappels",
      countdown: "Compte à rebours",
    },
    weddingDateLabel: "Date du mariage",
    setWeddingDateBtn: "Choisir la date",
    editWeddingDateTitle: "Date du grand jour",
    weddingDateNotSet: "Définissez votre date de mariage",
    globalProgressTitle: "Progression globale",
    priorityTasksTitle: "Tâches prioritaires",
    importantRemindersTitle: "Rappels importants",
    noPriorityTasks: "Aucune tâche urgente en attente.",
    noReminders: "Aucun rappel imminent.",
    addEventBtn: "Ajouter un événement",
    editEventTitle: "Modifier l'événement",
    newEventTitle: "Nouvel événement",
    eventTitleLabel: "Titre de l'événement",
    eventDateLabel: "Date",
    eventTimeLabel: "Heure",
    eventLocationLabel: "Lieu",
    eventNotesLabel: "Notes",
    noEventsDay: "Aucun événement prévu pour cette sélection.",
    allEventsLabel: "Voir tout le mois",
    searchTasksPlaceholder: "Rechercher une tâche...",
    addTaskBtn: "Nouvelle tâche",
    editTaskTitle: "Modifier la tâche",
    newTaskTitle: "Ajouter une tâche",
    taskTitleLabel: "Titre de la tâche",
    taskDueDateLabel: "Échéance",
    taskCategoryLabel: "Catégorie",
    taskPriorityLabel: "Priorité",
    taskReminderLabel: "Activer un rappel",
    statusFilters: {
      all: "Toutes",
      pending: "À faire",
      done: "Terminées",
    },
    priorities: {
      urgente: "Urgente",
      normale: "Normale",
      basse: "Basse",
    },
    taskCategories: {
      trousseau: "Trousseau",
      salle: "Salle",
      traiteur: "Traiteur",
      decoration: "Déco",
      beaute: "Beauté",
      administratif: "Admin",
    },
    noTasksMatch: "Aucune tâche correspondante.",
    noCompletedTasks: "Aucune tâche terminée pour le moment.",
    completedCountLabel: "tâche(s) accomplie(s)",
    restoreTask: "Réouvrir",
    remindersSettingsTitle: "Préférences de rappel",
    remindDayBefore: "Rappel la veille (J-1)",
    remindSameDay: "Rappel le jour même",
    reminderTime: "Heure de rappel",
    upcomingItemsTitle: "Échéances & rendez-vous",
    countdownTitle: "Compte à rebours jusqu'au Jour J",
    daysLabel: "Jours",
    hoursLabel: "Heures",
    minutesLabel: "Min",
    secondsLabel: "Sec",
    weddingDayReached: "Félicitations ! C'est votre grand jour ♡",
    milestonesTitle: "Étapes clés avant le mariage",
    milestoneDone: "Atteint",
    milestoneUpcoming: "À venir",
    daysLeftPrefix: "J-",
  },
  ai: {
    screenTitle: "FARHATI AI",
    subtitle: "Votre conseillère mariage intelligente",
    newChatBtn: "Nouvelle discussion",
    suggestionsTitle: "Suggestions pour vous",
    quickQuestionsTitle: "Questions prêtes",
    morphologyBtn: "Photo : Morphologie, tenues & couleurs",
    skincareBtn: "Skincare (type de peau)",
    inputPlaceholder: "Écrivez à FARHATI AI...",
    addPhotoAria: "Ajouter une photo",
    sendAria: "Envoyer",
    thinking: "FARHATI AI réfléchit...",
    welcomeTitle: "Salam ! Je suis FARHATI AI ♡",
    welcomeBody:
      "Posez-moi vos questions sur votre budget en DA, votre trousseau, vos tâches urgentes, votre style (Karakou, Caftan, robe blanche) ou votre routine skincare.",
    photoAttachedLabel: "Photo jointe",
    quickQuestions: [
      "Combien de robes dois-je acheter ?",
      "Comment optimiser mon budget ?",
      "Quelles sont mes tâches urgentes ?",
      "Que manque-t-il dans mon trousseau ?",
      "Quelle couleur de cheveux me conseilles-tu ?",
    ],
    skincareModalTitle: "Routine Skincare Personnalisée",
    skinTypeLabel: "Type de peau",
    skinNeedsLabel: "Besoins prioritaires",
    skinOptionalPhotoLabel: "Photo du teint (optionnel)",
    generateRoutineBtn: "Générer ma routine",
    skinTypes: ["Mixte", "Grasse", "Sèche", "Sensible", "Normale", "Acnéique"],
    skinNeeds: [
      "Éclat & Glow",
      "Hydratation",
      "Anti-imperfections",
      "Apaisement",
      "Anti-taches",
      "Pores affinés",
    ],
    morphologyPromptPrefix:
      "Analyse ma photo (morphologie, tenues Karakou/Caftan/robe blanche & coupes modestes, palette de couleurs idéales et couleur de cheveux).",
    beautyScreenTitle: "Beauté & Soins",
    styleScreenTitle: "Style & Morphologie",
    beautyShortcutLabel: "Beauté & Soins",
    styleShortcutLabel: "Style",
  },
};

const EN_COPY: ModulesCopy = {
  common: {
    back: "Back",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    add: "Add",
    close: "Close",
    search: "Search...",
    all: "All",
    none: "None",
    confirmDelete: "Confirm deletion?",
    optional: "Optional",
    photo: "Photo",
    choosePhoto: "Choose photo",
    removePhoto: "Remove photo",
    currency: "DA",
  },
  budget: {
    screenTitle: "Budget AI",
    detailScreenTitle: "Budget Details",
    totalBudgetLabel: "Total Budget",
    editTotalHint: "Tap to edit",
    editTotalTitle: "Edit Total Budget",
    totalBudgetInputLabel: "Planned total amount (DA)",
    spentLabel: "Spent",
    remainingLabel: "Remaining",
    usedPercentSuffix: "used",
    alert50Title: "Budget alert: over 50% used",
    alert50Body:
      "You have used more than half of your wedding budget. Keep an eye on upcoming expenses.",
    alert100Title: "Critical alert: 100% budget exceeded!",
    alert100Body:
      "Your spending exceeds your total budget. Adjust your budget cap or optimize remaining items.",
    breakdownTitle: "Breakdown",
    tipsTitle: "My Tips",
    tipsDefaultTitle: "Save up to 15% with bundled purchases",
    tipsDefaultBody:
      "Group your outfits, perfumes, and home linens with trusted artisans or wholesalers to negotiate a package discount.",
    tipsAction: "Ask FARHATI AI for advice",
    viewDetailBtn: "View details",
    includesTrousseauNote: "Includes purchased trousseau items",
    categories: {
      trousseau: "Outfits & Dresses",
      beaute: "Beauty & Care",
      decoration: "Home & Decor",
      salle: "Venue & Reception",
      traiteur: "Catering & Sweets",
      autre: "Other",
    },
    tabs: {
      details: "Details",
      expenses: "Expenses",
      estimated: "Estimated",
      categories: "Categories",
      stats: "Statistics",
      alerts: "Alerts",
    },
    detailsSummaryTitle: "Financial Overview",
    trousseauSpentLabel: "Purchased Trousseau",
    expensesSpentLabel: "Recorded Expenses",
    estimatedPendingLabel: "Pending Estimated Costs",
    projectedRemainingLabel: "Projected Balance",
    recentActivityTitle: "Recent Expenses",
    addExpenseBtn: "Add expense",
    editExpenseTitle: "Edit expense",
    newExpenseTitle: "New expense",
    expenseTitleLabel: "Title",
    categoryLabel: "Category",
    amountLabel: "Amount (DA)",
    dateLabel: "Date",
    vendorLabel: "Vendor",
    noteLabel: "Note",
    receiptLabel: "Receipt photo",
    paidLabel: "Paid",
    unpaidLabel: "Pending",
    noExpenses: "No expenses recorded yet.",
    addEstimatedBtn: "Add estimated cost",
    editEstimatedTitle: "Edit estimate",
    newEstimatedTitle: "New estimated cost",
    estimatedAmountLabel: "Estimated amount (DA)",
    markPurchasedBtn: "Mark purchased",
    purchasedBadge: "Purchased",
    noEstimated: "No estimated costs yet.",
    categoryCapLabel: "Cap",
    editCapBtn: "Set cap",
    capExceededBadge: "Cap exceeded",
    noCapSet: "No cap set",
    statsTitle: "Budget Statistics",
    statsPaidVsUnpaid: "Paid vs Pending",
    statsAvgExpense: "Average expense",
    statsTopCategory: "Top category",
    statsTrousseauShare: "Trousseau share",
    alertsTitle: "Alerts & Watchlist",
    noAlertsTitle: "Budget on track",
    noAlertsBody: "No critical alerts right now. Your wedding budget is balanced.",
    capAlertPrefix: "Cap exceeded on",
    unpaidAlertPrefix: "Pending payment",
  },
  planning: {
    screenTitle: "Smart Planning",
    tabs: {
      overview: "Overview",
      calendar: "Calendar",
      tasks: "Tasks",
      priority: "Priority",
      completed: "Completed",
      reminders: "Reminders",
      countdown: "Countdown",
    },
    weddingDateLabel: "Wedding Date",
    setWeddingDateBtn: "Pick date",
    editWeddingDateTitle: "Your Wedding Day",
    weddingDateNotSet: "Set your wedding date",
    globalProgressTitle: "Overall Progress",
    priorityTasksTitle: "Priority Tasks",
    importantRemindersTitle: "Important Reminders",
    noPriorityTasks: "No urgent tasks pending.",
    noReminders: "No upcoming reminders.",
    addEventBtn: "Add event",
    editEventTitle: "Edit event",
    newEventTitle: "New event",
    eventTitleLabel: "Event title",
    eventDateLabel: "Date",
    eventTimeLabel: "Time",
    eventLocationLabel: "Location",
    eventNotesLabel: "Notes",
    noEventsDay: "No events scheduled for this selection.",
    allEventsLabel: "Show full month",
    searchTasksPlaceholder: "Search tasks...",
    addTaskBtn: "New task",
    editTaskTitle: "Edit task",
    newTaskTitle: "Add task",
    taskTitleLabel: "Task title",
    taskDueDateLabel: "Due date",
    taskCategoryLabel: "Category",
    taskPriorityLabel: "Priority",
    taskReminderLabel: "Enable reminder",
    statusFilters: {
      all: "All",
      pending: "To do",
      done: "Completed",
    },
    priorities: {
      urgente: "Urgent",
      normale: "Normal",
      basse: "Low",
    },
    taskCategories: {
      trousseau: "Trousseau",
      salle: "Venue",
      traiteur: "Catering",
      decoration: "Decor",
      beaute: "Beauty",
      administratif: "Admin",
    },
    noTasksMatch: "No matching tasks.",
    noCompletedTasks: "No completed tasks yet.",
    completedCountLabel: "completed task(s)",
    restoreTask: "Reopen",
    remindersSettingsTitle: "Reminder Preferences",
    remindDayBefore: "Day-before reminder (D-1)",
    remindSameDay: "Same-day reminder",
    reminderTime: "Reminder time",
    upcomingItemsTitle: "Deadlines & Appointments",
    countdownTitle: "Countdown to the Big Day",
    daysLabel: "Days",
    hoursLabel: "Hours",
    minutesLabel: "Min",
    secondsLabel: "Sec",
    weddingDayReached: "Congratulations! Today is your big day ♡",
    milestonesTitle: "Key Wedding Milestones",
    milestoneDone: "Reached",
    milestoneUpcoming: "Upcoming",
    daysLeftPrefix: "D-",
  },
  ai: {
    screenTitle: "FARHATI AI",
    subtitle: "Your smart wedding advisor",
    newChatBtn: "New chat",
    suggestionsTitle: "Suggestions for you",
    quickQuestionsTitle: "Quick questions",
    morphologyBtn: "Photo: Morphology, outfits & colors",
    skincareBtn: "Skincare (skin type)",
    inputPlaceholder: "Ask FARHATI AI...",
    addPhotoAria: "Add a photo",
    sendAria: "Send",
    thinking: "FARHATI AI is thinking...",
    welcomeTitle: "Hello! I am FARHATI AI ♡",
    welcomeBody:
      "Ask me anything about your DA budget, trousseau, urgent tasks, bridal style (Karakou, Caftan, white gown) or skincare routine.",
    photoAttachedLabel: "Photo attached",
    quickQuestions: [
      "Combien de robes dois-je acheter ?",
      "Comment optimiser mon budget ?",
      "Quelles sont mes tâches urgentes ?",
      "Que manque-t-il dans mon trousseau ?",
      "Quelle couleur de cheveux me conseilles-tu ?",
    ],
    skincareModalTitle: "Personalized Skincare Routine",
    skinTypeLabel: "Skin type",
    skinNeedsLabel: "Key needs",
    skinOptionalPhotoLabel: "Skin photo (optional)",
    generateRoutineBtn: "Generate routine",
    skinTypes: ["Combination", "Oily", "Dry", "Sensitive", "Normal", "Acne-prone"],
    skinNeeds: [
      "Radiance & Glow",
      "Hydration",
      "Blemish control",
      "Soothing",
      "Dark spots",
      "Pore care",
    ],
    morphologyPromptPrefix:
      "Analyze my photo (silhouette/morphology, suitable modest outfits like Karakou/Caftan/white gown, ideal color palette and hair color).",
    beautyScreenTitle: "Beauty & Care",
    styleScreenTitle: "Style & Morphology",
    beautyShortcutLabel: "Beauty & Care",
    styleShortcutLabel: "Style",
  },
};

const AR_COPY: ModulesCopy = {
  common: {
    back: "رجوع",
    save: "حفظ",
    cancel: "إلغاء",
    delete: "حذف",
    edit: "تعديل",
    add: "إضافة",
    close: "إغلاق",
    search: "بحث...",
    all: "الكل",
    none: "لا يوجد",
    confirmDelete: "تأكيد الحذف؟",
    optional: "اختياري",
    photo: "صورة",
    choosePhoto: "اختيار صورة",
    removePhoto: "إزالة الصورة",
    currency: "دج",
  },
  budget: {
    screenTitle: "الميزانية الذكية",
    detailScreenTitle: "تفاصيل الميزانية",
    totalBudgetLabel: "الميزانية الإجمالية",
    editTotalHint: "اضغطي للتعديل",
    editTotalTitle: "تعديل الميزانية الإجمالية",
    totalBudgetInputLabel: "المبلغ الإجمالي المخصص (دج)",
    spentLabel: "المصروف",
    remainingLabel: "المتبقي",
    usedPercentSuffix: "مستخدم",
    alert50Title: "تنبيه الميزانية: تجاوزتِ 50%",
    alert50Body:
      "لقد استهلكتِ أكثر من نصف ميزانيتكِ. راقبي مصاريفكِ القادمة بعناية.",
    alert100Title: "تنبيه حرج: تجاوزتِ 100% من الميزانية!",
    alert100Body:
      "مصاريفكِ الحالية تفوق الميزانية الإجمالية. عدّلي السقف أو قلّصي بعض البنود.",
    breakdownTitle: "توزيع الميزانية",
    tipsTitle: "نصائحي",
    tipsDefaultTitle: "وفّري حتى 15% عبر المشتريات المجمّعة",
    tipsDefaultBody:
      "اجمعي مشتريات الملابس والعطور وبياضات المنزل من نفس الحرفيين أو التجار للحصول على خصم شامل.",
    tipsAction: "استشيري فرحتي AI",
    viewDetailBtn: "عرض التفاصيل",
    includesTrousseauNote: "يشمل تلقائياً مشتريات الجهاز",
    categories: {
      trousseau: "الملابس والفساتين",
      beaute: "الجمال والعناية",
      decoration: "المنزل والديكور",
      salle: "قاعة الحفلات",
      traiteur: "الإطعام والحلويات",
      autre: "أخرى",
    },
    tabs: {
      details: "التفاصيل",
      expenses: "المصاريف",
      estimated: "التكاليف المقدرة",
      categories: "الفئات",
      stats: "الإحصائيات",
      alerts: "التنبيهات",
    },
    detailsSummaryTitle: "الملخص المالي",
    trousseauSpentLabel: "مشتريات الجهاز",
    expensesSpentLabel: "المصاريف المسجلة",
    estimatedPendingLabel: "تكاليف متوقعة قادمة",
    projectedRemainingLabel: "الرصيد التقديري",
    recentActivityTitle: "أحدث المصاريف",
    addExpenseBtn: "إضافة مصروف",
    editExpenseTitle: "تعديل المصروف",
    newExpenseTitle: "مصروف جديد",
    expenseTitleLabel: "البيان",
    categoryLabel: "الفئة",
    amountLabel: "المبلغ (دج)",
    dateLabel: "التاريخ",
    vendorLabel: "المورّد / المحل",
    noteLabel: "ملاحظة",
    receiptLabel: "صورة الوصل",
    paidLabel: "مدفوع",
    unpaidLabel: "قيد الانتظار",
    noExpenses: "لا توجد مصاريف مسجلة بعد.",
    addEstimatedBtn: "إضافة تكلفة مقدرة",
    editEstimatedTitle: "تعديل التقدير",
    newEstimatedTitle: "تكلفة مقدرة جديدة",
    estimatedAmountLabel: "المبلغ المقدر (دج)",
    markPurchasedBtn: "تحديد كمُشترى",
    purchasedBadge: "تم الشراء",
    noEstimated: "لا توجد تكاليف مقدرة بعد.",
    categoryCapLabel: "السقف",
    editCapBtn: "تحديد السقف",
    capExceededBadge: "تجاوز السقف",
    noCapSet: "بدون سقف محدد",
    statsTitle: "إحصائيات الميزانية",
    statsPaidVsUnpaid: "المدفوع مقابل المعلق",
    statsAvgExpense: "متوسط المصروف",
    statsTopCategory: "أكبر بند إنفاق",
    statsTrousseauShare: "حصة الجهاز",
    alertsTitle: "التنبيهات والمراقبة",
    noAlertsTitle: "الميزانية متوازنة",
    noAlertsBody: "لا توجد تنبيهات حرجة حالياً. تحضيراتكِ تسير بتوازن.",
    capAlertPrefix: "تجاوز السقف في",
    unpaidAlertPrefix: "مصروف بانتظار الدفع",
  },
  planning: {
    screenTitle: "التخطيط الذكي",
    tabs: {
      overview: "نظرة عامة",
      calendar: "التقويم",
      tasks: "المهام",
      priority: "الأولويات",
      completed: "المكتملة",
      reminders: "التذكيرات",
      countdown: "العد التنازلي",
    },
    weddingDateLabel: "تاريخ الزفاف",
    setWeddingDateBtn: "تحديد التاريخ",
    editWeddingDateTitle: "تاريخ اليوم الكبير",
    weddingDateNotSet: "حددي تاريخ زفافكِ",
    globalProgressTitle: "التقدم العام",
    priorityTasksTitle: "المهام ذات الأولوية",
    importantRemindersTitle: "تذكيرات مهمة",
    noPriorityTasks: "لا توجد مهام عاجلة حالياً.",
    noReminders: "لا توجد تذكيرات قريبة.",
    addEventBtn: "إضافة موعد",
    editEventTitle: "تعديل الموعد",
    newEventTitle: "موعد جديد",
    eventTitleLabel: "عنوان الموعد",
    eventDateLabel: "التاريخ",
    eventTimeLabel: "الوقت",
    eventLocationLabel: "المكان",
    eventNotesLabel: "ملاحظات",
    noEventsDay: "لا توجد مواعيد لهذا الاختيار.",
    allEventsLabel: "عرض كامل الشهر",
    searchTasksPlaceholder: "ابحثي عن مهمة...",
    addTaskBtn: "مهمة جديدة",
    editTaskTitle: "تعديل المهمة",
    newTaskTitle: "إضافة مهمة",
    taskTitleLabel: "عنوان المهمة",
    taskDueDateLabel: "تاريخ الاستحقاق",
    taskCategoryLabel: "الفئة",
    taskPriorityLabel: "الأولوية",
    taskReminderLabel: "تفعيل التذكير",
    statusFilters: {
      all: "الكل",
      pending: "قيد الإنجاز",
      done: "مكتملة",
    },
    priorities: {
      urgente: "عاجلة",
      normale: "عادية",
      basse: "منخفضة",
    },
    taskCategories: {
      trousseau: "الجهاز",
      salle: "القاعة",
      traiteur: "الإطعام",
      decoration: "الديكور",
      beaute: "الجمال",
      administratif: "إداري",
    },
    noTasksMatch: "لا توجد مهام مطابقة.",
    noCompletedTasks: "لا توجد مهام مكتملة بعد.",
    completedCountLabel: "مهمة مكتملة",
    restoreTask: "إعادة فتح",
    remindersSettingsTitle: "إعدادات التذكير",
    remindDayBefore: "تذكير قبل بيوم (J-1)",
    remindSameDay: "تذكير في نفس اليوم",
    reminderTime: "وقت التذكير",
    upcomingItemsTitle: "المواعيد والاستحقاقات",
    countdownTitle: "العد التنازلي ليوم الزفاف",
    daysLabel: "يوم",
    hoursLabel: "ساعة",
    minutesLabel: "دقيقة",
    secondsLabel: "ثانية",
    weddingDayReached: "مبارك لكما! اليوم هو يومكما السعيد ♡",
    milestonesTitle: "المحطات الرئيسية قبل الزفاف",
    milestoneDone: "تمت",
    milestoneUpcoming: "قادمة",
    daysLeftPrefix: "باقي ",
  },
  ai: {
    screenTitle: "FARHATI AI",
    subtitle: "مستشارتكِ الذكية لتحضير الزفاف",
    newChatBtn: "محادثة جديدة",
    suggestionsTitle: "اقتراحات لكِ",
    quickQuestionsTitle: "أسئلة جاهزة",
    morphologyBtn: "صورة: القوام، الإطلالات والألوان",
    skincareBtn: "العناية بالبشرة (نوع البشرة)",
    inputPlaceholder: "اسألي فرحتي AI...",
    addPhotoAria: "إضافة صورة",
    sendAria: "إرسال",
    thinking: "فرحتي AI تفكر...",
    welcomeTitle: "أهلاً بكِ! أنا فرحتي AI ♡",
    welcomeBody:
      "اسأليني عن ميزانيتكِ بالدينار الجزائري، الجهاز، المهام العاجلة، تنسيق الإطلالات (الكراكو، القفطان، الفستان الأبيض) أو روتين العناية بالبشرة.",
    photoAttachedLabel: "صورة مرفقة",
    quickQuestions: [
      "كم فستاناً يجب أن أشتري؟",
      "كيف أحسن توزيع ميزانيتي؟",
      "ما هي مهامي العاجلة؟",
      "ماذا ينقصني في جهازي؟",
      "ما لون الشعر المناسب لي؟",
    ],
    skincareModalTitle: "روتين عناية بالبشرة مخصص",
    skinTypeLabel: "نوع البشرة",
    skinNeedsLabel: "الاحتياجات الأساسية",
    skinOptionalPhotoLabel: "صورة للبشرة (اختياري)",
    generateRoutineBtn: "إنشاء الروتين",
    skinTypes: ["مختلطة", "دهنية", "جافة", "حساسة", "عادية", "معرضة لحب الشباب"],
    skinNeeds: [
      "إشراقة ونضارة",
      "ترطيب عميق",
      "علاج الشوائب",
      "تهدئة البشرة",
      "توحيد اللون",
      "تقليص المسام",
    ],
    morphologyPromptPrefix:
      "حللي صورتي (شكل القوام، الفساتين والقصّات المحتشمة المناسبة مثل الكراكو والقفطان والفستان الأبيض، لوحة الألوان المثالية ولون الشعر).",
    beautyScreenTitle: "الجمال والعناية",
    styleScreenTitle: "الأناقة والقوام",
    beautyShortcutLabel: "الجمال والعناية",
    styleShortcutLabel: "الأناقة",
  },
};

export function getModulesCopy(lang: Language = "fr"): ModulesCopy {
  if (lang === "ar") return AR_COPY;
  if (lang === "en") return EN_COPY;
  return FR_COPY;
}

export function formatMoneyDA(amount: number, lang: Language = "fr"): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat(lang === "ar" ? "fr-DZ" : "fr-DZ").format(safe);
  return `${formatted} ${lang === "ar" ? "دج" : "DA"}`;
}
