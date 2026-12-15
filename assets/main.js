(() => {
  "use strict";

  /* ---------- וואטסאפ: הודעה מוכנה לפי ההקשר ---------- */
  const PHONE = "972549921091";
  const MSG = {
    general: "היי אביב, הגעתי מהאתר שלך ואשמח לשמוע עוד",
    travel: "היי אביב, הגעתי מהאתר שלך ואשמח שתעזרי לי לתכנן חופשה",
    hotel: "היי אביב, יש לי מלון ואשמח לשמוע על תוכן וסרטונים למלון",
    photo: "היי אביב, הגעתי מהאתר שלך ואשמח לשמוע על צילום",
    business: "היי אביב, יש לי עסק ואשמח לשמוע על צילום לעסק ולרשתות",
    wedding: "היי אביב, אנחנו מתחתנים ואשמח לשמוע על צילום לחתונה",
    ugc: "היי אביב, ראיתי את תיק העבודות שלך. אני מהמותג ___ ואשמח לשמוע על סרטוני UGC"
  };
  const PAGE_MSG = { home: "general", travel: "travel", photo: "photo", ugc: "ugc" };
  const pageKey = PAGE_MSG[document.body.dataset.page] || "general";
  const waUrl = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
  const live = [];
  document.querySelectorAll("[data-wa]").forEach(a => {
    let k = a.dataset.wa;
    if (k === "page") { k = pageKey; live.push(a); }
    const text = k === "pack"
      ? `היי אביב, ראיתי באתר את "${a.dataset.pack}". אני מהמותג ___ ואשמח לקבל הצעת מחיר`
      : k === "wpack"
      ? `היי אביב, ראיתי באתר את חבילת "${a.dataset.pack}" לחתונה. אשמח לבדוק אם התאריך שלנו פנוי`
      : k === "dest"
      ? `היי אביב, ראיתי באתר את ההמלצה שלך על ${a.dataset.dest}. אשמח שתבני לי חופשה לשם`
      : (MSG[k] || MSG.general);
    a.href = waUrl(text);
    a.target = "_blank";
    a.rel = "noopener";
  });
  /* הכפתור הצף וכפתורי התפריט: ההודעה משתנה לפי האזור שהלקוח מסתכל עליו */
  const ctxSecs = [...document.querySelectorAll("[data-ctx]")];
  if (live.length && ctxSecs.length) {
    let cur = pageKey;
    const setCtx = () => {
      const mid = innerHeight / 2;
      const hit = new Set();
      for (const s of ctxSecs) { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid) hit.add(s.dataset.ctx); }
      const k = hit.size === 1 ? [...hit][0] : pageKey;
      if (k !== cur) { cur = k; live.forEach(a => { a.href = waUrl(MSG[k] || MSG.general); }); }
    };
    addEventListener("scroll", setCtx, { passive: true });
    setCtx();
  }


  /* ---------- לוח שנה לבדיקת תאריך לחתונה ---------- */
  const wcal = document.querySelector(".wcal");
  if (wcal) {
    const BOOKED = new Set(window.AVIV_BOOKED || []);
    const MONTHS = ["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"];
    const DAYS = ["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"];
    const grid = wcal.querySelector(".wcal__grid"), monthEl = wcal.querySelector(".wcal__month");
    const go = wcal.querySelector(".wcal__go"), pickTxt = wcal.querySelector(".wcal__pick");
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let view = new Date(today.getFullYear(), today.getMonth(), 1), sel = null;
    let pack = wcal.querySelector(".wcal__packs .is-on").dataset.p;
    const fmtD = d => `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
    /* לוח עברי: הדפדפן מחשב לבד כל שנה, כולל שנים מעוברות */
    const hebParts = new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", month: "long" });
    const hebMonthHe = new Intl.DateTimeFormat("he-u-ca-hebrew", { month: "long" });
    const heb = d => { const p = hebParts.formatToParts(d); return { day: +p.find(x => x.type === "day").value, m: p.find(x => x.type === "month").value }; };
    const gem = n => {
      if (n === 15) return "ט״ו"; if (n === 16) return "ט״ז";
      const t = ["", "י", "כ", "ל"][Math.floor(n / 10)], u = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"][n % 10], w = t + u;
      return w.length > 1 ? w.slice(0, -1) + "״" + w.slice(-1) : w + "׳";
    };
    const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
    const is = (d, m, day) => { const h = heb(d); return h.m === m && h.day === day; };
    /* חג: [שם, חסום לחתונות?] */
    const holiday = d => {
      const h = heb(d), m = h.m, x = h.day, dow = d.getDay();
      if (m === "Tishri") {
        if (x === 1 || x === 2) return ["ראש השנה", 1];
        if (x === 10) return ["יום כיפור", 1];
        if (x === 15) return ["סוכות", 1];
        if (x > 15 && x < 21) return ["חול המועד סוכות", 1];
        if (x === 21) return ["הושענא רבה", 1];
        if (x === 22) return ["שמחת תורה", 1];
      }
      if (m === "Nisan") {
        if (x === 15) return ["פסח", 1];
        if (x > 15 && x < 21) return ["חול המועד פסח", 1];
        if (x === 21) return ["שביעי של פסח", 1];
      }
      if (m === "Sivan" && x === 6) return ["שבועות", 1];
      if (m === "Av" && (x === 9 && dow !== 6 || x === 10 && dow === 0)) return ["תשעה באב", 1];
      if (m === "Av" && x === 15) return ["ט״ו באב", 0];
      if (m === "Shevat" && x === 15) return ["ט״ו בשבט", 0];
      if (m === "Iyar" && x === 18) return ["ל״ג בעומר", 0];
      if ((m === "Adar" || m === "Adar II") && x === 14) return ["פורים", 0];
      for (let i = 0; i < 8; i++) if (is(addD(d, -i), "Kislev", 25)) return ["חנוכה", 0];
      if (m === "Iyar" && x >= 3 && x <= 6) {
        let a = new Date(d); while (!is(a, "Iyar", 5)) a = addD(a, is(a, "Iyar", 6) ? -1 : 1);
        const ad = a.getDay(), yh = ad === 5 ? addD(a, -1) : ad === 6 ? addD(a, -2) : ad === 1 ? addD(a, 1) : a;
        if (+d === +yh) return ["יום העצמאות", 0];
        if (+d === +addD(yh, -1)) return ["יום הזיכרון", 0];
      }
      return null;
    };
    const hebLabel = d => `${gem(heb(d).day)} ב${hebMonthHe.format(d)}`;
    const update = () => {
      if (!sel) { go.hidden = true; pickTxt.hidden = false; return; }
      const label = `יום ${DAYS[sel.getDay()]}, ${sel.getDate()} ב${MONTHS[sel.getMonth()]} ${sel.getFullYear()} (${hebLabel(sel)})`;
      go.href = waUrl(`היי אביב, יש לנו אירוע ב${label}, ואנחנו מתעניינים בחבילת "${pack}". אשמח לבדוק אם התאריך פנוי`);
      go.querySelector("span").textContent = `לבדיקת זמינות ל-${fmtD(sel)}`;
      go.hidden = false; pickTxt.hidden = true;
    };
    const render = () => {
      monthEl.textContent = `${MONTHS[view.getMonth()]} ${view.getFullYear()}`;
      wcal.querySelector('[data-step="-1"]').disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
      grid.innerHTML = "";
      for (let i = 0; i < view.getDay(); i++) grid.appendChild(document.createElement("span"));
      const n = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      const hols = [];
      for (let d = 1; d <= n; d++) {
        const date = new Date(view.getFullYear(), view.getMonth(), d);
        const b = document.createElement("button");
        b.type = "button";
        const hol = holiday(date), sat = date.getDay() === 6;
        b.innerHTML = `<b>${d}</b><small>${gem(heb(date).day)}</small>`;
        let aria = `${d} ב${MONTHS[view.getMonth()]}, ${hebLabel(date)}`;
        if (hol) { aria += `, ${hol[0]}`; b.title = hol[0]; b.classList.add(hol[1] ? "is-hol" : "is-day"); if (!hols.some(h => h[0] === hol[0])) hols.push([hol[0], d, hol[1]]); }
        if (sat) { aria += ", שבת"; b.classList.add("is-sat"); }
        b.setAttribute("aria-label", aria);
        const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const booked = BOOKED.has(iso) && date >= today && !sat && !(hol && hol[1]);
        if (booked) { b.classList.add("is-booked"); b.title = "תפוס"; aria += ", תפוס"; b.setAttribute("aria-label", aria); b.querySelector("small").textContent = "תפוס"; }
        if (date < today || sat || (hol && hol[1]) || booked) b.disabled = true;
        if (+date === +today) b.classList.add("is-today");
        if (sel && +date === +sel) { b.classList.add("is-sel"); b.setAttribute("aria-pressed", "true"); }
        b.addEventListener("click", () => { sel = date; render(); update(); });
        grid.appendChild(b);
      }
      const hm = new Set([hebMonthHe.format(view), hebMonthHe.format(new Date(view.getFullYear(), view.getMonth(), n))]);
      wcal.querySelector(".wcal__heb").textContent = [...hm].join("–");
      wcal.querySelector(".wcal__hols").innerHTML = hols.map(h => `<span class="${h[2] ? "off" : ""}">${h[0]} · ${h[1]}.${view.getMonth() + 1}</span>`).join("");
    };
    wcal.querySelectorAll(".wcal__nav").forEach(b => b.addEventListener("click", () => {
      view = new Date(view.getFullYear(), view.getMonth() + +b.dataset.step, 1); render();
    }));
    const setPack = p => {
      pack = p;
      wcal.querySelectorAll(".wcal__packs button").forEach(b => {
        const on = b.dataset.p === p; b.classList.toggle("is-on", on); b.setAttribute("aria-checked", on);
      });
      update();
    };
    wcal.querySelectorAll(".wcal__packs button").forEach(b => b.addEventListener("click", () => setPack(b.dataset.p)));
    document.querySelectorAll("[data-pick]").forEach(a => a.addEventListener("click", e => {
      e.preventDefault(); setPack(a.dataset.pick);
      wcal.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    render(); update();
  }


  /* ---------- מדידה: פיקסל של מטא ולחיצות על וואטסאפ ---------- */
  const PIXEL = (window.AVIV_PIXEL_ID || "").trim();
  if (PIXEL) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", PIXEL); fbq("track", "PageView");
  }
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href*="wa.me/972549921091"]');
    if (!a) return;
    const where = a.closest("[data-ctx]")?.dataset.ctx || a.dataset.wa || document.body.dataset.page;
    const label = a.dataset.pack || a.dataset.dest || (a.classList.contains("fab") ? "כפתור צף" : a.classList.contains("wcal__go") ? "לוח שנה" : a.textContent.trim().slice(0, 40));
    if (window.fbq) fbq("track", "Contact", { content_category: where, content_name: label });
    if (window.gtag) gtag("event", "whatsapp_click", { where, label });
  }, true);

  /* ---------- נתוני הסרטונים ---------- */
  /* ממשק הניהול יכול להחליף את הרשימה (window.__AV_V) */
  const vsrc = id => id[0] === "/" ? id : `assets/video/${id}.mp4`;
  const vpost = id => id[0] === "/" ? id + "-p" : `assets/video/${id}.jpg`;
  const V = window.__AV_V || {
    travel: [["travel-01","Therme Bucharest",40.4],["travel-02","Elounda Orama",14.4],["travel-03","New York Café",14.8],["travel-04","Eurostars Danube",17.2],["travel-05","Bakerist Dubai",37.5],["travel-06","OPA Dubai",46.4],["travel-07","Five Palm Jumeirah",38.2]],
    hotels: [["hotels-01","מלון אלמרה",42.0],["hotels-02","מלון אילנד",40.0],["hotels-03","מלון אינדיגו",58.9]],
    business: [["business-01","",12.9],["business-02","",20.2],["business-03","",12.8],["business-04","",52.7],["business-05","",24.2],["business-06","",18.1],["business-07","",30.8],["business-08","",38.2],["business-09","",17.7],["business-10","",63.3]],
    weddings: [["weddings-01","התארגנות",7.1],["weddings-02","חופה ושבירת כוס",33.7],["weddings-03","מפגש חתן כלה",30.8],["weddings-04","התארגנות",17.5],["weddings-05","חופה ושבירת כוס",34.9],["weddings-06","מפגש חתן כלה",27.3],["weddings-07","",30.8],["weddings-08","",16.6],["weddings-09","",12.8],["weddings-10","",18.7]],
    ugc: [["ugc-01","",34.5],["ugc-02","",32.2],["ugc-03","",6.7],["ugc-04","",36.2],["ugc-05","",21.5],["ugc-06","",37.4],["ugc-07","",26.0],["ugc-08","",27.4],["ugc-09","",16.0],["ugc-10","",38.5],["ugc-11","",23.3],["ugc-12","",19.0],["ugc-13","",35.6],["ugc-14","",19.7],["ugc-15","",42.5],["ugc-16","",22.5]],
    launch: [["launch-01","White Wolf · השקת בית מרקחת",24.5],["launch-02","Cattleya",20.3]]
  };

  const byId = {};
  Object.entries(V).forEach(([g, list]) => list.forEach((v, i) => { byId[v[0]] = { g, i, id: v[0], cap: v[1], dur: v[2] }; }));

  const fmt = s => { s = Math.round(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const isEn = t => /^[A-Za-z]/.test(t);
  const canHover = matchMedia("(hover:hover) and (pointer:fine)").matches;

  function reelEl(v) {
    const b = document.createElement("button");
    b.className = "reel";
    b.dataset.play = v[0];
    b.setAttribute("aria-label", v[1] ? `צפייה בסרטון: ${v[1]}` : "צפייה בסרטון");
    b.innerHTML =
      `<img src="${vpost(v[0])}" alt="" loading="lazy" decoding="async">` +
      `<span class="play"><svg class="ic"><use href="#i-play"/></svg></span>` +
      `<span class="reel__meta"><span class="reel__cap${isEn(v[1]) ? " en" : ""}">${v[1] || ""}</span><span class="reel__dur">${fmt(v[2])}</span></span>`;
    if (canHover) {
      let vid;
      b.addEventListener("mouseenter", () => {
        if (!vid) {
          vid = document.createElement("video");
          vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = "auto";
          vid.src = vsrc(v[0]);
          b.insertBefore(vid, b.children[1]);
        }
        vid.currentTime = 0;
        vid.play().then(() => b.classList.add("is-playing")).catch(() => {});
      });
      b.addEventListener("mouseleave", () => { if (vid) { vid.pause(); b.classList.remove("is-playing"); } });
    }
    return b;
  }

  document.querySelectorAll(".reels[data-group]").forEach(box => {
    const list = V[box.dataset.group] || [];
    const isPhone = matchMedia("(max-width:640px)").matches;
    const limit = isPhone ? (list.length > 5 ? 4 : list.length) : (+box.dataset.limit || list.length);
    list.forEach((v, i) => { const el = reelEl(v); if (i >= limit) el.hidden = true; box.appendChild(el); });
    if (list.length > limit) {
      const more = document.createElement("button");
      more.className = "btn btn--ghost reels__more";
      if (box.classList.contains("reels--dark")) more.className = "btn btn--light reels__more";
      more.textContent = `לעוד ${list.length - limit} סרטונים`;
      more.addEventListener("click", () => {
        box.querySelectorAll(".reel[hidden]").forEach(r => r.hidden = false);
        more.remove();
      });
      box.appendChild(more);
    }
  });

  /* ---------- בטלפון: פחות המלצות, עם כפתור "עוד" ---------- */
  if (matchMedia("(max-width:640px)").matches) {
    document.querySelectorAll("[data-more-m]").forEach(box => {
      const n = +box.dataset.moreM, items = [...box.children];
      if (items.length <= n) return;
      items.slice(n).forEach(i => i.hidden = true);
      const more = document.createElement("button");
      more.className = "btn btn--ghost more-btn";
      more.textContent = `לעוד ${items.length - n} המלצות`;
      more.addEventListener("click", () => { items.forEach(i => i.hidden = false); more.remove(); });
      box.after(more);
    });
  }

  /* ---------- נגן במסך מלא ---------- */
  const lb = document.getElementById("lb"), lbv = document.getElementById("lbv"), lbc = document.getElementById("lbc");
  let cur = null, lastFocus = null;
  function open(id) {
    const v = byId[id] || (id[0] === "/" ? { id, cap: "", g: null } : null); if (!v) return;
    cur = v;
    lbv.src = vsrc(id);
    lbv.poster = vpost(id);
    lbc.textContent = v.cap || "";
    if (lb.hidden) { lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = "hidden"; lb.querySelector(".lb__close").focus(); }
    lbv.muted = false;
    lbv.play().catch(() => {});
  }
  function close() {
    lbv.pause(); lbv.removeAttribute("src"); lbv.load();
    lb.hidden = true; document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  function step(d) {
    if (!cur || !cur.g) return close();
    const list = V[cur.g];
    open(list[(cur.i + d + list.length) % list.length][0]);
  }
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-play]");
    if (t) { e.preventDefault(); open(t.dataset.play); }
  });
  lb.querySelector(".lb__close").addEventListener("click", close);
  lb.querySelector(".lb__prev").addEventListener("click", () => step(-1));
  lb.querySelector(".lb__next").addEventListener("click", () => step(1));
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  lbv.addEventListener("ended", () => step(1));
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") step(1);   // בעברית "הבא" הוא שמאלה
    if (e.key === "ArrowRight") step(-1);
  });
  let tx = 0;
  lb.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 60) step(dx > 0 ? 1 : -1);
  });

  /* ---------- לשוניות צילום ---------- */
  document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(x => { x.classList.toggle("is-on", x === t); x.setAttribute("aria-selected", x === t); });
    document.querySelectorAll(".tabpanel").forEach(p => p.hidden = p.dataset.panel !== t.dataset.tab);
  }));

  /* ---------- תפריט נייד ---------- */
  const burger = document.querySelector(".nav__burger"), menu = document.getElementById("menu");
  const setMenu = on => {
    burger.setAttribute("aria-expanded", on); menu.classList.toggle("is-open", on);
    menu.setAttribute("aria-hidden", !on); document.body.style.overflow = on ? "hidden" : "";
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));

  /* ---------- סרגל עליון וכפתור צף ---------- */
  const nav = document.getElementById("nav"), fab = document.querySelector(".fab"), contact = document.getElementById("contact");
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("is-scrolled", y > 30);
    const cTop = contact.getBoundingClientRect().top;
    fab.classList.toggle("is-on", y > innerHeight * .8 && cTop > innerHeight * .95);
    /* כפתור הנגישות עולה מעל התחתית כדי לא להסתיר את הקישורים */
    const ab = document.getElementById("a11yBtn"), ft = document.querySelector(".foot");
    if (ab && ft && innerWidth > 640) {
      const lift = innerHeight - ft.getBoundingClientRect().top + 16;
      ab.style.bottom = lift > 80 ? `${lift}px` : "";
    }
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- כניסה הדרגתית ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const sibs = [...e.target.parentElement.children].filter(c => c.classList.contains("reveal"));
    e.target.style.transitionDelay = `${Math.min(sibs.indexOf(e.target), 6) * 70}ms`;
    e.target.classList.add("is-in");
    io.unobserve(e.target);
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));
  // ההירו נכנס מיד
  requestAnimationFrame(() => document.querySelectorAll(".hero .reveal, .phero .reveal").forEach(el => el.classList.add("is-in")));

  /* ---------- מספרים עולים ---------- */
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || "", t0 = performance.now();
    const tick = t => { const p = Math.min((t - t0) / 1400, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); co.unobserve(el);
  }), { threshold: .6 });
  document.querySelectorAll("[data-count]").forEach(el => co.observe(el));

  /* ---------- נגישות ---------- */
  const A = { key: "aviv-a11y" };
  const root = document.documentElement, aBtn = document.getElementById("a11yBtn"), aPan = document.getElementById("a11yPanel");
  let st = {};
  try { st = JSON.parse(localStorage.getItem(A.key)) || {}; } catch (e) {}
  const apply = () => {
    ["contrast", "gray", "links", "font", "motion", "cursor"].forEach(k => {
      root.classList.toggle("a11y-" + k, !!st[k]);
      const b = aPan.querySelector(`[data-a11y="${k}"]`); if (b) b.setAttribute("aria-pressed", !!st[k]);
    });
    root.style.zoom = st.size ? String(1 + st.size * 0.1) : "";
    try { localStorage.setItem(A.key, JSON.stringify(st)); } catch (e) {}
  };
  const setPan = on => { aPan.hidden = !on; aBtn.setAttribute("aria-expanded", on); if (on) aPan.querySelector("button").focus(); };
  aBtn.addEventListener("click", () => setPan(aPan.hidden));
  aPan.querySelector(".a11y-x").addEventListener("click", () => { setPan(false); aBtn.focus(); });
  aPan.querySelectorAll("[data-a11y]").forEach(b => b.addEventListener("click", () => { st[b.dataset.a11y] = !st[b.dataset.a11y]; apply(); }));
  aPan.querySelectorAll("[data-a11y-size]").forEach(b => b.addEventListener("click", () => { st.size = Math.max(0, Math.min(4, (st.size || 0) + +b.dataset.a11ySize)); apply(); }));
  aPan.querySelector("[data-a11y-reset]").addEventListener("click", () => { st = {}; apply(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !aPan.hidden) { setPan(false); aBtn.focus(); } });
  document.addEventListener("click", e => { if (!aPan.hidden && !aPan.contains(e.target) && !aBtn.contains(e.target)) setPan(false); });
  apply();

  document.getElementById("yr").textContent = new Date().getFullYear();
})();

/* ---------- קרוסלת המלצות ---------- */
document.querySelectorAll("[data-car]").forEach(car => {
  const track = car.querySelector(".wacar__track"), cards = [...track.children];
  const dots = car.querySelector(".wacar__dots");
  const prev = car.querySelector('[data-dir="prev"]'), next = car.querySelector('[data-dir="next"]');
  const dir = getComputedStyle(track).direction === "rtl" ? -1 : 1;
  let idx = 0, pages = 1;
  const step = () => cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : cards[0].offsetWidth;
  const build = () => {
    const per = Math.max(1, Math.round((track.clientWidth - (innerWidth <= 640 ? innerWidth * .18 : 0)) / Math.abs(step())));
    pages = Math.max(1, cards.length - per + 1);
    dots.innerHTML = "";
    if (pages > 10) { dots.innerHTML = '<span class="wacar__count" aria-live="polite"></span>'; car.querySelector(".wacar__nav").hidden = false; mark(); return; }
    for (let i = 0; i < pages; i++) {
      const d = document.createElement("button");
      d.className = "wacar__dot"; d.type = "button";
      d.setAttribute("aria-label", `המלצה ${i + 1} מתוך ${pages}`);
      d.addEventListener("click", () => go(i));
      dots.appendChild(d);
    }
    car.querySelector(".wacar__nav").hidden = pages < 2;
    mark();
  };
  const mark = () => {
    idx = Math.min(pages - 1, Math.round(Math.abs(track.scrollLeft) / Math.abs(step())));
    const cnt = dots.querySelector(".wacar__count"); if (cnt) cnt.textContent = `${idx + 1} / ${pages}`;
    [...dots.querySelectorAll(".wacar__dot")].forEach((d, i) => { d.classList.toggle("is-on", i === idx); d.setAttribute("aria-current", i === idx ? "true" : "false"); });
    prev.disabled = idx === 0; next.disabled = idx >= pages - 1;
  };
  const go = i => { i = Math.max(0, Math.min(pages - 1, i)); track.scrollTo({ left: dir * i * Math.abs(step()) }); };
  prev.addEventListener("click", () => go(idx - 1));
  next.addEventListener("click", () => go(idx + 1));
  track.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { e.preventDefault(); go(idx + 1); } if (e.key === "ArrowRight") { e.preventDefault(); go(idx - 1); } });
  let t; track.addEventListener("scroll", () => { cancelAnimationFrame(t); t = requestAnimationFrame(mark); }, { passive: true });
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  build();
});

/* גלים בין חלקים בצבע שונה (כמו באתר המפות) */
(function(){
  const bodyBg = getComputedStyle(document.body).backgroundColor;
  const edge = (el, last) => {
    const cs = getComputedStyle(el), c = cs.backgroundColor, img = cs.backgroundImage;
    if (img.startsWith("linear-gradient")) { const m = img.match(/rgba?\([^)]*\)/g); if (m) return last ? m[m.length - 1] : m[0]; }
    return (c === "rgba(0, 0, 0, 0)" || c === "transparent") ? bodyBg : c;
  };
  const blocks = [...document.querySelectorAll("main > *")].filter(el => el.offsetHeight > 0);
  let flip = false;
  blocks.forEach((el, i) => {
    if (!i || el.tagName !== "SECTION") return;
    const pc = edge(blocks[i - 1], true), cc = edge(el, false);
    if (pc === cc) return;
    el.style.setProperty("--pt0", getComputedStyle(el).paddingTop);
    el.style.setProperty("--prev", pc);
    el.classList.add("wv"); if (flip) el.classList.add("flip"); flip = !flip;
  });
})();
