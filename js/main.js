/* =====================================================================
   PRAVEEN KUMAR — PORTFOLIO · main.js
   ---------------------------------------------------------------------
   1. Fill the page from js/data.js
   2. Smooth scroll, nav, cursor
   3. Hero: WebGL ocean wave of colour particles
   4. Expertise: chapter dial · Wins: stacking deck · Experience: rail
   5. Moments: a short film (WebGL gallery, depth of field, beams, reflections, letterbox HUD)
   6. Footer: physics toolkit chips (Matter.js) + giant name marquee
   7. The travelling orb, cinematic section cuts and all scroll animations
   You never need to edit this file to change text — use js/data.js.
   ===================================================================== */
(() => {
  "use strict";

  const D = window.PORTFOLIO || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // photos come from assets/img/web/ (compressed WebP copies); opened straight from the disk they come from js/images.js
  const IMG = (src) => (window.PORTFOLIO_IMAGES || {})[src] || (location.protocol === "file:" ? src : String(src).replace(/^assets\/img\/([^/]+)\.(png|jpe?g|webp)$/i, "assets/img/web/$1.webp"));
  const pad2 = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fullName = `${D.firstName} ${D.lastName}`;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const smooth = (x) => x * x * (3 - 2 * x);

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  const ORDER = $$("main > section"); // section order, read before any pinning

  /* ================================================================
     1 · CONTENT
     ================================================================ */
  const get = (path) => (path === "fullName" ? fullName : path.split(".").reduce((o, k) => (o ? o[k] : ""), D));
  $$("[data-bind]").forEach((n) => (n.textContent = get(n.dataset.bind) ?? ""));
  $$("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));

  const chars = (text) => [...text].map((c) => `<span class="ch">${c === " " ? "&nbsp;" : esc(c)}</span>`).join("");
  $("#heroName").innerHTML = chars(D.firstName);
  $$("#heroName .ch").forEach((c, i) => { c.style.setProperty("--i", i); c.dataset.c = c.textContent; });
  // holographic face: tell each letter where it sits in the word (in em, so it holds at every screen size),
  // so the foil colours flow across the whole name instead of restarting in every letter
  const placeFoil = () => {
    const name = $("#heroName"), cs = $$("#heroName .ch");
    if (!cs.length) return;
    const em = parseFloat(getComputedStyle(name).fontSize) || 1, x0 = cs[0].offsetLeft;
    const last = cs[cs.length - 1], w = (last.offsetLeft + last.offsetWidth - x0) / em;
    name.style.setProperty("--gw", w.toFixed(4) + "em");
    cs.forEach((c) => c.style.setProperty("--gx", ((c.offsetLeft - x0) / em).toFixed(4) + "em"));
  };
  placeFoil();
  if (document.fonts) document.fonts.ready.then(placeFoil);
  // tagline: split into words so it can flip in as small 3D type; the last two words get the serif accent
  {
    const line = $(".hero__line"), words = (line.textContent || "").trim().split(/\s+/).filter(Boolean);
    line.setAttribute("aria-label", words.join(" "));
    line.innerHTML = '<span class="hl">' + words.map((w, i) => `<span class="lw${i >= words.length - 2 ? " em" : ""}" aria-hidden="true">${esc(w)}</span>`).join(" ") + "</span>";
  }
  const STORY = (D.story && D.story.length ? D.story : [
    { title: "Find the right markets", text: "Research first: the right industry, the right company, the right person to talk to." },
    { title: "Build real relationships", text: "Trust is the real product. Every partnership starts with listening." },
    { title: "Clients engaged", text: "First conversations that turned into long-term partners." },
    { title: "Grow revenue that lasts", text: "A pipeline built to keep compounding, quarter after quarter." },
  ]).slice(0, 4);
  $("#storyCaps").innerHTML = STORY.map((t, i) => {
    const words = String(t.title || "").split(" "), last = words.pop();
    return `<div class="scap"><span class="scap__n">${pad2(i + 1)} / ${pad2(STORY.length)}</span><h3 class="scap__t">${esc(words.join(" "))} <em>${esc(last)}</em></h3><p class="scap__p">${esc(t.text)}</p></div>`;
  }).join("");
  $("#storyDots").innerHTML = STORY.map(() => "<i></i>").join("");
  $("#loaderName").innerHTML = chars(D.firstName + " ") + `<span class="it">${chars(D.lastName)}</span>`;

  // small 3D objects between the words: a holographic star, a glass cube, a chrome ring (they turn as you scroll)
  const OBJ = {
    star: `<span class="obj obj--star" aria-hidden="true"><span class="obj__in"><svg viewBox="0 0 24 24"><defs><linearGradient id="oStar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d4ff3f"/><stop offset=".35" stop-color="#3ff2d4"/><stop offset=".7" stop-color="#9b7bff"/><stop offset="1" stop-color="#ff5c9e"/></linearGradient><radialGradient id="oStarH" cx=".35" cy=".3" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z" fill="url(#oStar)"/><path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z" fill="url(#oStarH)"/></svg></span></span>`,
    cube: `<span class="obj obj--cube" aria-hidden="true"><span class="obj__in"><span class="cube"><i></i><i></i><i></i><i></i><i></i><i></i></span></span></span>`,
    ring: `<span class="obj obj--ring" aria-hidden="true"><span class="obj__in"><svg viewBox="0 0 40 40"><defs><linearGradient id="oRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#ffb37a"/><stop offset=".55" stop-color="#ff5c9e"/><stop offset=".8" stop-color="#7b5cff"/><stop offset="1" stop-color="#e9e4ff"/></linearGradient></defs><circle cx="20" cy="20" r="14" fill="none" stroke="url(#oRing)" stroke-width="7"/><circle cx="20" cy="20" r="14" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="14 74" stroke-dashoffset="-50" stroke-linecap="round"/></svg></span></span>`,
  };
  const OBJ_ALIAS = { face: "star", lounge: "cube", road: "ring" }; // older names still work
  $("#manifesto").innerHTML = (D.manifesto || "")
    .split(/\s+/)
    .map((tok) => {
      const pm = tok.match(/^\{(\w+)\}$/);
      if (pm) return OBJ[OBJ_ALIAS[pm[1]] || pm[1]] || "";
      const im = tok.match(/^\*(.+?)\*(.*)$/);
      if (im) return `<span class="mw it">${esc(im[1])}</span>${im[2] ? `<span class="mw">${esc(im[2])}</span>` : ""}`;
      return `<span class="mw">${esc(tok)}</span>`;
    })
    .join(" ");

  $("#aboutText").innerHTML = (D.about || []).map((p) => `<p>${esc(p).replace(/\*(.+?)\*/g, "<em>$1</em>")}</p>`).join("");
  // "since" facts count the months from a year-month to today
  const since = (ym) => {
    const [y, m] = String(ym).split("-").map(Number), now = new Date();
    const mo = Math.max(1, (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m));
    return mo < 12 ? `${mo} month${mo > 1 ? "s" : ""}` : `${Math.floor(mo / 12)} yr${mo >= 24 ? "s" : ""}${mo % 12 ? ` ${mo % 12} mo` : ""}`;
  };
  $("#facts").innerHTML = (D.facts || []).map((f) => `<div class="fact"><dt>${esc(f.label)}</dt><dd>${esc(f.since ? since(f.since) : f.value)}</dd></div>`).join("");
  {
    const co = D.company, a = $("#profileCo");
    if (co && co.url) { a.href = co.url; $("span", a).textContent = `Currently at ${co.short || co.name} · ${co.site || co.url}`; }
    else a.remove();
  }
  const REEL = "01234567890123456789".split("").map((d) => `<span>${d}</span>`).join("");
  const odo = (v) => [...String(v)].map((c) => (/\d/.test(c) ? `<span class="odo"><span class="odo__col" data-d="${c}">${REEL}</span></span>` : `<span>${esc(c)}</span>`)).join("");
  // each stat card gets its own small animated chart: people (dots), deals (bars), retention (ring), growth (line)
  const VIZ = ["dots", "bars", "ring", "line"];
  const vizSVG = (kind, s) => {
    const v = +s.value || 0;
    if (kind === "dots") {
      const cols = 14, rows = 5, total = cols * rows, on = v >= total ? Math.round(total * 0.92) : Math.max(1, Math.round(v));
      let out = "";
      for (let k = 0; k < total; k++) out += `<circle class="v-dot${k < on ? " on" : ""}" cx="${(7 + (k % cols) * 14.3).toFixed(1)}" cy="${(10 + Math.floor(k / cols) * 17.5).toFixed(1)}" r="3.6"/>`;
      return `<svg viewBox="0 0 200 90" preserveAspectRatio="xMinYMid meet">${out}</svg>`;
    }
    if (kind === "bars") {
      let out = "";
      for (let k = 0; k < 9; k++) { const hh = 16 + 70 * Math.pow(k / 8, 1.25) + (k % 2 ? -5 : 4); out += `<rect class="v-bar" x="${(k * 22.4).toFixed(1)}" y="${(92 - hh).toFixed(1)}" width="14" height="${hh.toFixed(1)}" rx="4"/>`; }
      return `<svg viewBox="0 0 200 92" preserveAspectRatio="none"><defs><linearGradient id="vbg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3ff2d4"/><stop offset="1" stop-color="#d4ff3f"/></linearGradient></defs>${out}</svg>`;
    }
    if (kind === "ring") {
      const pct = String(s.suffix).trim() === "%" ? Math.min(100, v) : 85;
      let ticks = "";
      for (let k = 0; k < 60; k++) { const a = (k / 60) * Math.PI * 2; ticks += `M${(50 + Math.cos(a) * 47).toFixed(2)} ${(50 + Math.sin(a) * 47).toFixed(2)}L${(50 + Math.cos(a) * 44).toFixed(2)} ${(50 + Math.sin(a) * 44).toFixed(2)}`; }
      return `<svg viewBox="0 0 100 100" class="v-ringsvg" data-pct="${pct}"><path class="v-ticks" d="${ticks}"/><circle class="v-track" cx="50" cy="50" r="36"/><circle class="v-arc" cx="50" cy="50" r="36" pathLength="100" transform="rotate(-90 50 50)"/></svg>`;
    }
    const P = [[0, 82], [25, 76], [50, 79], [75, 64], [100, 58], [125, 44], [150, 40], [175, 22], [200, 10]];
    const d = "M" + P.map((p) => p.join(" ")).join(" L");
    return `<svg viewBox="0 0 200 92" preserveAspectRatio="none"><defs><linearGradient id="vlg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4ff3f" stop-opacity=".45"/><stop offset="1" stop-color="#d4ff3f" stop-opacity="0"/></linearGradient><clipPath id="vlc"><rect class="v-clip" x="0" y="-10" width="0" height="110"/></clipPath></defs><g clip-path="url(#vlc)"><path class="v-area" d="${d} L200 92 L0 92 Z"/><path class="v-line" d="${d}"/></g><circle class="v-end" cx="200" cy="10" r="5"/></svg>`;
  };
  $("#stats").innerHTML = (D.stats || [])
    .map((s, i) => `<div class="stat" data-viz="${VIZ[i % 4]}"><div class="stat__top"><b>${pad2(i + 1)}</b><span>${pad2(i + 1)} / ${pad2((D.stats || []).length)}</span></div><div class="stat__viz">${vizSVG(VIZ[i % 4], s)}</div><div class="stat__num"><b aria-label="${esc(s.value)}">${odo(s.value)}</b><sup>${esc(s.suffix)}</sup></div><span class="stat__label">${esc(s.label)}</span></div>`)
    .join("");

  // each digit window is as wide as the digit it lands on, so a narrow "1" leaves no gap
  const fitOdo = () => $$(".odo").forEach((o) => {
    const m = document.createElement("span");
    m.textContent = o.firstElementChild.dataset.d;
    m.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
    o.parentNode.appendChild(m); o.style.width = m.getBoundingClientRect().width + "px"; m.remove();
  });
  fitOdo();
  if (document.fonts) document.fonts.ready.then(fitOdo);
  addEventListener("resize", fitOdo);

  const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z"/></svg>`;
  const bandHTML = (list) => { const h = list.map((t, i) => `<span class="band__item${i % 2 ? " is-o" : ""}"><span class="mq-t">${esc(t)}</span>${STAR}</span>`).join(""); return h + h; };
  const MQ = D.marquee || [];
  $("#mq1").innerHTML = bandHTML(MQ);
  $("#mq2").innerHTML = bandHTML([...MQ].reverse());

  // expertise: a giant chapter dial — ticks on a rotating disc, a numbered tag per skill, one chapter of text per skill
  const RING_G = [["#d4ff3f", "#3ff2d4"], ["#b3a4ff", "#3ff2d4"], ["#ffa06b", "#ff5c9e"], ["#3ff2d4", "#6f9bff"], ["#ffe066", "#ff8a3d"]];
  const EXPS = D.expertise || [];
  const E = EXPS.length;
  {
    let tk = "";
    for (let a = 0; a < 360; a += 3) {
      const big = a % 15 === 0, r = a * Math.PI / 180, r1 = big ? 90 : 94.5;
      tk += `<line class="tk${big ? " tk--b" : ""}" x1="${(Math.cos(r) * r1).toFixed(2)}" y1="${(Math.sin(r) * r1).toFixed(2)}" x2="${(Math.cos(r) * 100).toFixed(2)}" y2="${(Math.sin(r) * 100).toFixed(2)}"/>`;
    }
    $("#dialDisc").innerHTML = `<svg viewBox="-100 -100 200 200" aria-hidden="true"><circle class="rim" r="100"/><circle class="rim rim--in" r="76"/>${tk}</svg>`;
    $("#dial").insertAdjacentHTML("beforeend", EXPS.map((x, i) => { const g = RING_G[i % RING_G.length]; return `<span class="dtag" style="--c1:${g[0]};--c2:${g[1]}"><b>${pad2(i + 1)}</b></span>`; }).join(""));
    $("#chap").innerHTML = EXPS.map((x, i) => {
      const g = RING_G[i % RING_G.length];
      return `<article class="chap__item" style="--c1:${g[0]};--c2:${g[1]}"><span class="chap__chip"><b>Chapter ${pad2(i + 1)}</b>${pad2(i + 1)} / ${pad2(E)}</span><h3 class="chap__t"><i></i><span>${esc(x.title)}</span></h3><p class="chap__p">${esc(x.text)}</p></article>`;
    }).join("");
    $("#pager").innerHTML = EXPS.map((x, i) => `<i>${pad2(i + 1)}</i>`).join("") + `<span>Up next — <b id="pagerNext"></b></span>`;
  }

  const EXP = D.experience || [];
  $("#expList").innerHTML = EXP.map(
    (j, i) => `<li class="job${i % 2 ? " job--r" : ""}"><div class="job__when"><span class="job__year">${esc(j.year)}</span><span class="job__period">${esc(j.period)}</span></div><i class="job__node"></i><div class="job__card">
      <div class="job__top"><b>${esc(j.period)}</b><span>${pad2(i + 1)} / ${pad2(EXP.length)}</span></div>
      <h3 class="job__role">${esc(j.role)}</h3>
      <p class="job__company">${esc(j.company)}</p>
      <p class="job__text">${esc(j.text)}</p>
      ${j.photos && j.photos.length ? `<figure class="job__live"><span class="job__frames">${j.photos.map((p, k) => `<img src="${IMG(p)}" alt="${k ? "" : esc(j.photoCaption || j.company)}" loading="lazy" decoding="async"${k ? ' aria-hidden="true"' : ""}>`).join("")}</span><figcaption>${j.photos.length > 1 ? "<i></i>Live · " : ""}${esc(j.photoCaption || "")}</figcaption></figure>` : ""}
      <div class="tags">${(j.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
    </div></li>`
  ).join("");

  const WIN_C = ["#d4ff3f", "#3ff2d4", "#a993ff", "#ff8a5c", "#ff5c9e"];
  const WINS = D.wins || [];
  $("#winTotal").textContent = pad2(WINS.length);
  $("#deck").innerHTML =
    `<article class="dcard dcard--intro"><div class="dcard__top"><span>Selected wins</span><span>${pad2(WINS.length)} deals</span></div>
      <p class="dcard__big">Every card is a deal that started with <em class="grad">a conversation.</em></p>
      <div class="dcard__top"><span>Scroll to deal</span><span>↓</span></div><i class="dcard__dim"></i></article>` +
    WINS.map((w, i) => `<article class="dcard" style="--c:${WIN_C[i % WIN_C.length]}">
        <div class="dcard__top"><span>${pad2(i + 1)} / ${pad2(WINS.length)}</span><span class="dcard__sector">${esc(w.sector)}</span></div>
        <div class="dcard__metric">${esc(w.metric)}</div>
        <div class="dcard__label">${esc(w.label)}</div>
        <div class="dcard__body"><h3 class="dcard__title">${esc(w.title)}</h3><p class="dcard__text">${esc(w.text)}</p></div>
        <i class="dcard__dim"></i>
      </article>`).join("");

  const NODE = [[12.5, 75], [37.5, 25], [62.5, 75], [87.5, 25]];
  const PROC = (D.process || []).slice(0, 4);
  $("#pNodes").innerHTML = PROC.map((p, i) => `<span class="pnode" style="left:${NODE[i][0]}%;top:${NODE[i][1]}%">${pad2(i + 1)}</span>`).join("");
  $("#pSteps").innerHTML = PROC.map((p, i) => `<div class="pstep" data-n="${pad2(i + 1)}"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div>`).join("");

  {
    const seen = new Set(), chips = [];
    (D.tools || []).forEach((t, i) => { if (!seen.has(t)) { seen.add(t); chips.push([t, i % 2 ? "d" : "a"]); } });
    (D.strengths || []).forEach((t, i) => { if (!seen.has(t)) { seen.add(t); chips.push([t, i % 2 ? "c" : "b"]); } });
    // shuffle so the colours mix when they fall
    for (let i = chips.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [chips[i], chips[j]] = [chips[j], chips[i]]; }
    $("#pitBox").innerHTML = chips.map(([t, k]) => `<span class="chip chip--${k}">${esc(t)}</span>`).join("");
    const item = `<span class="bigmq__item"><span class="bigmq__t">${esc(D.firstName)}</span><span class="bigmq__t it">${esc(D.lastName)}</span>${STAR}</span>`;
    $("#bigMq").innerHTML = item + item + item + item;
  }

  const C = D.contact || {};
  $("#cEmailV").textContent = C.email; $("#cEmail").href = "mailto:" + C.email;
  $("#cPhoneV").textContent = C.phone; $("#cPhone").href = "tel:" + String(C.phone).replace(/[^\d+]/g, "");
  $("#cIn").href = C.linkedin;
  $("#mailBtn").href = "mailto:" + C.email;
  $("#cCopy").addEventListener("click", () => {
    const b = $("#cCopy"), done = (t) => { b.textContent = t; setTimeout(() => (b.textContent = "Copy"), 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(C.email).then(() => done("Copied ✓"), () => done("Press Ctrl+C"));
    else done("Press Ctrl+C");
  });

  const clock = $("#clock");
  const tickClock = () => {
    try {
      const t = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: D.timezone }).format(new Date());
      clock.textContent = `${t} · ${D.location} local time`;
    } catch (e) { clock.textContent = ""; }
  };
  tickClock(); setInterval(tickClock, 1000);

  function fallbackGallery() {
    const sec = $("#moments");
    sec.classList.add("no-gl");
    $("#galleryGL") && $("#galleryGL").remove();
    const g = document.createElement("div");
    g.className = "gallery__fallback";
    g.innerHTML = (D.gallery || []).filter((x) => x.img).map((x) => `<img src="${IMG(x.img)}" alt="${esc(x.title)}" loading="lazy">`).join("");
    $(".gallery__pin", sec).appendChild(g);
    return null;
  }

  if (!window.gsap || !window.ScrollTrigger) {
    $("#loader").remove();
    document.body.classList.remove("is-loading");
    fallbackGallery();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  // no automatic re-measure on "load": it would land in the middle of the intro (we re-measure ourselves, see lateRefresh)
  ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: "visibilitychange,DOMContentLoaded,resize" });

  /* ================================================================
     2 · SMOOTH SCROLL, NAV, CURSOR
     ================================================================ */
  let scrollVel = 0, scrollDir = 1, lastY = 0;
  const nav = $("#nav");
  const navLinks = $$(".nav__links a");
  let navReady = false, navLock = false;
  nav.classList.add("is-hidden"); // the paint pours in with the hero reveal
  // dark pill that glides under the hovered / current link inside the cream dock
  const navInd = $("#navInd");
  let activeLink = null, hoverLink = null;
  const moveInd = (a) => {
    navLinks.forEach((l) => l.classList.toggle("is-lit", l === a));
    if (!navInd) return;
    if (!a) { gsap.to(navInd, { opacity: 0, scale: 0.85, duration: 0.35, ease: "power2.out", overwrite: true }); return; }
    const first = gsap.getProperty(navInd, "opacity") < 0.05;
    gsap.to(navInd, { x: a.offsetLeft, width: a.offsetWidth, opacity: 1, scale: 1, duration: first ? 0 : 0.6, ease: "elastic.out(1, .75)", overwrite: true });
  };
  navLinks.forEach((a) => {
    a.addEventListener("mouseenter", () => { hoverLink = a; moveInd(a); });
    a.addEventListener("mouseleave", () => { hoverLink = null; moveInd(activeLink); });
  });
  const updateActive = () => {
    const mid = innerHeight * 0.5;
    let cur = null;
    navLinks.forEach((a) => {
      const s = $(a.dataset.scroll);
      if (!s) return;
      const box = s.parentElement.classList.contains("pin-spacer") ? s.parentElement : s;
      const r = box.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) cur = a;
    });
    navLinks.forEach((a) => a.classList.toggle("is-active", a === cur));
    if (cur !== activeLink) { activeLink = cur; if (!hoverLink) moveInd(cur); }
  };
  const onScroll = (y) => {
    // hide the moment you scroll down, pour back in the moment you scroll up
    if (navReady && !navLock) {
      if (y > lastY + 1 && y > 10 && !document.documentElement.classList.contains("menu-open")) nav.classList.add("is-hidden");
      else if (y < lastY - 1 || y <= 10) nav.classList.remove("is-hidden");
    }
    lastY = y;
    updateActive();
  };

  const lenis = window.Lenis ? new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false, touchMultiplier: 1 }) : null;
  if (lenis) {
    lenis.on("scroll", (e) => {
      ScrollTrigger.update();
      scrollVel = e.velocity || 0;
      if (e.direction) scrollDir = e.direction;
      onScroll(e.scroll);
    });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  } else {
    let prev = scrollY;
    addEventListener("scroll", () => {
      scrollVel = scrollY - prev; scrollDir = scrollVel >= 0 ? 1 : -1; prev = scrollY;
      onScroll(scrollY);
    }, { passive: true });
  }
  gsap.ticker.add(() => { scrollVel *= 0.92; });

  const goTo = (sel) => {
    const t = $(sel);
    if (!t) return;
    if (lenis) lenis.scrollTo(t, { duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) });
    else t.scrollIntoView({ behavior: "smooth" });
  };
  const setMenu = (open) => {
    document.documentElement.classList.toggle("menu-open", open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  $$("[data-scroll]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); setMenu(false); goTo(a.dataset.scroll); }));
  $("#menuBtn").addEventListener("click", () => setMenu(!document.documentElement.classList.contains("menu-open")));

  let mouseX = 0, mouseY = 0; // -1..1
  addEventListener("mousemove", (e) => { mouseX = e.clientX / innerWidth * 2 - 1; mouseY = -(e.clientY / innerHeight * 2 - 1); });

  if (finePointer) {
    const cursor = $("#cursor"), dot = $(".cursor__dot"), ring = $(".cursor__ring"), label = $("#cursorLabel");
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    const dx = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" }), dy = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" });
    const rx = gsap.quickTo(ring, "x", { duration: 0.55, ease: "power3" }), ry = gsap.quickTo(ring, "y", { duration: 0.55, ease: "power3" });
    addEventListener("mousemove", (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); cursor.classList.remove("is-hidden"); });
    document.addEventListener("mouseleave", () => cursor.classList.add("is-hidden"));
    document.addEventListener("mouseover", (e) => {
      const t = e.target.closest("[data-cursor], a, button, [data-cursor-hover], .tool");
      const lab = t && t.dataset.cursor;
      cursor.classList.toggle("is-label", !!lab);
      cursor.classList.toggle("is-hover", !!t && !lab);
      label.textContent = lab || "";
    });
    $$(".magnetic").forEach((m) => {
      const xTo = gsap.quickTo(m, "x", { duration: 0.9, ease: "elastic.out(1, .4)" });
      const yTo = gsap.quickTo(m, "y", { duration: 0.9, ease: "elastic.out(1, .4)" });
      m.addEventListener("mousemove", (e) => {
        const r = m.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.35);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      m.addEventListener("mouseleave", () => { xTo(0); yTo(0); });
    });
    // about photo tilts in 3D toward the mouse
    const ph = $("#aboutPhoto");
    const tX = gsap.quickTo(ph, "rotationY", { duration: 0.8, ease: "power3" }), tY = gsap.quickTo(ph, "rotationX", { duration: 0.8, ease: "power3" });
    gsap.set(ph, { transformPerspective: 1200 });
    ph.addEventListener("mousemove", (e) => { const r = ph.getBoundingClientRect(); tX(((e.clientX - r.left) / r.width - 0.5) * 14); tY(-((e.clientY - r.top) / r.height - 0.5) * 14); });
    ph.addEventListener("mouseleave", () => { tX(0); tY(0); });
  }

  const watch = (elm, cb) => new IntersectionObserver(([en]) => cb(en.isIntersecting), { rootMargin: "100px" }).observe(elm);

  /* ================================================================
     3 · HERO — ocean wave of colour particles
     ================================================================ */
  function initHeroGL() {
    if (!window.THREE) return null;
    const canvas = $("#heroGL");
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" }); }
    catch (e) { return null; }
    const small = innerWidth < 700;
    const PR = Math.min(devicePixelRatio, small ? 1.25 : 1.5);
    renderer.setPixelRatio(PR);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 140);
    // the grid is a trapezoid (narrow up close, very wide far away) so the
    // wave always reaches both screen edges, even when the camera rises
    const COLS = small ? 160 : 290, ROWS = small ? 104 : 150, WN = small ? 22 : 34, WF = small ? 90 : 130, DEP = 50;
    const N = COLS * ROWS;
    const pos = new Float32Array(N * 3), rnd = new Float32Array(N), edg = new Float32Array(N), dir = new Float32Array(N * 3);
    let k = 0;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const f = r / (ROWS - 1), u = c / (COLS - 1) - 0.5;
      pos[k * 3] = u * (WN + (WF - WN) * f);
      pos[k * 3 + 2] = 7 - f * DEP;
      edg[k] = Math.abs(u) * 2;
      rnd[k] = Math.random();
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      dir[k * 3] = Math.sin(ph) * Math.cos(th); dir[k * 3 + 1] = Math.sin(ph) * Math.sin(th); dir[k * 3 + 2] = Math.cos(ph);
      k++;
    }

    /* --- shapes the particles form while you scroll through "The method" --- */
    const SC = small ? 0.62 : 1;
    const R = Math.random;
    const globe = () => {
      const a = new Float32Array(N * 3), rad = 3.1 * SC;
      for (let i = 0; i < N; i++) {
        let lat, lon;
        const t = R();
        if (t < 0.32) { lon = Math.floor(R() * 14) / 14 * Math.PI * 2; lat = (R() - 0.5) * Math.PI; }          // meridians
        else if (t < 0.55) { lat = (Math.floor(R() * 9) - 4) / 9 * Math.PI; lon = R() * Math.PI * 2; }         // parallels
        else { lon = R() * Math.PI * 2; lat = Math.asin(2 * R() - 1); }                                         // surface
        const rr = rad * (t < 0.55 ? 1 : 0.985 + R() * 0.03);
        a[i * 3] = Math.cos(lat) * Math.cos(lon) * rr; a[i * 3 + 1] = Math.sin(lat) * rr; a[i * 3 + 2] = Math.cos(lat) * Math.sin(lon) * rr;
      }
      return a;
    };
    const rings = () => {
      const a = new Float32Array(N * 3), RR = 1.9 * SC, tube = 0.17 * SC;
      const rx = 0.55, rz = 0.35, cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
      for (let i = 0; i < N; i++) {
        const u = R() * Math.PI * 2, v = R() * Math.PI * 2, tr = tube * Math.sqrt(R());
        let x, y, z;
        const ring = (Math.cos(u) * (RR + Math.cos(v) * tr)), ring2 = (Math.sin(u) * (RR + Math.cos(v) * tr)), off = Math.sin(v) * tr;
        if (i % 2) { x = -RR / 2 + ring; y = ring2; z = off; }       // ring A in the XY plane
        else { x = RR / 2 + ring; z = ring2; y = off; }              // ring B in the XZ plane, linked through A
        const y1 = y * cx - z * sx, z1 = y * sx + z * cx;
        a[i * 3] = x * cz - y1 * sz; a[i * 3 + 1] = x * sz + y1 * cz; a[i * 3 + 2] = z1;
      }
      return a;
    };
    const fromCanvas = (draw, cw, ch, width, depth) => {
      const c = document.createElement("canvas"); c.width = cw; c.height = ch;
      const g = c.getContext("2d", { willReadFrequently: true });
      draw(g);
      const d = g.getImageData(0, 0, cw, ch).data, ink = [];
      for (let i = 0; i < cw * ch; i++) if (d[i * 4 + 3] > 128) ink.push(i);
      const a = new Float32Array(N * 3), s = (width * SC) / cw;
      for (let i = 0; i < N; i++) {
        const p = ink.length ? ink[(R() * ink.length) | 0] : 0, px = p % cw, py = (p / cw) | 0;
        a[i * 3] = (px + R() - cw / 2) * s; a[i * 3 + 1] = -(py + R() - ch / 2) * s; a[i * 3 + 2] = (R() - 0.5) * depth * SC;
      }
      return a;
    };
    const st0 = (D.stats || [])[0];
    const statText = st0 ? `${st0.value}${st0.suffix || ""}` : "150+";
    const statShape = () => fromCanvas((g) => {
      g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = '700 400px "Clash Display", "Arial Black", sans-serif';
      let fs = 400; while (g.measureText(statText).width > 1150 && fs > 120) { fs -= 20; g.font = `700 ${fs}px "Clash Display", "Arial Black", sans-serif`; }
      g.fillText(statText, 600, 260);
    }, 1200, 520, 8.4, 0.7);
    const chart = () => fromCanvas((g) => {
      g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineCap = "round"; g.lineJoin = "round";
      [0.26, 0.44, 0.63, 0.84].forEach((h, i) => { const x = 90 + i * 220, w = 150, y = 700 - h * 560; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, 700 - y, 18) : g.rect(x, y, w, 700 - y); g.fill(); });
      g.lineWidth = 34; g.beginPath(); g.moveTo(60, 430); g.lineTo(330, 300); g.lineTo(560, 330); g.lineTo(900, 70); g.stroke();
      g.beginPath(); g.moveTo(780, 60); g.lineTo(915, 58); g.lineTo(905, 190); g.stroke();
    }, 1000, 720, 7.2, 0.9);
    const shapes = [globe(), rings(), statShape(), chart()];

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aRnd", new THREE.BufferAttribute(rnd, 1));
    geo.setAttribute("aEdge", new THREE.BufferAttribute(edg, 1));
    geo.setAttribute("aDir", new THREE.BufferAttribute(dir, 3));
    shapes.forEach((a, i) => geo.setAttribute("aS" + (i + 1), new THREE.BufferAttribute(a, 3)));
    if (document.fonts) document.fonts.ready.then(() => { geo.setAttribute("aS3", new THREE.BufferAttribute(statShape(), 3)); });

    const U = {
      uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0, -6) }, uReveal: { value: 0 }, uScroll: { value: 0 }, uPR: { value: PR },
      uMorph: { value: 0 }, uCenter: { value: new THREE.Vector3() },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime, uReveal, uScroll, uPR, uMorph; uniform vec2 uMouse; uniform vec3 uCenter;
        attribute float aRnd; attribute float aEdge; attribute vec3 aDir, aS1, aS2, aS3, aS4;
        varying float vA; varying float vT;
        float wave(vec2 p, float t){
          float h = 0.0;
          h += sin(dot(p, vec2(0.26, 0.10)) - t * 1.15) * 1.15;      // long rolling swell
          h += sin(dot(p, vec2(-0.11, 0.32)) - t * 0.85) * 0.75;     // cross swell
          h += sin(dot(p, vec2(0.55, -0.22)) + t * 1.7) * 0.22;      // chop
          h += sin(length(p - vec2(-14.0, -30.0)) * 0.24 - t * 1.3) * 0.55; // ring from the horizon
          return h;
        }
        mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
        void main(){
          // 1) the wave
          vec3 w = position;
          float calm = clamp(uMorph, 0.0, 1.0);
          float amp = mix(0.55, 1.25, smoothstep(6.0, -30.0, w.z)) * (1.0 + uScroll * 0.9) * (1.0 - calm * 0.5);
          float h = wave(w.xz, uTime * 0.72) * amp;   // 0.72 = calmer, slower swell
          float md = distance(w.xz, uMouse);
          h += sin(md * 1.2 - uTime * 3.4) * 0.45 * smoothstep(8.0, 0.0, md) * (1.0 - calm);
          w.y = h - 2.4;
          // 2) the shapes (globe, rings, number, chart)
          float m = clamp(uMorph, 0.0, 4.0), kk = floor(m), f = m - kk, me = kk + f * f * (3.0 - 2.0 * f);
          float w0 = clamp(1.0 - abs(me), 0.0, 1.0), w1 = clamp(1.0 - abs(me - 1.0), 0.0, 1.0), w2 = clamp(1.0 - abs(me - 2.0), 0.0, 1.0);
          float w3 = clamp(1.0 - abs(me - 3.0), 0.0, 1.0), w4 = clamp(1.0 - abs(me - 4.0), 0.0, 1.0);
          mat3 sway = rotY(sin(uTime * 0.35) * 0.3);
          vec3 shape = rotY(uTime * 0.22) * aS1 * w1 + rotY(uTime * 0.18) * aS2 * w2 + sway * aS3 * w3 + sway * aS4 * w4 + uCenter;
          float joins = step(fract(aRnd * 7.31), 0.62);   // most points form the shape, the rest stay as a calm sea
          float sw0 = mix(w0, 1.0, 1.0 - joins);
          vec3 p = mix(shape, w, sw0);
          float fly = sin(3.14159 * f) * joins * (1.0 - w0 * 0.6);   // points burst apart between shapes
          p += aDir * fly * (1.0 + aRnd * 2.4);
          p += aDir * 0.03 * sin(uTime * 2.0 + aRnd * 20.0) * (1.0 - sw0);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float depth = -mv.z;
          float crest = smoothstep(0.4, 2.0, h);
          float sWave = (1.6 + aRnd * 1.4 + crest * 2.4) * (13.0 / depth);
          float sShape = (1.0 + aRnd * 1.5) * (12.0 / depth);
          gl_PointSize = min(mix(sShape, sWave, sw0) * uPR, 7.5 * uPR);
          float edge = smoothstep(1.0, 0.9, aEdge);
          float far = smoothstep(66.0, 14.0, depth);
          float rev = clamp(uReveal * 1.9 - (-position.z + 7.0) / 67.0, 0.0, 1.0);
          float tw = 0.75 + 0.25 * sin(uTime * 2.0 + aRnd * 30.0);
          float aWave = min(1.0, edge * far * rev * smoothstep(4.0, 9.0, depth) * (0.45 + aRnd * 0.55) * tw * (1.0 + crest * 1.2) * 1.9) * mix(1.0, 0.5, calm);
          float aShape = (0.22 + aRnd * 0.45) * tw * smoothstep(1.5, 5.0, depth);
          vA = mix(aShape, aWave, sw0);
          vec3 q = p - uCenter;
          vT = mix(clamp(0.5 + (q.y * 0.8 + q.x * 0.35) / 7.0, 0.0, 1.0), smoothstep(-2.4, 2.4, h), sw0);
        }`,
      fragmentShader: /* glsl */ `
        varying float vA; varying float vT;
        void main(){
          float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.05, d);
          vec3 violet = vec3(0.48, 0.36, 1.0), cyan = vec3(0.25, 0.95, 0.83), lime = vec3(0.83, 1.0, 0.25);
          vec3 col = vT < 0.5 ? mix(violet, cyan, vT * 2.0) : mix(cyan, lime, vT * 2.0 - 1.0);
          gl_FragColor = vec4(col, a * vA);
        }`,
    });
    scene.add(new THREE.Points(geo, mat));

    // glowing sparks drifting up out of the wave (depth + parallax)
    const SN = small ? 140 : 280, sp = new Float32Array(SN * 3), sr = new Float32Array(SN);
    for (let i = 0; i < SN; i++) { sp[i * 3] = (Math.random() - 0.5) * 40; sp[i * 3 + 1] = Math.random() * 12; sp[i * 3 + 2] = 4 - Math.random() * 44; sr[i] = Math.random(); }
    const sgeo = new THREE.BufferGeometry();
    sgeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    sgeo.setAttribute("aRnd", new THREE.BufferAttribute(sr, 1));
    scene.add(new THREE.Points(sgeo, new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime, uReveal, uPR; attribute float aRnd; varying float vA; varying float vR;
        void main(){
          vec3 p = position;
          float y = mod(p.y + uTime * (0.25 + aRnd * 0.55), 12.0);
          p.y = y - 2.6;
          p.x += sin(uTime * 0.35 + aRnd * 40.0) * 0.8;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float depth = -mv.z;
          gl_PointSize = min((2.0 + aRnd * 5.0) * uPR * (9.0 / depth), 16.0 * uPR);
          vR = aRnd;
          vA = smoothstep(0.0, 2.0, y) * smoothstep(12.0, 7.0, y) * smoothstep(48.0, 10.0, depth) * smoothstep(2.0, 5.0, depth)
             * (0.35 + 0.65 * abs(sin(uTime * (0.6 + aRnd) + aRnd * 20.0))) * uReveal;
        }`,
      fragmentShader: /* glsl */ `
        varying float vA; varying float vR;
        void main(){
          float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
          float core = smoothstep(0.5, 0.0, d); core *= core;
          vec3 c = vR < 0.4 ? vec3(0.83, 1.0, 0.25) : vR < 0.75 ? vec3(0.25, 0.95, 0.83) : vec3(0.62, 0.5, 1.0);
          gl_FragColor = vec4(c, core * vA * 0.9);
        }`,
    })));

    const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 2.4), hit = new THREE.Vector3();
    const ndc = new THREE.Vector2(), mouseT = new THREE.Vector2(0, -6);
    const camW = new THREE.Vector3(), lookW = new THREE.Vector3(), camS = new THREE.Vector3(), lookS = new THREE.Vector3();
    // live: the wave only starts drawing when the intro hands over, so the GPU never renders two scenes at once
    let smx = 0, smy = 0, on = true, live = false, scroll = 0, morphT = 0, morph = 0;
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      // shapes sit to the right of the captions on wide screens, above them on phones
      if (camera.aspect > 1.1) U.uCenter.value.set(2.9, 0.1, 0); else U.uCenter.value.set(0, 1.5, 0);
    };
    resize(); addEventListener("resize", resize);
    renderer.compile(scene, camera); // compile the shaders up front, not on the first visible frame
    renderer.render(scene, camera);  // and upload the particle buffers (uReveal is 0, so nothing shows)
    gsap.ticker.add((time) => {
      if (!on || !live) return;
      const dr = gsap.ticker.deltaRatio();
      smx += (mouseX - smx) * 0.04; smy += (mouseY - smy) * 0.04;
      morph += (morphT - morph) * Math.min(1, 0.075 * dr);
      // hero: slow crane + drift; scrolling lifts the camera up and over the wave
      camW.set(smx * 1.1 + Math.sin(time * 0.15) * 0.8, 4.0 + smy * 0.35 + scroll * 3.0, 11 - scroll * 6);
      lookW.set(smx * 0.5, -1.95 - scroll * 2.4, -9);
      // the method: camera swings down to face the shapes
      camS.set(smx * 0.9, smy * 0.6, small ? 15.5 : 13.5);
      lookS.set(U.uCenter.value.x * 0.35, U.uCenter.value.y * 0.6, 0);
      const cb = smooth(Math.min(1, Math.max(0, morph)));
      camera.position.copy(camW).lerp(camS, cb);
      camera.lookAt(lookW.lerp(lookS, cb));
      ndc.set(mouseX, mouseY);
      ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(plane, hit)) mouseT.set(hit.x, hit.z);
      U.uMouse.value.lerp(mouseT, 0.08);
      U.uTime.value = time;
      U.uScroll.value = scroll;
      U.uMorph.value = morph;
      renderer.render(scene, camera);
    });
    return {
      reveal: () => { live = true; gsap.to(U.uReveal, { value: 1, duration: 3, ease: "power2.out" }); },
      setScroll: (p) => (scroll = p),
      setMorph: (m) => (morphT = m),
      setActive: (v) => { on = v; $("#fx").classList.toggle("is-off", !v); },
    };
  }

  /* ================================================================
     5 · MOMENTS — cinematic gallery
     ================================================================ */
  function initGallery() {
    const sec = $("#moments"), canvas = $("#galleryGL");
    const items = D.gallery || [];
    $("#gTotal").textContent = pad2(items.length);
    if (!window.THREE || !items.length) return fallbackGallery();
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); }
    catch (e) { return fallbackGallery(); }
    let PR = Math.min(devicePixelRatio, innerWidth < 901 ? 1.25 : 1.5);
    renderer.setPixelRatio(PR);
    renderer.setClearColor(0x04040a, 1);
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x05060f, 9, 48);
    const FLOOR = -3.4;
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
    const PH = 3.2, PW = 2.4, GAP = 10, N = items.length;
    const BG = new THREE.Color(0.02, 0.024, 0.06);

    // sky dome: violet top, navy horizon, two soft colour glows
    const sky = new THREE.Mesh(new THREE.SphereGeometry(110, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec3 vP; void main(){
        float y = vP.y; vec3 c = mix(vec3(0.008,0.008,0.02), vec3(0.02,0.024,0.06), smoothstep(-0.45, 0.02, y));
        c = mix(c, vec3(0.1, 0.05, 0.24), smoothstep(0.04, 0.9, y));
        c += vec3(1.0,0.62,0.36) * pow(max(dot(vP, normalize(vec3(0.7,0.25,-1.0))), 0.0), 16.0) * 0.26;
        c += vec3(0.25,0.85,0.95) * pow(max(dot(vP, normalize(vec3(-0.8,0.12,-0.5))), 0.0), 12.0) * 0.2;
        gl_FragColor = vec4(c, 1.0); }`,
    }));
    sky.renderOrder = -1;
    scene.add(sky);
    // the stage floor: a fine grid drawn in the shader that fades out softly around the camera
    // (a line grid bunched up into hard-edged dark bands in the distance)
    const floorU = { uCam: { value: new THREE.Vector3() } };
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.ShaderMaterial({
      uniforms: floorU, transparent: true, depthWrite: false, extensions: { derivatives: true },
      vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform vec3 uCam; varying vec3 vW;
        void main(){
          vec2 g = vW.xz / 2.5;
          vec2 gr = abs(fract(g - 0.5) - 0.5) / fwidth(g);
          float line = 1.0 - min(min(gr.x, gr.y), 1.0);
          float d = distance(vW.xz, uCam.xz);
          float fade = 1.0 - smoothstep(5.0, 38.0, d);
          gl_FragColor = vec4(vec3(0.5, 0.4, 1.0), line * 0.2 * fade);
        }`,
    }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, FLOOR, -N * GAP / 2);
    scene.add(floor);

    const vert = /* glsl */ `
      uniform float uVel; varying vec2 vUv; varying float vDepth;
      void main(){
        vUv = uv; vec3 p = position;
        p.z += sin(uv.x * 3.14159) * uVel * 0.6 + sin(uv.y * 3.14159) * abs(uVel) * 0.2;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vDepth = -mv.z; gl_Position = projectionMatrix * mv;
      }`;
    const frag = /* glsl */ `
      uniform sampler2D uTex; uniform vec3 uBg;
      uniform float uImgAspect, uPlaneAspect, uVel, uActive, uOpacity, uRadius, uFade;
      varying vec2 vUv; varying float vDepth;
      void main(){
        vec2 s = vec2(1.0);
        if (uImgAspect > uPlaneAspect) s.x = uPlaneAspect / uImgAspect; else s.y = uImgAspect / uPlaneAspect;
        vec2 uv = (vUv - 0.5) * s * mix(0.86, 1.0, uActive) + 0.5;
        float sh = uVel * 0.016;
        // depth of field: out-of-focus photos read from blurrier mip levels
        float bias = (1.0 - uActive) * 2.6;
        #ifdef REFLECT
          bias += 2.2;
        #endif
        vec3 col = vec3(texture2D(uTex, uv + vec2(sh, 0.0), bias).r, texture2D(uTex, uv, bias).g, texture2D(uTex, uv - vec2(sh, 0.0), bias).b);
        // film grade: teal shadows, warm highlights, a touch more contrast
        float l = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(col + vec3(-0.02, 0.035, 0.06) * (1.0 - l), col * vec3(1.07, 0.99, 0.88), smoothstep(0.25, 0.85, l));
        col = clamp((col - 0.5) * 1.1 + 0.5, 0.0, 1.0);
        // the spotlight from above: brighter at the top of the print, lens falloff at the corners
        col *= mix(0.82, 1.08, vUv.y * uActive + (1.0 - uActive) * 0.5);
        col *= 1.0 - 0.32 * pow(length(vUv - 0.5) * 1.35, 2.6);
        float gray = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(mix(vec3(gray) * 0.5, vec3(0.16, 0.14, 0.36), 0.25), col, uActive);
        col = mix(col, uBg, smoothstep(10.0, 46.0, vDepth));
        vec2 q = (vUv - 0.5) * vec2(uPlaneAspect, 1.0);
        vec2 b = vec2(uPlaneAspect, 1.0) * 0.5 - uRadius;
        float d = length(max(abs(q) - b, 0.0)) - uRadius;
        float a = 1.0 - smoothstep(-0.003, 0.003, d);
        a *= smoothstep(1.0, 3.2, vDepth);
        #ifdef REFLECT
          a *= (1.0 - smoothstep(0.0, 0.62, vUv.y)) * 0.34;   // wet-floor reflection: strongest where the print meets the floor
        #endif
        gl_FragColor = vec4(col, a * uOpacity * uFade);
      }`;

    const planes = items.map((it, i) => {
      const mat = new THREE.ShaderMaterial({
        transparent: true, vertexShader: vert, fragmentShader: frag,
        uniforms: {
          uTex: { value: null }, uBg: { value: BG }, uImgAspect: { value: PW / PH }, uPlaneAspect: { value: PW / PH },
          uVel: { value: 0 }, uActive: { value: 0 }, uOpacity: { value: 0 }, uRadius: { value: 0.035 }, uFade: { value: 1 },
        },
      });
      const geo = new THREE.PlaneGeometry(PW, PH, 24, 24);
      const mesh = new THREE.Mesh(geo, mat);
      const base = new THREE.Vector3(Math.sin(i * 1.25) * 4.6, Math.cos(i * 0.9) * 0.55 - 0.9, -i * GAP); // prints hover just above the wet floor
      const ry = -Math.sin(i * 1.25) * 0.5;
      mesh.position.copy(base); mesh.rotation.y = ry;
      scene.add(mesh);
      // mirror image on the wet floor (same uniforms, so it always matches the print)
      const rmat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: vert, fragmentShader: frag, uniforms: mat.uniforms, defines: { REFLECT: 1 } });
      const refl = new THREE.Mesh(geo, rmat);
      refl.scale.y = -1; refl.rotation.y = ry;
      scene.add(refl);
      // a volumetric light beam from above, and the pool of light it throws on the floor
      const beamU = { uOn: { value: 0 }, uTime: { value: 0 } };
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 2.3, 11, 40, 1, true), new THREE.ShaderMaterial({
        uniforms: beamU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main(){ vUv = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform float uOn, uTime; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main(){
            float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
            float h = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.9, 1.0, vUv.y)) * mix(0.6, 1.0, vUv.y);
            float flick = 0.92 + 0.08 * sin(uTime * 7.0 + vUv.y * 9.0);
            gl_FragColor = vec4(vec3(1.0, 0.86, 0.68), f * h * uOn * 0.26 * flick);
          }`,
      }));
      beam.position.set(base.x, base.y + 4.9, base.z);
      scene.add(beam);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.ShaderMaterial({
        uniforms: beamU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform float uOn; varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; float k = 1.0 - smoothstep(0.0, 1.0, d); gl_FragColor = vec4(vec3(1.0, 0.8, 0.62), k * k * 0.22 * uOn); }`,
      }));
      pool.rotation.x = -Math.PI / 2; pool.position.set(base.x, FLOOR + 0.02, base.z);
      scene.add(pool);
      return { mesh, refl, mat, base, ry, ph: i * 1.3, beamU, link: it.link };
    });

    const loader = new THREE.TextureLoader();
    const aniso = renderer.capabilities.getMaxAnisotropy();
    const show = (P, tex, aspect) => {
      tex.anisotropy = aniso;
      if (renderer.initTexture) renderer.initTexture(tex); // upload now, not mid-flight when the photo first comes into view
      P.mat.uniforms.uTex.value = tex;
      P.mat.uniforms.uImgAspect.value = aspect;
      gsap.to(P.mat.uniforms.uOpacity, { value: 1, duration: 1.4, ease: "power2.out" });
    };
    const fontsReady = document.fonts
      ? Promise.race([
          Promise.all([document.fonts.load('600 200px "Clash Display"'), document.fonts.load('italic 200px "Instrument Serif"'), document.fonts.load('400 40px "Satoshi"')]),
          new Promise((r) => setTimeout(r, 2500)),
        ]).catch(() => {})
      : Promise.resolve();
    items.forEach((it, i) => {
      const P = planes[i];
      if (it.img) loader.load(IMG(it.img), (tex) => show(P, tex, tex.image.width / tex.image.height));
      else fontsReady.then(() => show(P, new THREE.CanvasTexture(drawCard(it, i)), 0.75));
    });

    function drawCard(it, i) {
      const c = document.createElement("canvas");
      c.width = 1200; c.height = 1600;
      const g = c.getContext("2d");
      const lime = it.tone === "lime";
      const fg = lime ? "#0e0e10" : "#f2efe9", sub = lime ? "rgba(14,14,16,.62)" : "rgba(242,239,233,.6)";
      if (lime) {
        const lg = g.createLinearGradient(0, 0, 1200, 1600);
        lg.addColorStop(0, "#d4ff3f"); lg.addColorStop(1, "#3ff2d4");
        g.fillStyle = lg;
      } else g.fillStyle = "#14121f";
      g.fillRect(0, 0, 1200, 1600);
      if (!lime) {
        const rg = g.createRadialGradient(1050, 150, 0, 1050, 150, 1000);
        rg.addColorStop(0, "rgba(123,92,255,.55)"); rg.addColorStop(1, "rgba(123,92,255,0)");
        g.fillStyle = rg; g.fillRect(0, 0, 1200, 1600);
        const rg2 = g.createRadialGradient(100, 1500, 0, 100, 1500, 800);
        rg2.addColorStop(0, "rgba(63,242,212,.25)"); rg2.addColorStop(1, "rgba(63,242,212,0)");
        g.fillStyle = rg2; g.fillRect(0, 0, 1200, 1600);
      }
      g.textBaseline = "top"; g.fillStyle = sub;
      g.font = '500 36px "Satoshi", sans-serif';
      g.fillText("PK©", 90, 90);
      g.textAlign = "right"; g.fillText(`${pad2(i + 1)} / ${pad2(N)}`, 1110, 90); g.textAlign = "left";
      g.textBaseline = "alphabetic";
      const fit = (txt, weight, family, size, max) => { let s = size; do { g.font = `${weight} ${s}px ${family}`; s -= 10; } while (g.measureText(txt).width > max && s > 60); };
      if ("letterSpacing" in g) g.letterSpacing = "-10px";
      g.fillStyle = fg;
      const bigY = it.serif ? 780 : 940;
      fit(it.big, 600, '"Clash Display", sans-serif', 330, 1030);
      g.fillText(it.big, 80, bigY);
      if (it.serif) {
        if ("letterSpacing" in g) g.letterSpacing = "-4px";
        if (lime) g.fillStyle = "#0e0e10";
        else { const tg = g.createLinearGradient(90, 0, 800, 0); tg.addColorStop(0, "#d4ff3f"); tg.addColorStop(1, "#3ff2d4"); g.fillStyle = tg; }
        fit(it.serif, "italic 400", '"Instrument Serif", serif', 330, 1030);
        g.fillText(it.serif, 90, bigY + 250);
      }
      if ("letterSpacing" in g) g.letterSpacing = "0px";
      g.fillStyle = sub; g.font = '400 56px "Satoshi", sans-serif';
      let line = "", y = 1262;
      String(it.small || "").split(" ").forEach((w) => {
        const test = line ? line + " " + w : w;
        if (g.measureText(test).width > 800 && line) { g.fillText(line, 90, y); line = w; y += 70; } else line = test;
      });
      if (line) g.fillText(line, 90, y);
      g.strokeStyle = fg; g.lineWidth = 3;
      g.beginPath(); g.arc(1040, 1440, 70, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(1015, 1465); g.lineTo(1065, 1415); g.moveTo(1030, 1415); g.lineTo(1065, 1415); g.lineTo(1065, 1450); g.stroke();
      return c;
    }

    // floating dust
    let dust;
    {
      const n = 1100, p = new Float32Array(n * 3), r = new Float32Array(n);
      for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 40; p[i * 3 + 1] = (Math.random() - 0.5) * 18; p[i * 3 + 2] = 26 - Math.random() * (N * GAP + 50); r[i] = Math.random(); }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(p, 3));
      g.setAttribute("aRnd", new THREE.BufferAttribute(r, 1));
      dust = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uPR: { value: PR } },
        vertexShader: `uniform float uTime, uPR; attribute float aRnd; varying float vA; varying float vR;
          void main(){ vec3 q = position; q.y += sin(uTime * 0.3 + aRnd * 6.28) * 0.5; q.x += cos(uTime * 0.2 + aRnd * 9.0) * 0.4;
            vec4 mv = modelViewMatrix * vec4(q, 1.0); gl_Position = projectionMatrix * mv; float d = -mv.z;
            gl_PointSize = min((1.0 + aRnd * 2.2) * uPR * (8.0 / d), 5.0 * uPR); vR = aRnd;
            vA = smoothstep(46.0, 6.0, d) * smoothstep(0.5, 2.0, d) * (0.3 + aRnd * 0.6); }`,
        fragmentShader: `varying float vA; varying float vR; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
            vec3 c = vR < 0.33 ? vec3(0.83,1.0,0.25) : vR < 0.66 ? vec3(0.25,0.95,0.83) : vec3(0.6,0.5,1.0);
            gl_FragColor = vec4(c, smoothstep(0.5, 0.0, d) * vA); }`,
      });
      scene.add(new THREE.Points(g, dust));
    }

    // camera path: a viewpoint per photo (each from a new angle) and a wide
    // swooping "crane" move between every two photos — like a film camera
    const YAW = [0, 0.62, -0.58, 0.7, -0.5, 0.55, -0.66, 0.3];
    const PIT = [0.05, -0.26, 0.3, -0.18, 0.24, -0.3, 0.15, 0.0];
    const ROLL = [0, -0.07, 0.06, -0.09, 0.08, -0.05, 0.09, 0];
    const SWOOP_Y = [2.6, -1.9, 1.4, -2.4, 2.0, -1.4, 2.2];
    let camCurve, lookCurve, rolls, COUNT;
    const buildPath = () => {
      const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const dist = Math.max(PH / 2 / t / 0.7, PW / 2 / (t * camera.aspect) / 0.8);
      const cams = planes.map((p, i) => {
        const yaw = p.ry + YAW[i % YAW.length], pit = PIT[i % PIT.length];
        const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit));
        return p.base.clone().addScaledVector(dir, dist * (1 + 0.06 * Math.sin(i * 2.1)));
      });
      const pts = [new THREE.Vector3(0, 4.6, dist + 10)], looks = [new THREE.Vector3(0, 0.2, -18)];
      rolls = [0];
      planes.forEach((p, i) => {
        pts.push(cams[i]); looks.push(p.base.clone()); rolls.push(ROLL[i % ROLL.length]);
        if (i < N - 1) {
          const side = i % 2 ? 1 : -1;
          const narrow = camera.aspect < 1 ? 0.55 : 1;
          pts.push(cams[i].clone().lerp(cams[i + 1], 0.5).add(new THREE.Vector3(side * 5.5 * narrow, SWOOP_Y[i % SWOOP_Y.length], 3)));
          looks.push(p.base.clone().lerp(planes[i + 1].base, 0.62));
          rolls.push(side * 0.2);
        }
      });
      COUNT = pts.length;
      camCurve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
      lookCurve = new THREE.CatmullRomCurve3(looks, false, "centripetal");
    };
    const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); buildPath(); };
    resize(); addEventListener("resize", resize);
    renderer.compile(scene, camera); // compile every shader now, not on the first frame of the film

    const cta = $("#gCta");
    const cap = $("#gCaption"), capEls = [$("#gTitle"), $("#gText"), cta];
    let capIdx = -1;
    gsap.set(cap, { opacity: 0 });
    const setCaption = (i) => {
      if (i === capIdx) return;
      const first = capIdx === -1 || i === -1;
      capIdx = i;
      gsap.to(cap, { opacity: i < 0 ? 0 : 1, duration: 0.5 });
      if (i < 0) return;
      gsap.killTweensOf(capEls);
      gsap.to(capEls, {
        opacity: 0, y: -14, duration: first ? 0 : 0.22, stagger: 0.03, ease: "power2.in",
        onComplete: () => {
          $("#gTitle").textContent = `Scene ${pad2(i + 1)} · ${items[i].title || ""}`;
          $("#gText").textContent = items[i].text || "";
          cta.hidden = !items[i].link;
          $("#gText").hidden = !!items[i].link; // a linked scene shows its button instead of a subtitle
          if (items[i].link) { cta.dataset.scroll = items[i].link; cta.href = items[i].link; $("#gCtaT").textContent = items[i].cta || "Let's talk"; }
          gsap.fromTo(capEls, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.05, ease: "expo.out" });
        },
      });
    };

    let target = 0, cur = 0, velS = 0, smx = 0, smy = 0, on = false, hudScene = -2, titleV = -1, slowAvg = 16.7, slowN = 0;
    const gIdx = $("#gIdx"), tc = $("#gTC"), filmTitle = $("#filmTitle");
    gsap.timeline({ scrollTrigger: { trigger: sec, start: "top 75%", end: "top top", scrub: true } })
      .fromTo(".film__bar", { scaleY: 0 }, { scaleY: 1, ease: "power2.inOut" }, 0)
      .fromTo(".film__hud, .film__corners", { opacity: 0 }, { opacity: 1, ease: "none" }, 0.5);
    const pos = new THREE.Vector3(), look = new THREE.Vector3();
    watch(sec, (v) => (on = v));
    ScrollTrigger.create({
      trigger: sec, start: "top top", end: () => "+=" + innerHeight * (innerWidth < 901 ? 0.7 : 1.05) * N,
      pin: true, scrub: true, invalidateOnRefresh: true,
      onUpdate: (self) => { target = self.progress * N; gsap.set("#gProg", { scaleX: self.progress }); },
      onToggle: (self) => { navLock = self.isActive; if (navLock) nav.classList.add("is-hidden"); },
    });

    gsap.ticker.add((time, dt) => {
      if (!on) return;
      const k = 1 - Math.pow(1 - 0.07, dt / 16.67);
      cur += (target - cur) * k;
      const s = THREE.MathUtils.clamp(cur, 0, N);
      const f = Math.min(Math.floor(s), N - 1), se = f + smooth(s - f);
      const idx = THREE.MathUtils.clamp(se <= 1 ? se : 1 + 2 * (se - 1), 0, COUNT - 1);
      const u = idx / (COUNT - 1);
      camCurve.getPoint(u, pos); lookCurve.getPoint(u, look);
      smx += (mouseX - smx) * k; smy += (mouseY - smy) * k;
      camera.position.copy(pos);
      camera.position.x += smx * 0.4 + Math.sin(time * 0.32) * 0.3;   // the camera "breathes" even at rest
      camera.position.y += smy * 0.25 + Math.cos(time * 0.27) * 0.2;
      camera.position.y = Math.max(camera.position.y, FLOOR + 0.7);
      camera.lookAt(look);
      const i0 = Math.floor(idx), i1 = Math.min(i0 + 1, COUNT - 1);
      camera.rotateZ(rolls[i0] + (rolls[i1] - rolls[i0]) * smooth(idx - i0) + Math.sin(time * 0.9) * 0.004 + Math.sin(time * 1.7 + 1.3) * 0.0025);
      sky.position.copy(camera.position);
      floorU.uCam.value.copy(camera.position);
      const vel = THREE.MathUtils.clamp((target - cur) * 1.4, -1.1, 1.1);
      velS += (vel - velS) * 0.15;
      planes.forEach((p, i) => {
        const U = p.mat.uniforms;
        const a = Math.max(0, 1 - Math.abs(cur - (i + 1)) * 1.5);
        U.uActive.value += (a - U.uActive.value) * 0.12;
        U.uVel.value = velS;
        const pass = THREE.MathUtils.clamp((cur - (i + 1)) * 2.2, 0, 1), pe = smooth(pass);
        U.uFade.value = 1 - pe;
        p.mesh.position.x = p.base.x + (p.base.x >= 0 ? 1 : -1) * pe * 2.2;
        p.mesh.position.y = p.base.y + Math.sin(time * 0.7 + p.ph) * 0.07 - pe * 0.6;
        p.mesh.visible = U.uFade.value > 0.01;
        p.refl.position.set(p.mesh.position.x, 2 * FLOOR - p.mesh.position.y, p.mesh.position.z);
        p.refl.visible = p.mesh.visible;
        p.beamU.uOn.value += (U.uActive.value * (1 - pe) - p.beamU.uOn.value) * 0.08;
        p.beamU.uTime.value = time;
      });
      dust.uniforms.uTime.value = time;
      const scene_ = cur < 0.55 ? -1 : THREE.MathUtils.clamp(Math.round(cur) - 1, 0, N - 1);
      setCaption(scene_);
      if (scene_ !== hudScene) { hudScene = scene_; gIdx.textContent = pad2(Math.max(0, scene_) + 1); }
      // opening titles fade as the camera starts to move; the timecode runs at 24 fps
      const tv = Math.max(0, 1 - cur / 0.55);
      if (Math.abs(tv - titleV) > 0.002) { titleV = tv; filmTitle.style.opacity = tv.toFixed(3); filmTitle.style.transform = `scale(${(1 + (1 - tv) * 0.08).toFixed(4)})`; }
      const fr = Math.floor(time * 24 + cur * 24 * 6);
      tc.textContent = `00:${pad2(Math.floor(fr / 1440) % 60)}:${pad2(Math.floor(fr / 24) % 60)}:${pad2(fr % 24)}`;
      // dynamic resolution: if frames run slow on this device, draw the film slightly softer (never below 1x)
      slowAvg += (dt - slowAvg) * 0.05;
      if (++slowN > 45 && slowAvg > 19 && PR > 1) { PR = Math.max(1, PR - 0.25); renderer.setPixelRatio(PR); renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); slowN = 0; }
      renderer.render(scene, camera);
    });
    canvas.dataset.cursor = "Scroll";
    // a card with a link (the last one, "Let's talk") can be clicked or tapped right in the film
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), linked = planes.filter((p) => p.link);
    const hit = (e) => {
      if (!linked.length) return null;
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const h = ray.intersectObjects(linked.filter((p) => p.mesh.visible && p.mat.uniforms.uActive.value > 0.5).map((p) => p.mesh))[0];
      return h ? linked.find((p) => p.mesh === h.object) : null;
    };
    canvas.addEventListener("click", (e) => { const p = hit(e); if (p) goTo(p.link); });
    if (finePointer) {
      let over = false;
      canvas.addEventListener("pointermove", (e) => {
        const p = !!hit(e);
        if (p === over) return;
        over = p;
        canvas.style.cursor = p ? "pointer" : "";
        $("#cursor").classList.toggle("is-label", true);
        $("#cursorLabel").textContent = p ? "Let's talk" : "Scroll";
      });
    }
    return true;
  }

  /* ================================================================
     ANIMATIONS — pinned sections first (top to bottom)
     ================================================================ */
  const heroChars = $$("#heroName .ch");
  const heroGL = initHeroGL();
  gsap.set("#heroFigure", { xPercent: -50, x: 0, opacity: 0, y: () => innerHeight * 0.2 });
  gsap.set(heroChars, { yPercent: 55, opacity: 0 });
  gsap.set(".hero__line .lw", { rotationX: -90, opacity: 0, transformPerspective: 500 });
  gsap.set(".nav__links a", { opacity: 0, y: -10 });
  gsap.set(".hero__meta, .hero__bottom > *, .nav > *, .hero__aura, .trace", { opacity: 0 });

  /* --- pinned: The method. The particle layer stays fixed behind the hero
         and this section; scrolling turns the wave into a shape per step --- */
  {
    const caps = $$(".scap"), dots = $$("#storyDots i"), K = Math.max(1, caps.length);
    let cur = -1;
    const show = (i) => {
      if (i === cur) return;
      const prev = caps[cur];
      cur = i;
      if (prev) gsap.to(prev, { opacity: 0, y: -30, duration: 0.45, ease: "power2.in", overwrite: true });
      if (caps[i]) gsap.fromTo(caps[i], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, delay: prev ? 0.25 : 0, ease: "expo.out", overwrite: true });
      dots.forEach((d, k) => d.classList.toggle("is-on", k === i));
    };
    ScrollTrigger.create({
      trigger: "#story", start: "top top", end: () => "+=" + innerHeight * (innerWidth < 901 ? 2.4 : 3.4), pin: true, invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress, L = 1 / K, k = Math.min(K - 1, Math.floor(p / L)), local = (p - k * L) / L;
        const m = k + smooth(Math.min(1, local / 0.5));
        heroGL && heroGL.setMorph(m);
        show(Math.abs(m - Math.round(m)) < 0.3 && Math.round(m) >= 1 ? Math.round(m) - 1 : (m > K - 0.3 ? K - 1 : -1));
        gsap.set("#storyBar", { scaleX: p });
      },
    });
    gsap.fromTo("#fx", { opacity: 1 }, { opacity: 0.2, ease: "none", immediateRender: false, scrollTrigger: { trigger: "#about", start: "top bottom", end: "top top", scrub: true } });
    // the particle layer switches off once About covers the screen
    ScrollTrigger.create({ trigger: "#about", start: "top top", onEnter: () => heroGL && heroGL.setActive(false), onLeaveBack: () => heroGL && heroGL.setActive(true) });
  }
  {
    const name = $("#heroName");
    gsap.set(name, { transformPerspective: 1400 });
    const rY = gsap.quickTo(name, "rotationY", { duration: 1.4, ease: "power3" }), rX = gsap.quickTo(name, "rotationX", { duration: 1.4, ease: "power3" });
    const fx = gsap.quickTo("#heroFigure", "x", { duration: 1.6, ease: "power3" });
    let heroOn = true;
    watch($(".hero"), (v) => (heroOn = v));
    if (finePointer) addEventListener("mousemove", () => {
      if (!heroOn) return;
      rY(mouseX * 7); rX(mouseY * 5);
      fx(mouseX * -14);
    });
  }

  /* --- 4 · pinned: Expertise chapter dial. A giant dial turns as you scroll; each skill's tag
         comes round to the pointer (where the orb sits) and its chapter flips in on the right --- */
  {
    const disc = $("#dialDisc"), arm = $(".dial__arm"), dk = $(".dial__dock"), tags = $$(".dtag");
    const items = $$(".chap__item"), boxes = $$("#pager i"), nextEl = $("#pagerNext"), dialNum = $("#dialNum");
    const STEP = 24;
    let cx = 0, cy = 0, R = 400, base = 0, off = 50;
    const geo = () => {
      const W = innerWidth, H = innerHeight;
      if (W < 900) { const Dm = W * 1.55; R = Dm / 2; cx = W / 2; cy = H + R - H * 0.27; base = -90; off = 56; }
      else { const Dd = H * 1.22; R = Dd / 2; cx = W * 0.37 - R; cy = H / 2; base = 0; off = 76; }
      Object.assign(disc.style, { width: R * 2 + "px", height: R * 2 + "px", left: cx - R + "px", top: cy - R + "px" });
      Object.assign(arm.style, { left: cx + "px", top: cy + "px", width: R + "px", transform: `rotate(${base}deg)` });
      const b = base * Math.PI / 180;
      Object.assign(dk.style, { left: cx + Math.cos(b) * R + "px", top: cy + Math.sin(b) * R + "px" });
    };
    geo(); addEventListener("resize", () => { geo(); paint(); });
    const st = { p: 0 };
    let act = -1;
    const showChap = (i) => {
      if (i === act) return;
      const prev = items[act], first = act === -1;
      act = i;
      if (prev) gsap.to(prev.children, { opacity: 0, y: -26, duration: 0.3, stagger: 0.03, ease: "power2.in", overwrite: true, onComplete: () => prev.classList.remove("is-on") });
      const cur = items[i];
      cur.classList.add("is-on");
      gsap.fromTo(cur.children, { opacity: 0, y: 46 }, { opacity: 1, y: 0, duration: first ? 0 : 0.9, delay: prev ? 0.22 : 0, stagger: 0.07, ease: "expo.out", overwrite: true });
      tags.forEach((t, k) => t.classList.toggle("is-on", k === i));
      boxes.forEach((bx, k) => { bx.classList.toggle("is-on", k === i); bx.classList.toggle("is-done", k < i); });
      nextEl.textContent = EXPS[i + 1] ? EXPS[i + 1].title : "Experience";
      if (first) dialNum.textContent = pad2(i + 1);
      else gsap.timeline({ overwrite: true }).to(dialNum, { yPercent: -30, opacity: 0, duration: 0.25, ease: "power2.in" }).add(() => (dialNum.textContent = pad2(i + 1))).fromTo(dialNum, { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out" });
    };
    const paint = () => {
      const f = st.p * Math.max(0, E - 1);
      disc.style.transform = `rotate(${(-f * STEP).toFixed(2)}deg)`;
      tags.forEach((t, k) => {
        const ang = base + (k - f) * STEP, r = ang * Math.PI / 180, far = Math.abs(ang - base) > 96;
        t.style.visibility = far ? "hidden" : "";
        if (!far) t.style.transform = `translate3d(${(cx + Math.cos(r) * (R + off)).toFixed(1)}px,${(cy + Math.sin(r) * (R + off)).toFixed(1)}px,0)`;
      });
      showChap(Math.round(f));
    };
    paint();
    gsap.to(st, { p: 1, ease: "none", onUpdate: paint, scrollTrigger: { trigger: "#expertise", start: "top top", end: () => "+=" + innerHeight * (innerWidth < 901 ? Math.max(1.1, (E - 1) * 0.5) : Math.max(1.6, (E - 1) * 0.8)), pin: true, scrub: 0.8, invalidateOnRefresh: true } });
  }

  /* --- pinned: Selected wins. Cards are dealt one by one onto a stack: each flies up, twists
         and lands on top, the ones underneath sink back and darken --- */
  {
    const deck = $("#deck"), dcards = $$(".dcard", deck), K = dcards.length, dims = dcards.map((c) => $(".dcard__dim", c));
    const ROT0 = [0, -16, 18, -14, 17, -15], ROT1 = [0, -2.5, 2, -1.6, 2.6, -2];
    const st = { p: 0 };
    let shown = -1;
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const paint = () => {
      const P = st.p * (K - 1), H = deck.offsetHeight;
      dcards.forEach((c, k) => {
        const e = k === 0 ? 1 : ease(Math.min(1, Math.max(0, P - (k - 1))));
        const d = Math.min(3, Math.max(0, P - k)); // how many cards already sit on top of this one
        const hidden = e <= 0 || d >= 2.98;
        c.style.visibility = hidden ? "hidden" : "";
        if (hidden) return;
        const y = (1 - e) * H * 1.25 - d * H * 0.045, rot = ROT0[k % 6] * (1 - e) + ROT1[k % 6] * e;
        c.style.transform = `translate3d(0,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${(1 - d * 0.055).toFixed(4)})`;
        dims[k].style.opacity = (d * 0.24).toFixed(3);
      });
      const top = Math.max(1, Math.min(K - 1, Math.round(P)));
      if (top !== shown) { shown = top; $("#winIdx").textContent = pad2(top); }
      gsap.set("#winsBar", { scaleX: st.p });
    };
    paint(); addEventListener("resize", paint);
    gsap.to(st, { p: 1, ease: "none", onUpdate: paint, scrollTrigger: { trigger: "#work", start: "top top", end: () => "+=" + innerHeight * (innerWidth < 901 ? 0.55 : 0.85) * (K - 1), pin: true, scrub: 0.7, invalidateOnRefresh: true } });
  }

  /* --- pinned: Moments --- */
  initGallery();

  /* --- pinned: Process (desktop) --- */
  gsap.matchMedia().add("(min-width: 901px)", () => {
    const nodes = $$(".pnode"), steps = $$(".pstep"), line = $("#pLine");
    const NX = [0.125, 0.375, 0.625, 0.875];
    const prog = { p: 0 };
    // sample the path once: x -> y, so the head (and the orb on it) sits exactly on the drawn line
    const path = $("#pBase"), head = $("#pHead"), L = path.getTotalLength(), S = [];
    for (let i = 0; i <= 240; i++) { const pt = path.getPointAtLength((i / 240) * L); S.push([pt.x, pt.y]); }
    const yAt = (x) => { let i = 1; while (i < S.length - 1 && S[i][0] < x) i++; const a = S[i - 1], b = S[i], t = b[0] === a[0] ? 0 : (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; };
    const paint = () => {
      const lp = Math.min(1, prog.p / 0.9);
      line.style.clipPath = `inset(0% ${(100 - lp * 100).toFixed(2)}% 0% 0%)`;
      head.style.left = (lp * 100).toFixed(2) + "%"; head.style.top = (yAt(lp * 1000) / 2).toFixed(2) + "%";
      let reached = -1;
      nodes.forEach((n, i) => { const on = lp >= NX[i] - 0.01; n.classList.toggle("is-on", on); if (on) reached = i; });
      nodes.forEach((n, i) => n.classList.toggle("is-cur", i === reached && lp < 0.999));
      steps.forEach((s, i) => s.classList.toggle("is-on", lp >= NX[i] - 0.01));
    };
    paint();
    gsap.to(prog, { p: 1, ease: "none", onUpdate: paint, scrollTrigger: { trigger: "#process", start: "top top", end: "+=140%", pin: true, scrub: 0.6 } });
    return () => { line.style.clipPath = ""; nodes.concat(steps).forEach((n) => n.classList.remove("is-on", "is-cur")); };
  });

  /* --- hero scroll-out --- */
  const heroST = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.to("#heroName", { yPercent: -70, ease: "none", scrollTrigger: heroST });
  heroChars.forEach((c, i) => gsap.to(c, { x: () => (i - (heroChars.length - 1) / 2) * innerWidth * 0.03, ease: "none", scrollTrigger: heroST }));
  gsap.to("#heroFigure", { yPercent: -8, scale: 0.9, ease: "none", scrollTrigger: heroST });
  gsap.to(".hero__bottom", { y: -60, opacity: 0, ease: "none", scrollTrigger: { ...heroST, end: "45% top" } });
  ScrollTrigger.create({ ...heroST, onUpdate: (s) => heroGL && heroGL.setScroll(s.progress) });

  /* --- split headings & labels --- */
  const splitWords = (h) => {
    const out = [];
    [...h.childNodes].forEach((node) => {
      const italic = node.nodeType === 1;
      node.textContent.split(/(\s+)/).forEach((t) => {
        if (!t) return;
        if (/^\s+$/.test(t)) { out.push(" "); return; }
        out.push(`<span class="w"><span class="wi${italic ? " it" : ""}">${esc(t)}</span></span>`);
      });
    });
    h.innerHTML = out.join("");
    return $$(".wi", h);
  };
  $$("[data-split]").forEach((h) => {
    gsap.from(splitWords(h), { yPercent: 115, rotate: 6, duration: 1.3, ease: "expo.out", stagger: 0.07, scrollTrigger: { trigger: h, start: "top 88%" } });
  });
  $$("main .label").forEach((l) => gsap.from(l, { opacity: 0, y: 14, duration: 1, ease: "expo.out", scrollTrigger: { trigger: l, start: "top 92%" } }));

  /* --- about --- */
  // the statement: each word rises and brightens as you read down — clean, never scrambled
  gsap.fromTo("#manifesto .mw", { opacity: 0.12, yPercent: 45 }, { opacity: 1, yPercent: 0, ease: "power2.out", stagger: 0.1, scrollTrigger: { trigger: "#manifesto", start: "top 80%", end: "bottom 52%", scrub: 0.5 } });
  // the 3D objects pop in, then turn as you scroll through the statement (each a different way)
  {
    const spin = { "obj--star": { rotation: 540 }, "obj--cube": { rotationX: 300, rotationY: 420 }, "obj--ring": { rotationY: 540, rotation: 40 } };
    $$("#manifesto .obj").forEach((o) => {
      const inner = $(".obj__in", o), kind = [...o.classList].find((c) => spin[c]);
      const tgt = kind === "obj--cube" ? $(".cube", o) : inner;
      gsap.from(o, { scale: 0, duration: 1.2, ease: "back.out(2.2)", scrollTrigger: { trigger: o, start: "top 88%" } });
      gsap.fromTo(tgt, { rotation: 0, rotationX: kind === "obj--cube" ? -24 : 0, rotationY: 0 }, { ...spin[kind], ease: "none", scrollTrigger: { trigger: "#manifesto", start: "top bottom", end: "bottom top", scrub: 0.6 } });
    });
  }
  gsap.fromTo(".about__photo-in", { clipPath: "inset(100% 0% 0% 0% round 22px)" }, { clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: ".about__photo", start: "top 82%" } });
  gsap.fromTo(".about__photo-in img", { scale: 1.3 }, { scale: 1, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: ".about__photo", start: "top 82%" } });
  gsap.fromTo(".about__photo-in img", { yPercent: 0 }, { yPercent: -14, ease: "none", scrollTrigger: { trigger: ".about__photo", start: "top bottom", end: "bottom top", scrub: true } });
  // the text: a gradient rule draws in, then the words of each paragraph rise out of a mask
  // the profile card rises, its edge light sweeps across, then the header, text and details follow
  gsap.timeline({ scrollTrigger: { trigger: ".profile", start: "top 85%" } })
    .from(".profile", { y: 70, opacity: 0, duration: 1.4, ease: "expo.out", clearProps: "transform,opacity" })
    .add(() => $(".profile").classList.add("is-in"), 0.2)
    .from(".profile__head > *", { y: 24, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08, clearProps: "transform,opacity" }, 0.25)
    .from(".profile__foot > *", { y: 16, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08, clearProps: "transform,opacity" }, 0.9);
  $$("#aboutText p").forEach((p, i) => gsap.from(splitWords(p), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: i ? 0.008 : 0.016, delay: 0.15, scrollTrigger: { trigger: p, start: "top 88%" } }));
  // fact tiles rise one by one; a gradient edge draws across each; a soft light follows the mouse inside
  gsap.from(".fact", { y: 30, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, clearProps: "transform,opacity", scrollTrigger: { trigger: ".facts", start: "top 92%" } });
  // a soft light follows the mouse across the card
  { const pf = $(".profile"); pf.addEventListener("pointermove", (e) => { const r = pf.getBoundingClientRect(); pf.style.setProperty("--mx", e.clientX - r.left + "px"); pf.style.setProperty("--my", e.clientY - r.top + "px"); }); }

  /* --- numbers --- */
  // cards rise one after another; then each chart draws itself while the digits spin to their value
  $$(".stat").forEach((s, i) => {
    const tl = gsap.timeline({ delay: i * 0.12, scrollTrigger: { trigger: "#stats", start: "top 84%" } });
    tl.from(s, { y: 110, opacity: 0, duration: 1.4, ease: "expo.out", clearProps: "transform,opacity" });
    // each reel holds 0-9 twice: it spins through a full turn, then stops on its digit
    $$(".odo__col", s).forEach((col, k) => tl.fromTo(col, { yPercent: 0 }, { yPercent: -(10 + +col.dataset.d) * 5, duration: 2.2 + k * 0.25, ease: "power4.out" }, 0.2));
    const kind = s.dataset.viz;
    if (kind === "dots") tl.fromTo($$(".v-dot.on", s), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(3)", stagger: { each: 0.014, from: "random" } }, 0.35);
    if (kind === "bars") tl.from($$(".v-bar", s), { scaleY: 0, transformOrigin: "50% 100%", duration: 1.2, ease: "expo.out", stagger: 0.07 }, 0.35);
    if (kind === "ring") { const pct = +$(".v-ringsvg", s).dataset.pct; tl.fromTo($(".v-arc", s), { strokeDashoffset: 100 }, { strokeDashoffset: 100 - pct, duration: 2.4, ease: "power3.out" }, 0.35); }
    if (kind === "line") tl.fromTo($(".v-clip", s), { attr: { width: 0 } }, { attr: { width: 200 }, duration: 2, ease: "power2.inOut" }, 0.35).from($(".v-end", s), { scale: 0, transformOrigin: "50% 50%", duration: 0.6, ease: "back.out(3)" }, 2.1);
  });
  const bands = [[$("#mq1"), 1, 0], [$("#mq2"), -1, 0], [$("#bigMq"), 1.4, 0]];
  const bandOn = new Set();
  bands.forEach((b) => watch(b[0].parentElement, (v) => (v ? bandOn.add(b) : bandOn.delete(b))));
  gsap.ticker.add(() => {
    if (!bandOn.size) return;
    const boost = Math.min(Math.abs(scrollVel) * 0.3, 14);
    bandOn.forEach((b) => {
      const half = b[0].scrollWidth / 2;
      if (!half) return;
      b[2] -= (0.8 + boost) * scrollDir * b[1] * gsap.ticker.deltaRatio();
      if (b[2] <= -half) b[2] += half;
      if (b[2] > 0) b[2] -= half;
      b[0].style.transform = `translate3d(${b[2].toFixed(2)}px,0,0)`;
    });
  });

  /* --- experience: a straight centre spine. Cards open out from the spine on their side,
         the big year beside each one fills with colour when its role is the one you are reading --- */
  {
    const jobs = $$(".job"), mob = () => innerWidth < 901;
    if (jobs.length) jobs[0].classList.add("is-active");
    jobs.forEach((jb, i) => {
      const right = jb.classList.contains("job--r"), card = $(".job__card", jb), when = $(".job__when", jb);
      gsap.timeline({ scrollTrigger: { trigger: jb, start: "top 86%" } })
        .fromTo(card, { clipPath: () => (mob() ? "inset(0% 0% 100% 0% round 24px)" : right ? "inset(0% 100% 0% 0% round 24px)" : "inset(0% 0% 0% 100% round 24px)"), x: () => (mob() ? 0 : (right ? -1 : 1) * 60) },
          { clipPath: "inset(0% 0% 0% 0% round 24px)", x: 0, duration: 1.4, ease: "expo.out", clearProps: "clipPath,transform" })
        .from($$(".job__card > *", jb), { y: 26, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.06, clearProps: "transform,opacity" }, 0.25)
        .from(when, { x: () => (mob() ? 0 : (right ? 1 : -1) * 70), y: () => (mob() ? 30 : 0), opacity: 0, duration: 1.4, ease: "expo.out", clearProps: "transform,opacity" }, 0.1);
      ScrollTrigger.create({
        trigger: jb, start: "top 60%", end: "bottom 60%",
        onToggle: (self) => { if (self.isActive) jobs.forEach((o, k) => { o.classList.toggle("is-active", o === jb); o.classList.toggle("is-done", k < i); }); },
      });
    });
  }
  {
    const fill = $("#expFill"), dk = $("#expDock");
    ScrollTrigger.create({ trigger: "#expList", start: "top 55%", end: "bottom 55%", onUpdate: (self) => { const p = self.progress; fill.style.transform = `scaleY(${p.toFixed(4)})`; dk.style.top = (p * 100).toFixed(3) + "%"; } });
  }

  /* --- live photos: the frames play like a short clip (quick steps, then a pause on the last one) --- */
  $$(".job__live").forEach((fig) => {
    const fr = $$(".job__frames img", fig);
    if (fr[0]) fr[0].classList.add("is-on"); // a single photo simply shows
    if (fr.length < 2) return;
    let k = 0, timer = null;
    const show = (n) => fr.forEach((im, i) => im.classList.toggle("is-on", i === n));
    show(0);
    const step = () => { k = (k + 1) % fr.length; show(k); timer = setTimeout(step, k === fr.length - 1 ? 2200 : k === 0 ? 900 : 420); };
    watch(fig, (v) => { if (v && !timer) timer = setTimeout(step, 700); else if (!v && timer) { clearTimeout(timer); timer = null; } });
  });

  /* --- contact: the dome flattens as the panel rises, lines slide up, rows follow --- */
  gsap.fromTo(".contact__dome", { scaleY: 1.5 }, { scaleY: 0.0001, ease: "none", scrollTrigger: { trigger: "#contact", start: "top bottom", end: "top 25%", scrub: true } });
  gsap.from("#contactTitle .ln > span", { yPercent: 115, rotate: 3, duration: 1.4, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: "#contactTitle", start: "top 82%" } });
  gsap.from(".contact__ring", { scale: 0.4, opacity: 0, rotate: -90, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: ".contact__row", start: "top 85%" } });
  gsap.from(".clinks li", { opacity: 0, y: 40, duration: 1.1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: ".clinks", start: "top 88%" } });
  gsap.from(".bigmq", { yPercent: 40, opacity: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: ".bigmq", start: "top 95%" } });

  /* --- footer toolkit: every tool and strength is a physical chip that drops into the footer.
         Drag and throw them (desktop), tap to flick them (touch) --- */
  (function initPit() {
    const box = $("#pitBox"), els = $$(".chip", box);
    if (!els.length) return;
    // the physics library loads only when the footer comes near, so it never slows the first load
    const fail = () => { box.classList.add("is-static"); $(".pit__hint").textContent = ""; };
    const near = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      near.disconnect();
      if (window.Matter) return run();
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/matter-js@0.19.0/build/matter.min.js";
      s.onload = () => (window.Matter ? run() : fail());
      s.onerror = fail;
      document.head.appendChild(s);
    }, { rootMargin: "150% 0px" });
    near.observe(box);
    function run() {
    if (!finePointer) $(".pit__hint").textContent = "Tap one to flick it";
    const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
    const engine = Engine.create({ enableSleeping: true });
    engine.gravity.y = 1.15;
    let W = 0, H = 0, walls = [], bodies = null, on = false;
    const makeWalls = () => {
      if (walls.length) Composite.remove(engine.world, walls);
      W = box.clientWidth; H = box.clientHeight;
      const o = { isStatic: true, friction: 0.4 };
      walls = [Bodies.rectangle(W / 2, H + 60, W * 3, 120, o), Bodies.rectangle(-60, H / 2 - H, 120, H * 5, o), Bodies.rectangle(W + 60, H / 2 - H, 120, H * 5, o)];
      Composite.add(engine.world, walls);
    };
    const drop = () => {
      makeWalls();
      bodies = els.map((el, i) => {
        const w = el.offsetWidth, h = el.offsetHeight;
        const b = Bodies.rectangle(w / 2 + Math.random() * Math.max(1, W - w), -h - i * 64 - Math.random() * 80, w, h,
          { chamfer: { radius: h / 2 }, restitution: 0.32, friction: 0.22, frictionAir: 0.012, density: 0.0016, angle: (Math.random() - 0.5) * 0.9 });
        b.el = el; b.w = w; b.h = h;
        el.style.visibility = "visible";
        return b;
      });
      Composite.add(engine.world, bodies);
    };
    // grab and throw: a spring from the pointer to the point you grabbed (mouse); a flick on tap (touch)
    let drag = null;
    const local = (e) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    box.addEventListener("pointerdown", (e) => {
      const b = bodies && bodies.find((x) => x.el === e.target.closest(".chip"));
      if (!b) return;
      Sleeping.set(b, false);
      if (e.pointerType !== "mouse") { Body.setVelocity(b, { x: (Math.random() - 0.5) * 14, y: -16 - Math.random() * 6 }); Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.4); return; }
      e.preventDefault();
      const p = local(e);
      drag = Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, stiffness: 0.14, damping: 0.06, length: 0 });
      Composite.add(engine.world, drag);
      box.setPointerCapture(e.pointerId);
      box.classList.add("is-dragging");
    });
    box.addEventListener("pointermove", (e) => { if (drag) { const p = local(e); drag.pointA.x = p.x; drag.pointA.y = p.y; } });
    const letGo = () => { if (drag) { Composite.remove(engine.world, drag); drag = null; box.classList.remove("is-dragging"); } };
    box.addEventListener("pointerup", letGo); box.addEventListener("pointercancel", letGo);
    new IntersectionObserver(([en]) => { on = en.isIntersecting; if (on && !bodies) drop(); }, { rootMargin: "0px 0px -15% 0px" }).observe(box);
    addEventListener("resize", () => {
      if (!bodies) return;
      makeWalls();
      bodies.forEach((b) => { if (b.position.x > W - 10) Body.setPosition(b, { x: W - b.w / 2, y: b.position.y }); Body.set(b, "isSleeping", false); });
    });
    gsap.ticker.add((t, dt) => {
      if (!on || !bodies) return;
      Engine.update(engine, Math.min(dt, 25));
      bodies.forEach((b) => {
        if (b.isSleeping && b.drawn) return;
        b.drawn = true;
        b.el.style.transform = `translate3d(${(b.position.x - b.w / 2).toFixed(1)}px,${(b.position.y - b.h / 2).toFixed(1)}px,0) rotate(${b.angle.toFixed(3)}rad)`;
      });
    });
    }
  })();

  /* --- THE ORB: one holographic marble travels the whole page. Every section has a slot for it
         (.dock): it settles into the slot on screen, follows it while you scroll, and when the
         next slot comes into view it flies there on an arc. In the film it dives into the screen. --- */
  (function initOrb() {
    const orb = $("#orb"), label = $("#orbLabel"), docks = $$("[data-dock]");
    if (!orb || !docks.length) return;
    const BASE = 240;
    const cur = { x: innerWidth / 2, y: innerHeight + 200, s: 0, o: 0 };
    let from = { ...cur }, active = null, last = null, lab = 0;
    const fl = { t: 1 };
    const rectOf = (d) => {
      const r = d.getBoundingClientRect(), hide = d.hasAttribute("data-dock-hide");
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: hide ? 0 : r.width, o: hide ? 0 : 1 };
    };
    // measured every frame (no visibility callbacks, which arrive late during fast scrolling):
    // the slot nearest the middle of the screen, inside its central 76%
    const pick = () => {
      const H = innerHeight, lo = H * 0.12, hi = H * 0.88;
      let best = null, bd = 1e9, edge = null, ed = 1e9;
      for (const d of docks) {
        const r = d.getBoundingClientRect();
        if (!r.width && !d.hasAttribute("data-dock-hide")) continue; // hidden at this screen size
        const cy = r.top + r.height / 2;
        if (r.right < 0 || r.left > innerWidth || cy < 0 || cy > H) continue;
        const dd = Math.abs(cy - H / 2);
        if (cy >= lo && cy <= hi) { if (dd < bd) { bd = dd; best = d; } }
        else if (dd < ed) { ed = dd; edge = d; } // on screen but near an edge: still better than waiting off screen
      }
      return best || edge;
    };
    gsap.ticker.add(() => {
      const nd = pick();
      if (nd && nd !== active) {
        const r0 = rectOf(nd);
        if (nd === last && fl.t >= 1) {
          // scrolling back to the slot it just left: it is still glued to it, so no new flight (no drift)
          active = nd;
        } else {
          // take off from wherever the orb is now (the first time it rises from below the screen)
          from = last ? { ...cur } : { x: r0.x, y: innerHeight + 160, s: r0.s * 0.5, o: 0 };
          from.sy = scrollY; // the take-off point scrolls with the page, so a flight never drifts against it
          const dist = Math.hypot(r0.x - from.x, r0.y - from.y);
          active = nd; last = nd;
          fl.t = 0;
          gsap.to(fl, { t: 1, duration: Math.min(1.15, 0.5 + dist / 1500), ease: "power3.inOut", overwrite: true });
        }
      }
      if (!nd && active) active = null; // nothing in view: stay glued to the last slot (it scrolls away with its section)
      if (!last) return;
      const target = rectOf(last), t = fl.t;
      // when its slot scrolls away, the orb waits just past the screen edge, ready to fly into the next one
      if (!active) target.y = Math.max(-90, Math.min(innerHeight + 90, target.y));
      if (t < 1) {
        const fy = from.y - (scrollY - (from.sy ?? scrollY));
        const dx = target.x - from.x, dy = target.y - fy, dist = Math.hypot(dx, dy) || 1;
        const side = dx >= 0 ? 1 : -1, bend = Math.min(dist * 0.32, innerWidth * 0.22);
        const cx = (from.x + target.x) / 2 - (dy / dist) * bend * side, cy = (fy + target.y) / 2 + (dx / dist) * bend * side;
        const u = 1 - t;
        cur.x = u * u * from.x + 2 * u * t * cx + t * t * target.x;
        cur.y = u * u * fy + 2 * u * t * cy + t * t * target.y;
        cur.s = (from.s + (target.s - from.s) * t) * (1 + (target.o && from.o ? 0.45 * Math.sin(Math.PI * t) : 0));
        cur.o = from.o + (target.o - from.o) * t;
      } else { cur.x = target.x; cur.y = target.y; cur.s = target.s; cur.o = target.o; }
      const wantLab = t >= 1 && last.dataset.dockLabel ? 1 : 0;
      if (wantLab !== lab) { lab = wantLab; if (lab) label.textContent = last.dataset.dockLabel; gsap.to(label, { opacity: lab, duration: 0.5, overwrite: true }); }
      orb.style.transform = `translate3d(${cur.x.toFixed(1)}px,${cur.y.toFixed(1)}px,0) scale(${Math.max(0.0001, cur.s / BASE).toFixed(4)})`;
      orb.style.opacity = cur.o.toFixed(3);
    });
  })();

  /* ================================================================
     7 · SECTION TRANSITIONS — a cinematic cut between scenes
     The next section opens like a widening film frame (its sides and
     rounded corners open out to full screen) while the section it
     replaces sinks back: it slows down, shrinks a little and fades into
     the dark. Applied by hand and removed while ScrollTrigger measures
     the page, so every other animation keeps exact positions.
     ================================================================ */
  const CUTS = [];
  ORDER.forEach((sec, k) => {
    if (k < 2) return; // the banner and "The method" keep their own particle handover
    const prev = ORDER[k - 1];
    const inSx = $(".sx", sec), outSx = prev.id !== "story" && !prev.classList.contains("hero") ? $(".sx", prev) : null;
    if (inSx || outSx) CUTS.push({ sec, inSx, outSx, st: null, state: "" });
  });
  let measuring = false;
  const clearCut = (t) => {
    if (t.inSx) t.inSx.style.clipPath = "";
    if (t.outSx) { t.outSx.style.transform = ""; t.outSx.style.transformOrigin = ""; }
  };
  const applyCut = (t, p) => {
    if (measuring) return;
    if (p <= 0 || p >= 1) { const s = p <= 0 ? "before" : "after"; if (t.state !== s) { clearCut(t); t.state = s; } return; }
    t.state = "mid";
    const narrow = innerWidth < 901, q = Math.pow(1 - p, 2.2);
    if (t.inSx) t.inSx.style.clipPath = `inset(0% ${(q * (narrow ? 4 : 7)).toFixed(3)}% 0% ${(q * (narrow ? 4 : 7)).toFixed(3)}% round ${(q * (narrow ? 28 : 64)).toFixed(1)}px)`;
    if (t.outSx) {
      const e = p * p * (3 - 2 * p);
      t.outSx.style.transformOrigin = "50% 100%";
      t.outSx.style.transform = `translate3d(0,${(e * innerHeight * (narrow ? 0.16 : 0.26)).toFixed(1)}px,0) scale(${(1 - e * (narrow ? 0.04 : 0.07)).toFixed(4)})`;
    }
  };
  ORDER.forEach((sec, k) => {
    const shade = $(".shade", sec), next = ORDER[k + 1];
    if (shade && next && k > 0) gsap.fromTo(shade, { opacity: 0 }, { opacity: 0.78, ease: "none", scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true } });
  });
  CUTS.forEach((t) => { t.st = ScrollTrigger.create({ trigger: t.sec, start: "top bottom", end: "top top", onUpdate: (s) => applyCut(t, s.progress) }); });
  ScrollTrigger.addEventListener("refreshInit", () => { measuring = true; CUTS.forEach((t) => { clearCut(t); t.state = ""; }); });
  const applyAll = () => { measuring = false; CUTS.forEach((t) => applyCut(t, t.st.progress)); };
  ScrollTrigger.addEventListener("refresh", applyAll);
  applyAll();

  /* ================================================================
     LOADER → HERO INTRO
     ================================================================ */
  const lChars = $$("#loaderName .ch");
  gsap.set("#loader", { clipPath: "inset(0% 0% 0% 0%)" });
  const counter = { v: 0 };
  const showCount = () => { $("#loaderCount").textContent = Math.round(counter.v); gsap.set("#loaderBar", { scaleX: counter.v / 100 }); };
  const pageLoaded = Promise.race([new Promise((r) => (document.readyState === "complete" ? r() : addEventListener("load", r, { once: true }))), new Promise((r) => setTimeout(r, 6000))]);
  const fontsLoaded = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 4000))]);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // fallback: simple text loader (no WebGL)
  const textIntro = () => new Promise((r) => {
    $("#loader").classList.add("is-text");
    $("#introSkip").remove();
    gsap.set(lChars, { yPercent: 110 });
    gsap.to(lChars, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.035, delay: 0.1 });
    gsap.to(counter, { v: 100, duration: 2.2, ease: "power2.inOut", onUpdate: showCount, onComplete: r });
  });

  // movie-style 3D title card (js/intro.js)
  const layoutKey = () => `${innerWidth}x${innerHeight}:${document.documentElement.scrollHeight}:${document.fonts ? document.fonts.status : ""}`;
  let lastKey = "";
  const refreshNow = () => { ScrollTrigger.refresh(); lastKey = layoutKey(); };

  const startIntro = async () => {
    let intro = null;
    try { intro = window.PortfolioIntro ? await window.PortfolioIntro.create({ canvas: $("#introGL"), name: D.firstName || "Praveen" }) : null; }
    catch (err) { console.warn("Intro skipped:", err); intro = null; }
    if (!intro) { $("#introGL").remove(); return { done: textIntro(), intro: null }; }
    $("#loader").classList.add("has-gl");
    // measure the page (fonts + images in) while the screen is still dark: a ScrollTrigger refresh
    // is heavy, and running one mid-animation is what made the intro stutter
    await Promise.race([Promise.all([fontsLoaded, pageLoaded]), new Promise((r) => setTimeout(r, 1200))]);
    refreshNow();
    const done = new Promise((r) => intro.tl.eventCallback("onComplete", r));
    const ct = gsap.to(counter, { v: 100, duration: intro.tl.duration() - 0.6, ease: "power1.inOut", onUpdate: showCount });
    if (reduceMotion) { intro.tl.timeScale(2.5); ct.timeScale(2.5); }
    $("#introSkip").addEventListener("click", () => { intro.tl.timeScale(7); ct.timeScale(7); }, { once: true });
    intro.tl.play();
    return { done, intro };
  };

  const heroIntro = () => {
    // letters rise and fade in (no clipping mask: removing one afterwards forced a full repaint of the giant 3D text)
    const tl = gsap.timeline();
    tl.to(heroChars, { yPercent: 0, opacity: 1, duration: 1.6, ease: "expo.out", stagger: 0.06 }, 0)
      .to("#heroFigure", { y: 0, opacity: 1, duration: 1.9, ease: "expo.out" }, 0.15)
      .to(".hero__meta, .hero__bottom > *, .nav > *", { opacity: 1, duration: 1.2, ease: "power2.out", stagger: 0.05 }, 0.55)
      .from(".hero__bottom > *", { y: 30, duration: 1.2, ease: "expo.out", stagger: 0.08 }, 0.55)
      .to(".hero__aura", { opacity: 1, duration: 2 }, 0.3)
      .to(".trace", { opacity: 1, duration: 1.6, ease: "power2.out" }, 1.0)
      .to(".hero__line .lw", { rotationX: 0, opacity: 1, duration: 1.1, ease: "back.out(1.6)", stagger: 0.06 }, 0.9)
      // the paint band drops in from the top edge and its drips pour down, then the links settle in
      .add(() => { navReady = true; nav.classList.remove("is-hidden"); }, 0.45)
      .to(".nav__links a", { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.05 }, 1.15)
      .add(() => moveInd(activeLink), 1.6);
    if (heroGL) tl.add(heroGL.reveal, 0);
    return tl;
  };

  startIntro().then(({ done, intro }) => Promise.all([done, pageLoaded, fontsLoaded]).then(() => {
    if (layoutKey() !== lastKey) refreshNow(); // only re-measure if something actually changed
    const reveal = () => { document.body.classList.remove("is-loading"); lenis && lenis.start(); heroIntro(); };
    if (intro) {
      // stop drawing at once, but free the 3D scene a moment later so the cleanup never hitches the hero reveal
      gsap.timeline({ onComplete: () => { intro.stop(); $("#loader").style.display = "none"; setTimeout(() => { intro.destroy(); $("#loader").remove(); lateRefresh(); }, 2500); } })
        .add(intro.exit(), 0)
        .to(".loader__top, .loader__bottom, .loader__bar, .loader__glow", { opacity: 0, duration: 0.4 }, 0)
        .add(reveal, 0.9)
        .to("#loader", { opacity: 0, duration: 0.8, ease: "power2.out" }, 0.95);
    } else {
      gsap.timeline({ onComplete: () => $("#loader").remove() })
        .to(lChars, { yPercent: -110, duration: 0.8, ease: "expo.in", stagger: 0.02 })
        .to(".loader__top, .loader__bottom, .loader__bar, .loader__glow", { opacity: 0, duration: 0.4 }, "<")
        .to("#loader", { clipPath: "inset(0% 0% 100% 0%)", duration: 1.2, ease: "expo.inOut" }, "-=0.15")
        .add(reveal, "-=0.8");
    }
  }));

  // late font/image loads re-measure only once the intro is over (the check above covers the intro itself)
  const lateRefresh = () => { if (!document.body.classList.contains("is-loading") && layoutKey() !== lastKey) refreshNow(); };
  if (document.fonts) document.fonts.ready.then(lateRefresh);
  addEventListener("load", lateRefresh);
})();
