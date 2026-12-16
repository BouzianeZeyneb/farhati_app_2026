import React, { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Check, ImagePlus, LoaderCircle, Plus, Sparkles } from "lucide-react";
import type { RouteScreenProps } from "../routes";
import { useFarhatiStore } from "../store/farhatiStore";

type Shade = { name: string; hex: string; reason: string };
type PaletteResult = {
  undertone: "warm" | "cool" | "neutral";
  depth: string;
  summary: string;
  categories: Array<{ category: string; shades: Shade[] }>;
};

const COPY = {
  fr: {
    subtitle: "Une palette personnalisée pour vos tenues et votre mise en beauté.",
    capture: "Prendre une photo", gallery: "Choisir depuis la galerie",
    photoNote: "Utilisez une lumière naturelle, sans filtre ni lunettes.",
    consent: "J’accepte l’envoi temporaire de cette photo à l’IA pour l’analyse. Elle n’est pas enregistrée par FARHATI.",
    analyze: "Découvrir ma palette", analyzing: "Analyse en cours…",
    title: "Votre palette beauté", undertone: "Sous-ton estimé",
    warm: "Chaud", cool: "Froid", neutral: "Neutre", depth: "Profondeur",
    save: "Ajouter la sélection à ma liste", chooseList: "Liste d’achats",
    select: "Sélectionner", saved: "Ajouté à votre liste.",
    none: "Sélectionnez au moins une nuance.", noLists: "Créez d’abord une liste dans Mon Espace pour enregistrer vos couleurs.",
    goLists: "Ouvrir Mon Espace", error: "L’analyse a échoué. Vérifiez votre connexion et réessayez.",
    invalid: "Choisissez une image JPG, PNG ou WebP de taille raisonnable.", advice: "Cette estimation dépend de la lumière et ne remplace pas un avis professionnel.",
    cameraDenied: "L’accès à la caméra est indisponible. Choisissez une photo depuis la galerie.",
  },
  ar: {
    subtitle: "لوحة ألوان مخصصة لملابسك وإطلالتك.",
    capture: "التقاط صورة", gallery: "اختيار صورة من المعرض",
    photoNote: "استخدمي إضاءة طبيعية دون فلاتر أو نظارات.",
    consent: "أوافق على إرسال الصورة مؤقتًا إلى الذكاء الاصطناعي للتحليل. لن تحتفظ FARHATI بها.",
    analyze: "اكتشفي لوحة ألوانك", analyzing: "جارٍ التحليل…",
    title: "لوحة جمالك", undertone: "الدرجة التحتية المقدرة",
    warm: "دافئ", cool: "بارد", neutral: "محايد", depth: "عمق اللون",
    save: "إضافة الألوان المحددة إلى قائمتي", chooseList: "قائمة المشتريات",
    select: "اختيار", saved: "تمت الإضافة إلى قائمتك.",
    none: "اختاري لونًا واحدًا على الأقل.", noLists: "أنشئي قائمة أولًا في مساحتي لحفظ الألوان.",
    goLists: "فتح مساحتي", error: "تعذر التحليل. تحققي من الاتصال وحاولي مجددًا.",
    invalid: "اختاري صورة JPG أو PNG أو WebP.", advice: "هذا تقدير يتأثر بالإضاءة ولا يغني عن رأي مختص.",
    cameraDenied: "الكاميرا غير متاحة. اختاري صورة من المعرض.",
  },
  en: {
    subtitle: "A personalized palette for your outfits and makeup.",
    capture: "Take a photo", gallery: "Choose from gallery",
    photoNote: "Use natural light without filters or glasses.",
    consent: "I agree to send this photo temporarily to AI for analysis. FARHATI does not save it.",
    analyze: "Discover my palette", analyzing: "Analyzing…",
    title: "Your beauty palette", undertone: "Estimated undertone",
    warm: "Warm", cool: "Cool", neutral: "Neutral", depth: "Depth",
    save: "Add selection to my list", chooseList: "Shopping list",
    select: "Select", saved: "Added to your list.",
    none: "Select at least one shade.", noLists: "Create a list in My Space first to save colors.",
    goLists: "Open My Space", error: "Analysis failed. Check your connection and try again.",
    invalid: "Choose a JPG, PNG, or WebP image.", advice: "This estimate depends on lighting and is not professional advice.",
    cameraDenied: "Camera access is unavailable. Choose an image from your gallery.",
  },
} as const;

async function prepareImage(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("invalid-image");
  const source = await new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("image-read")); };
    image.src = url;
  });
  const scale = Math.min(1, 1024 / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("image-read");
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return compressCanvas(canvas);
}

function compressCanvas(canvas: HTMLCanvasElement): string {
  let quality = 0.78;
  let output = canvas.toDataURL("image/jpeg", quality);
  while (output.length > 850_000 && quality > 0.42) {
    quality -= 0.08;
    output = canvas.toDataURL("image/jpeg", quality);
  }
  if (output.length > 850_000) throw new Error("image-too-large");
  return output;
}

export function PaletteBeauteScreen({ navigate }: RouteScreenProps) {
  const { data, addCustomListItem } = useFarhatiStore();
  const lang = data.profil.language || "fr";
  const t = COPY[lang];
  const isAr = lang === "ar";
  const galleryInput = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<PaletteResult | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [listId, setListId] = useState(data.customLists[0]?.id || "");
  const [notice, setNotice] = useState("");
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const shades = useMemo(() => result?.categories.flatMap((group) =>
    group.shades.map((shade) => ({ ...shade, category: group.category }))
  ) || [], [result]);

  useEffect(() => {
    if (videoRef.current && cameraStream) videoRef.current.srcObject = cameraStream;
    return () => cameraStream?.getTracks().forEach((track) => track.stop());
  }, [cameraStream]);

  const openCamera = async () => {
    setError("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("camera-unavailable");
      setCameraStream(await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false }));
    } catch {
      setError(t.cameraDenied);
    }
  };

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) { setError(t.cameraDenied); return; }
    const scale = Math.min(1, 1024 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) { setError(t.cameraDenied); return; }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    try {
      setPhoto(compressCanvas(canvas)); setResult(null); setSelected([]); setConsent(false); setError("");
      setCameraStream(null);
    } catch { setError(t.cameraDenied); }
  };

  const onFile = async (file?: File) => {
    if (!file) return;
    setError(""); setNotice(""); setResult(null); setSelected([]);
    try { setPhoto(await prepareImage(file)); setConsent(false); }
    catch { setPhoto(null); setError(t.invalid); }
  };

  const analyze = async () => {
    if (!photo || !consent || loading) return;
    setLoading(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/ai/beauty-palette", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: photo, language: lang }),
      });
      if (!response.ok) throw new Error("analysis");
      setResult(await response.json() as PaletteResult);
    } catch { setError(t.error); }
    finally { setLoading(false); }
  };

  const saveSelected = () => {
    if (!selected.length) { setNotice(t.none); return; }
    const list = data.customLists.find((item) => item.id === listId);
    if (!list) return;
    for (const key of selected) {
      const shade = shades.find((item) => `${item.name}-${item.hex}` === key);
      if (!shade) continue;
      const label = `${shade.category} · ${shade.name} (${shade.hex})`;
      if (!list.items.some((item) => item.label.toLowerCase() === label.toLowerCase())) {
        addCustomListItem(list.id, label);
      }
    }
    setNotice(t.saved); setSelected([]);
  };

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="space-y-4 pb-3">
      <section className="farhati-card rounded-3xl p-4 text-center">
        <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--farhati-blush-light)] text-[var(--farhati-blush-ink)]"><Sparkles className="h-5 w-5" /></div>
        <h2 className="font-display text-2xl font-semibold text-[var(--farhati-forest)]">Palette Beauté AI</h2>
        <p className="mt-1 text-xs text-[var(--farhati-ink-muted)]">{t.subtitle}</p>
      </section>

      <section className="farhati-card space-y-3 rounded-3xl p-4">
        <p className="text-center text-xs text-[var(--farhati-ink-muted)]">{t.photoNote}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => void openCamera()} className="farhati-btn-primary flex min-h-11 flex-1 items-center justify-center gap-2 text-xs"><Camera className="h-4 w-4" />{t.capture}</button>
          <button type="button" onClick={() => galleryInput.current?.click()} className="farhati-btn-secondary flex min-h-11 flex-1 items-center justify-center gap-2 text-xs"><ImagePlus className="h-4 w-4" />{t.gallery}</button>
        </div>
        <input ref={galleryInput} className="hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { void onFile(event.target.files?.[0]); event.target.value = ""; }} />
        {cameraStream && <div className="space-y-2"><video ref={videoRef} autoPlay playsInline className="max-h-64 w-full rounded-2xl bg-black object-contain" /><button type="button" onClick={takePhoto} className="farhati-btn-primary w-full text-xs">{t.capture}</button></div>}
        {photo && <img src={photo} alt="" className="mx-auto max-h-64 w-full rounded-2xl object-contain" />}
        {photo && <label className="flex cursor-pointer items-start gap-2 rounded-2xl border border-[var(--farhati-champagne-border)] bg-[var(--farhati-ivory-light)] p-3 text-start text-[11px] leading-relaxed"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 accent-[var(--farhati-forest)]" /><span>{t.consent}</span></label>}
        <button type="button" disabled={!photo || !consent || loading} onClick={() => void analyze()} className="farhati-btn-primary flex min-h-11 w-full items-center justify-center gap-2 text-sm disabled:cursor-not-allowed disabled:opacity-50">{loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}{loading ? t.analyzing : t.analyze}</button>
        {error && <p role="alert" className="text-center text-xs text-[#9B3D48]">{error === "invalid-image" ? t.invalid : error === "camera" ? t.cameraDenied : error}</p>}
      </section>

      {result && <>
        <section className="farhati-card space-y-3 rounded-3xl p-4">
          <h3 className="text-center font-display text-xl font-semibold text-[var(--farhati-forest)]">{t.title}</h3>
          <div className="rounded-2xl border border-[var(--farhati-champagne-border)] bg-[var(--farhati-blush-light)] p-3 text-center">
            <span className="text-xs">{t.undertone}</span>
            <div className="font-display text-2xl font-semibold text-[var(--farhati-blush-ink)]">{t[result.undertone]}</div>
            <div className="mt-1 text-xs">{t.depth} : {result.depth}</div>
          </div>
          <p className="text-center text-xs leading-relaxed text-[var(--farhati-ink-muted)]">{result.summary}</p>
          <p className="text-center text-[10px] text-[var(--farhati-ink-muted)]">{t.advice}</p>
        </section>
        {result.categories.map((group) => (
          <section key={group.category} className="farhati-card rounded-3xl p-4">
            <h3 className="mb-3 text-center font-display text-lg font-semibold text-[var(--farhati-forest)]">{group.category}</h3>
            <div className="grid grid-cols-2 gap-2">
              {group.shades.map((shade) => {
                const key = `${shade.name}-${shade.hex}`;
                const active = selected.includes(key);
                return <button key={key} type="button" aria-pressed={active} onClick={() => setSelected((prev) => active ? prev.filter((item) => item !== key) : [...prev, key])} className={`rounded-2xl border p-2 text-start transition ${active ? "border-[var(--farhati-forest)] bg-[var(--farhati-sage-light)]" : "border-[var(--farhati-champagne-border)] bg-[var(--farhati-ivory-light)]"}`}>
                  <span className="mb-2 flex h-9 items-center justify-between rounded-xl px-2 text-[10px] text-white shadow-sm" style={{ backgroundColor: shade.hex }}><span>{shade.hex}</span>{active && <Check className="h-4 w-4" />}</span>
                  <span className="block text-xs font-semibold">{shade.name}</span><span className="mt-0.5 block text-[10px] text-[var(--farhati-ink-muted)]">{shade.reason}</span>
                </button>;
              })}
            </div>
          </section>
        ))}
        <section className="farhati-card space-y-2 rounded-3xl p-4">
          {data.customLists.length ? <>
            <label className="block text-xs font-semibold text-[var(--farhati-forest)]">{t.chooseList}</label>
            <select value={listId} onChange={(event) => setListId(event.target.value)} className="min-h-10 w-full rounded-xl border border-[var(--farhati-champagne-border)] bg-[var(--farhati-ivory-light)] px-3 text-xs">{data.customLists.map((list) => <option key={list.id} value={list.id}>{list.title}</option>)}</select>
            <button type="button" onClick={saveSelected} className="farhati-btn-primary flex min-h-11 w-full items-center justify-center gap-2 text-xs"><Plus className="h-4 w-4" />{t.save}</button>
          </> : <><p className="text-center text-xs">{t.noLists}</p><button type="button" onClick={() => navigate("mon-espace")} className="farhati-btn-secondary w-full text-xs">{t.goLists}</button></>}
          {notice && <p role="status" className="text-center text-xs text-[var(--farhati-forest)]">{notice}</p>}
        </section>
      </>}
    </div>
  );
}
