// LIVEdream Academy · Push-Benachrichtigungen (Web Push, kostenlos, ohne fremden Dienst)
//
// Die Datenbank legt Benachrichtigungen in die Tabelle push_outbox (update-42-push.sql)
// und ruft diese Funktion kurz auf. Die Funktion holt alles, was noch offen ist,
// verschlüsselt es (RFC 8291) und schickt es an die Push-Dienste von Apple, Google und Mozilla.
//
// Einrichten (einmalig):
//   Supabase > Edge Functions > "Deploy a new function" > Name: push > diesen Code einfügen > Deploy
//   Danach in den Einstellungen der Funktion "Verify JWT" AUSschalten.
// Keine Geheimnisse nötig: Den VAPID-Schlüssel erzeugt die Funktion beim ersten Aufruf selbst
// und legt ihn in der Datenbank ab (Tabelle push_keys, nur für den Server lesbar).
// SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY stellt Supabase selbst bereit.
//
// Aufrufe:
//   GET  ?key=1   -> { key: "<öffentlicher VAPID-Schlüssel>" }   (braucht die App zum Anmelden)
//   POST (egal welcher Inhalt) -> verschickt alle offenen Benachrichtigungen

const env = (k: string) => (globalThis as any).Deno?.env.get(k) ?? "";
const SB = env("SUPABASE_URL");
const SBKEY = env("SUPABASE_SERVICE_ROLE_KEY");
const SUBJECT = "https://lda-bootcamp.netlify.app";

// ---------- Hilfen ----------
const te = new TextEncoder();
export function b64u(buf: ArrayBuffer | Uint8Array): string {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function unb64u(s: string): Uint8Array {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
function cat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, len * 8));
}
function pubJwk(raw: Uint8Array) {
  return { kty: "EC", crv: "P-256", x: b64u(raw.slice(1, 33)), y: b64u(raw.slice(33, 65)), ext: true };
}

// ---------- Verschlüsselung (RFC 8291, aes128gcm) ----------
// asKeys/salt nur für den Test mit den Beispielwerten aus dem RFC
export async function encrypt(
  plaintext: Uint8Array, uaPublicB64: string, authB64: string,
  asKeys?: { privateKey: CryptoKey; publicRaw: Uint8Array }, saltIn?: Uint8Array,
): Promise<Uint8Array> {
  const uaPublic = unb64u(uaPublicB64);
  const authSecret = unb64u(authB64);
  let asPriv: CryptoKey, asPub: Uint8Array;
  if (asKeys) { asPriv = asKeys.privateKey; asPub = asKeys.publicRaw; }
  else {
    const kp = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
    asPriv = kp.privateKey;
    asPub = new Uint8Array(await crypto.subtle.exportKey("raw", kp.publicKey));
  }
  const uaKey = await crypto.subtle.importKey("raw", uaPublic, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, asPriv, 256));
  const ikm = await hkdf(authSecret, ecdh, cat(te.encode("WebPush: info\0"), uaPublic, asPub), 32);
  const salt = saltIn ?? crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, cat(plaintext, new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 0x10, 0]); // 4096
  return cat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

// ---------- VAPID ----------
type Vapid = { pub: string; key: CryptoKey };
export async function vapidHeader(endpoint: string, v: Vapid): Promise<string> {
  const aud = new URL(endpoint).origin;
  const head = b64u(te.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(te.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT })));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, v.key, te.encode(head + "." + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${v.pub}`;
}

// ---------- Datenbank ----------
async function db(path: string, init: RequestInit = {}) {
  const r = await fetch(`${SB}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: SBKEY, authorization: `Bearer ${SBKEY}`, "content-type": "application/json", ...(init.headers || {}) },
  });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${await r.text()}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

let cached: Vapid | null = null;
async function vapid(): Promise<Vapid> {
  if (cached) return cached;
  let rows = await db("push_keys?id=eq.1&select=pub,priv");
  if (!rows?.length) {
    const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
    const pub = b64u(await crypto.subtle.exportKey("raw", kp.publicKey));
    const priv = await crypto.subtle.exportKey("jwk", kp.privateKey);
    await db("push_keys?on_conflict=id", {
      method: "POST", headers: { prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify({ id: 1, pub, priv }),
    });
    rows = await db("push_keys?id=eq.1&select=pub,priv"); // falls zwei Aufrufe gleichzeitig kamen: der zuerst gespeicherte gilt
  }
  const key = await crypto.subtle.importKey("jwk", rows[0].priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  cached = { pub: rows[0].pub, key };
  return cached;
}

type Job = { id: number; endpoint: string; p256dh: string; auth: string; title: string; body: string; url: string; kind: string };

async function sendOne(j: Job, v: Vapid): Promise<"ok" | "weg" | string> {
  const payload = te.encode(JSON.stringify({ title: j.title, body: j.body, url: j.url, tag: j.kind + "-" + j.id }));
  const body = await encrypt(payload, j.p256dh, j.auth);
  const r = await fetch(j.endpoint, {
    method: "POST",
    headers: {
      authorization: await vapidHeader(j.endpoint, v),
      "content-encoding": "aes128gcm",
      "content-type": "application/octet-stream",
      ttl: "86400",
      urgency: "normal",
    },
    body,
  });
  if (r.status === 404 || r.status === 410) return "weg"; // Gerät hat sich abgemeldet
  if (r.ok) return "ok";
  return `fehler ${r.status} ${(await r.text().catch(() => "")).slice(0, 120)}`;
}

async function run() {
  const v = await vapid();
  let total = 0, ok = 0;
  for (let round = 0; round < 10; round++) {
    const jobs: Job[] = await db("rpc/push_claim", { method: "POST", body: JSON.stringify({ p_limit: 300 }) }) || [];
    if (!jobs.length) break;
    const res: Record<number, string[]> = {}, dead: string[] = [];
    for (let i = 0; i < jobs.length; i += 25) {
      const part = jobs.slice(i, i + 25);
      const out = await Promise.all(part.map((j) => sendOne(j, v).catch((e) => "fehler " + String(e?.message || e).slice(0, 120))));
      part.forEach((j, k) => {
        (res[j.id] ||= []).push(out[k]);
        if (out[k] === "weg") dead.push(j.endpoint);
        if (out[k] === "ok") ok++;
      });
    }
    total += jobs.length;
    const ids = Object.keys(res).map(Number);
    await db("rpc/push_done", {
      method: "POST",
      body: JSON.stringify({ p_ids: ids, p_res: ids.map((i) => res[i].includes("ok") ? "ok" : res[i][0]), p_dead: dead }),
    });
  }
  return { total, ok };
}

const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, apikey, content-type, x-client-info" };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "content-type": "application/json" } });

if ((globalThis as any).Deno?.serve) {
  (globalThis as any).Deno.serve(async (req: Request) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    try {
      if (req.method === "GET") return json({ key: (await vapid()).pub });
      return json(await run());
    } catch (e) {
      console.error(e);
      return json({ error: String((e as Error)?.message || e) }, 500);
    }
  });
}
