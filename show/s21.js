/* ziua 21: „Cine e mai probabil să…?” (show TV cu palete; Bobi joacă primul, Diuța își compară paletele cu ale lui) */
(function(){
const Q = new URLSearchParams(location.search);
const DB = localStorage.getItem("b8db") || "https://advent-diuta-default-rtdb.europe-west1.firebasedatabase.app";
const ME = Q.get("cine") === "b" || Q.get("cine") === "d" ? Q.get("cine") : (localStorage.getItem("b8me") || "d");
const ROOM = `${DB}/show/${Q.get("camera") ? "test-" + Q.get("camera").replace(/\W/g,"") : "diuta-bobi-2026"}`;
const R21_READY = Q.has("preview");
const SEC = +Q.get("sec") || 7;
const CARDS = [
 "plângă la un film de animație","supraviețuiască mai mult într-o apocalipsă zombi","trimită primul mesaj după o ceartă",
 "mănânce pe ascuns ultima prăjitură din frigider","fie un vrăjitor mai bun la Hogwarts","se rătăcească prin IKEA",
 "adopte 5 pisici fără să-l întrebe pe celălalt","devină celebru pe TikTok fără să vrea","facă mai multă dramă la Insula Iubirii",
 "deschidă cadourile înainte de Crăciun","doarmă până la prânz în ziua de Crăciun","câștige o întrecere de mâncat sushi",
 "conducă primul Diuța-mobilul","reziste mai mult o zi întreagă fără telefon","uite unde a pus cheile de 3 ori în aceeași zi"];
const PRIZES = [ /* prag minim de sincronizare, premiu */
 [90, "Ziua Diuței", "Când vine Bobi acasă, o zi întreagă decizi tu tot: ce mâncăm, unde mergem, ce vedem. Bobi zice doar „da”."],
 [75, "Bobi merge la Matchaty", "Te duce la Matchaty, bea o matcha întreagă și nu comentează deloc."],
 [50, "Ucenicul de prăjituri", "Faceți împreună prăjitura ta preferată. Tu ești șefa, Bobi e ucenicul cu șorț."],
 [0, "Premiul de consolare", "Bobi te duce tot la Matchaty… dar cu comentarii 😅"]];
const TITLES = [[90,"Suflete pereche 💞"],[75,"Aproape telepați ✨"],[50,"Pe aceeași lungime de undă 📻"],[0,"Mai avem de lucru 😅"]];
const NM = { b:"Bobi", d:"Diuța" };

/* ---------- Firebase ---------- */
const api = (p, m = "GET", b) => fetch(`${ROOM}/${p}.json`, m === "GET" ? undefined : { method:m, body:JSON.stringify(b) }).then(r=>r.ok ? r.json() : Promise.reject(r.status));
let es = null;
function watch(p, cb){ if (es) es.close(); let raw = null; es = new EventSource(`${ROOM}/${p}.json`);
  const on = e=>{ try { const m = JSON.parse(e.data); if (m.path === "/") raw = m.data; else { raw = raw || {}; const ks = m.path.split("/").filter(Boolean); let o = raw; ks.slice(0,-1).forEach(k=>{ o[k] = o[k] || {}; o = o[k]; }); if (e.type === "patch") Object.assign(o[ks[ks.length-1]] = o[ks[ks.length-1]] || {}, m.data); else o[ks[ks.length-1]] = m.data; } cb(raw); } catch(_){} };
  es.addEventListener("put", on); es.addEventListener("patch", on); }

/* ---------- sunete (WebAudio, fără fișiere) ---------- */
let AC = null, mute = localStorage.getItem("s21mute") === "1";
function ac(){ if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch(_){} if (AC && AC.state === "suspended") AC.resume(); return AC; }
function tone(f1, f2, dur, type = "sine", vol = .18, delay = 0){ const a = ac(); if (!a || mute) return; const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05); }
function applause(len = 1.6){ const a = ac(); if (!a || mute) return; const n = a.sampleRate * len, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i=0;i<n;i++){ const clap = Math.random() < .004 ? 1 : 0; d[i] = (Math.random()*2-1) * (.25 + clap) * Math.pow(1 - i/n, 1.4); }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = .6; g.gain.value = .5;
  s.buffer = buf; s.connect(f).connect(g).connect(a.destination); s.start(); }
const SND = { pick:()=>tone(520, 780, .12, "triangle", .15), tick:()=>tone(1200, 1100, .05, "square", .04),
  match:()=>{ tone(660, 660, .12, "triangle", .2); tone(880, 880, .12, "triangle", .2, .12); tone(1320, 1320, .35, "triangle", .2, .24); applause(1.8); },
  miss:()=>{ tone(300, 180, .6, "sawtooth", .08); tone(220, 140, .7, "sawtooth", .06, .05); }, late:()=>tone(400, 120, .5, "square", .08), fan:()=>{ [523,659,784,1047].forEach((f,i)=>tone(f, f, .25, "triangle", .16, i*.12)); setTimeout(()=>applause(2.6), 500); } };

/* ---------- interfață ---------- */
const root = document.createElement("div"); root.className = "t21"; root.id = "d21t"; document.body.appendChild(root);
const $ = s => root.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
const paddle = (x, cls = "") => `<div class="t21-pad ${x} ${cls}"><div class="t21-disc"><b>${NM[x].toUpperCase()}</b><small>${x === "b" ? "🎅" : "🎀"}</small></div><i></i></div>`;
let B = null, D = null, i = 0, score = 0, streak = 0, timer = 0, tStart = 0, picked = false, autoT = 0;

function frame(inner){
  root.innerHTML = `<div class="t21-beam l"></div><div class="t21-beam r"></div>
  <button class="t21-x" aria-label="Închide">×</button><button class="t21-mute" aria-label="Sunet">${mute ? "🔇" : "🔊"}</button>
  <div class="t21-stage"><div class="t21-marq"><span>Cine e mai probabil să…?</span></div><div class="t21-body">${inner}</div></div>
  <div class="t21-crowd" id="t21Crowd">${Array.from({length:14}, (_,k)=>`<i style="--d:${(k*37%10)/10}s;--h:${30 + (k*53%18)}px"></i>`).join("")}</div>`;
  $(".t21-x").onclick = close; $(".t21-mute").onclick = ()=>{ mute = !mute; localStorage.setItem("s21mute", mute ? "1" : "0"); $(".t21-mute").textContent = mute ? "🔇" : "🔊"; };
}
function cheer(){ const c = $("#t21Crowd"); if (!c) return; c.classList.remove("go"); void c.offsetWidth; c.classList.add("go"); }

/* ---------- intrare ---------- */
async function open(){ root.classList.add("show"); frame(`<div class="t21-load">Se aprind reflectoarele…</div>`);
  try { [B, D] = await Promise.all([api("b"), api("d")]); } catch(_){ frame(`<div class="t21-load">Nu s-a putut conecta. Verifică internetul și mai încearcă.</div>`); return; }
  if (ME === "b") return bobiIntro();
  if (D && D.done) return results();
  if (!B || !B.done) return waitBobi();
  intro(); }
function intro(){
  frame(`<div class="t21-host">🎙️</div><h2 class="t21-h">Bine ai venit în emisiune, ${NM[ME]}!</h2>
    <p class="t21-p">${ME === "d" ? `Bobi a ridicat deja paletele în culise. Acum e rândul tău: la fiecare întrebare ai <b>${SEC} secunde</b> să ridici paleta. Apoi vezi ce a ales el.<br><br><b>MECI</b> înseamnă puncte și aplauze. <b>DISPUTĂ</b>… vezi tu 😏` : ""}</p>
    <div class="t21-prz"><b>În joc:</b> ${PRIZES.slice(0,3).map(p=>`<span>${p[0]}%+ · ${esc(p[1])}</span>`).join("")}</div>
    <div class="t21-pads demo">${paddle("b")}${paddle("d")}</div>
    <button class="t21-btn" id="t21Go">Intră în emisiune ✨</button>`);
  $("#t21Go").onclick = ()=>{ ac(); SND.fan(); cheer(); i = firstUnanswered(); setTimeout(card, 900); };
}
function firstUnanswered(){ const a = (D && D.a) || {}; let k = 0; while (k < CARDS.length && a[k]) k++; score = (D && D.sc) || 0; return k; }
function waitBobi(){
  frame(`<div class="t21-host">🎬</div><h2 class="t21-h">Culisele sunt încă ocupate…</h2><p class="t21-p">Bobi își pregătește paletele pentru emisiune. Imediat ce termină, se aprind reflectoarele și intri tu.</p><div class="t21-dots"><i></i><i></i><i></i></div>`);
  watch("b/done", v=>{ if (v){ es.close(); api("b").then(b=>{ B = b; intro(); }); } });
}

/* ---------- jocul Diuței ---------- */
function card(){
  if (i >= CARDS.length) return finish();
  picked = false; clearInterval(timer); clearTimeout(autoT);
  const mult = streak >= 2 ? 3 : streak === 1 ? 2 : 1;
  frame(`<div class="t21-top"><span>Întrebarea ${i+1}/${CARDS.length}</span><span class="t21-sc">⭐ <b id="t21Sc">${score}</b>${mult > 1 ? ` <em>x${mult}</em>` : ""}</span></div>
    <div class="t21-card" id="t21Card"><small>Cine e mai probabil să…</small><p>${esc(CARDS[i])}?</p><div class="t21-time"><i id="t21T"></i></div></div>
    <div class="t21-mid" id="t21Mid"></div>
    <div class="t21-pads" id="t21Pads">${paddle("b")}${paddle("d")}</div>`);
  root.querySelectorAll("#t21Pads .t21-pad").forEach(p=>p.onclick = ()=>pick(p.classList.contains("b") ? "b" : "d"));
  tStart = performance.now(); let lastS = SEC;
  timer = setInterval(()=>{ const r = Math.max(0, SEC - (performance.now() - tStart) / 1000); const t = $("#t21T"); if (t) t.style.transform = `scaleX(${r / SEC})`;
    if (Math.ceil(r) < lastS && r < 3.5 && r > 0){ lastS = Math.ceil(r); SND.tick(); }
    $("#t21Card") && $("#t21Card").classList.toggle("late", r < 2.5);
    if (r <= 0) pick(null); }, 50);
}
function pick(x){
  if (picked) return; picked = true; clearInterval(timer);
  const left = Math.max(0, SEC - (performance.now() - tStart) / 1000), bx = B.a && B.a[i], com = B.c && B.c[i];
  const pads = root.querySelectorAll("#t21Pads .t21-pad");
  pads.forEach(p=>{ const me = p.classList.contains(x || "-"); p.classList.toggle("up", me); p.classList.toggle("dim", !me); p.onclick = null; });
  if (x){ SND.pick(); if (navigator.vibrate) navigator.vibrate(15); } else SND.late();
  const ok = !!x && x === bx, mult = streak >= 2 ? 3 : streak === 1 ? 2 : 1, pts = ok ? Math.round((100 + left * 15) * mult) : 0;
  setTimeout(()=>{
    const mid = $("#t21Mid"); if (!mid) return;
    $("#t21Pads").classList.add("gone");
    mid.innerHTML = `<div class="t21-rev"><span>Tu:</span>${x ? paddle(x, "mini up") : '<b class="t21-none">–</b>'}<span style="margin-left:14px">Bobi:</span>${paddle(bx || "b", "mini up")}</div>
      <div class="t21-stamp ${ok ? "ok" : "no"}">${!x ? "PREA TÂRZIU ⏰" : ok ? "MECI! ✨" : "DISPUTĂ! ⚔️"}</div>
      ${ok ? `<div class="t21-pts">+${pts}${mult > 1 ? ` <em>(x${mult})</em>` : ""}</div>` : ""}
      ${com ? `<div class="t21-com"><b>Bobi:</b> ${esc(com)}</div>` : ""}
      <button class="t21-btn sm" id="t21Next">${i + 1 >= CARDS.length ? "Vezi rezultatul 🏆" : "Următoarea ➜"}</button>`;
    if (ok){ streak++; score += pts; SND.match(); cheer(); confetti(innerWidth/2, innerHeight*.42, 70); } else { streak = 0; SND.miss(); }
    const sc = $("#t21Sc"); if (sc) sc.textContent = score;
    api(`d/a/${i}`, "PUT", x || "-").catch(()=>{}); api("d/sc", "PUT", score).catch(()=>{});
    D = D || {}; D.a = D.a || {}; D.a[i] = x || "-";
    $("#t21Next").onclick = ()=>{ i++; card(); };
  }, 650);
}
async function finish(){
  const m = matches(); const sync = Math.round(m / CARDS.length * 100);
  try { await api("d", "PATCH", { done:{ ".sv":"timestamp" }, sc:score, sync }); } catch(_){}
  D = Object.assign(D || {}, { done:Date.now(), sc:score, sync }); results(true);
}
function matches(){ let m = 0; for (let k=0;k<CARDS.length;k++) if (D && D.a && B && B.a && D.a[k] && D.a[k] === B.a[k]) m++; return m; }

/* ---------- rezultat (pentru amândoi) ---------- */
function results(fresh){
  const m = matches(), sync = Math.round(m / CARDS.length * 100), t = TITLES.find(x=>sync >= x[0])[1], pr = PRIZES.find(x=>sync >= x[0]);
  frame(`<div class="t21-res"><div class="t21-eye">Rezultatul emisiunii</div>
    <div class="t21-ring" style="--p:${sync}"><b id="t21Pc">0%</b><small>sincronizare</small></div>
    <h2 class="t21-h">${t}</h2><p class="t21-p">${m} din ${CARDS.length} meciuri · ⭐ ${D.sc || 0} puncte</p>
    <div class="t21-win"><small>${ME === "d" ? "Ai câștigat" : "Diuța a câștigat"}</small><b>🎁 ${esc(pr[1])}</b><p>${esc(pr[2])}</p></div>
    <div class="t21-list">${CARDS.map((c,k)=>{ const a = D.a && D.a[k], b = B && B.a && B.a[k], ok = a && a === b;
      return `<div class="${ok ? "ok" : ""}"><span>${esc(c)}</span><em><i class="d">${a === "-" || !a ? "–" : NM[a]}</i><i class="b">${b ? NM[b] : "–"}</i></em></div>`; }).join("")}
      <div class="t21-leg"><i class="d">Diuța</i><i class="b">Bobi</i></div></div>
    <button class="t21-btn sm" id="t21Done">Închide</button></div>`);
  $("#t21Done").onclick = close;
  const pc = $("#t21Pc"), t0 = performance.now(); (function up(tt){ const p = Math.min(1, (tt - t0) / 1400); pc.textContent = Math.round(sync * (1 - Math.pow(1-p, 3))) + "%"; if (p < 1) requestAnimationFrame(up); })(t0);
  if (fresh){ SND.fan(); cheer(); setTimeout(()=>confetti(innerWidth/2, innerHeight/3, 160), 600); }
}

/* ---------- Bobi joacă primul (fără cronometru, cu comentarii opționale) ---------- */
function bobiIntro(){
  if (B && B.done){ if (D && D.done) return results();
    frame(`<div class="t21-host">✅</div><h2 class="t21-h">Paletele tale sunt gata!</h2><p class="t21-p">Ai răspuns la toate. Când joacă Diuța, aici vezi rezultatul vostru.</p>${D && D.a ? `<p class="t21-p">Diuța e la întrebarea ${Object.keys(D.a).length}/${CARDS.length}…</p>` : ""}
      <button class="t21-btn sm" id="t21Redo">Schimbă răspunsurile</button>`);
    $("#t21Redo").onclick = ()=>{ i = 0; bobiCard(); }; return; }
  frame(`<div class="t21-host">🎙️</div><h2 class="t21-h">Culisele, Bobi</h2><p class="t21-p">Tu joci primul. Ridică paleta la fiecare întrebare, cum crezi tu sincer. Dacă vrei, scrie și un comentariu scurt: Diuța îl vede după ce își ridică paleta.</p>
    <button class="t21-btn" id="t21Go">Încep ✨</button>`);
  $("#t21Go").onclick = ()=>{ ac(); i = 0; while (B && B.a && B.a[i]) i++; if (i >= CARDS.length) i = 0; bobiCard(); };
}
function bobiCard(){
  if (i >= CARDS.length){ api("b/done", "PUT", { ".sv":"timestamp" }).then(()=>{ B.done = 1; SND.fan(); bobiIntro(); }).catch(()=>toast("Nu s-a putut salva. Mai încearcă.")); return; }
  B = B || {}; B.a = B.a || {}; B.c = B.c || {}; const cur = B.a[i];
  frame(`<div class="t21-top"><span>Culise · ${i+1}/${CARDS.length}</span></div>
    <div class="t21-card"><small>Cine e mai probabil să…</small><p>${esc(CARDS[i])}?</p></div>
    <div class="t21-mid"><input class="t21-in" id="t21Com" maxlength="120" placeholder="Comentariu pentru Diuța (opțional)" value="${esc(B.c[i] || "")}"></div>
    <div class="t21-pads" id="t21Pads">${paddle("b", cur === "b" ? "up" : "")}${paddle("d", cur === "d" ? "up" : "")}</div>
    <div class="t21-nav">${i ? `<button class="t21-btn sm ghost" id="t21Prev">⟵ Înapoi</button>` : ""}<button class="t21-btn sm" id="t21Nx" ${cur ? "" : "disabled"}>${i + 1 >= CARDS.length ? "Gata ✓" : "Următoarea ➜"}</button></div>`);
  root.querySelectorAll("#t21Pads .t21-pad").forEach(p=>p.onclick = ()=>{ const x = p.classList.contains("b") ? "b" : "d"; B.a[i] = x; SND.pick();
    root.querySelectorAll("#t21Pads .t21-pad").forEach(q=>q.classList.toggle("up", q === p)); $("#t21Nx").disabled = false; });
  $("#t21Nx").onclick = async ()=>{ const c = $("#t21Com").value.trim(); B.c[i] = c;
    try { await api(`b/a/${i}`, "PUT", B.a[i]); await api(`b/c/${i}`, "PUT", c || null); } catch(_){ toast("Nu s-a putut salva. Verifică internetul."); return; } i++; bobiCard(); };
  const pv = $("#t21Prev"); if (pv) pv.onclick = ()=>{ i--; bobiCard(); };
}

function close(){ clearInterval(timer); clearTimeout(autoT); if (es) es.close(); root.classList.remove("show"); root.innerHTML = ""; }
window.R21_READY = R21_READY; window.openDay21 = open;
if (Q.get("auto") === "21" && R21_READY) addEventListener("load", ()=>setTimeout(open, 400)); /* doar pentru testare */
})();
