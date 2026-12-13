/* Cinemergent – website logic.
   Video ane phone badalva mate "videos.js" kholo (athva admin.html vapro). Aa file ne adavvani jarur nathi. */
{
  const S = (typeof SITE === "object" && SITE) || {};
  const LIST = (typeof VIDEOS !== "undefined" && Array.isArray(VIDEOS)) ? VIDEOS : [];
  const ORDER = ["Films", "Reels", "Brand Ads", "Commercials", "Events", "Visuals"];
  const PAGE = 9;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const digits = (v) => String(v || "").replace(/\D/g, "");
  const intl = (v) => { const d = digits(v); return d.length === 10 ? "91" + d : d; };
  const store = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } } };

  function ytId(u) {
    u = String(u || "").trim();
    const m = u.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{11}$/.test(u) ? u : null;
  }
  function igInfo(u) {
    u = String(u || "").trim();
    const m = u.match(/instagram\.com\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);
    if (m) return { kind: /\/p\//i.test(u) ? "p" : "reel", code: m[1] };
    const s = u.match(/instagram\.com\/share\/([A-Za-z0-9_-]+)/i);
    if (s) return { kind: "share", code: s[1] };
    return null;
  }
  const normCat = (c) => {
    const t = String(c || "").trim().toLowerCase();
    return ORDER.find((o) => o.toLowerCase() === t) || (t ? String(c).trim() : "Films");
  };

  const videos = LIST.map((v) => {
    if (!v) return null;
    const raw = String(v.link || v.url || v.youtube || "").trim();
    const yid = ytId(raw);
    if (yid) {
      return {
        type: "yt", id: yid, link: raw,
        thumb: String(v.thumb || `https://i.ytimg.com/vi/${yid}/hqdefault.jpg`),
        title: String(v.title || "Untitled"), cat: normCat(v.category),
        vertical: /\/shorts\//.test(raw) || v.vertical === true, featured: !!v.featured
      };
    }
    const ig = igInfo(raw);
    if (ig) {
      const canonical = ig.kind === "share" ? raw : `https://www.instagram.com/${ig.kind}/${ig.code}/`;
      return {
        type: ig.kind === "share" ? "ig-share" : "ig",
        id: ig.code, kind: ig.kind, link: canonical,
        thumb: String(v.thumb || ""),
        title: String(v.title || "Instagram Reel"), cat: normCat(v.category),
        vertical: v.vertical !== false, featured: !!v.featured
      };
    }
    return null;
  }).filter(Boolean);
  const featured = videos.find((x) => x.featured) || videos.find((x) => !x.vertical) || videos[0];

  /* ---------- Intro: film leader 3-2-1 ---------- */
  const leader = $("leader");
  function startHero() { document.body.classList.add("go"); }
  if (reduce || store.get("cnm-intro")) {
    leader.remove();
    requestAnimationFrame(startHero);
  } else {
    store.set("cnm-intro", "1");
    document.body.classList.add("lock");
    let n = 3;
    const num = $("leaderNum");
    const end = () => { if (!leader.isConnected) return; clearInterval(t); leader.classList.add("done"); document.body.classList.remove("lock"); startHero(); setTimeout(() => leader.remove(), 700); };
    const t = setInterval(() => { n--; if (n <= 0) end(); else num.textContent = n; }, 700);
    leader.addEventListener("click", end);
    setTimeout(end, 3000);
  }

  /* ---------- Hero background showreel (muted) ---------- */
  // Video fakt tyare j dekhay jyare YouTube kharekhar play kare (nahi to light-leak design j rahe)
  if (featured && featured.type === "yt" && !reduce && !featured.vertical && matchMedia("(min-width: 700px)").matches) {
    const holder = document.createElement("div");
    $("heroMedia").prepend(holder);
    window.onYouTubeIframeAPIReady = () => {
      new YT.Player(holder, {
        videoId: featured.id,
        host: "https://www.youtube-nocookie.com",
        playerVars: { autoplay: 1, mute: 1, loop: 1, playlist: featured.id, controls: 0, modestbranding: 1, playsinline: 1, rel: 0, iv_load_policy: 3, disablekb: 1 },
        events: {
          onReady: (e) => { const f = e.target.getIframe(); f.tabIndex = -1; f.setAttribute("aria-hidden", "true"); e.target.mute(); e.target.playVideo(); },
          onStateChange: (e) => { if (e.data === 1) e.target.getIframe().classList.add("ready"); }
        }
      });
    };
    const api = document.createElement("script");
    api.src = "https://www.youtube.com/iframe_api";
    api.async = true;
    document.head.append(api);
  }

  /* ---------- Marquee ---------- */
  const words = ["Films", "Reels", "Brand Ads", "Weddings", "Kumbh Ghado", "Commercials", "Visuals", "Events", "Surat"];
  const once = words.map((w) => `<span>${esc(w)}</span><i></i>`).join("");
  $("stripTrack").innerHTML = once + once;

  /* ---------- Filters + grid ---------- */
  const grid = $("grid"), filters = $("filters"), moreWrap = $("moreWrap");
  const cats = ORDER.filter((c) => videos.some((v) => v.cat === c))
    .concat([...new Set(videos.map((v) => v.cat))].filter((c) => !ORDER.includes(c)));
  let current = "All", shown = PAGE;

  function renderFilters() {
    if (!filters) return;
    filters.hidden = videos.length === 0;
    filters.innerHTML = ["All", ...cats].map((c) => {
      const n = c === "All" ? videos.length : videos.filter((v) => v.cat === c).length;
      return `<button role="tab" data-f="${esc(c)}" aria-selected="${c === current}">${esc(c)}<span class="c">${n}</span></button>`;
    }).join("");
  }

  const ph = '<span class="ph"><svg viewBox="0 0 120 120"><use href="#mark"/></svg></span>';
  function card(v, i) {
    const idx = videos.indexOf(v);
    const img = v.thumb ? `<img loading="lazy" alt="" src="${esc(v.thumb)}" onerror="this.remove()">` : "";
    return `<button class="card${v.vertical ? " v" : ""}" data-i="${idx}" style="animation-delay:${(i % PAGE) * 60}ms" aria-label="Play ${esc(v.title)}">
      <div class="thumb">${ph}${img}
        <span class="fn">CNM-${String(idx + 1).padStart(3, "0")}</span>
        <span class="play"><svg><use href="#play"/></svg></span></div>
      <div class="meta"><b>${esc(v.title)}</b><span>${esc(v.cat)}</span></div></button>`;
  }

  function renderGrid() {
    if (!videos.length) {
      grid.innerHTML = `<div class="empty"><b>New films coming soon</b><p>Fresh wedding, event and brand videos are being edited right now. Meanwhile, see the latest work on <a href="${esc(S.instagram || "#")}" target="_blank" rel="noopener">Instagram</a>.</p></div>`;
      moreWrap.innerHTML = "";
      return;
    }
    const list = current === "All" ? videos : videos.filter((v) => v.cat === current);
    if (!list.length) {
      grid.innerHTML = `<div class="empty"><b>Coming soon</b><p>${esc(current)} videos will be added here shortly.</p></div>`;
      moreWrap.innerHTML = "";
      return;
    }
    grid.innerHTML = list.slice(0, shown).map(card).join("");
    moreWrap.innerHTML = list.length > shown ? `<button class="btn ghost" id="moreBtn">Show more (${list.length - shown})</button>` : "";
  }

  function setFilter(c) {
    current = c === "All" || cats.includes(c) ? c : "All";
    shown = PAGE;
    renderFilters();
    renderGrid();
  }

  if (filters) filters.addEventListener("click", (e) => { const b = e.target.closest("button[data-f]"); if (b) setFilter(b.dataset.f); });
  moreWrap.addEventListener("click", (e) => { if (e.target.id === "moreBtn") { shown += PAGE; renderGrid(); } });
  grid.addEventListener("click", (e) => { const b = e.target.closest(".card"); if (b) openVideo(videos[+b.dataset.i]); });
  $("credits").addEventListener("click", (e) => {
    const b = e.target.closest(".cr"); if (!b) return;
    if (filters) setFilter(cats.includes(b.dataset.cat) ? b.dataset.cat : "All");
    $("work").scrollIntoView();
  });

  /* ---------- Events reel ---------- */
  const EVENTS = [
    ["Sagai", "સગાઈ", "Engagement and ring ceremony – the first chapter.", "linear-gradient(160deg,#5a2e1c,#1a0f09)"],
    ["Kumbh Ghado", "કુંભ ઘડો", "The sacred pot ritual, captured with every detail.", "linear-gradient(160deg,#8a5a1e,#2a170a)"],
    ["Mameru", "મામેરું", "Mama's gifts, blessings and family emotions.", "linear-gradient(160deg,#6b2a3a,#1c0b10)"],
    ["Haldi", "પીઠી", "Colour, laughter and turmeric everywhere.", "linear-gradient(160deg,#b9862a,#3a2408)"],
    ["Mehndi & Sangeet", "મહેંદી · ગરબા", "Garba, dandiya and dance floors that never stop.", "linear-gradient(160deg,#2e5a3a,#0b1a10)"],
    ["Lagna", "લગ્ન", "Pheras, varmala and the full wedding film.", "linear-gradient(160deg,#8a2a22,#220a07)"],
    ["Reception", "રિસેપ્શન", "Grand entries, lights and the party.", "linear-gradient(160deg,#3a2f5a,#0f0b1c)"],
    ["Simant", "સીમંત", "Baby shower and godh bharai blessings.", "linear-gradient(160deg,#8a4a5a,#24101a)"],
    ["Birthdays", "જન્મદિવસ", "Kids' parties and milestone celebrations.", "linear-gradient(160deg,#2a4a6a,#0a1420)"],
    ["Openings & Corporate", "ઓપનિંગ", "Shop launches, vastu pujan and office events.", "linear-gradient(160deg,#4a4030,#14110c)"]
  ];
  const reel = $("reel");
  reel.innerHTML = EVENTS.map(([t, gu, d, g], i) =>
    `<article class="ev" style="--g:${g}"><span class="num">${String(i + 1).padStart(2, "0")}</span><p class="gu">${gu}</p><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join("");
  const step = (dir) => { const c = reel.querySelector(".ev"); reel.scrollBy({ left: dir * ((c ? c.offsetWidth : 280) + 18), behavior: reduce ? "auto" : "smooth" }); };
  $("evPrev").addEventListener("click", () => step(-1));
  $("evNext").addEventListener("click", () => step(1));
  reel.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); step(1); } if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } });

  /* ---------- Lightbox ---------- */
  const lb = $("lightbox"), lbFrame = $("lbFrame"), lbTitle = $("lbTitle"), lbOpen = $("lbOpen");
  let lastFocus = null;
  function openVideo(v) {
    if (!v) return;
    if (v.type === "ig-share") {
      const w = window.open(v.link, "_blank", "noopener");
      if (!w) location.href = v.link;
      return;
    }
    lastFocus = document.activeElement;
    lbFrame.className = "lb-frame" + (v.vertical ? " v" : "") + (v.type === "ig" ? " ig" : "");
    const f = document.createElement("iframe");
    if (v.type === "ig") {
      f.src = `https://www.instagram.com/${encodeURIComponent(v.kind)}/${encodeURIComponent(v.id)}/embed/`;
      lbOpen.textContent = "Open on Instagram ↗";
    } else {
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
      lbOpen.textContent = "Open on YouTube ↗";
    }
    f.title = v.title;
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    lbFrame.replaceChildren(f);
    lbTitle.textContent = v.title;
    lbOpen.href = v.link;
    lbOpen.hidden = false;
    lb.hidden = false;
    document.body.classList.add("lock");
    $("lbClose").focus();
  }
  function closeVideo() {
    lb.hidden = true;
    lbOpen.hidden = true;
    lbFrame.replaceChildren();
    document.body.classList.remove("lock");
    if (lastFocus) lastFocus.focus();
  }
  $("lbClose").addEventListener("click", closeVideo);
  lb.addEventListener("click", (e) => { if (e.target === lb) closeVideo(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !lb.hidden) closeVideo(); });
  $("showreelBtn").addEventListener("click", () => { if (featured) openVideo(featured); else $("work").scrollIntoView(); });

  /* ---------- Contact ---------- */
  const phone = digits(S.phone), wa = intl(S.whatsapp || S.phone);
  const icons = {
    wa: '<svg viewBox="0 0 32 32"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.5-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6z"/></svg>',
    call: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
    ig: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 2c-2.7 0-3 0-4.1.1-1 0-1.8.2-2.4.5a5 5 0 0 0-2.9 2.9c-.3.6-.4 1.4-.5 2.4C2 9 2 9.3 2 12s0 3 .1 4.1c0 1 .2 1.8.5 2.4a5 5 0 0 0 2.9 2.9c.6.3 1.4.4 2.4.5 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c1 0 1.8-.2 2.4-.5a5 5 0 0 0 2.9-2.9c.3-.6.4-1.4.5-2.4.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c0-1-.2-1.8-.5-2.4a5 5 0 0 0-2.9-2.9c-.6-.3-1.4-.4-2.4-.5C15 2 14.7 2 12 2z"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4 7.3V17h16V7.3z"/></svg>',
    yt: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15V9l5.8 3z"/></svg>'
  };
  const pretty = (d) => d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : "+" + d;
  const btns = [];
  if (wa) btns.push(["wa", "WhatsApp", pretty(digits(S.whatsapp || S.phone)), `https://wa.me/${wa}?text=${encodeURIComponent("Hi Cinemergent, I want to book a shoot.")}`]);
  if (phone) btns.push(["call", "Call", pretty(phone), `tel:+${intl(phone)}`]);
  if (S.instagram) btns.push(["ig", "Instagram", "@" + ((String(S.instagram).match(/instagram\.com\/([^/?#]+)/) || [])[1] || "cinemergent"), S.instagram]);
  if (S.email) btns.push(["mail", "Email", S.email, `mailto:${S.email}`]);
  if (S.youtube) btns.push(["yt", "YouTube", "Watch the channel", S.youtube]);
  $("cButtons").innerHTML = btns.map(([k, t, sub, href]) =>
    `<a class="cbtn" href="${esc(href)}"${k === "call" || k === "mail" ? "" : ' target="_blank" rel="noopener"'}>${icons[k]}<span><b>${esc(t)}</b><small>${esc(sub)}</small></span></a>`).join("");
  $("cText").textContent = `Based in ${S.city || "Surat, Gujarat"} · available for shoots across Gujarat and destination events.`;

  if (wa) { const f = $("waFloat"); f.href = `https://wa.me/${wa}`; f.target = "_blank"; f.rel = "noopener"; f.hidden = false; }
  else $("fSubmit").textContent = "Action! Send by email";

  const arm = $("clapArm");
  $("bookForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("fName").value.trim();
    if (!name) { $("fNote").textContent = "Please write your name first."; $("fName").focus(); return; }
    arm.classList.add("snap"); setTimeout(() => arm.classList.remove("snap"), 260);
    const d = $("fDate").value;
    const date = d ? d.split("-").reverse().join("/") : "not decided yet";
    const text = `Hi Cinemergent!\nName: ${name}\nShoot: ${$("fType").value}\nDate: ${date}\n${$("fMsg").value.trim()}`.trim();
    const url = wa
      ? `https://wa.me/${wa}?text=${encodeURIComponent(text)}`
      : `mailto:${S.email}?subject=${encodeURIComponent("Booking enquiry – " + name)}&body=${encodeURIComponent(text)}`;
    setTimeout(() => { const w = window.open(url, "_blank", "noopener"); if (!w) location.href = url; }, 300);
    $("fNote").textContent = wa ? "WhatsApp is opening with your details – just press send." : "Your email app is opening – just press send.";
  });

  /* ---------- Nav, reveal, cursor, timecode ---------- */
  const nav = $("nav"), menuBtn = $("menuBtn"), links = $("links");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  menuBtn.addEventListener("click", () => { const o = links.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", o); });
  links.addEventListener("click", (e) => { if (e.target.tagName === "A") { links.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); } });
  menuBtn.addEventListener("click", () => { const o = links.classList.toggle("open"); nav.classList.toggle("menu-open", o); menuBtn.setAttribute("aria-expanded", o); });
  links.addEventListener("click", (e) => { if (e.target.tagName === "A") { links.classList.remove("open"); nav.classList.remove("menu-open"); menuBtn.setAttribute("aria-expanded", "false"); } });

  const revealObs = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); revealObs.unobserve(en.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }) : null;
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = (el.classList.contains("cr") ? (i % 6) * 70 : 0) + "ms";
    if (revealObs && !reduce) revealObs.observe(el); else el.classList.add("in");
  });

  const cur = $("cursor");
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce) {
    addEventListener("mousemove", (e) => {
      cur.style.left = e.clientX + "px"; cur.style.top = e.clientY + "px";
      cur.classList.toggle("on", !!e.target.closest(".card"));
    }, { passive: true });
  }

  $("yr").textContent = new Date().getFullYear();
  const tc = $("timecode"), t0 = performance.now();
  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    const ms = performance.now() - t0, s = Math.floor(ms / 1000);
    tc.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(Math.floor((ms % 1000) / 41.67))}`;
    requestAnimationFrame(tick);
  }
  if (!reduce) requestAnimationFrame(tick);

  setFilter("All");
}
