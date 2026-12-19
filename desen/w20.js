/* ziua 20: „Desenează-mi ceva” (Scribble în doi, în timp real, prin Firebase) */
(function(){
const Q = new URLSearchParams(location.search);
const DB = localStorage.getItem("b8db") || "https://advent-diuta-default-rtdb.europe-west1.firebasedatabase.app";
const ME = Q.get("cine") === "b" || Q.get("cine") === "d" ? Q.get("cine") : (localStorage.getItem("b8me") || "d");
const OT = ME === "b" ? "d" : "b";
const ROOM = `${DB}/scr/${Q.get("camera") ? "test-" + Q.get("camera").replace(/\W/g,"") : "diuta-bobi-2026-p4w8"}`;
const NM = { b:"Bobi", d:"Diuța" };
const R20_READY = true;
const SEC = +Q.get("sec") || 60, TURNS = 10, GAMES = 3;
const ORDER = ["b","d","d","b","b","d","d","b","b","d"]; /* alternează cine începe în fiecare rundă */

/* 90 de cuvinte: 3 jocuri × 30 (10 desene × 3 variante). Primul nume se afișează, restul sunt variante acceptate. */
const WORDS = [
 ["Ștrumfii", "strumfii", "strumf", "strumful"],
 ["Unicorn"],
 ["Pumbaa"],
 ["Insulă pustie", "insula pustie", "insula"],
 ["Motanul Încălțat", "motanul incaltat", "puss in boots"],
 ["Extraterestru", "extraterestrul", "alien", "ozn"],
 ["Tom și Jerry", "tom si jerry", "tom and jerry"],
 ["Statuia Libertății", "statuia libertatii"],
 ["Mowgli"],
 ["Parașută", "parasuta"],
 ["Măgărușul din Shrek", "magarusul", "magarul", "donkey"],
 ["Clepsidră", "clepsidra"],
 ["Remy din Ratatouille", "remy", "ratatouille"],
 ["Magician", "magicianul"],
 ["Bambi"],
 ["Avalanșă", "avalansa"],
 ["Shrek"],
 ["Labirint"],
 ["Mickey Mouse", "mickey"],
 ["Turnul din Pisa", "turnul inclinat din pisa", "pisa"],
 ["Peter Pan"],
 ["Titanic"],
 ["Buzz Lightyear", "buzz"],
 ["Busolă", "busola", "compas"],
 ["Pantera Roz", "pink panther"],
 ["Vâsc", "vasc"],
 ["Căpitanul Hook", "capitanul hook", "hook"],
 ["Sanie cu reni", "sanie", "sania lui mos craciun"],
 ["Mike Wazowski", "mike", "wazowski"],
 ["Sughiț", "sughit"],
 ["Pinocchio", "pinochio"],
 ["Cameleon"],
 ["Olaf"],
 ["Dinozaur"],
 ["Ursula"],
 ["Selfie"],
 ["Rudolf", "rudolph"],
 ["Coșmar", "cosmar"],
 ["Geniul din lampă", "geniul", "genie", "duhul din lampa"],
 ["Deșert", "desert"],
 ["Po din Kung Fu Panda", "po", "kung fu panda", "panda"],
 ["Vulcan"],
 ["Fulger McQueen", "fulger", "mcqueen", "lightning mcqueen"],
 ["Hipnoză", "hipnoza", "hipnotizare"],
 ["Spongebob", "sponge bob"],
 ["Gravitație", "gravitatie", "gravitatia"],
 ["Ariel", "mica sirena"],
 ["Somnambul", "somnambulism"],
 ["Wall-E", "walle", "wall e"],
 ["Șoseta de Crăciun", "soseta de craciun", "soseta", "ciorap"],
 ["Moș Crăciun", "mos craciun", "mosul"],
 ["Piramide", "piramida", "piramidele"],
 ["Pinguinii din Madagascar", "pinguinii", "pinguini"],
 ["Eclipsă", "eclipsa", "eclipsa de soare"],
 ["Dumbo"],
 ["Cal de mare", "calut de mare", "calul de mare"],
 ["Garfield"],
 ["Patinoar"],
 ["Aladdin", "aladin"],
 ["Iglu"],
 ["Simba"],
 ["Felinar"],
 ["Bestia"],
 ["Casă din turtă dulce", "casa din turta dulce", "turta dulce"],
 ["Pisica de Cheshire", "cheshire", "pisica cheshire"],
 ["Astronaut"],
 ["Donald Duck", "donald", "ratoiul donald"],
 ["Hamac"],
 ["Scooby-Doo", "scooby doo", "scooby"],
 ["Telescop"],
 ["Grinch"],
 ["Sobă", "soba", "semineu"],
 ["Winnie the Pooh", "winnie", "pooh"],
 ["Karaoke"],
 ["Tigrișor", "tigrisor", "tigger"],
 ["Caracatiță", "caracatita"],
 ["Știrbul", "stirbul", "toothless"],
 ["Zodiac", "horoscop", "zodie"],
 ["Stitch"],
 ["Cutremur"],
 ["Nemo"],
 ["Mumie", "mumia"],
 ["Cruella"],
 ["Teleportare", "teleportarea", "teleportat"],
 ["Omul de turtă dulce", "gingy", "om de turta dulce"],
 ["Balon cu aer cald", "balon"],
 ["Clopoțica", "clopotica", "tinker bell", "tinkerbell"],
 ["Tornadă", "tornada", "tornado"],
 ["Jack Skellington", "jack"],
 ["Aurora boreală", "aurora boreala", "aurora"]
];
const COLORS = ["#1f1f24","#7d7f87","#ffffff","#e53935","#fb8c00","#fdd835","#9ccc65","#2e7d32","#00acc1","#64b5f6","#1e40af","#8e44ad","#f48fb1","#795548","#f2c6a0"];
const SIZES = [5, 12, 26]; /* în miimi din lățimea pânzei */

/* ---------- Firebase REST + stream ---------- */
let OFF = 0; const now = ()=>Date.now() + OFF;
const api = (p, m = "GET", b) => fetch(`${ROOM}/${p}.json`, m === "GET" ? undefined : { method:m, body: JSON.stringify(b) }).then(r=>r.ok ? r.json() : Promise.reject(r.status));
const SV = { ".sv":"timestamp" };
function setIn(o, path, v){ const ps = path.split("/").filter(Boolean); if (!ps.length) return v; o = (o && typeof o === "object") ? o : {}; let c = o;
  for (let i=0;i<ps.length-1;i++){ if (!c[ps[i]] || typeof c[ps[i]] !== "object") c[ps[i]] = {}; c = c[ps[i]]; }
  if (v === null) delete c[ps[ps.length-1]]; else c[ps[ps.length-1]] = v; return o; }
function stream(p, cb){ let raw = null, es = null, dead = false;
  const go = ()=>{ if (dead) return; es = new EventSource(`${ROOM}/${p}.json`);
    const on = e=>{ try { const m = JSON.parse(e.data); if (e.type === "put") raw = setIn(raw, m.path, m.data); else for (const k in m.data) raw = setIn(raw, m.path + "/" + k, m.data[k]); cb(raw, m.path, e.type, m.data); } catch(_){} };
    es.addEventListener("put", on); es.addEventListener("patch", on);
    es.onerror = ()=>{ net(false); if (es.readyState === 2){ es = null; setTimeout(go, 2000); } };
    es.onopen = ()=>net(true); };
  go(); return { close(){ dead = true; if (es) es.close(); } }; }

/* ---------- stare ---------- */
let P = {}, G = null, T = null, sP = null, sG = null, sT = null, sTk = "", beatI = 0, tickI = 0, flushI = 0, revT = 0, pickBusy = false, guessed = false, lastPh = "";
let col = 0, size = 1, eraser = false, cur = null, pend = [], mine = [], lastSent = null, LOC = [];
const root = document.createElement("div"); root.className = "s20"; root.id = "d20s"; document.body.appendChild(root);
const $ = s => root.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const on = x => P && P[x] > 1 && now() - P[x] < 25000;
const word = (n, k, j) => WORDS[(n-1)*30 + k*3 + j];
function lev(a, b){ const d = Array.from({length:a.length+1}, (_,i)=>[i]); for (let j=1;j<=b.length;j++) d[0][j] = j;
  for (let i=1;i<=a.length;i++) for (let j=1;j<=b.length;j++) d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1)); return d[a.length][b.length]; }
function net(ok){ const n = $("#s20Net"); if (n) n.classList.toggle("on", !ok); }

/* ---------- interfață ---------- */
function build(){
  root.innerHTML = `
  <button class="s20-x" aria-label="Închide">×</button><div class="s20-net" id="s20Net">Se reconectează…</div>
  <section class="s20-scr" id="s20Lobby"><div class="s20-in">
    <div class="s20-eye">ziua 20</div><h2 class="s20-h">Desenează-mi ceva</h2>
    <p class="s20-sub">Un joc pentru doi, în același timp. 5 runde, fiecare desenează o dată pe rundă, 1 minut pe desen. Celălalt ghicește.</p>
    <div class="s20-pl"><div class="s20-p" id="s20Pb"><div class="s20-av b">B</div><b>Bobi</b><small></small></div><div class="s20-amp">&amp;</div><div class="s20-p" id="s20Pd"><div class="s20-av d">D</div><b>Diuța</b><small></small></div></div>
    <div class="s20-lmsg" id="s20LMsg"></div>
    <button class="s20-btn pri" id="s20Start" disabled>Start</button>
    <div class="s20-res" id="s20Res"></div>
  </div></section>
  <section class="s20-scr" id="s20Game">
    <div class="s20-top"><div class="s20-sc"><span class="b">Bobi <b id="s20Sb">0</b></span><span class="d">Diuța <b id="s20Sd">0</b></span></div>
      <div class="s20-rd" id="s20Rd"></div>
      <div class="s20-tm"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" class="bg"/><circle cx="20" cy="20" r="17" class="fg" id="s20Ring"/></svg><span id="s20Tm">60</span></div></div>
    <div class="s20-word" id="s20Word"></div>
    <div class="s20-pad"><canvas id="s20Cv"></canvas><div class="s20-ov" id="s20Ov"></div></div>
    <div class="s20-tools" id="s20Tools">
      <div class="s20-cols">${COLORS.map((c,i)=>`<button data-c="${i}" style="background:${c}" aria-label="culoare"></button>`).join("")}</div>
      <div class="s20-tr">${SIZES.map((s,i)=>`<button class="sz" data-s="${i}"><i style="width:${6+i*6}px;height:${6+i*6}px"></i></button>`).join("")}
        <button class="tl" id="s20Er">🧽 Radieră</button><button class="tl" id="s20Un">↶ Înapoi</button><button class="tl" id="s20Cl">🗑 Tot</button></div>
    </div>
    <div class="s20-gs" id="s20Gs"></div>
    <form class="s20-in2" id="s20Form" autocomplete="off"><input id="s20In" maxlength="40" placeholder="Scrie ce crezi că e…" enterkeyhint="send"><button>Trimite</button></form>
  </section>`;
  $(".s20-x").onclick = close;
  $("#s20Start").onclick = start;
  root.querySelectorAll(".s20-cols button").forEach(b=>b.onclick = ()=>{ col = +b.dataset.c; eraser = false; tools(); });
  root.querySelectorAll(".s20-tr .sz").forEach(b=>b.onclick = ()=>{ size = +b.dataset.s; tools(); });
  $("#s20Er").onclick = ()=>{ eraser = !eraser; tools(); };
  $("#s20Un").onclick = undo; $("#s20Cl").onclick = clearAll;
  $("#s20Form").onsubmit = e=>{ e.preventDefault(); guess(); };
  canvasInit(); tools();
}
function tools(){ root.querySelectorAll(".s20-cols button").forEach(b=>b.classList.toggle("on", !eraser && +b.dataset.c === col));
  root.querySelectorAll(".s20-tr .sz").forEach(b=>b.classList.toggle("on", +b.dataset.s === size)); $("#s20Er").classList.toggle("on", eraser); }
function show(id){ root.querySelectorAll(".s20-scr").forEach(s=>s.classList.toggle("on", s.id === id)); }

/* ---------- pânza ---------- */
let cv, ctx, CW = 0;
function canvasInit(){ cv = $("#s20Cv"); ctx = cv.getContext("2d");
  const fit = ()=>{ const r = cv.getBoundingClientRect(); if (!r.width) return; const d = Math.min(devicePixelRatio || 1, 2); CW = r.width; cv.width = Math.round(r.width * d); cv.height = Math.round(r.width * d); redraw(); };
  new ResizeObserver(fit).observe(cv);
  const pt = e=>{ const r = cv.getBoundingClientRect(); return [Math.round(Math.max(0, Math.min(1000, (e.clientX - r.left) / r.width * 1000))), Math.round(Math.max(0, Math.min(1000, (e.clientY - r.top) / r.height * 1000)))]; };
  cv.addEventListener("pointerdown", e=>{ if (!canDraw()) return; e.preventDefault(); cv.setPointerCapture(e.pointerId);
    cur = { i: Date.now().toString(36) + Math.random().toString(36).slice(2,5), c: eraser ? -1 : col, w: SIZES[size], p: pt(e) }; mine.push(cur.i);
    pend = [...cur.p]; lastSent = null; drawChunk(cur); });
  cv.addEventListener("pointermove", e=>{ if (!cur) return; e.preventDefault(); const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of list){ const p = pt(ev), L = cur.p.length; if (Math.abs(p[0]-cur.p[L-2]) + Math.abs(p[1]-cur.p[L-1]) < 3) continue;
      drawSeg(cur, cur.p[L-2], cur.p[L-1], p[0], p[1]); cur.p.push(...p); pend.push(...p); } });
  const up = ()=>{ if (!cur) return; flush(); cur = null; };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
}
function canDraw(){ return G && G.ph === "draw" && ORDER[G.k] === ME && remain() > 0; }
function flush(){ if (!cur || !pend.length || !G) return; const pts = lastSent ? [...lastSent, ...pend] : pend;
  const ch = { i:cur.i, c:cur.c, w:cur.w, p:pts }; lastSent = pts.slice(-2); pend = []; LOC.push(ch);
  api(`g${G.n}/t${G.k}/s`, "POST", ch).catch(()=>{}); }
function stroke(ch){ ctx.strokeStyle = ctx.fillStyle = ch.c < 0 ? "#fffdf8" : COLORS[ch.c] || "#000"; ctx.lineWidth = ch.w / 1000 * cv.width; ctx.lineCap = ctx.lineJoin = "round"; }
function drawSeg(ch, x1, y1, x2, y2){ const k = cv.width / 1000; stroke(ch); ctx.beginPath(); ctx.moveTo(x1*k, y1*k); ctx.lineTo(x2*k, y2*k); ctx.stroke(); }
function drawChunk(ch){ if (!ch || !ch.p || ch.clr) return; const k = cv.width / 1000, p = ch.p; stroke(ch);
  if (p.length <= 2){ ctx.beginPath(); ctx.arc(p[0]*k, p[1]*k, ch.w/2000*cv.width, 0, 7); ctx.fill(); return; }
  ctx.beginPath(); ctx.moveTo(p[0]*k, p[1]*k); for (let i=2;i<p.length;i+=2) ctx.lineTo(p[i]*k, p[i+1]*k); ctx.stroke(); }
function chunks(){ const s = (T && T.s) || {}, u = (T && T.u) || {};
  /* desenatorul folosește bucățile lui locale, în ordinea desenării; cel care ghicește, ce vine din Firebase */
  const list = G && ORDER[G.k] === ME && LOC.length ? LOC : Object.keys(s).sort().map(k=>s[k]);
  let lc = -1; list.forEach((c,i)=>{ if (c && c.clr) lc = i; }); return list.slice(lc + 1).filter(c=>c && !u[c.i]); }
function redraw(){ if (!ctx) return; ctx.fillStyle = "#fffdf8"; ctx.fillRect(0, 0, cv.width, cv.height); chunks().forEach(drawChunk); }
function undo(){ if (!canDraw()) return; const u = (T && T.u) || {}; const id = [...mine].reverse().find(i=>!u[i]); if (!id) return;
  T = T || {}; T.u = Object.assign({}, u, { [id]: true }); redraw(); api(`g${G.n}/t${G.k}/u/${id}`, "PUT", true).catch(()=>{}); }
function clearAll(){ if (!canDraw()) return; LOC.push({ clr:1 }); mine = []; redraw(); api(`g${G.n}/t${G.k}/s`, "POST", { clr:1 }).catch(()=>{}); }

/* ---------- lobby ---------- */
function lobby(){
  ["b","d"].forEach(x=>{ const el = $("#s20P" + x); const o = x === ME || on(x); el.classList.toggle("on", o); el.querySelector("small").textContent = x === ME ? "tu · aici" : o ? "e aici ✓" : "încă nu a intrat"; });
  const both = on(OT), btn = $("#s20Start"), msg = $("#s20LMsg"), res = $("#s20Res");
  const ended = G && G.ph === "end", mid = G && G.ph && !ended;
  btn.disabled = !both || (ended && G.n >= GAMES);
  btn.textContent = mid ? "Continuă jocul" : ended ? (G.n >= GAMES ? "Ați jucat toate jocurile" : `Încă un joc (${G.n + 1}/${GAMES})`) : "Start";
  btn.classList.toggle("go", both && !btn.disabled);
  msg.innerHTML = both ? `<span class="ok">Sunteți amândoi aici ✨ Puteți începe!</span>` : `Așteaptă să intre și ${NM[OT]}…<br><small>Sună-l${OT === "d" ? "-o" : ""} și spune-i să deschidă ziua 20 📞</small>`;
  res.innerHTML = ended ? results() : "";
}
function results(){ const s = G.sc || { b:0, d:0 }, w = s.b === s.d ? null : s.b > s.d ? "b" : "d";
  return `<div class="s20-fin"><div class="s20-fh">Jocul ${G.n} s-a terminat</div>
    <div class="s20-pod"><div class="${w === "b" ? "w" : ""}"><b>${s.b}</b>Bobi</div><div class="${w === "d" ? "w" : ""}"><b>${s.d}</b>Diuța</div></div>
    <p>${w ? `🏆 <b>${NM[w]}</b> câștigă! Premiul: alege următorul film pe care îl vedeți împreună 🎬` : "Egalitate perfectă 🤝 Alegeți filmul împreună."}</p></div>`; }
async function start(){ const btn = $("#s20Start"); if (btn.disabled) return;
  if (G && G.ph && G.ph !== "end"){ show("s20Game"); render(); return; }
  btn.disabled = true; const n = G && G.ph === "end" ? G.n + 1 : 1;
  try { await api("game", "PUT", { n, k:0, ph:"pick", sc:{ b:0, d:0 }, by:ME, at:SV }); } catch(_){ btn.disabled = false; toast("Nu s-a putut porni. Mai încearcă."); } }

/* ---------- joc ---------- */
function remain(){ return G && G.t0 ? Math.max(0, SEC - (now() - G.t0) / 1000) : SEC; }
function turnStream(){ const key = G ? `g${G.n}/t${G.k}` : ""; if (key === sTk) return; if (sT) sT.close(); sT = null; sTk = key; T = null; mine = []; LOC = []; guessed = false; redraw(); $("#s20Gs").innerHTML = "";
  if (!key) return;
  sT = stream(key, (raw, path, type)=>{ const uLoc = T && T.u; T = raw || {}; if (uLoc) T.u = Object.assign({}, T.u, uLoc);
    if (/^\/s\/[^/]+$/.test(path) && type === "put" && !(raw && raw.s && raw.s[path.slice(3)] && raw.s[path.slice(3)].clr)){ if (!(ORDER[G.k] === ME && LOC.length)) drawChunk(raw.s[path.slice(3)]); }
    else if (!/^\/q/.test(path)) redraw();
    feed(); }); }
function feed(){ const q = (T && T.q) || {}, list = Object.keys(q).sort().map(k=>q[k]).filter(Boolean), drawer = ORDER[G.k] === ME;
  $("#s20Gs").innerHTML = list.slice(-6).map(g=>`<span class="${g.ok ? "ok" : g.near ? "near" : ""}">${drawer ? "" : "tu: "}${esc(g.ok ? "a ghicit! ✓" : g.t)}${g.near && !g.ok ? " · aproape!" : ""}</span>`).join("") || (drawer ? `<span class="mut">Aici vezi ce încearcă ${NM[OT]}…</span>` : ""); }
async function guess(){ const inp = $("#s20In"), t = inp.value.trim(); if (!t || !G || G.ph !== "draw" || ORDER[G.k] === ME || guessed) return; inp.value = "";
  const w = word(G.n, G.k, G.w), g = norm(t), ok = w.some(a=>norm(a) === g), near = !ok && w.some(a=>{ const n = norm(a); return n.length > 3 && (lev(n, g) <= (n.length > 7 ? 2 : 1) || (g.length > 3 && n.includes(g))); });
  api(`g${G.n}/t${G.k}/q`, "POST", { t, ok, near, ts:SV }).catch(()=>{});
  if (ok){ guessed = true; inp.blur(); try { await api("game", "PATCH", { ok:SV }); } catch(_){} if (navigator.vibrate) navigator.vibrate([20,40,60]); }
  else if (near) toast("Aproape! 🔥"); }
async function pick(j){ if (pickBusy || !G || G.ph !== "pick" || ORDER[G.k] !== ME) return; pickBusy = true;
  try { await api("game", "PATCH", { w:j, ph:"draw", t0:SV, ok:null }); } catch(_){ toast("Nu s-a putut alege. Mai încearcă."); } pickBusy = false; }
async function endTurn(){ /* doar desenatorul închide tura și dă punctele */
  if (!G || G.ph !== "draw" || ORDER[G.k] !== ME) return; const ok = G.ok && G.ok > 1 ? G.ok : 0, rem = ok ? Math.max(0, SEC - (ok - G.t0) / 1000) : 0;
  const pg = ok ? Math.round(100 + rem * 3) : 0, pd = ok ? Math.round(50 + rem * 2) : 0, sc = Object.assign({ b:0, d:0 }, G.sc);
  sc[OT] += pg; sc[ME] += pd;
  try { await api("game", "PATCH", { ph:"rev", sc, pts:{ g:pg, d:pd } }); } catch(_){} }
async function nextTurn(){ if (!G || G.ph !== "rev" || ORDER[G.k] !== ME) return; const k = G.k + 1;
  try { await api("game", "PATCH", k >= TURNS ? { ph:"end", w:null, t0:null, ok:null, pts:null } : { k, ph:"pick", w:null, t0:null, ok:null, pts:null }); } catch(_){} }
function hint(w, el, full){ const s = [...w], letters = s.map((c,i)=>/[\p{L}\p{N}]/u.test(c) ? i : -1).filter(i=>i >= 0);
  let h = 0; for (const c of w) h = (h * 31 + c.charCodeAt(0)) >>> 0; const show = new Set();
  const step = SEC / 6, cap = Math.max(1, Math.floor(letters.length * .6)), n = full ? letters.length : Math.min(cap, el < step * 1.5 ? 0 : Math.floor((el - step * 1.5) / step) + 1);
  const order = letters.slice().sort((a,b)=>((a * 7919 + h) % 97) - ((b * 7919 + h) % 97));
  for (let i=0;i<n && (full || letters.length > 2);i++) show.add(order[i]);
  return s.map((c,i)=>/[\p{L}\p{N}]/u.test(c) ? (show.has(i) ? `<b>${esc(c)}</b>` : "<i>_</i>") : c === " " ? "<u></u>" : esc(c)).join(""); }

function render(){
  if (!root.classList.contains("show")) return;
  if (!G || !G.ph || G.ph === "end"){ if (lastPh && lastPh !== "end" && G && G.ph === "end") confetti(innerWidth/2, innerHeight/3, 160); lastPh = G ? G.ph : ""; show("s20Lobby"); lobby(); turnStream(); return; }
  if (!$("#s20Game").classList.contains("on") && lastPh === "" ) { /* intră automat în joc când celălalt apasă Start */ }
  show("s20Game"); turnStream();
  const drawer = ORDER[G.k] === ME, dn = NM[ORDER[G.k]], gn = NM[drawer ? OT : ME], sc = G.sc || { b:0, d:0 };
  $("#s20Sb").textContent = sc.b; $("#s20Sd").textContent = sc.d;
  $("#s20Rd").innerHTML = `Jocul ${G.n} · Runda ${Math.floor(G.k / 2) + 1}/5`;
  root.classList.toggle("drawer", drawer && G.ph === "draw"); root.classList.toggle("guesser", !drawer && G.ph === "draw");
  const ov = $("#s20Ov"); let h = "";
  if (G.ph === "pick"){
    if (drawer){ h = `<div class="s20-card"><div class="s20-ch">E rândul tău să desenezi ✏️</div><p>Alege ce îi desenezi lui ${NM[OT]}:</p>
      <div class="s20-opts">${[0,1,2].map(j=>`<button data-j="${j}">${esc(word(G.n, G.k, j)[0])}</button>`).join("")}</div></div>`; }
    else h = `<div class="s20-card"><div class="s20-ch">${dn} alege ce desenează…</div><p class="s20-dots"><i></i><i></i><i></i></p><p>Pregătește-te să ghicești 👀</p></div>`;
    $("#s20Word").innerHTML = drawer ? "Alege un cuvânt" : `Desenează ${dn}`;
  } else if (G.ph === "draw"){
    const w = word(G.n, G.k, G.w)[0];
    $("#s20Word").innerHTML = drawer ? `Desenezi: <b>${esc(w)}</b>` : `<span class="s20-hint">${hint(w, SEC - remain(), G.ok > 1)}</span>`;
    if (G.ok && G.ok > 1) h = `<div class="s20-card mini"><div class="s20-ch">${drawer ? gn + " a ghicit! 🎉" : "Ai ghicit! 🎉"}</div></div>`;
  } else if (G.ph === "rev"){
    const w = word(G.n, G.k, G.w)[0], pt = G.pts || { g:0, d:0 };
    h = `<div class="s20-card"><div class="s20-ch">${pt.g ? (drawer ? `${gn} a ghicit!` : "Ai ghicit! 🎉") : "Timpul a expirat ⏰"}</div>
      <p>Era: <b class="s20-big">${esc(w)}</b></p>${pt.g ? `<p class="s20-pts">+${pt.g} ${gn} · +${pt.d} ${dn}</p>` : `<p>Nimeni nu primește puncte de data asta.</p>`}
      <p class="s20-mut">${G.k + 1 >= TURNS ? "Gata! Vedem cine a câștigat…" : `Urmează: desenează ${NM[ORDER[G.k + 1]]}`}</p></div>`;
    $("#s20Word").innerHTML = `<span class="s20-hint done">${hint(w, SEC, true)}</span>`;
    if (lastPh !== "rev" && pt.g) confetti(innerWidth/2, innerHeight/2.6, 60);
    clearTimeout(revT); if (drawer) revT = setTimeout(nextTurn, 4500);
  }
  ov.innerHTML = h; ov.classList.toggle("on", !!h); ov.classList.toggle("mini", G.ph === "draw");
  ov.querySelectorAll(".s20-opts button").forEach(b=>b.onclick = ()=>pick(+b.dataset.j));
  if (G.ph !== lastPh){ if (G.ph === "draw" && !drawer) setTimeout(()=>{ const i = $("#s20In"); if (i && innerWidth > 700) i.focus(); }, 300); }
  lastPh = G.ph; feed(); tick();
}
function tick(){ if (!G || !$("#s20Game").classList.contains("on")) return;
  const r = G.ph === "draw" ? remain() : G.ph === "pick" ? SEC : 0, el = $("#s20Tm"), ring = $("#s20Ring");
  el.textContent = Math.ceil(r); ring.style.strokeDashoffset = (1 - r / SEC) * 106.8; root.classList.toggle("late", G.ph === "draw" && r < 10);
  if (G.ph === "draw"){
    if (ORDER[G.k] !== ME){ const w = word(G.n, G.k, G.w)[0]; const hs = $(".s20-hint"); if (hs) hs.innerHTML = hint(w, SEC - r, G.ok > 1); }
    if (ORDER[G.k] === ME && ((G.ok && G.ok > 1) || r <= 0)){ if (!tick.busy){ tick.busy = true; flush(); setTimeout(()=>{ endTurn().finally(()=>{ tick.busy = false; }); }, G.ok > 1 ? 1200 : 300); } }
    if (ORDER[G.k] !== ME && r <= 0 && now() - G.t0 > (SEC + 6) * 1000 && !tick.busy2){ /* desenatorul s-a deconectat: închidem noi tura */
      tick.busy2 = true; const sc = Object.assign({ b:0, d:0 }, G.sc); api("game", "PATCH", { ph:"rev", sc, pts:{ g:0, d:0 } }).finally(()=>{ tick.busy2 = false; }); }
  }
  if (G.ph === "rev" && ORDER[G.k] !== ME && !on(OT) && !tick.busy3){ tick.busy3 = true; setTimeout(()=>{ tick.busy3 = false; if (G.ph === "rev" && !on(OT)){ const k = G.k + 1; api("game", "PATCH", k >= TURNS ? { ph:"end" } : { k, ph:"pick", w:null, t0:null, ok:null, pts:null }); } }, 7000); }
}

/* ---------- conectare ---------- */
async function beat(){ const t = Date.now(); try { const ts = await api(`on/${ME}`, "PUT", SV); if (typeof ts === "number") OFF = ts - (t + Date.now()) / 2; net(true); } catch(_){ net(false); } }
function open(){ build(); root.classList.add("show"); show("s20Lobby"); lastPh = ""; lobby();
  beat(); beatI = setInterval(()=>{ beat(); if (!G || G.ph === "end" || !G.ph) lobby(); }, 8000);
  sP = stream("on", raw=>{ P = raw || {}; if (!G || !G.ph || G.ph === "end") lobby(); });
  sG = stream("game", raw=>{ const prev = G; G = raw && raw.ph ? raw : null; if (G && prev && G.k !== prev.k) { /* tură nouă */ } render(); });
  tickI = setInterval(tick, 250); flushI = setInterval(flush, 70);
  addEventListener("pagehide", leave); }
function leave(){ try { navigator.sendBeacon && fetch(`${ROOM}/on/${ME}.json`, { method:"PUT", body:"0", keepalive:true }); } catch(_){} }
function close(){ root.classList.remove("show"); [sP, sG, sT].forEach(s=>s && s.close()); sP = sG = sT = null; sTk = ""; clearInterval(beatI); clearInterval(tickI); clearInterval(flushI); clearTimeout(revT); leave(); root.innerHTML = ""; G = null; }
window.R20_READY = R20_READY; window.openDay20 = open;
if (Q.get("auto") === "20" && R20_READY) addEventListener("load", ()=>setTimeout(open, 400)); /* doar pentru testare */
})();
