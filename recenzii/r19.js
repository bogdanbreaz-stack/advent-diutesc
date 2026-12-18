/* ziua 19: Recenziile Diuței (pagină de tip hartă cu recenzii) */
(function(){
const R9_READY = new URLSearchParams(location.search).has("preview");
const DB = (typeof B8_DB !== "undefined" ? B8_DB : "");
const ME = (typeof B8_ME !== "undefined" ? B8_ME : "d");
const ZILE = Math.floor((new Date(2026,11,19) - new Date(2023,2,13)) / 864e5); /* zile de la prima întâlnire */
const fmt = n => n.toLocaleString("ro-RO");

/* ---------- conținut (texte provizorii, se înlocuiesc cu ale lui Bobi) ---------- */
const HERO = ["hero","g1","g2","g3","g4","g5","g6"].map(n=>`recenzii/p/${n}.webp`);
const RV = [
  { n:"Morsa de pluș maro", av:"🦭", c:"#d9c2a3", m:"Recenzent din 2023 · primul cadou", s:5, t:"acum 3 ani",
    x:"Am fost primul cadou de la Bobi, de ziua ei, împreună cu o brățară subțire de argint și o floare făcută dintr-o sticlă verde de Tușnad.\nBrățara a primit locul de onoare. Eu am primit patul și toate îmbrățișările. Nu m-a dat niciodată mai departe, nu m-a uitat în niciun sertar.\nRecomand cu toată blana." },
  { n:"Cheesecake-ul cu zmeură", av:"🍰", c:"#f6c9d3", m:"Local Guide · 1 recenzie", s:5, t:"de ziua lui Bobi",
    x:"Am fost făcut de mâna ei, cu glazură roz de zmeură, pentru ziua lui Bobi.\nEl a crezut că sunt CUMPĂRAT.\nAm stat o seară întreagă la frigider ca să arăt așa, și el m-a comparat cu o vitrină. Cinci stele pentru ea. Pentru simțul lui de detectiv, mai discutăm." },
  { n:"Shumi", av:"🐢", c:"#b9dcb0", m:"Țestoasă · 1 recenzie · a scris-o în 3 luni", s:5, t:"acum foarte mult timp",
    x:"Sunt cu ea de dinainte de el. Mă hrănește, îmi vorbește, mă scoate la soare.\nDe ceva vreme vine des un băiat. Nu mă salută. Nici eu pe el.\nDar o face să râdă, așa că îl tolerez. Încet. Ca tot ce fac." },
  { n:"Pisica de la bunici", av:"🐈", c:"#f2d7a8", m:"Locuiește la sat · 2 recenzii", s:5, t:"anul acesta",
    x:"Locuiesc la bunicii ei. M-au găsit și m-au luat la ei, iar ea m-a iubit din prima zi.\nCând vine, primesc mai multe mângâieri decât tot restul anului.\nȘtiu un secret: își dorește de mult o pisică a ei. Sper că cineva important citește asta." },
  { n:"Diuța-mobilul", av:"🚗", c:"#cfe3f5", m:"Chevrolet Spark · parcat de mult", s:2, t:"de când și-a luat carnetul",
    x:"Sunt mașina ei de când și-a luat carnetul. De atunci stau parcat.\nAm roți, am benzină, am toate dotările. Îmi lipsește un singur lucru: șoferița.\nÎntre timp, un băiat pe nume Bobi se tot uită la mine și spune că mă cumpără el. Tatăl ei zice că nu. Ea zice că nu.\nDouă stele. Nu pentru ea, pentru că nu mă plimbă. Diuța, te rog, o tură. Promit că sunt cuminte." },
  { n:"Papucii Adidas gri", av:"👟", c:"#d7d7dc", m:"Piele întoarsă · veterani de vacanță", s:5, t:"în fiecare vacanță",
    x:"Am fost cu ea în vacanțe și, ca orice pereche de papuci din istoria ei, i-am făcut bășici și bătături.\nNu e ceva personal. E tradiție.\nEa ne poartă oricum, cu mândrie, și nu ne lasă acasă. Cinci stele pentru curaj." },
  { n:"Mănușa de schi", av:"🧤", c:"#cfd8f7", m:"Echipament de iarnă · 1 recenzie", s:5, t:"sezonul trecut",
    x:"Patru degete intră perfect. Degetul mic ajunge doar pe la jumătate, așa că restul stă gol și toată lumea crede că are un deget mic uriaș.\nAdevărul e că are cel mai mic și mai drăguț deget din toată stațiunea.\nBobi râde de fiecare dată. Eu îl țin la cald oricum." },
  { n:"Salata de castraveți", av:"🥒", c:"#cbe9c0", m:"cu tahini, Philadelphia, ceapă și avocado", s:5, t:"de câteva ori pe lună",
    x:"Vreau să se știe adevărul: rețeta e a EI. Ea m-a inventat și ea l-a învățat pe Bobi să mă facă.\nDe atunci el spune tuturor că sunt rețeta LUI.\nMama mea e Diuța. Bobi e doar tatăl vitreg care mă face des." },
  { n:"Laptopul de facultate", av:"💻", c:"#dde1e6", m:"Randează din 2022 · ventilatoare obosite", s:5, t:"în sesiunea de predări",
    x:"Am fost cumpărat ca să-i randez proiectele de design interior. Am randat camere, mobilă, lumini, case întregi.\nEa a stat lângă mine nopți la rând, cocoșată, cu umerii încordați. Eu mă încingeam, ea se încorda.\nBobi îi recomandă pauze și un masaj la umeri. Eu îi recomand să mă mai închidă din când în când.\nRezultatul: o absolventă de design interior. A meritat fiecare ventilator." },
  { n:"Veev-ul cu piersică", av:"💨", c:"#ffd9bf", m:"Prima versiune · capete schimbate des", s:3, t:"din când în când",
    x:"Mă schimbă după chef: capăt nou, aromă nouă, iar la final tot la piersică ajunge.\nUneori mă uită zile întregi, apoi se întoarce. E o relație complicată, de aici cele trei stele.\nBobi zice că ar trebui să mă lase de tot. Sincer… are dreptate. Ar fi cea mai frumoasă recenzie pe care aș putea s-o scriu." },
  { n:"Cartofii prăjiți din Palma", av:"🍟", c:"#ffe7a3", m:"Victime · Mallorca, 2025", s:1, t:"toamna trecută",
    x:"Stăteam liniștiți lângă burger, în camera din Palma. Apoi a venit perna lui Bobi.\nAm zburat. Ea s-a enervat pe el, noi am rămas pe jos.\nO stea, dar nu pentru ea. Ea a fost singura care ne-a plâns de milă." },
];
const BOBI = { n:"Bobi", av:"B", c:"linear-gradient(135deg,#c8323c,#e76f51)", m:`Local Guide · Nivelul 10 · ${fmt(ZILE)} de vizite`, s:5, t:"acum 1 minut", ph:["recenzii/p/b1.webp","recenzii/p/b2.webp","muzeu/sevilla-1-noi.jpg"],
  x:`Vin aici de ${fmt(ZILE)} de zile și încă n-am găsit nimic mai bun în tot orașul. Nici în alte orașe, și am căutat prin multe, cu ea de mână.\n\n[Aici vine recenzia lui Bobi: ce iubește la ea, ce s-a schimbat la el de când e ea, anul acesta și fraza de final.]\n\nCinci stele, pentru că atât se poate da. Te iubesc, Diuța.` };
const QA = [
  { q:"Acceptă rezervări pe viață?", a:"Da. Am făcut deja una, pe 13 martie 2023, la bordură. Nu o anulez." },
  { q:"Se poate veni fără programare?", a:"Da, dar e recomandat să aduci o matcha sau o cafea cu mult lapte." },
  { q:"E pet-friendly?", a:"Foarte. Shumi e rezidentă permanentă, iar o pisică e pe lista de așteptare." },
  { q:"Merită drumul de la București?", a:"Fiecare kilometru. Și curând nu mai e nevoie de drum." },
];
const POP = [ /* ora, înălțime, comentariu */
  [8,14,"Încă doarme. Nu deranjați."],[10,30,"Prima cafea cu mult lapte."],[12,48,"Ora prânzului, ceva vegetarian."],
  [14,40,"Randează proiecte, cocoșată."],[16,62,"Pofta de matcha."],[18,74,"Face prăjituri. Cel mai bun moment să treci."],
  [20,88,"Seara cu Bobi și cu Harry Potter."],[22,100,"Cel mai aglomerat: Bobi la telefon."],[24,70,"🐛❤️ și noapte bună."]];

/* ---------- harta ---------- */
function mapSvg(){
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><pattern id="r9g" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r=".8" fill="#fff" opacity=".7"/><circle cx="10" cy="11" r=".6" fill="#fff" opacity=".6"/></pattern>
  <linearGradient id="r9w" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#a9cfe6"/><stop offset="1" stop-color="#8fbfdc"/></linearGradient></defs>
  <rect width="400" height="300" fill="#e9eff3"/>
  <path d="M-10 40 L90 30 L120 95 L40 120 Z" fill="#d6e6d2"/><path d="M250 20 L340 10 L360 70 L280 85 Z" fill="#d6e6d2"/><path d="M300 200 L410 190 L410 300 L320 300 Z" fill="#d6e6d2"/>
  <path d="M-10 170 C 60 150, 110 200, 180 185 S 300 140, 410 160" fill="none" stroke="url(#r9w)" stroke-width="16" stroke-linecap="round"/>
  <g stroke="#fff" stroke-linecap="round" fill="none"><path d="M0 90 L410 60" stroke-width="10"/><path d="M150 -10 L210 310" stroke-width="12"/><path d="M-10 240 L410 220" stroke-width="8"/><path d="M300 -10 L260 310" stroke-width="7"/><path d="M40 -10 L80 310" stroke-width="6"/><path d="M0 130 L150 120" stroke-width="5"/><path d="M210 120 L410 110" stroke-width="5"/></g>
  <g stroke="#f7d27a" stroke-linecap="round" fill="none"><path d="M150 -10 L210 310" stroke-width="4"/></g>
  <g fill="#c9d3da"><rect x="95" y="100" width="26" height="14" rx="2"/><rect x="225" y="130" width="22" height="18" rx="2"/><rect x="100" y="200" width="30" height="16" rx="2"/><rect x="230" y="235" width="20" height="26" rx="2"/><rect x="330" y="120" width="28" height="18" rx="2"/></g>
  <rect width="400" height="300" fill="url(#r9g)"/>
  <g font-family="system-ui,sans-serif" font-size="9" fill="#5f7d91" font-style="italic"><text x="20" y="163">Bega</text></g>
  <g font-family="system-ui,sans-serif" font-size="8.5" fill="#5a7a55"><text x="20" y="70">Parcul Pădurice</text><text x="270" y="45">Dumbrăvița</text><text x="320" y="250">spre Flonta</text></g>
  <g font-family="system-ui,sans-serif" font-size="8" fill="#80868b"><text x="160" y="40" transform="rotate(78 160 40)">Strada Răbdării</text><text x="250" y="72" transform="rotate(-4 250 72)">Bulevardul Dorului</text></g>
  </svg>`;
}
function pinSvg(){
  return `<svg width="46" height="62" viewBox="0 0 46 62"><path d="M23 61 C 23 61, 3 36, 3 22 A 20 20 0 1 1 43 22 C 43 36, 23 61, 23 61Z" fill="#c8323c" stroke="#8e1f2f" stroke-width="1.5"/><path d="M23 33 C 14 26, 13 19, 18 16.5 C 21 15, 23 17.5, 23 19 C 23 17.5, 25 15, 28 16.5 C 33 19, 32 26, 23 33Z" fill="#fff"/><path d="M9 11 L30 2 L37 12 Z" fill="#e33b45"/><rect x="7" y="10" width="31" height="5" rx="2.5" fill="#fff"/><circle cx="31" cy="2.5" r="3" fill="#fff"/></svg>`;
}

/* ---------- construire ---------- */
const root = document.createElement("div"); root.className = "r9"; root.id = "d19r";
document.body.appendChild(root);
const S = () => (state.d19 = state.d19 || { util:{}, saved:0, seen:0 });
const stars = n => "★".repeat(n) + `<i>${"★".repeat(5-n)}</i>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));

function avatar(r, big){ const isTxt = r.av.length === 1 && /[A-Z]/.test(r.av);
  return `<div class="r9-av ${r === BOBI ? "lg" : ""}" style="background:${r.c};${isTxt ? "color:#fff;font:700 19px Fraunces,serif;" : ""}${big ? "width:44px;height:44px" : ""}">${r.av}</div>`; }
function card(r, i){
  const u = S().util[i], cnt = (u ? 1 : 0) + (r === BOBI ? 1 : 0);
  return `<div class="r9-rv ${r === BOBI ? "new" : ""}" data-i="${i}">
    <div class="r9-who">${avatar(r)}<div><b>${esc(r.n)}</b><small>${esc(r.m)}</small></div></div>
    <div class="r9-meta"><span class="r9-st">${stars(r.s)}</span><span>${esc(r.t)}</span>${r === BOBI ? '<span class="nw">NOU</span>' : ""}</div>
    <div class="r9-txt clip">${esc(r.x)}</div><button class="r9-more">Mai mult</button>
    ${r.ph ? `<div class="r9-ph">${r.ph.map(p=>`<img src="${p}" alt="" loading="lazy">`).join("")}</div>` : ""}
    <button class="r9-util ${u ? "on" : ""}">❤️ Util${cnt ? ` (${cnt})` : ""}</button></div>`;
}
function build(){
  const flakes = Array.from({length:26}, ()=>`<span class="r9-flake" style="left:${(Math.random()*100).toFixed(1)}%;--dx:${(Math.random()*40-20).toFixed(0)}px;animation-duration:${(5+Math.random()*6).toFixed(1)}s;animation-delay:-${(Math.random()*10).toFixed(1)}s;transform:scale(${(.5+Math.random()).toFixed(2)})"></span>`).join("");
  const sorted = RV.map((r,i)=>[r,i]);
  const hist = [5,4,3,2,1].map(k=>{ const w = { 5:96, 4:3, 3:1.2, 2:.8, 1:.5 }[k]; return `<div>${k}<i><u data-w="${w}"></u></i></div>`; }).join("");
  root.innerHTML = `
  <div class="r9-map">${mapSvg()}${flakes}<div class="r9-pin">${pinSvg()}</div></div>
  <div class="r9-top"><div class="r9-search"><span class="lg">Hărțile lui Bobi</span><span>Diuța</span></div><button class="r9-x" aria-label="Închide">×</button></div>
  <div class="r9-bell" id="r9Bell">${avatar(BOBI, 1)}<div><b>Recenzie nouă pentru Diuța</b><small>Bobi a lăsat 5 stele · acum 1 minut</small></div></div>
  <div class="r9-scroll" id="r9Sc"><div class="r9-spacer"></div>
  <div class="r9-sheet"><div class="r9-handle"></div>
    <div class="r9-gal">${HERO.map(p=>`<img src="${p}" alt="">`).join("")}</div>
    <div class="r9-head"><h2 class="r9-name">Diuța</h2>
      <div class="r9-rt"><b>5,0</b><span class="r9-st">${stars(5)}</span><span class="r9-cnt">(<span id="r9Cnt">0</span>)</span></div>
      <div class="r9-cat">Iubită · Designer de interior · Timișoara</div>
      <div class="r9-open"><b>Deschis</b> · Non-stop, pentru Bobi</div></div>
    <div class="r9-acts">
      <button class="r9-act pri" data-a="dir">➤ Indicații</button><button class="r9-act ${S().saved ? "on" : ""}" data-a="save">${S().saved ? "♥ Salvat" : "♡ Salvează"}</button>
      <button class="r9-act" data-a="call">✆ Sună</button><button class="r9-act" data-a="share">⤴ Distribuie</button></div>
    <div class="r9-tabs"><button class="r9-tab on" data-s="r9Pre">Prezentare</button><button class="r9-tab" data-s="r9Rev">Recenzii</button><button class="r9-tab" data-s="r9Qa">Întrebări</button><button class="r9-tab" data-s="r9Abt">Despre</button></div>
    <div class="r9-sec" id="r9Pre">
      <div class="r9-row"><span class="ic">📍</span><div>Inima lui Bobi, nr. 1<small>Timișoara, România · și oriunde e el</small></div></div>
      <div class="r9-row" id="r9HrsBtn" style="cursor:pointer"><span class="ic">🕒</span><div style="flex:1"><b style="color:#188038">Deschis</b> · Non-stop ▾
        <div class="r9-hours" id="r9Hrs">${["Luni","Marți","Miercuri","Joi","Vineri"].map(d=>`<div><span>${d}</span><span>Non-stop</span></div>`).join("")}<div><span>Sâmbătă</span><span>Non-stop (după ce se trezește)</span></div><div><span>Duminică</span><span>Non-stop, cu prăjituri</span></div></div></div></div>
      <div class="r9-row"><span class="ic">✆</span><div>Bebeu<small>Răspunde mereu, mai ales la 🐛❤️</small></div></div>
      <div class="r9-row"><span class="ic">🌐</span><div>advent-diutesc<small>Site oficial, întreținut cu dragoste</small></div></div>
      <h3 style="margin-top:14px">Ore de vârf</h3>
      <div class="r9-pop" id="r9Pop">${POP.map(([h,v],i)=>`<button data-i="${i}" data-v="${v}" class="${h===22 ? "now" : ""}" aria-label="ora ${h}"></button>`).join("")}</div>
      <div class="r9-popx"><span>8</span><span>12</span><span>16</span><span>20</span><span>24</span></div>
      <div class="r9-popc" id="r9PopC"><b>Acum:</b> mai aglomerat decât de obicei. Atinge o oră.</div>
    </div>
    <div class="r9-sec" id="r9Rev"><h3>Recenzii</h3>
      <div class="r9-sum"><div class="r9-big"><b>5,0</b><span class="r9-st">${stars(5)}</span><br><small>${fmt(ZILE)} recenzii</small></div><div class="r9-hist">${hist}</div></div>
      <div class="r9-chips"><button class="r9-chip on" data-f="all">Cele mai relevante</button><button class="r9-chip" data-f="pet">Animale</button><button class="r9-chip" data-f="obj">Obiecte</button><button class="r9-chip" data-f="low">Sub 5 stele</button></div>
      <div id="r9List">${sorted.map(([r,i])=>card(r,i)).join("")}</div>
      <button class="r9-btn" id="r9MoreRv">Vezi mai multe recenzii</button>
      <div id="r9End" style="height:1px"></div>
    </div>
    <div class="r9-sec" id="r9Qa"><h3>Întrebări și răspunsuri</h3>
      ${QA.map(o=>`<div class="r9-qa"><div class="q">${esc(o.q)}</div><div class="a"><small>Răspuns de la Bobi · proprietarul inimii</small>${esc(o.a)}</div></div>`).join("")}
      <div class="r9-form" style="margin-top:12px"><input id="r9Q" maxlength="160" placeholder="Pune o întrebare…"><button class="r9-btn" id="r9QGo">Trimite întrebarea</button><div class="r9-sent" id="r9QOk"></div></div>
    </div>
    <div class="r9-sec" id="r9Abt"><h3>Despre</h3>
      <div class="r9-am"><h4>Oferte</h4><span>Prăjituri de casă</span><span>Matcha</span><span>Cafea cu mult lapte</span><span>Cheesecake cu zmeură</span>
        <h4>Atmosferă</h4><span>Caldă</span><span>Amuzantă</span><span>Vegetariană</span><span>Romantică</span>
        <h4>Animale</h4><span>Țestoasă rezidentă</span><span>Pisică în așteptare</span>
        <h4>Planificare</h4><span>Rezervări pentru Norvegia</span><span>Revelion pe acoperiș</span><span>Road trip</span><span>Apartament în doi</span>
        <h4>De știut</h4><span class="no">Acceptă flori</span><span class="no">Conduce</span></div>
    </div>
    <div class="r9-sec" id="r9Mine" style="border-bottom:0"><h3>Acum e rândul tău</h3>
      <div class="r9-form"><div class="who">${avatar(BOBI)}<div><b>Bobi</b><small style="color:#5f6368">Iubit · Timișoara/București · Local Guide</small></div></div>
        <div style="font-size:14.5px;color:#3c4043;text-align:center">Lasă-i și tu o recenzie lui Bobi</div>
        <div class="r9-stars" id="r9St">${[1,2,3,4,5].map(k=>`<button data-k="${k}" aria-label="${k} stele">★</button>`).join("")}</div>
        <textarea id="r9Tx" maxlength="1500" placeholder="Cum a fost experiența ta cu Bobi?"></textarea>
        <button class="r9-btn pri" id="r9Go">Publică recenzia</button><div class="r9-sent" id="r9Ok"></div></div>
    </div>
    <div class="r9-foot">Crăciun fericit, cea mai bine cotată persoană din lume ♥</div>
  </div></div>
  <div class="r9-lb" id="r9Lb"><img alt=""></div>`;
  wire();
}

/* ---------- interacțiuni ---------- */
let ioEnd = null, bellShown = false, starPick = 0;
function wire(){
  const $ = s => root.querySelector(s), sc = $("#r9Sc");
  $(".r9-x").onclick = close;
  /* număr de recenzii care crește */
  const c = $("#r9Cnt"), t0 = performance.now(); (function up(t){ const p = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1-p, 3); c.textContent = fmt(Math.round(ZILE * e)); if (p < 1) requestAnimationFrame(up); })(t0);
  /* animații la scroll */
  const io = new IntersectionObserver(es=>es.forEach(en=>{ if (!en.isIntersecting) return;
    if (en.target.id === "r9Pop") en.target.querySelectorAll("button").forEach((b,i)=>setTimeout(()=>b.style.height = b.dataset.v + "%", i*60));
    if (en.target.classList.contains("r9-hist")) en.target.querySelectorAll("u").forEach(u=>u.style.width = u.dataset.w + "%");
    io.unobserve(en.target); }), { root:sc, threshold:.4 });
  io.observe($("#r9Pop")); io.observe($(".r9-hist"));
  /* taburi */
  root.querySelectorAll(".r9-tab").forEach(b=>b.onclick = ()=>{ const el = $("#" + b.dataset.s); sc.scrollTo({ top: el.offsetTop + sc.querySelector(".r9-sheet").offsetTop - 110, behavior:"smooth" }); });
  const secs = ["r9Pre","r9Rev","r9Qa","r9Abt"].map(id=>$("#"+id));
  const top = $(".r9-top"); sc.addEventListener("scroll", ()=>{ top.classList.toggle("solid", sc.scrollTop > innerHeight*.36 - 70); const y = sc.scrollTop + 180; let cur = secs[0]; secs.forEach(s=>{ if (s.offsetTop + sc.querySelector(".r9-sheet").offsetTop <= y) cur = s; });
    root.querySelectorAll(".r9-tab").forEach(t=>t.classList.toggle("on", t.dataset.s === cur.id)); }, { passive:true });
  /* acțiuni */
  const msgs = { dir:"Ruta cea mai scurtă: direct la inimă · 0 km ❤️", call:"Se apelează: Bebeu ❤️ … răspunde mereu.", share:"Nu se poate distribui. E doar a lui Bobi. 🔒" };
  root.querySelectorAll(".r9-act").forEach(b=>b.onclick = e=>{ const a = b.dataset.a;
    if (a === "save"){ S().saved = S().saved ? 0 : 1; save(); b.classList.toggle("on", !!S().saved); b.textContent = S().saved ? "♥ Salvat" : "♡ Salvează"; toast(S().saved ? "Salvat în: Persoanele mele preferate ♥" : "Ai scos-o din listă? Bobi n-ar face asta."); if (S().saved) burst(e.clientX, e.clientY, 12, ["♥","💛"]); return; }
    toast(msgs[a]); });
  $("#r9HrsBtn").onclick = ()=>$("#r9Hrs").classList.toggle("on");
  root.querySelectorAll("#r9Pop button").forEach(b=>b.onclick = ()=>{ root.querySelectorAll("#r9Pop button").forEach(x=>x.classList.remove("sel")); b.classList.add("sel"); const [h,,t] = POP[+b.dataset.i]; $("#r9PopC").innerHTML = `<b>${h === 24 ? "00" : h}:00</b> · ${esc(t)}`; });
  /* galerie și poze */
  root.querySelectorAll(".r9-gal img").forEach(im=>im.onclick = ()=>lb(im.src));
  $("#r9Lb").onclick = ()=>$("#r9Lb").classList.remove("on");
  listWire();
  /* filtre */
  root.querySelectorAll(".r9-chip").forEach(ch=>ch.onclick = ()=>{ root.querySelectorAll(".r9-chip").forEach(x=>x.classList.toggle("on", x === ch)); filter(ch.dataset.f); });
  /* mai multe recenzii */
  const rest = [...root.querySelectorAll("#r9List .r9-rv")].slice(6); rest.forEach(r=>r.classList.add("hide"));
  $("#r9MoreRv").onclick = ()=>{ rest.forEach((r,i)=>{ r.classList.remove("hide"); r.style.animationDelay = (i*.08)+"s"; }); $("#r9MoreRv").style.display = "none"; armBell(); };
  /* întrebare */
  $("#r9QGo").onclick = async ()=>{ const v = $("#r9Q").value.trim(); if (!v) { toast("Scrie întâi întrebarea 🙂"); return; }
    const ok = await send(`recenzii/q/${Date.now()}.json`, { q:v, ts:Date.now() }); $("#r9QOk").textContent = ok ? "Trimisă! Bobi îți răspunde personal." : "Nu s-a putut trimite. Mai încearcă o dată."; if (ok) $("#r9Q").value = ""; };
  /* recenzia ei */
  const mine = S().mine; if (mine){ starPick = mine.s; $("#r9Tx").value = mine.x; }
  paintStars();
  root.querySelectorAll("#r9St button").forEach(b=>b.onclick = e=>{ starPick = +b.dataset.k; paintStars(); if (navigator.vibrate) navigator.vibrate(10);
    if (starPick < 5) toast(["","O stea? 🥺 Sigur?","Două? Bobi plânge în liniște.","Trei… Bobi a luat notițe.","Patru? Ce i-a lipsit, să știe pe viitor."][starPick]); else burst(e.clientX, e.clientY, 14, ["★","♥","✨"]); });
  $("#r9Go").onclick = async e=>{ const x = $("#r9Tx").value.trim(); if (!starPick){ toast("Alege întâi stelele ★"); return; } if (!x){ toast("Scrie câteva cuvinte pentru Bobi 🙂"); return; }
    const ok = await send("recenzii/d.json", { s:starPick, x, ts:Date.now() });
    if (ok){ S().mine = { s:starPick, x }; save(); $("#r9Ok").textContent = "Publicată! Bobi o poate citi acum ♥"; confetti(e.clientX, e.clientY, 90); }
    else $("#r9Ok").textContent = "Nu s-a putut trimite. Verifică internetul și mai încearcă."; };
  /* clopoțelul cu recenzia nouă */
  ioEnd = new IntersectionObserver(es=>{ if (es[0].isIntersecting && $("#r9MoreRv").style.display === "none") showBell(); }, { root:sc });
  ioEnd.observe($("#r9End"));
  if (S().seen) addBobi(false);
  $("#r9Bell").onclick = ()=>{ $("#r9Bell").classList.remove("on"); addBobi(true); };
}
function listWire(){
  root.querySelectorAll("#r9List .r9-rv").forEach(rv=>{ if (rv.dataset.w) return; rv.dataset.w = 1;
    const tx = rv.querySelector(".r9-txt"), mb = rv.querySelector(".r9-more");
    requestAnimationFrame(()=>{ if (tx.scrollHeight <= tx.clientHeight + 2 && rv.offsetParent) mb.style.display = "none"; });
    mb.onclick = ()=>{ const op = tx.classList.toggle("clip"); mb.textContent = op ? "Mai mult" : "Mai puțin"; };
    rv.querySelectorAll(".r9-ph img").forEach(im=>im.onclick = ()=>lb(im.src));
    const ub = rv.querySelector(".r9-util"), i = rv.dataset.i;
    ub.onclick = e=>{ const u = S().util; u[i] = u[i] ? 0 : 1; save(); const r = i === "b" ? BOBI : RV[+i]; const n = (u[i] ? 1 : 0) + (r === BOBI ? 1 : 0);
      ub.classList.toggle("on", !!u[i]); ub.textContent = "❤️ Util" + (n ? ` (${n})` : ""); ub.classList.remove("pop"); void ub.offsetWidth; ub.classList.add("pop"); if (u[i]) burst(e.clientX, e.clientY, 8, ["♥"]); };
  });
}
function filter(f){
  const pet = ["Shumi","Pisica de la bunici","Morsa de pluș maro"];
  root.querySelectorAll("#r9List .r9-rv").forEach(rv=>{ const i = rv.dataset.i; if (i === "b"){ rv.style.display = ""; return; } const r = RV[+i];
    const ok = f === "all" || (f === "pet" && pet.includes(r.n)) || (f === "obj" && !pet.includes(r.n)) || (f === "low" && r.s < 5);
    rv.style.display = ok ? "" : "none"; if (ok && f !== "all") rv.classList.remove("hide"); });
  if (f !== "all") root.querySelector("#r9MoreRv").style.display = "none";
}
function armBell(){ setTimeout(()=>{ const e = root.querySelector("#r9End").getBoundingClientRect(); if (e.top < innerHeight) showBell(); }, 1800); }
function showBell(){ if (bellShown || S().seen) return; bellShown = true; setTimeout(()=>{ root.querySelector("#r9Bell").classList.add("on"); if (navigator.vibrate) navigator.vibrate([20,60,20]); }, 900); }
function addBobi(scroll){
  if (!root.querySelector('#r9List [data-i="b"]')){ const w = document.createElement("div"); w.innerHTML = card(BOBI, "b"); root.querySelector("#r9List").prepend(w.firstElementChild); listWire(); }
  root.querySelector(".r9-chip").textContent = "Cele mai noi";
  if (!S().seen){ S().seen = Date.now(); save(); }
  if (scroll){ const sc = root.querySelector("#r9Sc"), el = root.querySelector('#r9List [data-i="b"]');
    sc.scrollTo({ top: el.offsetTop + root.querySelector(".r9-sheet").offsetTop - 130, behavior:"smooth" });
    setTimeout(()=>{ const r = el.getBoundingClientRect(); confetti(innerWidth/2, r.top + 30, 120); }, 700); }
}
function paintStars(){ root.querySelectorAll("#r9St button").forEach(b=>b.classList.toggle("on", +b.dataset.k <= starPick)); }
function lb(src){ const l = root.querySelector("#r9Lb"); l.querySelector("img").src = src; l.classList.add("on"); }
async function send(path, body){ if (!DB) return false; try { const r = await fetch(`${DB}/${path}`, { method:"PUT", body: JSON.stringify(body) }); return r.ok; } catch(_){ return false; } }

/* ---------- vederea lui Bobi (?eu=bobi): vede recenzia și întrebările ei ---------- */
async function bobiView(){
  const box = document.createElement("div"); box.className = "r9-sec"; box.style.background = "#fbf6ef";
  box.innerHTML = "<h3>Recenzia Diuței pentru tine</h3><div id='r9Her'>Se încarcă…</div>";
  root.querySelector(".r9-tabs").after(box);
  try {
    const [d, q] = await Promise.all([fetch(`${DB}/recenzii/d.json`).then(r=>r.json()), fetch(`${DB}/recenzii/q.json`).then(r=>r.json())]);
    let h = d ? `<div class="r9-meta"><span class="r9-st">${stars(d.s)}</span><span>${new Date(d.ts).toLocaleString("ro-RO")}</span></div><div class="r9-txt">${esc(d.x)}</div>` : "Încă nu ți-a lăsat recenzie.";
    if (q) h += "<h3 style='margin-top:16px'>Întrebările ei</h3>" + Object.values(q).map(o=>`<div class="r9-qa"><div class="q">${esc(o.q)}</div></div>`).join("");
    box.querySelector("#r9Her").innerHTML = h;
  } catch(_){ box.querySelector("#r9Her").textContent = "Nu s-a putut încărca."; }
}

function open(){ build(); root.classList.add("show"); if (ME === "b") bobiView(); }
function close(){ root.classList.remove("show"); if (ioEnd) ioEnd.disconnect(); bellShown = false; root.innerHTML = ""; }
addEventListener("keydown", e=>{ if (e.key === "Escape" && root.classList.contains("show")) close(); });
window.R9_READY = R9_READY; window.openDay19 = open;
})();
