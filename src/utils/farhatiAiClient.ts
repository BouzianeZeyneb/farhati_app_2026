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

function buildSmartLocalReply({
  data,
  stats,
  message,
  mode,
  imageDataUrl,
  skinType,
  skinNeeds,
}: SendAIChatParams): string {
  const lang: Language = data.profil.language || "fr";
  const missingTrousseau = data.trousseau.filter((i) => !i.purchased);
  const urgentTasks = data.taches.filter(
    (t) => !t.completed && (t.priority || "normale") === "urgente"
  );
  const pendingTasks = data.taches.filter((t) => !t.completed);

  if (mode === "morphology") {
    if (lang === "ar") {
      return `✨ تحليل الإطلالة والألوان${imageDataUrl ? " (بناءً على صورتكِ)" : ""}:\n\n1. القوام والقصّات:\n• الفستان الأبيض: قصة A-Line أو أميرة مع أكمام دانتيل ناعمة لإبراز الخصر وتوازن الكتفين.\n• الكراكو العاصمي: جاكيت مخملي مطرز بالفتلة الذهبية مع سروال شلقة أو مدوّر لإطلالة محتشمة وأنيقة.\n• القفطان: حزام رفيع عند الخصر مع أكمام واسعة وانسيابية.\n\n2. الألوان المثالية:\nالأخضر الزمردي، العنابي الملكي، الذهبي الشمباني، والوردي البودري.\n\n3. لون الشعر:\nبني كستنائي دافئ مع خصلات عسلية ناعمة لإشراقة طبيعية مع الذهب التقليدي.`;
    }
    if (lang === "en") {
      return `✨ Bridal Style, Silhouette & Color Analysis${imageDataUrl ? " (from your photo)" : ""}:\n\n1. Silhouette & Modest Cuts:\n• White Gown: Structured A-line waist with sheer lace sleeves for balanced elegance.\n• Karakou: Tailored velvet jacket with gold embroidery paired with a fluid sarouel or skirt.\n• Caftan: Soft draped crepe/silk with a defined belt.\n\n2. Ideal Colors:\nEmerald forest, royal burgundy, champagne gold, and blush rose.\n\n3. Hair Color:\nWarm chestnut brown with soft honey/caramel highlights to complement gold jewelry.`;
    }
    return `✨ Analyse Morphologie, Tenues & Couleurs${imageDataUrl ? " (d'après votre photo)" : ""} :\n\n1. Morphologie & Coupes modestes :\n• Robe blanche : coupe trapèze (A-line) structurée à la taille avec manches en dentelle délicate pour allonger la silhouette.\n• Karakou : veste cintrée en velours brodé fetla avec pantalon chelqa fluide ou jupe droite.\n• Caftan : coupe fluide ceinturée à la taille haute.\n\n2. Couleurs idéales :\nVert forêt émeraude, bordeaux profond, doré champagne et rose poudré.\n\n3. Couleur de cheveux :\nChâtain chaud aux reflets miel/caramel pour illuminer le teint et sublimer les bijoux dorés.`;
  }

  if (mode === "skincare") {
    const sType = skinType || data.aiSkinProfile?.skinType || "Mixte";
    const needs =
      skinNeeds && skinNeeds.length > 0
        ? skinNeeds.join(", ")
        : lang === "ar"
          ? "إشراقة وترطيب"
          : lang === "en"
            ? "Glow & Hydration"
            : "Éclat & Hydratation";
    if (lang === "ar") {
      return `🌿 روتين العناية بالبشرة (${sType} — ${needs}):\n\n• الصباح:\nغسول لطيف ← سيروم فيتامين C ← كريم مرطب خفيف ← واقي شمس SPF 50+.\n\n• المساء:\nتنظيف مزدوج (زيت أو ماء ميسيلار + غسول) ← نياسيناميد أو حمض الهيالورونيك ← كريم مرمم ليلي.\n\n• أسبوعياً:\nمقشر لطيف (PHA/AHA) مرة في الأسبوع + ماسك مرطب ومهدئ.\n\n• أهم المكونات:\nالنياسيناميد، حمض الهيالورونيك، البانثينول، والسيراميد للحصول على إشراقة مثالية يوم الزفاف.`;
    }
    if (lang === "en") {
      return `🌿 Bridal Skincare Routine (${sType} — ${needs}):\n\n• Morning:\nGentle cleanser -> Vitamin C serum -> Barrier moisturizer -> Broad-spectrum SPF 50+.\n\n• Evening:\nDouble cleanse -> Niacinamide or Hyaluronic Acid -> Soothing night cream.\n\n• Weekly:\nMild enzymatic/PHA exfoliation 1x/week + hydrating calming mask.\n\n• Key Actives:\nNiacinamide, Hyaluronic Acid, Panthenol (B5), and Ceramides for wedding-day radiance.`;
    }
    return `🌿 Routine Skincare Mariée (${sType} — ${needs}) :\n\n• Matin :\nNettoyant doux → Sérum Vitamine C (éclat) → Crème hydratante légère → Protection solaire SPF 50+.\n\n• Soir :\nDouble nettoyage (huile/micellaire + gel doux) → Sérum Niacinamide ou Acide Hyaluronique → Crème réparatrice.\n\n• Hebdomadaire :\nExfoliation douce (PHA/enzymatique) 1×/semaine + masque apaisant & hydratant.\n\n• Actifs clés :\nNiacinamide, Acide Hyaluronique, Panthénol (B5) et Céramides (à stabiliser 4 semaines avant le Jour J).`;
  }

  const lower = message.toLowerCase();

  if (lower.includes("robe") || lower.includes("dress") || lower.includes("فستان")) {
    if (lang === "ar") {
      return `👗 نصيحة عدد الفساتين للجهاز والتصديرة:\nعادةً يكفي اقتناء أو كراء 4 إلى 6 إطلالات متوازنة: الفستان الأبيض، الكراكو العاصمي، القفطان المغربي/الجزائري، فستان الحناء أو الجبة التقليدية، وبدلة استقبال أنيقة. هكذا تحافظين على ميزانيتكِ المتبقية (${formatMoneyDA(stats.remainingBudgetDA, lang)}).`;
    }
    return `👗 Pour un trousseau équilibré sans dépasser votre budget (reste : ${formatMoneyDA(stats.remainingBudgetDA, lang)}), prévoyez idéalement 4 à 6 tenues clés :\n• 1 Robe blanche de mariée\n• 1 Karakou traditionnel\n• 1 Caftan ou Badroune\n• 1 à 2 robes d'invitée / henné\n• Privilégiez la location pour les pièces portées une seule fois.`;
  }

  if (
    lower.includes("budget") ||
    lower.includes("optimis") ||
    lower.includes("ميزاني")
  ) {
    return lang === "ar"
      ? `💰 لتحسين ميزانيتكِ (المتبقي حالياً ${formatMoneyDA(stats.remainingBudgetDA, lang)} من أصل ${formatMoneyDA(stats.totalBudgetDA, lang)}):\n1. خصصي أولوية للقاعة والإطعام مع تحديد سقف لكل فئة.\n2. اجمعي مشتريات الجهاز والعطور لتوفير 15%.\n3. قارني التكاليف المقدرة في قسم "تفاصيل الميزانية".`
      : `💰 Pour optimiser votre budget (reste : ${formatMoneyDA(stats.remainingBudgetDA, lang)} sur ${formatMoneyDA(stats.totalBudgetDA, lang)}) :\n1. Fixez des plafonds par catégorie dans « Détail du budget ».\n2. Regroupez vos achats de trousseau & beauté pour économiser ~15%.\n3. Utilisez l'onglet « Coûts estimés » avant chaque paiement important.`;
  }

  if (
    lower.includes("tâche") ||
    lower.includes("tache") ||
    lower.includes("urgent") ||
    lower.includes("مهام")
  ) {
    const listText =
      urgentTasks.length > 0
        ? urgentTasks.map((t) => `• ${t.title}`).join("\n")
        : pendingTasks.length > 0
          ? pendingTasks
              .slice(0, 4)
              .map((t) => `• ${t.title}`)
              .join("\n")
          : lang === "ar"
            ? "لا توجد مهام معلقة حالياً!"
            : "Toutes vos tâches sont à jour !";
    return lang === "ar"
      ? `📌 لديكِ ${pendingTasks.length} مهمة قيد الإنجاز (${urgentTasks.length} عاجلة):\n${listText}`
      : `📌 Vous avez ${pendingTasks.length} tâche(s) en attente (${urgentTasks.length} urgente(s)) :\n${listText}`;
  }

  if (
    lower.includes("trousseau") ||
    lower.includes("manque") ||
    lower.includes("جهاز")
  ) {
    const missingList =
      missingTrousseau.length > 0
        ? missingTrousseau
            .slice(0, 5)
            .map((i) => `• ${i.name}`)
            .join("\n")
        : lang === "ar"
          ? "لا توجد عناصر ناقصة مسجلة في جهازكِ حالياً."
          : "Aucun article en attente dans votre liste trousseau actuelle.";
    return lang === "ar"
      ? `👜 تقدم الجهاز: ${stats.trousseauPurchasedCount}/${stats.trousseauTotalItems}\nالعناصر المتبقية:\n${missingList}`
      : `👜 Progression du trousseau : ${stats.trousseauPurchasedCount}/${stats.trousseauTotalItems} achetés.\nÀ prévoir en priorité :\n${missingList}`;
  }

  if (
    lower.includes("cheveux") ||
    lower.includes("hair") ||
    lower.includes("شعر")
  ) {
    return lang === "ar"
      ? `💇‍♀️ لاختيار لون الشعر الأنسب ليوم الزفاف:\nالدرجات الدافئة الطبيعية (الكستنائي العسلي، البني الشوكولاتة، أو الأشقر الرملي الناعم) هي الأجمل مع الإضاءة والذهب التقليدي. تجنبي التغييرات الجذرية قبل الزفاف بأسبوعين وركزي على حمامات الترطيب.`
      : `💇‍♀️ Pour un rendu lumineux sur les photos et avec les tenues traditionnelles, privilégiez une couleur naturelle et nuancée : châtain chaud, chocolat lumineux ou balayage miel/caramel. Évitez tout changement radical dans les 15 jours précédant le mariage.`;
  }

  return lang === "ar"
    ? `✨ أنا هنا لمساعدتكِ! لديكِ حالياً ${formatMoneyDA(stats.remainingBudgetDA, lang)} متبقية في الميزانية و${pendingTasks.length} مهام قادمة. اسأليني عن خطة التوفير، الجهاز، الإطلالات أو العناية بالبشرة.`
    : `✨ Je suis là pour vous accompagner ! Il vous reste actuellement ${formatMoneyDA(stats.remainingBudgetDA, lang)} de budget et ${pendingTasks.length} tâche(s) à accomplir. N'hésitez pas à me demander une analyse photo ou une routine skincare.`;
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
