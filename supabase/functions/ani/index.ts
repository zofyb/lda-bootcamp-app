// LIVEdream · KI-Animationen (Generator mit Sekunden-Credits)
//
// Ablauf eines Auftrags (alles über fal.ai, jeder Schritt meldet sich per Webhook zurück):
//   Konzept (Sprach-KI schreibt Bild- und Bewegungs-Prompts) → Endbild → Startbild
//   → Animation (Kling, Start- + Endbild, Greenscreen) → Freistellen (VEED Green Screen) → Vorschau
//   Nach "Akzeptieren": doppelte Bildrate (RIFE) → Freistellen → fertig (WebM mit Transparenz + MP4 auf Grün)
// Bezahlen: Stripe Checkout, Stripe meldet die Zahlung per Webhook, dann wird das Guthaben gutgeschrieben.
//
// Geheimnisse (Supabase > Edge Functions > Secrets):
//   FAL_KEY                 Pflicht. API-Schlüssel von fal.ai
//   ANI_HOOK_SECRET         Pflicht. Beliebige lange Zufallszeichenfolge (sichert die fal-Webhooks ab)
//   STRIPE_SECRET_KEY       für Credits-Kauf (sk_test_… zum Testen, später sk_live_…)
//   STRIPE_WEBHOOK_SECRET   whsec_… vom Stripe-Webhook auf  …/functions/v1/ani?hook=stripe
//   STRIPE_TAX_RATE         optional: txr_… (19 % MwSt, "inklusive"), damit die Rechnung die MwSt ausweist
//   APP_URL                 optional, Standard https://lda-bootcamp.netlify.app
//   ANI_ORIGINS             optional: weitere erlaubte Rücksprung-Adressen, mit Komma (z. B. die Agentur-Webseite)
//   ANI_LLM, ANI_IMG, ANI_EDIT, ANI_VIDEO, ANI_KEY, ANI_RIFE   optional: andere fal-Modelle
// SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY stellt Supabase selbst bereit.
// Wichtig: In den Einstellungen der Funktion "Verify JWT" AUSschalten (fal und Stripe schicken kein Supabase-Login;
// Nutzer werden hier im Code selbst geprüft).

import { createClient } from "npm:@supabase/supabase-js@2";

const env = (k: string, d = "") => Deno.env.get(k) ?? d;
const SB = env("SUPABASE_URL");
const db = createClient(SB, env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
const FAL = env("FAL_KEY");
const HOOK_SECRET = env("ANI_HOOK_SECRET");
const APP = env("APP_URL", "https://lda-bootcamp.netlify.app").replace(/\/$/, "");
const SELF = `${SB}/functions/v1/ani`;
const BUCKET = "ki-animationen";
const M = {
  llm: env("ANI_LLM", "google/gemini-2.5-flash"),
  img: env("ANI_IMG", "fal-ai/nano-banana-pro"),
  edit: env("ANI_EDIT", "fal-ai/nano-banana-pro/edit"),
  video: env("ANI_VIDEO", "fal-ai/kling-video/v2.5-turbo/pro/image-to-video"),
  key: env("ANI_KEY", "veed/video-background-removal/green-screen"),
  rife: env("ANI_RIFE", "fal-ai/rife/video"),
};
const ARTS: Record<string, string> = {
  match: "Match booster overlay for a TikTok LIVE battle (e.g. x2 / x3 / x5 multiplier emblem)",
  logo: "Logo or team name reveal",
  danke: "Thank-you / gift / follow celebration overlay",
  loop: "Seamless looping overlay (the end pose equals the start pose)",
  frei: "Free idea",
};

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "content-type": "application/json" } });
const bg = (p: Promise<unknown>) => {
  const er = (globalThis as any).EdgeRuntime;
  if (er?.waitUntil) er.waitUntil(p.catch((e) => console.error(e))); else p.catch((e) => console.error(e));
};

// ---------- kleine Helfer ----------
async function hmacHex(secret: string, msg: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg));
  return [...new Uint8Array(s)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function balance(uid: string) {
  const { data } = await db.from("ani_ledger").select("delta").eq("uid", uid);
  return (data ?? []).reduce((s, r: any) => s + r.delta, 0);
}
async function isMember(email: string) {
  const { data } = await db.from("members").select("email,role").eq("email", email.toLowerCase()).maybeSingle();
  return data as { email: string; role: string } | null;
}
async function packs() {
  const { data } = await db.from("settings").select("value").eq("key", "ani_packs").maybeSingle();
  try { return JSON.parse(data?.value ?? "[]") as { id: string; sec: number; m: number; n: number | null }[]; } catch { return []; }
}
async function single(): Promise<Record<string, number>> {
  const { data } = await db.from("settings").select("value").eq("key", "ani_single").maybeSingle();
  try { return JSON.parse(data?.value ?? "{}"); } catch { return {}; }
}
const token = () => [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join("");
async function upd(id: string, patch: Record<string, unknown>) {
  const { error } = await db.from("ani_jobs").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
}
async function getJob(id: string) {
  const { data, error } = await db.from("ani_jobs").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as any;
}

// Datei von fal in unseren Speicher kopieren (fal-Links sind nicht dauerhaft)
async function keep(url: string, path: string, type: string) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Download fehlgeschlagen (${r.status})`);
  const body = new Uint8Array(await r.arrayBuffer());
  const up = await fetch(`${SB}/storage/v1/object/${BUCKET}/${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env("SUPABASE_SERVICE_ROLE_KEY")}`, "content-type": type, "x-upsert": "true" },
    body,
  });
  if (!up.ok) throw new Error(`Speichern fehlgeschlagen: ${await up.text()}`);
  return `${SB}/storage/v1/object/public/${BUCKET}/${path}`;
}

// ---------- fal.ai ----------
async function falRun(model: string, input: unknown) {
  const r = await fetch(`https://fal.run/${model}`, {
    method: "POST", headers: { Authorization: `Key ${FAL}`, "content-type": "application/json" }, body: JSON.stringify(input),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`fal ${model}: ${r.status} ${t.slice(0, 300)}`);
  return JSON.parse(t);
}
async function falQueue(job: any, step: string, model: string, input: unknown) {
  const sig = await hmacHex(HOOK_SECRET, `${job.id}.${step}.${job.attempt}`);
  const hook = `${SELF}?hook=fal&job=${job.id}&step=${step}&att=${job.attempt}&sig=${sig}`;
  const r = await fetch(`https://queue.fal.run/${model}?fal_webhook=${encodeURIComponent(hook)}`, {
    method: "POST", headers: { Authorization: `Key ${FAL}`, "content-type": "application/json" }, body: JSON.stringify(input),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`fal ${model}: ${r.status} ${t.slice(0, 300)}`);
  const { request_id } = JSON.parse(t);
  await upd(job.id, { fal_req: request_id });
  return request_id;
}

// ---------- Konzept ----------
const SYSTEM = `You are the art director of LIVEdream, a TikTok LIVE agency. You turn a creator's wish into prompts for
(1) an image model that draws the END frame, (2) an image model that edits that END frame into the START frame,
(3) Kling image-to-video, which animates START -> END.
The result is a premium 3D overlay that will be keyed out of a green screen, so these rules are absolute:
- Background: perfectly flat, uniform pure chroma green (#00FF00), no gradient, no floor, no shadow, no vignette.
- The object itself contains no green at all and has crisp, solid edges. ONE single compact object, centered, filling about 80 % of the frame
  width (big and dominant, never a small object in a big empty frame), fully inside the frame with a small margin. Nothing else in the frame:
  no second copy, no floating or blurred extra elements, no background objects.
- Multiplier lettering for TikTok matches (x2, x3, x5, x10 ...) means "times 2": render the x as a MULTIPLICATION SIGN "×"
  (a symmetric diagonal cross of two equal bars, like on a calculator, NOT a serif/script letter x). Size: exactly like a lowercase x
  set in the same font size as the number, i.e. about 55-60 % of the number's height, same stroke weight and material as the number.
  Position: raised so its center sits at the vertical middle of the number (not on the baseline), directly left of the number.
  The "×N" is the hero: together "×" and number span about 40 % of the full image width (measured on the whole 9:16 screen,
  not on the shield), the number about 30 % of the image height.
  Never a big capital X.
- Lettering size (always, measured on the whole image, not on any shield/frame): a single short word or name spans about 60-70 %
  of the image width; numbers/multipliers see above. The emblem is built around the lettering, never the other way round.
- Safe margin (always, most important): the lettering keeps at least 15 % of the image width free on the left and on the right
  and never touches or gets cut by an edge. Long words or names get smaller (or two lines) instead of breaking this margin.
  The whole object stays inside the frame with at least 6 % margin on every side.
- Legibility (always): the hero number/lettering must contrast strongly with the surface behind it (e.g. polished gold on white
  marble or on dark red/purple/black enamel, never gold on gold), so it is readable instantly even small on a phone.
- NO particles, sparkles, glitter, dust, smoke, mist, haze, glow, light rays, lens flares, transparency, motion blur trails, fades.
  Everything that moves is solid. Effects that would leave a veil on the green are forbidden.
- If lettering is given, it must be spelled EXACTLY as given (same case, characters and spaces) and be clearly legible.
- Look: NEVER plain 3D lettering. The END frame is always a rich, ornate, layered EMBLEM composition like a luxury crest / game
  achievement badge: a central shield, medallion or frame; a crowning top piece (crown, wings, star, gem, mask... fitting the theme);
  symmetric side elements (columns, wings, flowers, weapons, ribbons, laurel...); a base piece (laurel, banner, plinth). The lettering or
  number sits in the center as the hero, big and 3D. Many fine details, 3-5 rich materials (polished gold, white marble with veins,
  red/purple enamel, velvet, crystal, chrome...), dramatic studio light on the object only, hyper-detailed, premium, symmetric.
  Translate the creator's theme into the emblem (e.g. lilies + Italian baroque -> marble shield, golden fleur-de-lis, lilies, columns, crown).
START frame: same camera and same materials, but a DRASTICALLY different initial state, so the animation shows a real, spectacular
transformation (like a closed lily bud that bursts open into the full emblem). Choose one: a single closed bud / egg / crystal / seed
in the same materials that will burst open into the final object; or the final object's parts folded tightly together into a small
compact shape. The start object is clearly smaller (about 35-50 % of the end size), centered, and must NOT already show the final
lettering or the final silhouette. Still a solid visible object on the green background, never an empty frame.
For loops: START frame equals END frame (write the same prompt) and the motion is a subtle, seamless cycle that returns to the pose.
Motion prompt for Kling: describe concrete, dynamic, satisfying solid motion from start to end (bursting open, unfolding, petals and
ornaments growing outward, the lettering rising out of the center, a confident scale-up with a small overshoot). Lettering and numbers must NEVER morph or
change shape: describe them as one solid finished piece that flies in / rises / slams into place in the second half, fully formed
(never rotating so far that a digit could be read as another digit). Constant, fast, punchy action from the first frame on, nothing
ever stands still; the camera may push in or orbit slightly. Repeat that the background stays flat pure green throughout.
Show prompt (second clip, 5 s, starts and ends on the finished END frame): the finished emblem shows off with big energetic SOLID
motion, e.g. it swings and tilts in 3D toward the camera and back, wings beat, the crown spins once, large solid petals / leaves /
ornament pieces burst outward and fly out of the frame, a bright reflection sweeps across the metal, a confident pulse/scale punch;
lettering stays fully formed and readable; it ends exactly in the END pose. Large solid flying pieces are allowed, fine dust is not.
Refuse (return {"refuse":"<short reason in German, informal du>"}) if the wish needs third-party brand logos or trademarks
(except the creator's own name/logo), real people, nudity, sexual content, gore, hate or anything illegal.
Answer ONLY with JSON: {"title":"<2-5 German words>","end_prompt":"...","start_prompt":"...","motion_prompt":"...","show_prompt":"..."}
Prompts in English.`;

async function concept(job: any) {
  const fb = (job.feedback ?? []) as any[];
  const parts = [
    `Kind: ${ARTS[job.art] ?? ARTS.frei}`,
    `Format: ${job.format}, length ${job.seconds} s`,
    job.schrift ? `Lettering (exact): "${job.schrift}"` : "Lettering: none",
    multi(job) ? `This is a TikTok match multiplier "×${multi(job)}". Apply the multiplier rules exactly: multiplication sign × (not a letter), as big as a lowercase x of the number's font size, raised to the vertical middle of the number; the number huge and high-contrast.` : "",
    `Wish of the creator (German): ${job.wish}`,
    job.ref_img ? "A reference image (logo/template) is supplied and will be passed to the image model; refer to it as 'the reference image'." : "",
  ];
  if (fb.length) {
    const last = fb[fb.length - 1];
    parts.push(`The creator rejected the previous version. Reasons: ${(last.reasons ?? []).join(", ") || "-"}. Comment (German): ${last.note || "-"}.`);
    if (job.concept) parts.push(`Previous concept (make a clearly different, better one that fixes the complaints): ${JSON.stringify(job.concept)}`);
  }
  const out = await falRun("fal-ai/any-llm", { model: M.llm, system_prompt: SYSTEM, prompt: parts.filter(Boolean).join("\n"), temperature: 0.8 });
  const txt = String(out.output ?? "");
  const m = txt.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("Konzept konnte nicht gelesen werden");
  return JSON.parse(m[0]);
}

// Bildprüfung: erkennt Geister-Kopien, unscharfe Zusatzteile, falsche Schrift, zu kleines Motiv
async function checkImage(url: string, job: any, kind: "end" | "start") {
  try {
    const out = await falRun("fal-ai/any-llm/vision", {
      model: M.llm, image_urls: [url], temperature: 0,
      prompt: `Quality check for a green-screen overlay (${kind} frame). ${kind === "end" && job.schrift ? `The lettering must read exactly "${job.schrift}".` : ""}
Fail if: any blurry, ghosted, duplicated or floating extra element; text misspelled or garbled; object cut off by the frame edge;
lettering closer than about 12 % of the image width to the left or right edge;
${kind === "start" ? "the image already shows a finished emblem, shield, frame or any lettering (the start frame must be a small compact object like a bud);" : ""}
${kind === "end" ? "object smaller than about 60 % of the frame width;" : ""} background not flat green; green inside the object.
Answer only JSON {"ok":true} or {"ok":false,"fix":"<short English instruction to fix it>"}.`,
    });
    const m = String(out.output ?? "").match(/\{[\s\S]*\}/);
    return m ? JSON.parse(m[0]) : { ok: true };
  } catch { return { ok: true }; }
}

// x2 / X3 / ×5 / x 10 im Schriftzug (oder bei Match-Booster im Wunsch) erkennen
function multi(job: any): string {
  const m = String(job.schrift ?? "").trim().match(/^[x×*]\s?(\d{1,3})$/i) ?? (job.art === "match" ? String(job.wish ?? "").match(/\b[x×]\s?(\d{1,3})\b/i) : null);
  return m ? m[1] : "";
}

const RULES = " Background: perfectly flat uniform pure chroma green #00FF00, no shadow, no floor. Object centered and fully inside the frame, no particles, no glow, no smoke, no green in the object.";

async function startPipeline(id: string) {
  let job = await getJob(id);
  try {
    await upd(id, { status: "konzept", progress: 5, error: null, start_img: null, end_img: null, raw_video: null, preview: null });
    const c = await concept(job);
    if (c.refuse) {
      if (job.attempt === 1 && !(job.feedback ?? []).length && !job.uid) {
        await upd(id, { status: "abgelehnt", error: `${c.refuse} Wir erstatten dir den Betrag in den nächsten Tagen.`, progress: 0 });
      } else if (job.attempt === 1 && !(job.feedback ?? []).length) {
        await db.from("ani_ledger").upsert({ uid: job.uid, email: job.email, delta: job.seconds, kind: "erstattung", ref: `refuse-${id}`, note: "Wunsch nicht umsetzbar" }, { onConflict: "ref", ignoreDuplicates: true });
        await upd(id, { status: "abgelehnt", error: String(c.refuse), progress: 0 });
      } else {
        await upd(id, { status: "fehler", error: String(c.refuse), tries_left: job.tries_left + 1 });
      }
      return;
    }
    await upd(id, { concept: c, status: "design", progress: 15 });
    job = await getJob(id);
    const input: any = { prompt: c.end_prompt + RULES, aspect_ratio: job.format, output_format: "png", resolution: "2K", num_images: 1 };
    if (job.ref_img) await falQueue(job, "end", M.edit, { ...input, image_urls: [job.ref_img] });
    else await falQueue(job, "end", M.img, input);
  } catch (e) {
    await upd(id, { status: "fehler", error: String((e as Error).message ?? e) });
  }
}

async function finalize(id: string) {
  const job = await getJob(id);
  try {
    await upd(id, { status: "finalisieren", progress: 10, error: null });
    await falQueue(job, "rife", M.rife, { video_url: job.raw_video, num_frames: 1, use_calculated_fps: true, use_scene_detection: false });
  } catch (e) {
    await upd(id, { status: "fehler", error: String((e as Error).message ?? e) });
  }
}

// Ein fal-Schritt ist fertig → nächsten starten
async function onFal(url: URL, body: any) {
  const id = url.searchParams.get("job") ?? "", step = url.searchParams.get("step") ?? "", att = url.searchParams.get("att") ?? "";
  const sig = url.searchParams.get("sig") ?? "";
  if (!HOOK_SECRET || !same(sig, await hmacHex(HOOK_SECRET, `${id}.${step}.${att}`))) return json({ ok: false }, 401);
  const job = await getJob(id);
  if (!job || String(job.attempt) !== att || (job.fal_req && body.request_id && job.fal_req !== body.request_id)) return json({ ok: true, stale: true });
  if (body.status !== "OK") {
    const msg = typeof body.error === "string" ? body.error : JSON.stringify(body.payload ?? body.error ?? "Fehler").slice(0, 400);
    await upd(id, { status: "fehler", error: `${step}: ${msg}` });
    return json({ ok: true });
  }
  const p = body.payload ?? {};
  const dir = `${job.uid ?? "gast"}/${job.id}/${job.attempt}`;
  const c = job.concept ?? {};
  try {
    if (step === "end" || step === "start") {
      const url = p.images?.[0]?.url;
      const n = Number(c[`_${step}Checks`] ?? 0);
      if (n < 2) {
        const chk = await checkImage(url, job, step);
        if (!chk.ok) {
          const c2 = { ...c, [`_${step}Checks`]: n + 1 };
          await upd(id, { concept: c2 });
          const fix = ` Important: ${chk.fix ?? "fix the visual errors"}.`;
          if (step === "end") {
            const input: any = { prompt: c.end_prompt + RULES + fix, aspect_ratio: job.format, output_format: "png", resolution: "2K", num_images: 1 };
            if (job.ref_img) await falQueue(job, "end", M.edit, { ...input, image_urls: [job.ref_img] }); else await falQueue(job, "end", M.img, input);
          } else {
            await falQueue(job, "start", M.img, startInput(job, job.end_img, c, fix));
          }
          return json({ ok: true, recheck: true });
        }
      }
    }
    if (step === "end") {
      const end = await keep(p.images?.[0]?.url, `${dir}/ende.png`, "image/png");
      await upd(id, { end_img: end, progress: 28 });
      if (job.art === "loop") {
        await upd(id, { start_img: end, status: "animation", progress: 40 });
        await falQueue({ ...job }, "video", M.video, videoInput(job, end, end, c));
      } else {
        await falQueue(job, "start", M.img, startInput(job, end, c, ""));
      }
    } else if (step === "start") {
      const start = await keep(p.images?.[0]?.url, `${dir}/start.png`, "image/png");
      await upd(id, { start_img: start, status: "animation", progress: 40 });
      await falQueue(job, "video", M.video, videoInput(job, start, job.end_img, c));
    } else if (step === "video" && job.seconds === 10) {
      // 10 s = 5 s Verwandlung + 5 s Show-Teil (gleiche Kling-Kosten wie ein 10-s-Clip, aber viel mehr Bewegung)
      const a = await keep(p.video?.url, `${dir}/teil1.mp4`, "video/mp4");
      await upd(id, { raw_video: a, progress: 62 });
      await falQueue(job, "video2", M.video, showInput(job, c));
    } else if (step === "video2") {
      const b = await keep(p.video?.url, `${dir}/teil2.mp4`, "video/mp4");
      await upd(id, { progress: 78 });
      await falQueue(job, "merge", "fal-ai/ffmpeg-api/merge-videos", { video_urls: [job.raw_video, b] });
    } else if (step === "video" || step === "merge") {
      const raw = await keep(p.video?.url, `${dir}/gruen.mp4`, "video/mp4");
      await upd(id, { raw_video: raw, status: "freistellen", progress: 85 });
      await falQueue(job, "key", M.key, { video_url: raw, output_codec: "vp9", spill_suppression_strength: 0.8 });
    } else if (step === "key") {
      const v = Array.isArray(p.video) ? p.video[0] : p.video;
      const prev = await keep(v?.url, `${dir}/vorschau.webm`, "video/webm");
      await upd(id, { preview: prev, status: "vorschau", progress: 100, fal_req: null });
    } else if (step === "rife") {
      const mp4 = await keep(p.video?.url, `${dir}/final-gruen.mp4`, "video/mp4");
      await upd(id, { final_mp4: mp4, progress: 55 });
      await falQueue(job, "final", M.key, { video_url: mp4, output_codec: "vp9", spill_suppression_strength: 0.8 });
    } else if (step === "final") {
      const v = Array.isArray(p.video) ? p.video[0] : p.video;
      const webm = await keep(v?.url, `${dir}/final.webm`, "video/webm");
      await upd(id, { final_webm: webm, status: "fertig", progress: 100, fal_req: null });
    }
  } catch (e) {
    await upd(id, { status: "fehler", error: `${step}: ${String((e as Error).message ?? e)}` });
  }
  return json({ ok: true });
}
function startInput(job: any, _end: string, c: any, fix: string) {
  // eigenes Bild aus Text (nicht als Bearbeitung des Endbilds: die Bearbeitung gab im Test das Endbild unverändert zurück)
  return {
    prompt: `${c.start_prompt} It is a completely different, much smaller and compact object than a finished emblem: no lettering, no shield, no frame.${RULES}${fix}`,
    aspect_ratio: job.format, output_format: "png", resolution: "2K", num_images: 1,
  };
}
const NEG = "fine particles, dust, sparkles, glitter, smoke, mist, fog, glow, light rays, lens flare, fade, blur, background change, shadow on background, camera cut, morphing text, morphing numbers, changing digits, misspelled text, standing still, slow motion";
function showInput(job: any, c: any) {
  return {
    prompt: `${c.show_prompt || "The finished emblem swings toward the camera and back, solid ornament pieces burst outward and fly out of frame, a bright reflection sweeps across the metal, ending in the exact starting pose."} The background stays a perfectly flat pure chroma green the whole time. No fine particles, no smoke, no glow.`,
    negative_prompt: NEG, image_url: job.end_img, tail_image_url: job.end_img, duration: "5", cfg_scale: 0.6,
  };
}
function videoInput(job: any, start: string, end: string, c: any) {
  return {
    prompt: `${c.motion_prompt} The background stays a perfectly flat pure chroma green the whole time. No fine particles, no smoke, no glow.`,
    negative_prompt: NEG, image_url: start, tail_image_url: end, duration: "5", cfg_scale: 0.6,
  };
}

// ---------- Stripe ----------
function form(o: Record<string, string | number | undefined>) {
  return Object.entries(o).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join("&");
}
function backUrl(b: string | undefined) {
  const ok = [APP, ...env("ANI_ORIGINS").split(",").map((s) => s.trim()).filter(Boolean)];
  return b && ok.some((o) => b.startsWith(o)) ? b : `${APP}/generator.html`;
}
async function checkout(user: any, body: any) {
  const key = env("STRIPE_SECRET_KEY");
  if (!key) return json({ error: "Bezahlen ist noch nicht eingerichtet." }, 400);
  const pk = (await packs()).find((p) => p.id === body.pack);
  if (!pk) return json({ error: "Paket nicht gefunden." }, 400);
  const mem = await isMember(user.email);
  const cent = mem ? pk.m : pk.n;
  if (!cent) return json({ error: "Dieses Paket gibt es nur für Agentur-Creator." }, 400);
  const back = backUrl(body.back);
  const sep = back.includes("?") ? "&" : "?";
  const params: Record<string, string | number | undefined> = {
    mode: "payment", locale: "de", customer_email: user.email, client_reference_id: user.id,
    "metadata[uid]": user.id, "metadata[email]": user.email, "metadata[sec]": pk.sec,
    "line_items[0][quantity]": 1,
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": cent,
    "line_items[0][price_data][product_data][name]": `${pk.sec} Sekunden KI-Animation (Credits)`,
    "line_items[0][price_data][product_data][description]": "Guthaben für den LIVEdream Animations-Generator",
    "line_items[0][tax_rates][0]": env("STRIPE_TAX_RATE") || undefined,
    "invoice_creation[enabled]": "true",
    "payment_intent_data[metadata][uid]": user.id,
    success_url: `${back}${sep}kauf=ok`, cancel_url: `${back}${sep}kauf=abbruch`,
  };
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" }, body: form(params),
  });
  const s = await r.json();
  if (!r.ok) return json({ error: s.error?.message ?? "Stripe-Fehler" }, 400);
  return json({ url: s.url });
}
async function onStripe(req: Request) {
  const raw = await req.text();
  const head = req.headers.get("stripe-signature") ?? "";
  const parts = Object.fromEntries(head.split(",").map((x) => x.split("=") as [string, string]));
  const t = parts.t ?? "";
  const v1s = head.split(",").filter((x) => x.startsWith("v1=")).map((x) => x.slice(3));
  const mine = await hmacHex(env("STRIPE_WEBHOOK_SECRET"), `${t}.${raw}`);
  if (!t || !v1s.some((v) => same(v, mine)) || Math.abs(Date.now() / 1000 - Number(t)) > 600) return new Response("bad signature", { status: 400 });
  const ev = JSON.parse(raw);
  if (ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") {
    const s = ev.data.object;
    if (s.payment_status === "paid" && s.metadata?.job) {
      const j = await getJob(s.metadata.job);
      if (j && j.status === "bezahlung") {
        await upd(j.id, { email: (s.customer_details?.email ?? "").toLowerCase() || null, paid_cent: s.amount_total, status: "konzept" });
        bg(startPipeline(j.id));
      }
    } else if (s.payment_status === "paid") {
      const { error } = await db.from("ani_ledger").upsert({
        uid: s.metadata.uid, email: s.metadata.email, delta: Number(s.metadata.sec), kind: "kauf", ref: s.id, amount_cent: s.amount_total,
        note: `Stripe ${s.payment_intent ?? ""}`,
      }, { onConflict: "ref", ignoreDuplicates: true });
      if (error) return new Response(error.message, { status: 500 });
    }
  }
  return new Response("ok");
}

// ---------- Aktionen der Nutzer ----------
async function order(user: any, b: any) {
  const art = String(b.art ?? "frei"), format = String(b.format ?? "9:16"), seconds = Number(b.seconds);
  const wish = String(b.wish ?? "").trim().slice(0, 1200), schrift = String(b.schrift ?? "").trim().slice(0, 40);
  if (!ARTS[art] || !["9:16", "1:1", "16:9"].includes(format) || ![5, 10].includes(seconds)) return json({ error: "Ungültige Auswahl." }, 400);
  if (wish.length < 5) return json({ error: "Bitte beschreib kurz, was du dir wünschst." }, 400);
  if (!b.consent) return json({ error: "Bitte bestätige den Hinweis zum Widerrufsrecht." }, 400);
  const ref = typeof b.ref_img === "string" && b.ref_img.startsWith(`${SB}/storage/v1/object/public/${BUCKET}/${user.id}/ref/`) ? b.ref_img : null;
  const open = await db.from("ani_jobs").select("id", { count: "exact", head: true }).eq("uid", user.id).in("status", ["konzept", "design", "animation", "freistellen", "finalisieren"]);
  if ((open.count ?? 0) >= 2) return json({ error: "Es laufen schon 2 Animationen. Warte kurz, bis eine fertig ist." }, 400);
  if ((await balance(user.id)) < seconds) return json({ error: "Dein Guthaben reicht nicht.", need: seconds }, 400);
  const { data: job, error } = await db.from("ani_jobs").insert({
    uid: user.id, email: user.email, art, format, seconds, schrift: schrift || null, wish, ref_img: ref, consent_at: new Date().toISOString(),
  }).select().single();
  if (error) return json({ error: error.message }, 400);
  const led = await db.from("ani_ledger").insert({ uid: user.id, email: user.email, delta: -seconds, kind: "auftrag", ref: `job-${job.id}`, note: wish.slice(0, 80) });
  if (led.error) { await db.from("ani_jobs").delete().eq("id", job.id); return json({ error: led.error.message }, 400); }
  // gleichzeitige Bestellungen: Guthaben nach dem Abbuchen nochmal prüfen
  if ((await balance(user.id)) < 0) {
    await db.from("ani_ledger").delete().eq("ref", `job-${job.id}`); await db.from("ani_jobs").delete().eq("id", job.id);
    return json({ error: "Dein Guthaben reicht nicht." }, 400);
  }
  bg(startPipeline(job.id));
  return json({ id: job.id });
}
function orderFields(b: any) {
  const art = String(b.art ?? "frei"), format = String(b.format ?? "9:16"), seconds = Number(b.seconds);
  const wish = String(b.wish ?? "").trim().slice(0, 1200), schrift = String(b.schrift ?? "").trim().slice(0, 40);
  if (!ARTS[art] || !["9:16", "1:1", "16:9"].includes(format) || ![5, 10].includes(seconds)) return { err: "Ungültige Auswahl." };
  if (wish.length < 5) return { err: "Bitte beschreib kurz, was du dir wünschst." };
  if (!b.consent) return { err: "Bitte bestätige den Hinweis zum Widerrufsrecht." };
  return { art, format, seconds, wish, schrift: schrift || null };
}
// Gast (ohne Konto): eine Animation direkt kaufen
async function guestCheckout(b: any) {
  const key = env("STRIPE_SECRET_KEY");
  if (!key || !FAL || !HOOK_SECRET) return json({ error: "Der Generator wird gerade eingerichtet." }, 400);
  const f = orderFields(b);
  if ("err" in f) return json({ error: f.err }, 400);
  const cent = (await single())[String(f.seconds)];
  if (!cent) return json({ error: "Diese Länge gibt es gerade nicht." }, 400);
  const ref = typeof b.ref_img === "string" && b.ref_img.startsWith(`${SB}/storage/v1/object/public/${BUCKET}/gast/ref/`) ? b.ref_img : null;
  const t = token();
  const { data: job, error } = await db.from("ani_jobs").insert({ ...f, ref_img: ref, guest_token: t, status: "bezahlung", consent_at: new Date().toISOString() }).select().single();
  if (error) return json({ error: error.message }, 400);
  const back = backUrl(b.back);
  const link = `${back}${back.includes("?") ? "&" : "?"}job=${job.id}&t=${t}`;
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" },
    body: form({
      mode: "payment", locale: "de", "metadata[job]": job.id, client_reference_id: job.id,
      "line_items[0][quantity]": 1, "line_items[0][price_data][currency]": "eur", "line_items[0][price_data][unit_amount]": cent,
      "line_items[0][price_data][product_data][name]": `KI-Animation ${f.seconds} s (${f.format})`,
      "line_items[0][price_data][product_data][description]": f.schrift ? `„${f.schrift}“ · 2 neue Versuche inklusive` : "2 neue Versuche inklusive",
      "line_items[0][tax_rates][0]": env("STRIPE_TAX_RATE") || undefined,
      "invoice_creation[enabled]": "true",
      "invoice_creation[invoice_data][footer]": `Deine Animation findest du jederzeit hier: ${link}`,
      "custom_text[submit][message]": "Nach der Zahlung startet deine Animation sofort. Den Link zu deiner Animation bekommst du auch mit der Rechnung per E-Mail.",
      success_url: link, cancel_url: `${back}${back.includes("?") ? "&" : "?"}kauf=abbruch`,
    }),
  });
  const s = await r.json();
  if (!r.ok) { await db.from("ani_jobs").delete().eq("id", job.id); return json({ error: s.error?.message ?? "Stripe-Fehler" }, 400); }
  return json({ url: s.url, id: job.id, t });
}
async function guestJob(b: any) {
  const j = await getJob(String(b.id ?? "").slice(0, 40)).catch(() => null);
  return j && j.guest_token && same(String(b.t ?? ""), j.guest_token) ? j : null;
}
// Gast: Referenzbild hochladen (als Base64, max. ca. 6 MB)
async function guestRef(b: any) {
  const type = String(b.type ?? ""), ext = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[type];
  const data = String(b.data ?? "");
  if (!ext || data.length > 8_500_000) return json({ error: "Bitte ein PNG/JPG/WebP unter 6 MB." }, 400);
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  const path = `gast/ref/${token()}.${ext}`;
  const up = await fetch(`${SB}/storage/v1/object/${BUCKET}/${path}`, { method: "POST", headers: { Authorization: `Bearer ${env("SUPABASE_SERVICE_ROLE_KEY")}`, "content-type": type }, body: bytes });
  if (!up.ok) return json({ error: "Hochladen hat nicht geklappt." }, 400);
  return json({ url: `${SB}/storage/v1/object/public/${BUCKET}/${path}` });
}
const PUBLIC_JOB = ["id", "art", "format", "seconds", "schrift", "wish", "status", "progress", "tries_left", "attempt", "start_img", "end_img", "raw_video", "preview", "final_webm", "final_mp4", "error", "created_at", "updated_at"];
const pub = (j: any) => Object.fromEntries(PUBLIC_JOB.map((k) => [k, j[k]]));
async function jobAction(j: any, action: string, b: any) {
  if (action === "retry") {
    if (j.status !== "vorschau") return json({ error: "Gerade nicht möglich." }, 400);
    if (j.tries_left < 1) return json({ error: "Keine kostenlosen Versuche mehr übrig." }, 400);
    const fb = [...(j.feedback ?? []), { at: new Date().toISOString(), reasons: (b.reasons ?? []).slice(0, 8).map(String), note: String(b.note ?? "").slice(0, 600), preview: j.preview }];
    await upd(j.id, { tries_left: j.tries_left - 1, attempt: j.attempt + 1, feedback: fb, status: "konzept", progress: 0 });
    bg(startPipeline(j.id));
    return json({ ok: true });
  }
  if (action === "accept") {
    if (j.status !== "vorschau") return json({ error: "Gerade nicht möglich." }, 400);
    bg(finalize(j.id));
    return json({ ok: true });
  }
  if (action === "restart") {
    // nach einem technischen Fehler: gleichen Versuch nochmal starten (kostet nichts)
    if (j.status !== "fehler") return json({ error: "Gerade nicht möglich." }, 400);
    bg(j.preview && j.raw_video ? finalize(j.id) : startPipeline(j.id));
    return json({ ok: true });
  }
  return json({ error: "Unbekannte Aktion" }, 400);
}

async function ownJob(user: any, id: string) {
  const j = await getJob(String(id ?? ""));
  return j && j.uid === user.id ? j : null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = new URL(req.url);
  try {
    if (url.searchParams.get("hook") === "fal") return await onFal(url, await req.json());
    if (url.searchParams.get("hook") === "stripe") return await onStripe(req);

    const b = await req.json().catch(() => ({}));
    // ohne Konto (Gäste, z. B. auf der Webseite)
    if (b.action === "public") return json({ single: await single(), packs: (await packs()).filter((p) => p.n).map((p) => ({ id: p.id, sec: p.sec, cent: p.n, normal: p.n })), ready: !!FAL && !!HOOK_SECRET && !!env("STRIPE_SECRET_KEY") });
    if (b.action === "guest_checkout") return await guestCheckout(b);
    if (b.action === "guest_ref") return await guestRef(b);
    if (String(b.action ?? "").startsWith("guest_")) {
      const j = await guestJob(b);
      if (!j) return json({ error: "Diese Animation wurde nicht gefunden. Prüf den Link." }, 404);
      if (b.action === "guest_get") return json({ job: pub(j) });
      return await jobAction(j, b.action.slice(6), b);
    }

    const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: u } = await db.auth.getUser(jwt);
    const user = u?.user;
    if (!user?.email) return json({ error: "Bitte melde dich an." }, 401);
    user.email = user.email.toLowerCase();

    switch (b.action) {
      case "info": {
        const mem = await isMember(user.email);
        return json({
          balance: await balance(user.id), member: !!mem, lead: mem?.role === "lead",
          packs: (await packs()).filter((p) => mem || p.n).map((p) => ({ id: p.id, sec: p.sec, cent: mem ? p.m : p.n, normal: p.n ?? p.m })),
          pay: !!env("STRIPE_SECRET_KEY"), ready: !!FAL && !!HOOK_SECRET,
        });
      }
      case "checkout": return await checkout(user, b);
      case "order": {
        if (!FAL || !HOOK_SECRET) return json({ error: "Der Generator ist noch nicht eingerichtet." }, 400);
        return await order(user, b);
      }
      case "retry": case "accept": case "restart": {
        const j = await ownJob(user, b.id);
        if (!j) return json({ error: "Nicht gefunden." }, 404);
        return await jobAction(j, b.action, b);
      }
      case "grant": {
        // Leitung: Sekunden gutschreiben oder abziehen (z. B. Erstattung, Gewinnspiel)
        const mem = await isMember(user.email);
        if (mem?.role !== "lead") return json({ error: "Nur für die Leitung." }, 403);
        const email = String(b.email ?? "").trim().toLowerCase(), sec = Math.trunc(Number(b.sec));
        if (!email || !sec) return json({ error: "Bitte E-Mail und Sekunden angeben." }, 400);
        const { data: list } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
        const tu = list?.users.find((x) => (x.email ?? "").toLowerCase() === email);
        if (!tu) return json({ error: "Diese E-Mail hat sich noch nie angemeldet." }, 400);
        const { error } = await db.from("ani_ledger").insert({ uid: tu.id, email, delta: sec, kind: sec > 0 ? "gutschrift" : "erstattung", note: String(b.note ?? "").slice(0, 120) || null });
        if (error) return json({ error: error.message }, 400);
        return json({ ok: true });
      }
      default: return json({ error: "Unbekannte Aktion" }, 400);
    }
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error).message ?? e) }, 500);
  }
});
