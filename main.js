(function () {
  const routes = [
    {
      label: "Foydalanuvchi profili",
      hint: "/user/:userId",
      hash: "#/user/42",
      pattern: "/user/:userId",
      caption: "Bitta parametr: userId.",
    },
    {
      label: "Kurs darsi",
      hint: "/course/:topic/:lesson",
      hash: "#/course/react/useParams",
      pattern: "/course/:topic/:lesson",
      caption: "Ikki parametr: topic va lesson.",
    },
    {
      label: "Blog yozuvi",
      hint: "/post/:year/:slug",
      hash: "#/post/2026/router-params",
      pattern: "/post/:year/:slug",
      caption: "Yil va slug — ikkalasi ham string.",
    },
    {
      label: "Jamoa va loyiha",
      hint: "/team/:teamId/project/:projectId",
      hash: "#/team/7/project/alpha",
      pattern: "/team/:teamId/project/:projectId",
      caption: "Bir nechta nomlangan segmentlar.",
    },
  ];

  function matchPattern(pathname, pattern) {
    const pParts = pattern.split("/").filter(Boolean);
    const pathParts = pathname.split("/").filter(Boolean);
    if (pParts.length !== pathParts.length) return null;
    const params = {};
    for (let i = 0; i < pParts.length; i++) {
      const pp = pParts[i];
      const val = pathParts[i];
      if (pp.startsWith(":")) params[pp.slice(1)] = val;
      else if (pp !== val) return null;
    }
    return params;
  }

  function pathFromHash() {
    const raw = window.location.hash.replace(/^#/, "") || "/";
    return raw.startsWith("/") ? raw : "/" + raw;
  }

  function resolveRoute(pathname) {
    for (let i = 0; i < routes.length; i++) {
      const r = routes[i];
      const params = matchPattern(pathname, r.pattern.slice(1));
      if (params) return { route: r, params };
    }
    return null;
  }

  const demoButtons = document.getElementById("demoButtons");
  const currentHashEl = document.getElementById("currentHash");
  const paramsPreview = document.getElementById("paramsPreview");
  const demoCaption = document.getElementById("demoCaption");
  const header = document.querySelector(".site-header");
  const readProgress = document.getElementById("readProgress");
  const nav = document.getElementById("mainNav");
  const navToggle = document.getElementById("navToggle");
  const navLinks = nav ? Array.from(nav.querySelectorAll("a[href^='#']")) : [];
  const sectionIds = ["kirish", "nima", "router", "demo", "kod", "video", "test"];

  function renderDemoButtons() {
    if (!demoButtons) return;
    demoButtons.innerHTML = "";
    routes.forEach(function (r) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "demo-route-btn";
      btn.dataset.hash = r.hash;
      const title = document.createElement("span");
      title.textContent = r.label;
      const small = document.createElement("small");
      small.textContent = r.hint;
      btn.appendChild(title);
      btn.appendChild(small);
      btn.addEventListener("click", function () {
        window.location.hash = r.hash.startsWith("#") ? r.hash.slice(1) : r.hash;
      });
      demoButtons.appendChild(btn);
    });
  }

  function updateDemoActiveButtons(activeHash) {
    if (!demoButtons) return;
    const buttons = demoButtons.querySelectorAll(".demo-route-btn");
    buttons.forEach(function (b) {
      const h = b.dataset.hash || "";
      b.classList.toggle("is-active", h === "#" + activeHash || h === activeHash);
    });
  }

  function syncHashDemo() {
    const pathname = pathFromHash();
    const fullHash = "#" + pathname.replace(/^\//, "");
    if (currentHashEl) currentHashEl.textContent = pathname === "/" ? "#/" : "#" + pathname;
    const resolved = resolveRoute(pathname.replace(/^\//, ""));
    updateDemoActiveButtons(pathname.replace(/^\//, ""));

    if (resolved) {
      if (paramsPreview) paramsPreview.textContent = JSON.stringify(resolved.params, null, 2);
      if (demoCaption) demoCaption.textContent = resolved.route.caption;
    } else {
      if (paramsPreview) paramsPreview.textContent = "{}";
      if (demoCaption) demoCaption.textContent = "Tanlangan marshrut demo ro‘yxatida yo‘q. Tugmalardan birini bosing.";
    }
  }

  function initCodeTabs() {
    const tabs = document.querySelectorAll(".code-tab");
    const panels = document.querySelectorAll(".code-panel:not(.single)");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const id = tab.getAttribute("data-tab");
        tabs.forEach(function (t) {
          const on = t === tab;
          t.classList.toggle("active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        panels.forEach(function (p) {
          p.classList.toggle("active", p.id === "tab-" + id);
        });
      });
    });
  }

  function closeMobileNav() {
    if (nav) nav.classList.remove("is-open");
    if (navToggle) navToggle.classList.remove("is-open");
  }

  function setupNav() {
    if (navToggle && nav) {
      navToggle.addEventListener("click", function () {
        nav.classList.toggle("is-open");
        navToggle.classList.toggle("is-open", nav.classList.contains("is-open"));
      });
    }
    navLinks.forEach(function (a) {
      a.addEventListener("click", function () {
        closeMobileNav();
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMobileNav();
    });
  }

  function updateScrollUI() {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (readProgress) {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const p = scrollable > 0 ? (y / scrollable) * 100 : 0;
      readProgress.style.width = Math.min(100, Math.max(0, p)) + "%";
    }
    const mid = y + window.innerHeight * 0.28;
    let activeId = "";
    for (let i = sectionIds.length - 1; i >= 0; i--) {
      const el = document.getElementById(sectionIds[i]);
      if (el && el.offsetTop <= mid) {
        activeId = sectionIds[i];
        break;
      }
    }
    navLinks.forEach(function (link) {
      const href = link.getAttribute("href") || "";
      const id = href.slice(1);
      link.classList.toggle("is-active", id === activeId);
    });
  }

  function setupReveal() {
    const sections = document.querySelectorAll(".reveal-section");
    if (!sections.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sections.forEach(function (s) {
        s.classList.add("is-visible");
      });
      return;
    }
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) en.target.classList.add("is-visible");
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    sections.forEach(function (s) {
      io.observe(s);
    });
  }

  const quizData = [
    {
      q: "useParams hooki qanday ma’lumot qaytaradi?",
      options: [
        "Faqat URL ning pathname qismini string sifatida",
        "Path shablonidagi :name segmentlar uchun kalit-qiymat obyekti",
        "Faqat query string (?key=value) ni",
        "Butun location obyektini",
      ],
      correct: 1,
    },
    {
      q: "Route path /blog/:slug bo‘lsa va URL /blog/hello bo‘lsa, useParams() natijasi qanday?",
      options: ['{ slug: "hello" }', '{ id: "hello" }', "{ slug: hello }", "{ hello: true }"],
      correct: 0,
    },
    {
      q: "Parametr qiymatlari odatda qanday turda keladi?",
      options: ["number", "boolean", "string", "Symbol"],
      correct: 2,
    },
    {
      q: "?search=react qidiruv qismi useParams orqali o‘qiladimi?",
      options: [
        "Ha, avtomatik params ga qo‘shiladi",
        "Yo‘q, buning uchun useSearchParams yoki useLocation kerak",
        "Faqat production build da",
        "Faqat BrowserRouter da",
      ],
      correct: 1,
    },
    {
      q: "/user/:userId/posts/:postId marshrutida qaysi kalitlar bo‘lishi mumkin?",
      options: [
        "{ userId, postId }",
        "{ id, postId }",
        "{ user, post }",
        "{ userId: number, postId: number } har doim",
      ],
      correct: 0,
    },
    {
      q: "Komponent ichida useParams ishlatish uchun nima shart?",
      options: [
        "Komponent Router konteksti ichida bo‘lishi kerak",
        "Faqat class komponentlarda",
        "Faqat Redux bilan",
        "Hech qanday shart yo‘q",
      ],
      correct: 0,
    },
  ];

  function renderQuiz() {
    const host = document.getElementById("quizQuestions");
    if (!host) return;
    host.innerHTML = "";
    quizData.forEach(function (item, idx) {
      const wrap = document.createElement("div");
      wrap.className = "quiz-question";
      const h = document.createElement("h3");
      h.className = "quiz-q-title";
      h.textContent = idx + 1 + ". " + item.q;
      wrap.appendChild(h);
      const opts = document.createElement("div");
      opts.className = "quiz-options";
      item.options.forEach(function (optText, oi) {
        const lab = document.createElement("label");
        lab.className = "quiz-option";
        const inp = document.createElement("input");
        inp.type = "radio";
        inp.name = "q" + idx;
        inp.value = String(oi);
        const span = document.createElement("span");
        span.textContent = optText;
        lab.appendChild(inp);
        lab.appendChild(span);
        opts.appendChild(lab);
      });
      wrap.appendChild(opts);
      host.appendChild(wrap);
    });
  }

  function gradeQuiz() {
    const resultEl = document.getElementById("quizResult");
    let correct = 0;
    quizData.forEach(function (item, idx) {
      const sel = document.querySelector('input[name="q' + idx + '"]:checked');
      const labels = document.querySelectorAll(".quiz-question:nth-child(" + (idx + 1) + ") .quiz-option");
      labels.forEach(function (lab, oi) {
        lab.classList.remove("is-correct", "is-wrong");
        const input = lab.querySelector("input");
        const picked = sel && input === sel;
        if (oi === item.correct) lab.classList.add("is-correct");
        else if (picked) lab.classList.add("is-wrong");
      });
      if (sel && Number(sel.value) === item.correct) correct += 1;
    });
    const pct = Math.round((correct / quizData.length) * 100);
    let msg = "";
    if (pct >= 90) msg = "A’lo: siz useParams va path parametrlarini mustahkam bilasiz.";
    else if (pct >= 70) msg = "Yaxshi: bir-ikki tafsilotni qayta ko‘rib chiqing.";
    else if (pct >= 50) msg = "O‘rtacha: yuqoridagi bo‘limlarni qayta o‘qing va demoni sinab ko‘ring.";
    else msg = "Boshidan boshlang: avvalo “useParams qanday ishlaydi?” va kod namunalari.";
    if (resultEl) {
      resultEl.classList.remove("hidden");
      resultEl.innerHTML =
        "<h3>Natija: " +
        correct +
        " / " +
        quizData.length +
        " (" +
        pct +
        "%)</h3><p>" +
        msg +
        "</p>";
    }
  }

  function resetQuiz() {
    const resultEl = document.getElementById("quizResult");
    document.querySelectorAll('#quizQuestions input[type="radio"]').forEach(function (i) {
      i.checked = false;
    });
    document.querySelectorAll(".quiz-option").forEach(function (lab) {
      lab.classList.remove("is-correct", "is-wrong");
    });
    if (resultEl) {
      resultEl.classList.add("hidden");
      resultEl.innerHTML = "";
    }
  }

  function boot() {
    renderDemoButtons();
    initCodeTabs();
    setupNav();
    setupReveal();
    renderQuiz();
    syncHashDemo();
    updateScrollUI();

    window.addEventListener("hashchange", syncHashDemo);
    window.addEventListener("scroll", updateScrollUI, { passive: true });
    window.addEventListener("resize", updateScrollUI);

    const submit = document.getElementById("submitQuiz");
    const reset = document.getElementById("resetQuiz");
    if (submit) submit.addEventListener("click", gradeQuiz);
    if (reset) reset.addEventListener("click", resetQuiz);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
