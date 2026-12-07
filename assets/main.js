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
    const MONTHS = ["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"];
    const DAYS = ["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"];
    const grid = wcal.querySelector(".wcal__grid"), monthEl = wcal.querySelector(".wcal__month");
    const go = wcal.querySelector(".wcal__go"), pickTxt = wcal.querySelector(".wcal__pick");
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let view = new Date(today.getFullYear(), today.getMonth(), 1), sel = null;
    let pack = wcal.querySelector(".wcal__packs .is-on").dataset.p;
    const fmtD = d => `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
    const update = () => {
      if (!sel) { go.hidden = true; pickTxt.hidden = false; return; }
      const label = `יום ${DAYS[sel.getDay()]}, ${sel.getDate()} ב${MONTHS[sel.getMonth()]} ${sel.getFullYear()}`;
      go.href = waUrl(`היי אביב, אנחנו מתחתנים ב${label}, ומתעניינים בחבילת "${pack}". אשמח לבדוק אם התאריך פנוי`);
      go.querySelector("span").textContent = `לבדיקת זמינות ל-${fmtD(sel)}`;
      go.hidden = false; pickTxt.hidden = true;
    };
    const render = () => {
      monthEl.textContent = `${MONTHS[view.getMonth()]} ${view.getFullYear()}`;
      wcal.querySelector('[data-step="-1"]').disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
      grid.innerHTML = "";
      for (let i = 0; i < view.getDay(); i++) grid.appendChild(document.createElement("span"));
      const n = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      for (let d = 1; d <= n; d++) {
        const date = new Date(view.getFullYear(), view.getMonth(), d);
        const b = document.createElement("button");
        b.type = "button"; b.textContent = d;
        b.setAttribute("aria-label", `${d} ב${MONTHS[view.getMonth()]}`);
        if (date < today) b.disabled = true;
        if (date.getDay() === 6) b.classList.add("is-sat");
        if (+date === +today) b.classList.add("is-today");
        if (sel && +date === +sel) { b.classList.add("is-sel"); b.setAttribute("aria-pressed", "true"); }
        b.addEventListener("click", () => { sel = date; render(); update(); });
        grid.appendChild(b);
      }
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

  /* ---------- נתוני הסרטונים ---------- */
  const V = {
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
      `<img src="assets/video/${v[0]}.jpg" alt="" loading="lazy" decoding="async">` +
      `<span class="play"><svg class="ic"><use href="#i-play"/></svg></span>` +
      `<span class="reel__meta"><span class="reel__cap${isEn(v[1]) ? " en" : ""}">${v[1] || ""}</span><span class="reel__dur">${fmt(v[2])}</span></span>`;
    if (canHover) {
      let vid;
      b.addEventListener("mouseenter", () => {
        if (!vid) {
          vid = document.createElement("video");
          vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = "auto";
          vid.src = `assets/video/${v[0]}.mp4`;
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
    const v = byId[id]; if (!v) return;
    cur = v;
    lbv.src = `assets/video/${id}.mp4`;
    lbv.poster = `assets/video/${id}.jpg`;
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
    if (!cur) return;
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
    fab.classList.toggle("is-on", y > innerHeight * .8 && cTop > innerHeight * .6);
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
