/* ziua 22: „Drumul spre tine” (film; textele și contorul sunt sincronizate cu video.currentTime) */
(function(){
const READY = false; /* true = live */
const Q = new URLSearchParams(location.search);
const MESAJE = {
  1: "oricât de departe plec, drumul meu se termină tot la geamul tău.\nsunt acasă, bebeule ❤️",
  2: "bucureștiul are milioane de lumini. eu o căutam pe asta.\nsunt acasă, bebeule ❤️",
  3: "acasă nu-i o adresă. deși, dacă întreabă cineva, e Uranus 9.\nte iubesc, bebeule ❤️" };
const MESAJ = MESAJE[READY ? 1 : (Q.get("mesaj") || 1)] || MESAJE[1];
const CAP = [[1.8,5.3,"pe Pământ sunt vreo 8 miliarde de oameni"],[5.9,9.6,"eu mă grăbeam spre unul singur"],[12.6,16,"hai că nu-i așa departe"],[26.6,30,"gata, aproape am ajuns"],[49.3,52.4,"maimuța de la ușă zice bună"]];
const KM = [411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,411272,407357,398084,386108,370753,350102,325598,298787,271212,244418,217117,187792,157644,127874,99680,74263,49282,24978,14000,13133,10922,7952,4806,2069,1500,1460,1366,1280,1201,1126,1056,988,922,856,790,720,647,558,451,343,246,167,106,61,30,12,6,5,5,5,5,5,5,4,2,1,0,0,0]; /* metri rămași, la fiecare 0,5 s */
const T_MSG = 62.5;
let el, v, km, kmb, cap, ms, raf = 0, uiT = 0, curCap = -1, lastKm = "";
const $ = s=>el.querySelector(s);
function build(){
  el = document.createElement("div"); el.className = "d22"; el.setAttribute("role","dialog"); el.setAttribute("aria-label","Ziua 22: Drumul spre tine");
  el.innerHTML = `<div class="d22-st"><video playsinline webkit-playsinline preload="auto" poster="drum/poster.jpg" src="drum/film.mp4"></video>
    <div class="d22-km"><b></b><i>până la tine</i></div><div class="d22-cap" aria-live="polite"></div><div class="d22-ms"></div><div class="d22-sp"></div>
    <div class="d22-go"><h2>Drumul spre tine</h2><p>un film foarte scurt, cu un singur spectator.<br>dă sunetul tare și stinge lumina.</p><button class="d22-pl" aria-label="Pornește filmul"></button><small></small></div>
    <button class="d22-m" aria-label="Oprește sunetul">🔊</button><button class="d22-x" aria-label="Închide">✕</button><button class="d22-re">↻ mai vreau o dată</button></div>`;
  document.body.appendChild(el);
  v = $("video"); km = $(".d22-km"); kmb = $(".d22-km b"); cap = $(".d22-cap"); ms = $(".d22-ms");
  MESAJ.split("\n").forEach((r,i)=>{ if (i) ms.appendChild(document.createElement("br")); r.split(" ").forEach(w=>{ const s = document.createElement("span"); s.textContent = w; ms.append(s," "); }); });
  [...ms.querySelectorAll("span")].forEach((s,i)=>s.style.transitionDelay = i*.17 + "s");
  $(".d22-pl").onclick = play; $(".d22-re").onclick = play; $(".d22-x").onclick = close;
  $(".d22-m").onclick = e=>{ v.muted = !v.muted; e.currentTarget.textContent = v.muted ? "🔇" : "🔊"; e.currentTarget.setAttribute("aria-label", v.muted ? "Pornește sunetul" : "Oprește sunetul"); ui(); };
  el.addEventListener("click", ui); addEventListener("resize", place);
  v.addEventListener("waiting", ()=>el.classList.add("wait")); ["playing","canplay","ended"].forEach(e=>v.addEventListener(e, ()=>el.classList.remove("wait")));
  v.addEventListener("ended", ()=>el.classList.add("end"));
  v.addEventListener("error", ()=>{ el.classList.remove("play","wait"); $("small").textContent = "nu s-a încărcat filmul. mai apasă o dată, te rog."; });
  document.addEventListener("visibilitychange", ()=>{ if (!el.classList.contains("play")) return; if (document.hidden) v.pause(); else if (!v.ended) v.play().catch(()=>el.classList.remove("play")); });
}
/* mesajul stă pe peretele gol de deasupra biroului, oricât ar tăia ecranul din film */
function place(){ const r = $(".d22-st").getBoundingClientRect(), vh = Math.max(r.height, r.width*1872/864), y = (r.height - vh)/2 + vh*.262; ms.style.top = Math.max(64, y) + "px"; }
function ui(){ el.classList.add("ui"); clearTimeout(uiT); uiT = setTimeout(()=>el.classList.remove("ui"), 2600); }
function play(){ $("small").textContent = ""; if (v.error) v.load(); el.classList.remove("end"); if (v.ended || el.classList.contains("play")) v.currentTime = 0; el.classList.add("play");
  const p = v.play(); if (p) p.catch(()=>{ el.classList.remove("play","wait"); $("small").textContent = "mai apasă o dată, te rog."; }); if (!raf) raf = requestAnimationFrame(tick); }
function dist(t){ const x = Math.min(KM.length-1.001, Math.max(0, t*2)), i = Math.floor(x), m = KM[i] + (KM[i+1]-KM[i])*(x-i); return m >= 1000 ? (m >= 20000 ? Math.round(m/1000) : (m/1000).toFixed(1).replace(".",",")) + " km" : Math.round(m) + " m"; }
function sync(t){
  const s = dist(t); if (s !== lastKm) kmb.textContent = lastKm = s;
  km.classList.toggle("on", t > 9.8 && t < 22.4 || t > 25 && t < 43.6);
  const c = CAP.findIndex(x=>t >= x[0] && t < x[1]); if (c !== curCap){ curCap = c; if (c >= 0) cap.textContent = CAP[c][2]; cap.classList.toggle("on", c >= 0); }
  ms.classList.toggle("on", t >= T_MSG);
}
function tick(){ raf = 0; if (!el.classList.contains("show")) return; sync(v.currentTime); raf = requestAnimationFrame(tick); }
function close(){ v.pause(); el.classList.remove("show","play","end","wait","ui"); v.currentTime = 0; sync(0); document.body.style.overflow = ""; }
window.R22_READY = READY || Q.has("preview");
window.openDay22 = function(){ if (!el) build(); document.body.style.overflow = "hidden"; el.classList.add("show"); place(); };
})();
