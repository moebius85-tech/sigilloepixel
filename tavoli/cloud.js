/* Collega l'app a un archivio condiviso senza account: stessa interfaccia che l'app usa dentro Claude. */
(() => {
  "use strict";
  const C = window.TAVOLI || {}, KEY = "tavoli.chiave", ME = "tavoli.nome";
  const get = k => { try { return localStorage.getItem(k) || ""; } catch { return ""; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const h = location.hash.match(/^#k=([\w-]{20,})$/);
  if (h) { if (get(KEY) && get(KEY) !== h[1]) try { localStorage.removeItem("tavoli.pending"); } catch {} put(KEY, h[1]); }
  const key = h ? h[1] : get(KEY);
  let me = get(ME), rev = 0, first = null, dead = false, timer = 0;
  const docs = new Map(), subs = [], other = new Map();
  const err = (code, message) => Object.assign(new Error(message || code), { code });
  async function rpc(fn, body) {
    let r; const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    try { r = await fetch(C.url + "/rest/v1/rpc/" + fn, { method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json", apikey: C.anon }, body: JSON.stringify({ chiave: key, ...body }) }); }
    catch { throw err("unavailable"); } finally { clearTimeout(t); }
    if (r.ok) return r.json();
    const e = await r.json().catch(() => ({}));
    throw err(e.code === "28000" ? "revoked" : e.code === "22023" ? "invalid_argument" : e.code === "53100" ? "quota_exceeded" : "unavailable", e.message);
  }
  const snap = c => { const L = [...docs].filter(([p]) => p.startsWith(c + "/")).map(([p, d]) => ({ id: p.slice(c.length + 1), exists: true, data: () => structuredClone(d) })); return { docs: L, size: L.length, empty: !L.length, metadata: { fromCache: false, hasPendingWrites: false } }; };
  const fire = cols => subs.forEach(s => cols.has(s.c) && s.next(snap(s.c)));
  async function pull() {
    const da = rev, r = await rpc("tavoli_leggi", { da }), cols = new Set(), start = da === 0;
    if (rev !== da) return cols; // un'altra lettura è già arrivata: si riparte da lì
    for (const x of r.righe) { x.d == null ? docs.delete(x.p) : docs.set(x.p, x.d); cols.add(x.p.split("/")[0]); if (!start && x.c && x.c !== me) other.set(x.c, (other.get(x.c) || 0) + 1); }
    rev = Math.max(rev, r.rev); return cols;
  }
  function loop() {
    clearTimeout(timer); if (dead) return;
    timer = setTimeout(async () => {
      if (!document.hidden) try { const c = await pull(); if (c.size) fire(c); if (other.size) { dispatchEvent(new CustomEvent("tavoli-altri", { detail: [...other] })); other.clear(); } dispatchEvent(new Event("tavoli-online")); }
      catch (e) { if (e.code === "revoked") { dead = true; subs.forEach(s => s.error?.(e)); return; } dispatchEvent(new Event("tavoli-offline")); }
      loop();
    }, 2500);
  }
  addEventListener("visibilitychange", () => { if (!document.hidden && first) { clearTimeout(timer); pull().then(c => c.size && fire(c), () => {}).finally(loop); } });
  const start = () => first ??= (async () => { for (;;) try { await pull(); loop(); return; } catch (e) { if (e.code === "revoked") { dead = true; throw e; } await new Promise(r => setTimeout(r, 2500)); } })();
  const db = {
    collection: c => ({ onSnapshot(next, error) { const s = { c, next, error }; start().then(() => { subs.push(s); next(snap(c)); }, e => error?.(e)); return () => subs.splice(subs.indexOf(s), 1); } }),
    doc: p => ({ set: d => write(p, d), delete: () => write(p, null) })
  };
  async function write(p, d) { await rpc("tavoli_scrivi", { p, d, nome: me }); d == null ? docs.delete(p) : docs.set(p, structuredClone(d)); }
  function ask() {
    return new Promise(done => {
      const w = document.createElement("form"); w.className = "chi";
      w.innerHTML = '<div><h2>Chi sei?</h2><p>Il tuo nome compare accanto alle modifiche che fai, così l’altro sa chi ha cambiato cosa.</p><label>Nome<input id="chiN" maxlength="40" autocomplete="given-name" required></label><button class="btn main">Entra</button></div>';
      document.body.append(w); const i = w.querySelector("input"); i.value = me; i.focus();
      w.onsubmit = e => { e.preventDefault(); const v = i.value.trim(); if (!v) return; me = v; put(ME, v); w.remove(); done(); };
    });
  }
  const downloads = { async save({ filename, data }) { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: "application/octet-stream" })), a = document.createElement("a"); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); } };
  let ready = null;
  window.claude = { use: async n => {
    if (n === "downloads") return downloads;
    if (n !== "db" || !key || !C.url) return null;
    await (ready ??= me ? Promise.resolve() : ask()); return db;
  } };
  if (key && C.url) window.tavoliCloud = { diario: () => rpc("tavoli_diario", { quanti: 300 }), nome: () => me, rinomina: ask, link: () => location.origin + location.pathname + "#k=" + key };
})();
