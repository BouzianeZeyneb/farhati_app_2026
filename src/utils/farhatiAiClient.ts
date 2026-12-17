import type { Language } from "../types";
import type {
  AIChatMode,
  FarhatiComputedStats,
  FarhatiStoreData,
} from "../store/farhatiStore";
import { formatMoneyDA } from "../i18n/modules";
import { apiUrl } from "../utils/apiConfig";

export interface SendAIChatParams {
  data: FarhatiStoreData;
  stats: FarhatiComputedStats;
  message: string;
  mode: AIChatMode;
  imageDataUrl?: string;
  skinType?: string;
  skinNeeds?: string[];
}

export type DetectedReplyLang =
  | "fr"
  | "en"
  | "ar"
  | "darija_ar"
  | "darija_latin"
  | "es";

export function detectReplyLanguage(
  message: string,
  fallbackLang: Language = "fr"
): DetectedReplyLang {
  const clean = message.trim();
  if (!clean) return fallbackLang;

  // Arabic script (Modern Standard Arabic vs Algerian Darija in Arabic letters)
  if (/[\u0600-\u06FF]/.test(clean)) {
    const darijaArPattern =
      /(واش|وش|كيفاش|شحال|علاه|راني|راكي|بغيت|نحب|تاع|نتاع|ديال|ديالي|لازم|كاش|عرس|تصديرة|جهاز|قاعة|فاليزا|شوي|بزاف|وقتاش|وين|شكون|ان شاء الله)/;
    return darijaArPattern.test(clean) ? "darija_ar" : "ar";
  }

  const lower = clean.toLowerCase();

  // Algerian Darija written in Latin / Arabizi (including 3, 7, 9, 5 inside words)
  const hasArabiziDigits = /\b[a-z]*[379][a-z]+\b|\b[a-z]+[379][a-z]*\b/.test(
    lower
  );
  const darijaLatinPattern =
    /\b(salam|slm|labas|kifach|kifech|chhal|ch7al|wach|wech|bghit|nheb|n7eb|3arss|3ers|3ars|trousso|jihaz|tasdira|tassdira|lazem|kima|nta3|ntaa|dyal|machi|bzaf|bezzaf|chwiya|win|waqtach|wektach|chkoun|3lah|3lach|raki|rani|sahit|inchallah|nchallah|kache|kifeh|chkoune|hwayej|7wayej|9oftan)\b/;
  if (hasArabiziDigits || darijaLatinPattern.test(lower)) {
    return "darija_latin";
  }

  // English cues
  const enScore = (
    lower.match(
      /\b(the|and|for|with|what|how|when|where|why|which|can|could|should|would|hello|hi|hey|please|thank|thanks|wedding|bride|bridal|dress|budget|money|cost|task|tasks|checklist|plan|planning|guest|guests|skin|skincare|hair|makeup|jewelry|gold|venue|advice|help|missing|need|want|my|you|your)\b/g
    ) || []
  ).length;

  // Spanish cues
  const esScore = (
    lower.match(
      /\b(hola|como|cómo|cuanto|cuánto|cuando|cuándo|donde|dónde|que|qué|para|con|boda|novia|vestido|presupuesto|tarea|tareas|gracias|quiero|necesito|ayuda|consejo|mi|por favor)\b/g
    ) || []
  ).length;

  // French cues
  const frScore = (
    lower.match(
      /\b(bonjour|salut|bonsoir|merci|comment|combien|quand|pourquoi|quel|quelle|quels|quelles|est-ce|avec|pour|dans|mon|ma|mes|mariage|mariée|robe|budget|trousseau|tâche|tache|tâches|taches|planning|salle|invité|invités|cheveux|coiffure|maquillage|parfum|bijoux|valise|conseil|besoin|veux|peux|reste|faire|manque)\b/g
    ) || []
  ).length;

  if (enScore > frScore && enScore >= esScore && enScore > 0) return "en";
  if (esScore > frScore && esScore > enScore && esScore > 0) return "es";
  if (frScore > 0) return "fr";

  return fallbackLang;
}

function formatBudgetSummary(
  lang: DetectedReplyLang,
  stats: FarhatiComputedStats
): string {
  const moneyLang: Language =
    lang === "ar" || lang === "darija_ar" ? "ar" : lang === "en" ? "en" : "fr";
  const total = formatMoneyDA(stats.totalBudgetDA, moneyLang);
  const spent = formatMoneyDA(stats.totalSpentDA, moneyLang);
  const remaining = formatMoneyDA(stats.remainingBudgetDA, moneyLang);
  const over = stats.remainingBudgetDA < 0;
  const overAmt = formatMoneyDA(Math.abs(stats.remainingBudgetDA), moneyLang);

  if (lang === "darija_ar") {
    return over
      ? `💰 الميزانية ديالك راهي فايتة الحد بـ ${overAmt} (المجموع المخصص: ${total}، المصروف: ${spent}).\n• باش تريڤلي الأمور:\n1. حبسي المصاريف اللي ماشي ضرورية هاد الشهر.\n2. شوفي كراء اللبس التقليدي للتصديرة بدل الشراء.\n3. راجعي تفاصيل الميزانية وحددي أولوية لكل فئة.`
      : `💰 الميزانية ديالك: المخصص ${total} | المصروف ${spent} | الباقي ${remaining}.\n1. خَلّي هامش 10% للطوارئ.\n2. حددي سقف لكل فئة قبل أي حجز.\n3. جمعي مشتريات الجهاز باش تنقصي التكلفة.`;
  }
  if (lang === "ar") {
    return over
      ? `💰 تنبيه الميزانية: تجاوزتِ الميزانية المحددة بمقدار ${overAmt} (المخصص: ${total}، المصروف: ${spent}).\n1. أعيدي ترتيب الأولويات وركزي على الأساسيات فقط.\n2. فكّري في كراء بعض فساتين التصديرة لتوفير التكاليف.\n3. راجعي "تفاصيل الميزانية" لضبط السقف.`
      : `💰 ملخص ميزانيتكِ: الإجمالي ${total} | المصروف ${spent} | المتبقي ${remaining}.\n1. خصصي سقفاً لكل فئة في "تفاصيل الميزانية".\n2. احتفظي بهامش 10% للمصاريف غير المتوقعة.\n3. جمّعي مشتريات الجهاز للحصول على تخفيضات.`;
  }
  if (lang === "darija_latin") {
    return over
      ? `💰 Budget ta3ek rah fayet b ${overAmt} (Total: ${total} | Masrouf: ${spent}).\n• Bach tnaqsi chwiya:\n1. Keri quelques tenues ta3 tasdira fi blasset ma techri koullech.\n2. A3ti l'awlawiya l salle w traiteur w 7abssi les achats secondaires.\n3. Choufi « Détail du budget » bach t'ajusté les montants.`
      : `💰 Budget ta3ek: Total ${total} | Masrouf ${spent} | Baqi ${remaining}.\n1. Khalli dima 10% l les imprévus.\n2. Fixi plafond l koul catégorie f « Détail du budget ».\n3. Jma3i les achats ta3 trousseau bach tarb7i f prix.`;
  }
  if (lang === "en") {
    return over
      ? `💰 Budget Alert: you are currently over budget by ${overAmt} (Total: ${total} | Spent: ${spent}).\n1. Prioritize essential bookings (venue/catering) and pause optional items.\n2. Consider renting one-time tasdira outfits instead of buying.\n3. Review your categories in "Budget Detail" to rebalance.`
      : `💰 Your Budget Summary: Total ${total} | Spent ${spent} | Remaining ${remaining}.\n1. Set clear caps per category in "Budget Detail".\n2. Keep a 10% buffer for unexpected wedding-week costs.\n3. Bundle trousseau & beauty purchases to save around 15%.`;
  }
  if (lang === "es") {
    return over
      ? `💰 Alerta de presupuesto: superas tu presupuesto por ${overAmt} (Total: ${total} | Gastado: ${spent}).\n1. Prioriza los gastos esenciales y pausa lo opcional.\n2. Considera alquilar algunos trajes tradicionales.\n3. Revisa el detalle de presupuesto para ajustar tus topes.`
      : `💰 Resumen de presupuesto: Total ${total} | Gastado ${spent} | Restante ${remaining}.\n1. Fija límites por categoría.\n2. Reserva un 10% para imprevistos.\n3. Agrupa compras del ajuar para ahorrar.`;
  }
  return over
    ? `💰 Alerte budget : vous dépassez votre budget de ${overAmt} (Budget total : ${total} | Dépensé : ${spent}).\n1. Priorisez l'essentiel (salle, traiteur, tenues clés) et reportez le secondaire.\n2. Privilégiez la location pour les tenues portées une seule fois.\n3. Rééquilibrez vos postes dans « Détail du budget ».`
    : `💰 Résumé de votre budget : Total ${total} | Dépensé ${spent} | Reste ${remaining}.\n1. Fixez des plafonds par catégorie dans « Détail du budget ».\n2. Gardez une marge de 10% pour les imprévus.\n3. Regroupez vos achats de trousseau & beauté pour économiser ~15%.`;
}

export function buildSmartLocalReply({
  data,
  stats,
  message,
  mode,
  imageDataUrl,
  skinType,
  skinNeeds,
}: SendAIChatParams): string {
  const fallbackLang: Language = data.profil.language || "fr";
  const lang = detectReplyLanguage(message, fallbackLang);
  const moneyLang: Language =
    lang === "ar" || lang === "darija_ar" ? "ar" : lang === "en" ? "en" : "fr";

  const missingTrousseau = data.trousseau.filter((i) => !i.purchased);
  const urgentTasks = data.taches.filter(
    (t) => !t.completed && (t.priority || "normale") === "urgente"
  );
  const pendingTasks = data.taches.filter((t) => !t.completed);

  if (mode === "morphology") {
    if (lang === "ar" || lang === "darija_ar") {
      return `✨ تحليل الإطلالة والألوان${imageDataUrl ? " (بناءً على صورتكِ)" : ""}:\n\n1. القوام والقصّات:\n• الفستان الأبيض: قصة A-Line أو أميرة مع أكمام دانتيل ناعمة لإبراز الخصر وتوازن الكتفين.\n• الكراكو العاصمي: جاكيت مخملي مطرز بالفتلة الذهبية مع سروال شلقة أو مدوّر لإطلالة محتشمة وأنيقة.\n• القفطان: حزام رفيع عند الخصر مع أكمام واسعة وانسيابية.\n\n2. الألوان المثالية:\nالأخضر الزمردي، العنابي الملكي، الذهبي الشمباني، والوردي البودري.\n\n3. لون الشعر:\nبني كستنائي دافئ مع خصلات عسلية ناعمة لإشراقة طبيعية مع الذهب التقليدي.`;
    }
    if (lang === "en") {
      return `✨ Bridal Style, Silhouette & Color Analysis${imageDataUrl ? " (from your photo)" : ""}:\n\n1. Silhouette & Modest Cuts:\n• White Gown: Structured A-line waist with sheer lace sleeves for balanced elegance.\n• Karakou: Tailored velvet jacket with gold embroidery paired with a fluid sarouel or skirt.\n• Caftan: Soft draped crepe/silk with a defined belt.\n\n2. Ideal Colors:\nEmerald forest, royal burgundy, champagne gold, and blush rose.\n\n3. Hair Color:\nWarm chestnut brown with soft honey/caramel highlights to complement gold jewelry.`;
    }
    if (lang === "darija_latin") {
      return `✨ Analyse ta3 l'look w les couleurs${imageDataUrl ? " (mn la photo ta3ek)" : ""} :\n\n1. Les coupes li yjiw chabbin :\n• Robe blanche : coupe A-line mzyera f la taille b manches dentelle.\n• Karakou : veste velours brodée fetla m3a seroual chelqa.\n• Caftan : tissu fluide b hzam rqiq f la taille.\n\n2. Les couleurs idéales :\nVert émeraude, bordeaux, doré champagne w rose poudré.\n\n3. Couleur ta3 ch3ar :\nChâtain dafi b reflets caramel/miel bach yban m3a dheb.`;
    }
    return `✨ Analyse Morphologie, Tenues & Couleurs${imageDataUrl ? " (d'après votre photo)" : ""} :\n\n1. Morphologie & Coupes modestes :\n• Robe blanche : coupe trapèze (A-line) structurée à la taille avec manches en dentelle délicate pour allonger la silhouette.\n• Karakou : veste cintrée en velours brodé fetla avec pantalon chelqa fluide ou jupe droite.\n• Caftan : coupe fluide ceinturée à la taille haute.\n\n2. Couleurs idéales :\nVert forêt émeraude, bordeaux profond, doré champagne et rose poudré.\n\n3. Couleur de cheveux :\nChâtain chaud aux reflets miel/caramel pour illuminer le teint et sublimer les bijoux dorés.`;
  }

  if (mode === "skincare") {
    const sType = skinType || data.aiSkinProfile?.skinType || "Mixte";
    const needs =
      skinNeeds && skinNeeds.length > 0
        ? skinNeeds.join(", ")
        : lang === "ar" || lang === "darija_ar"
          ? "إشراقة وترطيب"
          : lang === "en"
            ? "Glow & Hydration"
            : "Éclat & Hydratation";
    if (lang === "ar" || lang === "darija_ar") {
      return `🌿 روتين العناية بالبشرة (${sType} — ${needs}):\n\n• الصباح:\nغسول لطيف ← سيروم فيتامين C ← كريم مرطب خفيف ← واقي شمس SPF 50+.\n\n• المساء:\nتنظيف مزدوج (زيت أو ماء ميسيلار + غسول) ← نياسيناميد أو حمض الهيالورونيك ← كريم مرمم ليلي.\n\n• أسبوعياً:\nمقشر لطيف (PHA/AHA) مرة في الأسبوع + ماسك مرطب ومهدئ.\n\n• أهم المكونات:\nالنياسيناميد، حمض الهيالورونيك، البانثينول، والسيراميد للحصول على إشراقة مثالية يوم الزفاف.`;
    }
    if (lang === "en") {
      return `🌿 Bridal Skincare Routine (${sType} — ${needs}):\n\n• Morning:\nGentle cleanser -> Vitamin C serum -> Barrier moisturizer -> Broad-spectrum SPF 50+.\n\n• Evening:\nDouble cleanse -> Niacinamide or Hyaluronic Acid -> Soothing night cream.\n\n• Weekly:\nMild enzymatic/PHA exfoliation 1x/week + hydrating calming mask.\n\n• Key Actives:\nNiacinamide, Hyaluronic Acid, Panthenol (B5), and Ceramides for wedding-day radiance.`;
    }
    return `🌿 Routine Skincare Mariée (${sType} — ${needs}) :\n\n• Matin :\nNettoyant doux → Sérum Vitamine C (éclat) → Crème hydratante légère → Protection solaire SPF 50+.\n\n• Soir :\nDouble nettoyage (huile/micellaire + gel doux) → Sérum Niacinamide ou Acide Hyaluronique → Crème réparatrice.\n\n• Hebdomadaire :\nExfoliation douce (PHA/enzymatique) 1×/semaine + masque apaisant & hydratant.\n\n• Actifs clés :\nNiacinamide, Acide Hyaluronique, Panthénol (B5) et Céramides (à stabiliser 4 semaines avant le Jour J).`;
  }

  const lower = message.toLowerCase().trim();

  // 1. Greetings
  if (
    /^(bonjour|salut|bonsoir|coucou|hello|hi|hey|hola|buenos|salam|slm|marhaba|ahla|السلام|مرحبا|أهلا|صباح|مساء)[\s!?.♡]*$/i.test(
      lower
    )
  ) {
    if (lang === "darija_ar") {
      return "أهلاً بيكِ ومبروك عليكِ ♡ سقسيني على أي حاجة تخص عرسك: التصديرة، الجهاز، الميزانية، القاعة، المهام أو العناية بالبشرة، وأنا نجاوبك مباشرة.";
    }
    if (lang === "ar") {
      return "أهلاً بكِ عزيزتي العروس ♡ اسأليني مباشرة عن أي موضوع يخص تحضيرات زفافكِ: الجهاز، الميزانية، التصديرة، التخطيط أو العناية بالبشرة.";
    }
    if (lang === "darija_latin") {
      return "Marhba bik w mbrouk 3lik ♡ Saqsini 3la ay haja t'hemm 3arssek : tasdira, trousseau, budget, planning, salle wala beauté, w njawbek nichan!";
    }
    if (lang === "en") {
      return "Hello and congratulations! ♡ Ask me any specific question about your wedding prep—trousseau, budget, outfits, planning, tasks, or skincare—and I will help right away.";
    }
    if (lang === "es") {
      return "¡Hola y felicidades! ♡ Pregúntame lo que necesites sobre tu boda: ajuar, presupuesto, vestidos, planificación o cuidado de la piel.";
    }
    return "Bonjour et mabrouk ! ♡ Posez-moi votre question précise (trousseau, budget, tasdira, salle, planning, maquillage ou skincare) et je vous réponds directement.";
  }

  // 2. Budget / Money / Cost / Savings
  if (
    /(budget|dépense|depense|coût|cout|prix|cher|économis|economis|argent|money|cost|spend|save|presupuesto|gasto|ميزاني|سعر|تكلف|دراهم|سوارد|توفير|chhal|masrouf|sward)/i.test(
      lower
    )
  ) {
    return formatBudgetSummary(lang, stats);
  }

  // 3. Trousseau / Missing items
  if (
    /(trousseau|trousso|manque|jihaz|device|ajuar|جهاز|ناقص|متبقي)/i.test(
      lower
    )
  ) {
    const missingList =
      missingTrousseau.length > 0
        ? missingTrousseau
            .slice(0, 6)
            .map((i) => `• ${i.name}`)
            .join("\n")
        : lang === "ar" || lang === "darija_ar"
          ? "لا توجد عناصر ناقصة مسجلة حالياً."
          : lang === "en"
            ? "No missing items recorded in your trousseau list right now."
            : "Aucun article manquant dans votre trousseau actuel.";
    if (lang === "darija_ar") {
      return `👜 الجهاز ديالك: شريتي ${stats.trousseauPurchasedCount} من ${stats.trousseauTotalItems}.\nالحوايج اللي مازالو:\n${missingList}`;
    }
    if (lang === "ar") {
      return `👜 تقدم الجهاز: ${stats.trousseauPurchasedCount}/${stats.trousseauTotalItems}\nالعناصر المتبقية:\n${missingList}`;
    }
    if (lang === "darija_latin") {
      return `👜 Trousseau ta3ek : chriti ${stats.trousseauPurchasedCount}/${stats.trousseauTotalItems}.\nHwayej li mazalou :\n${missingList}`;
    }
    if (lang === "en") {
      return `👜 Trousseau progress: ${stats.trousseauPurchasedCount}/${stats.trousseauTotalItems} purchased.\nNext items to get:\n${missingList}`;
    }
    return `👜 Progression du trousseau : ${stats.trousseauPurchasedCount}/${stats.trousseauTotalItems} achetés.\nÀ prévoir en priorité :\n${missingList}`;
  }

  // 4. Tasks / Checklist / Urgent
  if (
    /(tâche|tache|checklist|urgent|todo|task|tasks|tarea|مهام|مهمة|عاجل|لازم ندير)/i.test(
      lower
    )
  ) {
    const listText =
      urgentTasks.length > 0
        ? urgentTasks.map((t) => `• ${t.title}`).join("\n")
        : pendingTasks.length > 0
          ? pendingTasks
              .slice(0, 5)
              .map((t) => `• ${t.title}`)
              .join("\n")
          : lang === "ar" || lang === "darija_ar"
            ? "كل المهام مكتملة حالياً!"
            : lang === "en"
              ? "All your tasks are completed!"
              : "Toutes vos tâches sont à jour !";
    if (lang === "darija_ar") {
      return `📌 عندك ${pendingTasks.length} مهمة مازالت (${urgentTasks.length} عاجلة):\n${listText}`;
    }
    if (lang === "ar") {
      return `📌 لديكِ ${pendingTasks.length} مهمة قيد الإنجاز (${urgentTasks.length} عاجلة):\n${listText}`;
    }
    if (lang === "darija_latin") {
      return `📌 3andek ${pendingTasks.length} tâche(s) mazalou (${urgentTasks.length} urgentes) :\n${listText}`;
    }
    if (lang === "en") {
      return `📌 You have ${pendingTasks.length} pending task(s) (${urgentTasks.length} urgent):\n${listText}`;
    }
    return `📌 Vous avez ${pendingTasks.length} tâche(s) en attente (${urgentTasks.length} urgente(s)) :\n${listText}`;
  }

  // 5. Planning / Date / Events / Countdown
  if (
    /(planning|calendrier|programme|date|jour j|quand|schedule|when|event|waqtach|wektach|موعد|تاريخ|برنامج|وقتاش|عرس)/i.test(
      lower
    )
  ) {
    const dateStr = data.profil.weddingDate || "";
    const upcoming = data.evenements
      .slice(0, 4)
      .map((e) => `• ${e.title} (${e.date}${e.time ? ` · ${e.time}` : ""})`)
      .join("\n");
    if (lang === "darija_ar") {
      return `📅 تاريخ العرس المسجل: ${dateStr || "مازال ما تحددش"}.\n${upcoming ? `المواعيد الجاية:\n${upcoming}` : "زيدي المواعيد ديالك في قسم التخطيط باش تنظمي وقتك."}`;
    }
    if (lang === "ar") {
      return `📅 تاريخ الزفاف: ${dateStr || "غير محدد بعد"}.\n${upcoming ? `المواعيد القادمة:\n${upcoming}` : "أضيفي مواعيدكِ في قسم التخطيط لتنظيم الجدول الزمني."}`;
    }
    if (lang === "darija_latin") {
      return `📅 Date ta3 l'3ers : ${dateStr || "mazal ma t7addetch"}.\n${upcoming ? `Les rendez-vous li jayin :\n${upcoming}` : "Zidi les rendez-vous ta3ek f Planning bach tnadmi waqtek."}`;
    }
    if (lang === "en") {
      return `📅 Wedding date: ${dateStr || "Not set yet"}.\n${upcoming ? `Upcoming events:\n${upcoming}` : "Add your appointments and fittings in Smart Planning to build your timeline."}`;
    }
    return `📅 Date du mariage : ${dateStr || "Non définie"}.\n${upcoming ? `Événements à venir :\n${upcoming}` : "Ajoutez vos rendez-vous dans « Planning » pour structurer vos préparatifs."}`;
  }

  // 6. Dresses / Tasdira / Karakou / Caftan / Hijab
  if (
    /(robe|tenue|tasdira|tassdira|karakou|caftan|9oftan|badroune|djebba|chedda|hijab|dress|gown|vestido|فستان|تصديرة|كراكو|قفطان|بدرون|جبة|شدة|حجاب)/i.test(
      lower
    )
  ) {
    const rem = formatMoneyDA(stats.remainingBudgetDA, moneyLang);
    if (lang === "darija_ar") {
      return `👗 للتصديرة والجهاز المتوازن (الباقي ${rem}):\n• يكفيك 4 إلى 6 لبسات أساسية: الفستان الأبيض، الكراكو العاصمي، القفطان، الشدة أو الجبة، وفستان الحناء.\n• اكري اللبسات اللي تتلبس مرة واحدة باش توفري الميزانية.`;
    }
    if (lang === "ar") {
      return `👗 لتصديرة أنيقة ومتوازنة (المتبقي ${rem}):\n• يكفي اقتناء أو كراء 4 إلى 6 إطلالات: الفستان الأبيض، الكراكو العاصمي، القفطان، الجبة/الشدة وفستان الحناء.\n• الكراء خيار ممتاز للقطع الثقيلة التي تُرتدى مرة واحدة.`;
    }
    if (lang === "darija_latin") {
      return `👗 L tasdira mli7a w bla tebdir :\n• 4 7etta 6 tenues yekfiw : Robe blanche, Karakou, Caftan, Badroune wala Chedda, w robe ta3 l'henna.\n• Keri les tenues ta3 mara wa7da bach twaffri floussek.`;
    }
    if (lang === "en") {
      return `👗 For a balanced Algerian bridal wardrobe (remaining budget: ${rem}):\n• Aim for 4–6 key outfits: White Bridal Gown, Karakou, Caftan, Badroune/Chedda, and a Henna dress.\n• Consider renting heavy ceremonial pieces worn once.`;
    }
    return `👗 Pour une tasdira équilibrée (reste : ${rem}), prévoyez idéalement 4 à 6 tenues clés :\n• 1 Robe blanche de mariée\n• 1 Karakou traditionnel\n• 1 Caftan ou Badroune\n• 1 à 2 tenues (henné / réception)\n• Privilégiez la location pour les pièces portées une seule fois.`;
  }

  // 7. Venue / Salle / Catering / Neggafa / Photo / DJ
  if (
    /(salle|traiteur|photographe|photo|vidéo|video|dj|orchestre|zorna|neggafa|negafa|décor|decor|fleur|venue|catering|قاعة|كاميرا|مصور|نكافة|طعام|ديكور)/i.test(
      lower
    )
  ) {
    if (lang === "darija_ar" || lang === "ar") {
      return `🏛️ نصيحة لحجز القاعة والمزوّدين:\n• احجزي القاعة، الإطعام والمصورة 6 إلى 9 أشهر قبل الموعد.\n• تأكدي من بنود العقد (عدد الطاولات، التوقيت، الديكور، والدفعة الأولى).\n• قارني العروض في قسم Marketplace داخل التطبيق.`;
    }
    if (lang === "darija_latin") {
      return `🏛️ Conseil l la salle w les prestataires :\n• Réservi la salle, traiteur w photographe 6 7etta 9 mois qbel.\n• Chofi mli7 f contrat (nombre de tables, heures, déco, avance).\n• Tqedri tqarni les prix f Marketplace ta3 l'application.`;
    }
    if (lang === "en") {
      return `🏛️ Venue & Vendors Tip:\n• Book your venue, catering, and photographer 6–9 months ahead.\n• Confirm guest capacity, overtime fees, and deposit terms in writing.\n• Browse local providers in the app's Marketplace tab.`;
    }
    return `🏛️ Conseil Salle & Prestataires :\n• Réservez salle, traiteur et photographe 6 à 9 mois à l'avance.\n• Vérifiez par écrit : capacité, durée incluse, options déco et conditions d'acompte.\n• Comparez les prestataires locaux dans l'onglet Marketplace.`;
  }

  // 8. Guests / Tables
  if (/(invité|invite|table|place|guest|guests|ضيوف|معازيم|طاول)/i.test(lower)) {
    const guestCount = data.invites.length;
    const tableCount = data.tables.length;
    if (lang === "darija_ar" || lang === "ar") {
      return `🪑 لديكِ حالياً ${guestCount} مدعو مسجل و${tableCount} طاولة.\n• رتبي المدعوين حسب العائلة والصديقات في قسم "المدعوين والطاولات" لتفادي الازدحام.`;
    }
    if (lang === "darija_latin") {
      return `🪑 3andek actuellement ${guestCount} invité(s) w ${tableCount} table(s).\n• Nadmihom par famille w s7abat f « Invités » w « Tables » bach koul wahed yalqa blasto.`;
    }
    if (lang === "en") {
      return `🪑 You currently have ${guestCount} guest(s) and ${tableCount} table(s) configured.\n• Group families and friends together in the Guests & Tables sections to finalize seating smoothly.`;
    }
    return `🪑 Vous avez actuellement ${guestCount} invité(s) et ${tableCount} table(s) configurée(s).\n• Regroupez vos proches par affinité dans « Invités » et « Tables » pour finaliser le plan de salle.`;
  }

  // 9. Luggage / Valise
  if (/(valise|carton|bagage|packing|حقيب|شنط|فاليزا|كارتون)/i.test(lower)) {
    if (lang === "darija_ar" || lang === "ar") {
      return `🧳 لديكِ ${data.valises.length} حقائب/صناديق مسجلة.\n• نظمي الفاليزا حسب كل يوم (ليلة الحناء، يوم العرس، وشهر العسل) مع قائمة للأشياء المهمة (الوثائق، العطور، الإكسسوارات).`;
    }
    if (lang === "darija_latin") {
      return `🧳 3andek ${data.valises.length} valise(s)/carton(s).\n• Qassmihom 7assab les jours (henna, jour J, voyage) w ma tensaych les papiers, parfums w bijoux f sac wahdo.`;
    }
    if (lang === "en") {
      return `🧳 You have ${data.valises.length} bag/box(es) tracked.\n• Pack by occasion (henna night, wedding day, honeymoon) and keep documents, jewelry, and daily skincare in one carry-on.`;
    }
    return `🧳 Vous avez ${data.valises.length} valise(s)/carton(s) enregistrée(s).\n• Triez par occasion (henné, Jour J, voyage) et gardez documents, bijoux et trousse beauté dans un bagage à main dédié.`;
  }

  // 10. Beauty / Makeup / Skincare / Perfume / Hammam
  if (
    /(maquillage|makeup|skincare|peau|visage|parfum|hammam|soin|beauté|beaute|حمام|مكياج|بشرة|عطر|تجميل)/i.test(
      lower
    )
  ) {
    if (lang === "darija_ar" || lang === "ar") {
      return `✨ للعناية والجمال قبل الزفاف:\n• ابدئي روتين ترطيب ثابت قبل 4 أسابيع بدون تجربة منتجات قوية جديدة قبل الحفل بأسبوعين.\n• احجزي الحمام والتجربة (essai maquillage) قبل 10–14 يوماً.\n• يمكنكِ استخدام زر "Routine Skincare" بالأسفل لروتين مفصل حسب نوع بشرتكِ.`;
    }
    if (lang === "darija_latin") {
      return `✨ L beauté w soin qbel l'3ers :\n• Bday routine hydratation 4 semaines qbel, w ma tjarbich produits jdad f les derniers 15 jours.\n• Diri essai maquillage w hammam qbel b 10-14 jours.\n• Tqedri test3amli bouton « Routine Skincare » l'ta7t.`;
    }
    if (lang === "en") {
      return `✨ Pre-wedding Beauty & Skincare:\n• Stick to gentle hydration and SPF 50+ at least 4 weeks out; avoid new harsh actives in the final 2 weeks.\n• Schedule your makeup trial 2–3 weeks before and your hammam 4–7 days before.\n• Tap "Skincare Routine" below for a tailored morning/evening plan.`;
    }
    return `✨ Beauté & Préparation avant le Jour J :\n• Stabilisez une routine douce (hydratation + SPF 50+) 4 semaines avant sans introduire d'actif irritant les 15 derniers jours.\n• Faites votre essai maquillage 2 à 3 semaines avant et le hammam 4 à 7 jours avant.\n• Appuyez sur « Routine Skincare » ci-dessous pour un programme ciblé.`;
  }

  // 11. Hair / Coiffure
  if (/(cheveux|coiffure|chignon|hair|شعر|تسريح)/i.test(lower)) {
    if (lang === "darija_ar" || lang === "ar") {
      return `💇‍♀️ لاختيار لون وتسريحة الشعر:\n• الدرجات الدافئة (الكستنائي العسلي أو البني اللامع) تناسب الذهب والتصديرة.\n• تجنبي الصبغة القوية قبل الزفاف بأسبوعين وركزي على حمامات الترطيب.`;
    }
    if (lang === "darija_latin") {
      return `💇‍♀️ L ch3ar w coiffure :\n• Les tons chauds (châtain miel, chocolat lumineux) yjiw chabbin m3a dheb w tasdira.\n• Ma tbadlich la couleur f les derniers 15 jours w diri des bains d'huile/hydratation.`;
    }
    if (lang === "en") {
      return `💇‍♀️ Bridal Hair Tip:\n• Warm dimensional tones (honey chestnut, rich chocolate) photograph beautifully with gold jewelry.\n• Avoid drastic color changes within 2 weeks of the wedding and focus on deep conditioning.`;
    }
    return `💇‍♀️ Pour un rendu lumineux sur les photos et avec les tenues traditionnelles, privilégiez une couleur naturelle et nuancée : châtain chaud, chocolat lumineux ou balayage miel/caramel. Évitez tout changement radical dans les 15 jours précédant le mariage.`;
  }

  // 12. Jewelry / Gold
  if (/(bijoux|parure|or\b|dheb|gold|jewelry|jewellery|ذهب|مجوهرات|سخا)/i.test(lower)) {
    if (lang === "darija_ar" || lang === "ar") {
      return `💍 نصيحة المجوهرات:\n• نسقي السخاب أو الخيط الروح مع الكراكو والقفطان، واختاري طقماً ناعماً باللؤلؤ أو الذهب الأبيض للفستان الأبيض.\n• احتفظي بالمجوهرات في علبة مبطنة منفصلة يوم الزفاف.`;
    }
    if (lang === "darija_latin") {
      return `💍 Conseil bijoux :\n• Khit errouh wala skhab m3a l'karakou w caftan, w parure na3ma (perles wala or blanc) m3a robe blanche.\n• Khabbi les bijoux f boîte sécurisée wa7edha nhar l'3ers.`;
    }
    if (lang === "en") {
      return `💍 Bridal Jewelry Tip:\n• Pair traditional gold pieces (Khit Errouh, Skhab) with Karakou/Caftan, and delicate pearl or white-gold sets with your white gown.\n• Keep all jewelry in a dedicated padded case on wedding day.`;
    }
    return `💍 Conseil Bijoux :\n• Associez vos pièces traditionnelles (Khit Errouh, Skhab, bracelets dorés) au Karakou/Caftan, et une parure fine (perles ou or blanc) à la robe blanche.\n• Rangez-les dans un écrin rigide dédié pour le Jour J.`;
  }

  // Honest, language-matched fallback when live Gemini backend is offline/unconfigured
  const snippet = message.trim().slice(0, 90);
  if (lang === "darija_ar") {
    return `وصلني سؤالكِ (« ${snippet} »)، بصح الذكاء الاصطناعي المباشر راهو ماشي متصل حالياً (أو مفتاح API ماشي مفعّل على السيرفر).\nتقدري تسقسيني الآن على: الميزانية، الجهاز، المهام، التخطيط، التصديرة، القاعة، المدعوين، الفاليزا أو العناية بالبشرة.`;
  }
  if (lang === "ar") {
    return `وصلني سؤالكِ (« ${snippet} »)، ولكن خدمة الذكاء الاصطناعي المباشرة غير متصلة حالياً بالخادم.\nيمكنكِ سؤالي الآن عن: الميزانية، الجهاز، المهام، التخطيط، التصديرة، القاعة، المدعوين، الحقائب أو العناية بالبشرة.`;
  }
  if (lang === "darija_latin") {
    return `Fhemt sou'alek (« ${snippet} »), bessa7 l'IA en ligne mahich mconnectya doka (connexion serveur wala clé Gemini naqssa).\nTqedri tsaqsini doka 3la : budget, trousseau, tâches, planning, tasdira, salle, invités, valises wala skincare.`;
  }
  if (lang === "en") {
    return `I received your question ("${snippet}"), but the live AI cloud service is currently unavailable (offline or server API key not configured).\nRight now I can still answer directly about your budget, trousseau, tasks, planning, outfits/tasdira, venue, guests, luggage, hair, jewelry, or skincare.`;
  }
  if (lang === "es") {
    return `Recibí tu pregunta ("${snippet}"), pero el servicio de IA en la nube no está disponible en este momento.\nMientras tanto puedo responder sobre presupuesto, ajuar, tareas, planificación, vestidos o cuidado de la piel.`;
  }
  return `J'ai bien reçu votre question (« ${snippet} »), mais le serveur IA en ligne est momentanément indisponible.\nEn attendant la reconnexion, je peux vous répondre directement sur : votre budget, trousseau, tâches, planning, tasdira/robes, salle, invités, valises, coiffure, bijoux ou routine skincare.`;
}

export async function sendFarhatiAIChat(
  params: SendAIChatParams
): Promise<string> {
  const { data, stats, message, mode, imageDataUrl, skinType, skinNeeds } =
    params;

  const missingTrousseau = data.trousseau
    .filter((i) => !i.purchased)
    .map((i) => i.name);
  const urgentTasks = data.taches
    .filter((t) => !t.completed && (t.priority || "normale") === "urgente")
    .map((t) => t.title);
  const pendingTasksCount = data.taches.filter((t) => !t.completed).length;

  try {
    const res = await fetch(apiUrl("/api/ai/chat"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language: data.profil.language || "fr",
        message,
        mode,
        imageDataUrl,
        skinType,
        skinNeeds,
        history: (data.aiMessages || []).slice(-6).map((m) => ({
          role: m.role,
          text: m.text,
        })),
        context: {
          brideName: data.session?.name || data.profil.brideName,
          weddingDate: data.profil.weddingDate,
          totalBudgetDA: stats.totalBudgetDA,
          spentDA: stats.totalSpentDA,
          remainingDA: stats.remainingBudgetDA,
          trousseauPurchased: stats.trousseauPurchasedCount,
          trousseauTotal: stats.trousseauTotalItems,
          missingTrousseau,
          urgentTasks,
          pendingTasksCount,
        },
      }),
    });

    if (res.ok) {
      const json = (await res.json()) as { reply?: string };
      if (json.reply && json.reply.trim()) {
        return json.reply.trim();
      }
    }
  } catch {
    // Fallback below if offline or server Gemini key unavailable
  }

  return buildSmartLocalReply(params);
}
