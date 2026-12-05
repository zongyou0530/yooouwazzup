// yooouwazzup admin API — deploy as a Cloudflare Worker.
// Required bindings: KV namespace SESSIONS.
// Required variables: SITE_ORIGIN, SITE_URL, GITHUB_OWNER, GITHUB_REPO,
// GITHUB_ADMIN_LOGIN, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET,
// GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY, GITHUB_INSTALLATION_ID.
const SESSION_TTL = 3600;
const FILE_PATH = "content/background-items.js";
const ARCHIVE_PATH = "content/archive-data.json";
const corsHeaders = origin => origin === "https://zongyou0530.github.io"
  ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS", "Vary": "Origin" }
  : {};
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...headers } });
const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
const enc = s => new TextEncoder().encode(s);
function unb64url(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
async function makeSession(userId,secret){const payload=b64url(enc(JSON.stringify({sub:String(userId),exp:Math.floor(Date.now()/1000)+SESSION_TTL,nonce:crypto.randomUUID()})));const key=await crypto.subtle.importKey("raw",enc(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);const sig=b64url(await crypto.subtle.sign("HMAC",key,enc(payload)));return payload+"."+sig;}
async function verifySession(token,secret){try{const [payload,sig]=token.split(".");if(!payload||!sig)return null;const key=await crypto.subtle.importKey("raw",enc(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);if(!await crypto.subtle.verify("HMAC",key,unb64url(sig),enc(payload)))return null;const d=JSON.parse(new TextDecoder().decode(unb64url(payload)));return d.exp>Date.now()/1000?d:null;}catch{return null;}}
function cors(origin) { return corsHeaders(origin); }
function pemBytes(pem) {
  const raw=Uint8Array.from(atob(pem.replace(/-----[^-]+-----/g,"").replace(/\s/g,"")),c=>c.charCodeAt(0));
  if(pem.includes("BEGIN PRIVATE KEY")) return raw;
  const prefix=Uint8Array.from([2,1,0,48,13,6,9,42,134,72,134,247,13,1,1,1,5,0,4]);
  const len=raw.length, l=len<128?[len]:len<256?[129,len]:[130,(len>>8)&255,len&255];
  const body=new Uint8Array(prefix.length+l.length+len);body.set(prefix);body.set(l,prefix.length);body.set(raw,prefix.length+l.length);
  const n=body.length, o=n<128?[n]:n<256?[129,n]:[130,(n>>8)&255,n&255];
  return Uint8Array.from([48,...o,...body]);
}
async function appJwt(env) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(enc(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const payload = b64url(enc(JSON.stringify({ iat: now - 30, exp: now + 540, iss: env.GITHUB_APP_ID })));
  const data = `${header}.${payload}`;
  const key = await crypto.subtle.importKey("pkcs8", pemBytes(env.GITHUB_APP_PRIVATE_KEY), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  return `${data}.${b64url(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc(data)))}`;
}
async function installationToken(env) {
  const jwt = await appJwt(env);
  const r = await fetch(`https://api.github.com/app/installations/${env.GITHUB_INSTALLATION_ID}/access_tokens`, { method: "POST", headers: { Authorization: `Bearer ${jwt}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "yooouwazzup-admin" } });
  if (!r.ok) { const detail=await r.text(); throw new Error(`GitHub installation token failed (${r.status}): ${detail.slice(0,300)}`); }
  return (await r.json()).token;
}
async function gh(env, path, token, init = {}) {
  return fetch(`https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/contents/${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "yooouwazzup-admin", "Content-Type": "application/json", ...(init.headers || {}) } });
}
async function getItems(env, token) {
  const r = await gh(env, FILE_PATH, token);
  if (!r.ok) throw new Error("Could not read background item list");
  const file = await r.json();
  const source = atob(file.content.replace(/\n/g, ""));
  const text = decodeURIComponent(escape(source));
  const match = text.match(/window\.BACKGROUND_ITEMS\s*=\s*(\[[\s\S]*?\])\s*;/);
  if (!match) throw new Error("Background item list format is invalid");
  const normalized = match[1]
    .replace(/([{,]\s*)([A-Za-z_$][\w$]*)(\s*:)/g, '$1"$2"$3')
    .replace(/,\s*([}\]])/g, "$1");
  let items;
  try { items = JSON.parse(normalized); }
  catch (error) { throw new Error("背景元素 JSON 格式錯誤：" + error.message); }
  return { items, sha: file.sha };
}
async function saveItems(env, token, items, sha, message) {
  const content = `/* 背景元素清單：新增時不需設定座標，網站會自動排位。 */\nwindow.BACKGROUND_ITEMS = ${JSON.stringify(items, null, 2)};\n`;
  const r = await gh(env, FILE_PATH, token, { method: "PUT", body: JSON.stringify({ message, content: btoa(unescape(encodeURIComponent(content))), sha }) });
  if (!r.ok) throw new Error("Could not save background item list");
}
function slug(s) { return s.normalize("NFKD").replace(/[^a-zA-Z0-9-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 40) || "item"; }
async function api(request, env, origin) {
  const url = new URL(request.url);
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const session = token && await verifySession(token, env.GITHUB_CLIENT_SECRET);
  if (!session) return json({ error: "登入已失效，請重新登入。" }, 401, cors(origin));
  if (url.pathname === "/api/me" && request.method === "GET") return json({ ok: true }, 200, cors(origin));
  if (url.pathname === "/api/archive" && request.method === "GET") {
    const app = await installationToken(env), r = await gh(env, ARCHIVE_PATH, app);
    if (!r.ok) throw new Error("Could not read archive content");
    const file = await r.json(), source = atob(file.content.replace(/\\n/g, ""));
    const content = decodeURIComponent(escape(source));
    return json({ data: JSON.parse(content), sha: file.sha }, 200, cors(origin));
  }
  if (url.pathname === "/api/archive" && request.method === "PUT") {
    const body = await request.json();
    if (!body.data || typeof body.data !== "object" || !body.sha) return json({ error: "內容格式或版本資訊不完整。" }, 400, cors(origin));
    const app = await installationToken(env);
    const content = JSON.stringify(body.data, null, 2) + "\\n";
    const r = await gh(env, ARCHIVE_PATH, app, { method: "PUT", body: JSON.stringify({ message: "Update personal archive content", content: btoa(unescape(encodeURIComponent(content))), sha: body.sha }) });
    if (!r.ok) throw new Error("Could not save archive content: " + (await r.text()).slice(0, 240));
    return json({ ok: true }, 200, cors(origin));
  }
  if (url.pathname === "/api/archive/image" && request.method === "POST") {
    const body = await request.json();
    if (!["image/png","image/jpeg","image/webp"].includes(body.mime) || !body.base64 || body.base64.length > 6_500_000) return json({ error: "圖片格式不支援或超過 5 MB。" }, 400, cors(origin));
    const app = await installationToken(env);
    const id = "cover-" + crypto.randomUUID().slice(0, 12);
    const ext = { "image/png":"png", "image/jpeg":"jpg", "image/webp":"webp" }[body.mime];
    const path = "assets/archive/" + id + "." + ext;
    const r = await gh(env, path, app, { method: "PUT", body: JSON.stringify({ message: "Upload archive cover " + id, content: body.base64.replace(/^data:[^,]+,/, "") }) });
    if (!r.ok) throw new Error("Could not upload archive image");
    return json({ ok: true, path }, 201, cors(origin));
  }
  if (url.pathname === "/api/items" && request.method === "GET") {
    const app = await installationToken(env), data = await getItems(env, app);
    return json({ items: data.items }, 200, cors(origin));
  }
  if (url.pathname === "/api/items" && request.method === "POST") {
    const data = await request.json();
    if (!data.title?.trim() || !data.note?.trim() || !["image/png", "image/jpeg", "image/webp"].includes(data.mime) || !data.base64 || data.base64.length > 6_500_000) return json({ error: "請填標題、簡介，並上傳 5 MB 內的 PNG、JPG 或 WebP 圖片。" }, 400, cors(origin));
    const app = await installationToken(env), list = await getItems(env, app);
    const id = `${slug(data.title)}-${crypto.randomUUID().slice(0, 8)}`;
    const ext = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[data.mime];
    const image = `assets/background/${id}.${ext}`;
    const up = await gh(env, image, app, { method: "PUT", body: JSON.stringify({ message: `Add background image: ${id}`, content: data.base64.replace(/^data:[^,]+,/, "") }) });
    if (!up.ok) throw new Error("Could not upload image to GitHub");
    list.items.push({ id, title: data.title.trim().slice(0, 80), note: data.note.trim().slice(0, 240), image });
    await saveItems(env, app, list.items, list.sha, `Add background item: ${id}`);
    return json({ ok: true, item: list.items.at(-1) }, 201, cors(origin));
  }
  if (url.pathname.startsWith("/api/items/") && request.method === "DELETE") {
    const id = decodeURIComponent(url.pathname.slice("/api/items/".length));
    const app = await installationToken(env), list = await getItems(env, app);
    const next = list.items.filter(item => item.id !== id);
    if (next.length === list.items.length) return json({ error: "找不到這個元素。" }, 404, cors(origin));
    await saveItems(env, app, next, list.sha, `Remove background item: ${id}`);
    return json({ ok: true }, 200, cors(origin));
  }
  return json({ error: "Not found" }, 404, cors(origin));
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") return new Response(null, { headers: cors(origin) });
    const url = new URL(request.url);
    try {
      if (url.pathname === "/health") return json({ ok: true, service: "yooouwazzup-admin" });
      if (url.pathname === "/auth/login") {
        const state = crypto.randomUUID();
        await env.SESSIONS.put(`state:${state}`, "1", { expirationTtl: 300 });
        const redirect = `${url.origin}/auth/callback`;
        return Response.redirect(`https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(env.GITHUB_CLIENT_ID)}&redirect_uri=${encodeURIComponent(redirect)}&state=${encodeURIComponent(state)}&scope=read:user`, 302);
      }
      if (url.pathname === "/auth/callback") {
        const code = url.searchParams.get("code"), state = url.searchParams.get("state");
        if (!code || !state || !await env.SESSIONS.get(`state:${state}`)) return new Response("登入請求無效，請返回網站重試。", { status: 400 });
        await env.SESSIONS.delete(`state:${state}`);
        const exchange = await fetch("https://github.com/login/oauth/access_token", { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code }) });
        const oauth = await exchange.json();
        if (!oauth.access_token) return new Response("GitHub 登入失敗。", { status: 401 });
        const profile = await fetch("https://api.github.com/user", { headers: { Authorization: `Bearer ${oauth.access_token}`, Accept: "application/vnd.github+json", "User-Agent": "yooouwazzup-admin" } }).then(r => r.json());
        if (profile.login?.toLowerCase() !== env.GITHUB_ADMIN_LOGIN.toLowerCase()) return new Response("這個 GitHub 帳號沒有管理權限。", { status: 403 });
        const session = await makeSession(profile.id, env.GITHUB_CLIENT_SECRET);
        return Response.redirect(`${env.SITE_URL}/admin.html#token=${encodeURIComponent(session)}`, 302);
      }
      if (url.pathname === "/auth/logout" && request.method === "POST") {
        const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
        if (token) await env.SESSIONS.delete(`session:${token}`);
        return json({ ok: true }, 200, cors(origin));
      }
      if (url.pathname.startsWith("/api/")) return await api(request, env, origin);
      return json({ error: "Not found" }, 404);
    } catch (error) { return json({ error: error.message || "伺服器錯誤" }, 500, cors(origin)); }
  }
};

