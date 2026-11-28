"use client";
/**
 * Portefeuille personnel (inchangé dans son principe) : chaque visiteur se
 * connecte avec SON compte Google (Google Identity Services, dans le navigateur).
 * Le fichier « brvm-live-portefeuille.json » vit dans SON Drive, dossier caché
 * appDataFolder. Aucune donnée ne transite par un serveur tiers.
 * Les champs qty et prix sont optionnels : les anciens fichiers restent lisibles.
 */
import { CONFIG } from "./config";
export type Item = { code: string; type: "action"; addedAt: string; qty?: number; prix?: number };
const SCOPE = "https://www.googleapis.com/auth/drive.appdata";
const FILE_NAME = "brvm-live-portefeuille.json";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type G = any;
let tokenClient: G = null, token: string | null = null, fileId: string | null = null;
const g = () => (window as unknown as { google?: G }).google;

export function loadGsi(): Promise<void> {
  return new Promise((res, rej) => {
    if (g()?.accounts) return res();
    const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true;
    s.onload = () => res(); s.onerror = () => rej(new Error("GSI")); document.head.appendChild(s);
  });
}
async function api(path: string, opts: RequestInit = {}) {
  const r = await fetch(`https://www.googleapis.com/drive/v3/${path}`, { ...opts, headers: { ...(opts.headers || {}), Authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error(`Drive ${path} → ${r.status}`);
  return r;
}
async function ensureFile() {
  const q = encodeURIComponent(`name='${FILE_NAME}' and 'appDataFolder' in parents`);
  const list = await (await api(`files?spaces=appDataFolder&q=${q}&fields=files(id,name)`)).json();
  if (list.files?.length) { fileId = list.files[0].id; return; }
  const meta = await (await api("files", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: FILE_NAME, parents: ["appDataFolder"] }) })).json();
  fileId = meta.id; await save([]);
}
export async function load(): Promise<Item[]> { if (!fileId) return []; try { return await (await api(`files/${fileId}?alt=media`)).json(); } catch { return []; } }
export async function save(list: Item[]) {
  if (!fileId) return;
  await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, { method: "PATCH", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(list) });
}
export function init(onReady: (l: Item[]) => void, onError: (e: string) => void) {
  tokenClient = g().accounts.oauth2.initTokenClient({
    client_id: CONFIG.OAUTH_CLIENT_ID, scope: SCOPE,
    callback: async (resp: G) => { if (resp.error) { onError(resp.error); return; } token = resp.access_token; try { await ensureFile(); onReady(await load()); } catch (e) { onError(String(e)); } },
  });
}
export const signIn = () => tokenClient?.requestAccessToken();
export function signOut() { if (token) g()?.accounts.oauth2.revoke(token, () => {}); token = null; fileId = null; }
export async function upsert(item: Item) { const l = await load(); const i = l.findIndex(x => x.code === item.code); if (i >= 0) l[i] = { ...l[i], ...item }; else l.push(item); await save(l); return l; }
export async function remove(code: string) { const l = (await load()).filter(x => x.code !== code); await save(l); return l; }
