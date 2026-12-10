/* =========================================================
   أوتو أبو زين للعربيات — سكربت الموقع
   كل البيانات في data/cars.js — مش محتاج تعدّل هنا.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- بيانات الأمثلة (وضع الديمو) ----------
     data/cars.js فيه عربيات أمثلة. بناخد نسخة منه وبنفضّي القايمة الأصلية فورًا،
     فمفيش أي طريقة تظهر بيها الأمثلة غير لو الصفحة اتفتحت بوضع الديمو
     (?demo=1 في اللينك، أو AZ_CONFIG.demo = true). لو الداتا الحقيقية وقعت
     بنقول للزائر إن العربيات مش ظاهرة دلوقتي — مش بنحط الأمثلة مكانها. */
  var SAMPLE_CARS = (typeof CARS !== "undefined" && Array.isArray(CARS)) ? CARS.slice() : [];
  if (typeof CARS !== "undefined" && Array.isArray(CARS)) CARS.length = 0;

  var DEMO = (function () {
    try {
      if (new URLSearchParams(window.location.search).get("demo") === "1") return true;
    } catch (e) {}
    return !!(window.AZ_CONFIG && window.AZ_CONFIG.demo === true);
  })();
  var LIVE_FAILED = false;

  /* ---------- أيقونات التواصل (SVG مضمّن، مفيش تحميل إضافي) ---------- */
  var SOCIAL_ICONS = {
    whatsapp:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6.1-.1.3-.4.4-.6.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.5-.4-.5-.6-.5h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.7 2.7 4.1 3.7 1.4.6 2 .7 2.7.6.4-.1 1.3-.5 1.5-1.1.2-.6.2-1 .1-1.1-.1-.2-.2-.2-.4-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1 0-1.9-.2-2.7-.5l-.4-.2-3 .8.8-2.9-.2-.4a8.2 8.2 0 1 1 5.5 3.2z"/></svg>',
    facebook:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.3-1.5 1.6-1.5h1.6V4.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.3H7.6V14h2.7v8h3.2z"/></svg>',
    messenger:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.5 2 2 6.1 2 11.4c0 3 1.2 5.6 3.2 7.4v3.2l2.9-1.6c.9.2 1.9.4 2.9.4 5.5 0 10-4.1 10-9.4S17.5 2 12 2zm1.6 12.6l-2.5-2.7-4.9 2.7 5.4-5.7 2.6 2.7 4.8-2.7-5.4 5.7z"/></svg>',
    instagram:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.3 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.3 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.3-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.3-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4 1.3-.1 1.7-.1 4.9-.1zm0 3.8a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0 9.9a3.9 3.9 0 1 1 0-7.8 3.9 3.9 0 0 1 0 7.8zm6.2-10.1a1.4 1.4 0 1 1-2.8 0 1.4 1.4 0 0 1 2.8 0z"/></svg>',
    twitter:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 3h3.2l-7 8 7.4 10h-5.8l-4.5-6.2L5.6 21H2.4l7.4-8.5L2.7 3h5.9l4.2 5.8L17.5 3zm-1.1 16h1.8L7.4 4.9H5.5L16.4 19z"/></svg>',
    tiktok:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 2h-3v13.1a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.5a5.7 5.7 0 1 0 5.1 5.7V8.6c1 .7 2.2 1.1 3.5 1.1V6.6a3.6 3.6 0 0 1-3.8-3.6V2z"/></svg>',
    youtube:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 7.2s-.2-1.4-.8-2c-.7-.8-1.6-.8-2-.9C16.2 4.1 12 4.1 12 4.1s-4.2 0-6.8.2c-.4 0-1.3.1-2 .9-.6.6-.8 2-.8 2S2.2 8.9 2.2 10.5v1.5c0 1.7.2 3.3.2 3.3s.2 1.4.8 2c.7.8 1.7.8 2.1.9 1.5.1 6.7.2 6.7.2s4.2 0 6.8-.2c.4 0 1.3-.1 2-.9.6-.6.8-2 .8-2s.2-1.7.2-3.3v-1.5c0-1.7-.2-3.3-.2-3.3zM9.9 14.1V8.6l5.6 2.8-5.6 2.7z"/></svg>'
  };

  var SOCIALS = [
    { key: "whatsapp", label: "واتساب" },
    { key: "facebook", label: "فيسبوك" },
    { key: "messenger", label: "ماسنجر" },
    { key: "instagram", label: "إنستجرام" },
    { key: "twitter", label: "إكس (تويتر)" },
    { key: "tiktok", label: "تيك توك" },
    { key: "youtube", label: "يوتيوب" }
  ];

  // بيحوّل اللي اتكتب في الإعدادات للينك سليم، أو بيرجع فاضي لو الخانة مش متظبطة
  function socialHref(kind, raw) {
    var v = String(raw == null ? "" : raw).trim();
    if (!v) return "";
    if (kind === "whatsapp") {
      if (/^https?:\/\//i.test(v)) return v;
      var digits = v.replace(/[^0-9]/g, "");
      return digits.length >= 8 ? "https://wa.me/" + digits : "";
    }
    if (/^https?:\/\//i.test(v)) return v;
    if (/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(v)) return "https://" + v.replace(/^\/+/, "");
    return "";
  }

  function renderSocials() {
    var box = document.getElementById("socials");
    if (!box) return;
    var soc = SHOP.social || {};
    var html = "";
    SOCIALS.forEach(function (item) {
      var raw = item.key === "whatsapp" ? (soc.whatsapp || SHOP.whatsapp) : soc[item.key];
      var href = socialHref(item.key, raw);
      if (!href) return;
      html +=
        '<a href="' + esc(href) + '" target="_blank" rel="noopener" data-brand="' + item.key +
        '" aria-label="' + esc(item.label) + '" title="' + esc(item.label) + '">' +
        SOCIAL_ICONS[item.key] + "</a>";
    });
    box.innerHTML = html;
    box.hidden = !html;
  }

  var STATUS_TEXT = { ok: "سليم", note: "ملاحظة", fix: "محتاج تصليح" };
  var STATUS_ICON = { ok: "✓", note: "!", fix: "✕" };

  /* ---------- أدوات مساعدة ---------- */
  function fmt(n) {
    return Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
  }
  function money(n) {
    return fmt(n) + " ج.م";
  }
  function km(n) {
    return fmt(n) + " كم";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function waLink(message) {
    // رسالة الواتساب بتتبعت بلغة الصفحة الحالية
    if (window.AZ_I18N && window.AZ_I18N.s) message = window.AZ_I18N.s(message);
    return "https://wa.me/" + SHOP.whatsapp + "?text=" + encodeURIComponent(message);
  }
  function stars(value) {
    var pct = Math.max(0, Math.min(100, (Number(value) / 5) * 100));
    return (
      '<span class="stars" role="img" aria-label="التقييم ' + esc(value) + ' من 5">' +
      '<span class="stars__base">★★★★★</span>' +
      '<span class="stars__fill" style="width:' + pct + '%">★★★★★</span>' +
      "</span>"
    );
  }
  function carWaMessage(car) {
    return (
      "السلام عليكم، أنا شفت " + car.name + " " + car.year +
      " على موقع " + SHOP.name + " وعايز أعرف تفاصيل أكتر عنها."
    );
  }
  function byId(id) {
    for (var i = 0; i < CARS.length; i++) if (CARS[i].id === id) return CARS[i];
    return null;
  }

  /* ---------- بيانات المعرض الثابتة (الاسم، الأرقام، العنوان) ---------- */
  /* ---------- خلفية الهيرو: صورة ثابتة أو فيديو ---------- */
  // صورة ثابتة خلف الهيرو (بتستخدم كاحتياطي لو مفيش فيديو أو الفيديو اتأخر/فشل)
  function setHeroStill(url) {
    var hero = document.querySelector(".hero");
    if (!hero || !url) return;
    hero.style.backgroundImage =
      "linear-gradient(165deg, rgba(16,36,60,.88), rgba(27,68,112,.92)), url(" + url + ")";
    hero.style.backgroundSize = "cover";
    hero.style.backgroundPosition = "center";
  }

  function heroVideoAllowed() {
    if (!window.matchMedia) return true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    var c = navigator.connection || navigator.mozConnection || {};
    if (c.saveData) return false;                                   // المستخدم طالب توفير البيانات
    if (/^(slow-2g|2g)$/.test(c.effectiveType || "")) return false; // نت ضعيف جدًا
    return true;
  }

  // فيديو الهيرو: بيشتغل تلقائي بدون صوت وبيلف، ولو أي حاجة وقفت بنرجع للصورة الثابتة
  function renderHeroVideo() {
    var hero = document.querySelector(".hero");
    var box = document.getElementById("hero-media");
    if (!hero || !box) return;
    var src = SHOP.heroVideo;
    if (!src || !heroVideoAllowed()) return;

    var poster = SHOP.heroPoster || SHOP.hero || "";
    var v = document.createElement("video");
    v.className = "hero__video";
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    v.autoplay = true;
    v.playsInline = true;
    v.tabIndex = -1;
    v.setAttribute("muted", "");
    v.setAttribute("loop", "");
    v.setAttribute("autoplay", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.setAttribute("preload", "metadata");
    v.setAttribute("disablepictureinpicture", "");
    v.setAttribute("aria-hidden", "true");
    if (poster) v.setAttribute("poster", poster);
    v.src = src;

    function fallback() {
      clearTimeout(timer);
      hero.classList.remove("hero--video");
      document.body.classList.remove("has-hero-video");
      var hd = document.querySelector(".site-header");
      if (hd) hd.classList.remove("is-solid");
      box.innerHTML = "";
      setHeroStill(poster);
    }

    var timer = setTimeout(function () { if (v.readyState < 3) fallback(); }, 9000);
    v.addEventListener("error", fallback);
    v.addEventListener("stalled", function () { if (!v.readyState) fallback(); });
    v.addEventListener("canplay", function () { clearTimeout(timer); });

    // على الشاشات الكبيرة: نسخة مموّهة من نفس الفيديو تملأ العرض، والفيديو الأصلي متوسط في النص
    if (window.matchMedia && window.matchMedia("(min-width:760px)").matches) {
      var blur = v.cloneNode(false);
      blur.className = "hero__video hero__video--blur";
      blur.removeAttribute("poster");
      blur.removeAttribute("id");
      blur.src = src;
      box.appendChild(blur);
      var bp = blur.play();
      if (bp && bp.catch) bp.catch(function () {});
    }
    v.className = "hero__video hero__video--front";
    box.appendChild(v);
    hero.classList.add("hero--video");
    setHeroStill(poster);
    document.body.classList.add("has-hero-video");
    syncHeaderHeight();
    bindHeaderScroll(hero);

    var p = v.play();
    if (p && p.catch) p.catch(function () {});
    // آيفون أحيانًا بيمنع التشغيل التلقائي لحد أول لمسة
    ["touchstart", "click"].forEach(function (ev) {
      document.addEventListener(ev, function () {
        if (v.paused) { var q = v.play(); if (q && q.catch) q.catch(function () {}); }
      }, { once: true, passive: true });
    });
  }

  // الهيدر فوق الفيديو: شفاف والاسم عايم عليه، وبيرجع أزرق سادة بعد ما نسكرول بعد الهيرو
  function syncHeaderHeight() {
    var hdr = document.querySelector(".site-header");
    if (!hdr) return;
    document.documentElement.style.setProperty("--hdr-h", (hdr.offsetHeight || 66) + "px");
  }

  function bindHeaderScroll(hero) {
    var hdr = document.querySelector(".site-header");
    if (!hdr) return;
    var ticking = false;
    function update() {
      var h = hdr.offsetHeight || 66;
      hdr.classList.toggle("is-solid", hero.getBoundingClientRect().bottom <= h);
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", syncHeaderHeight);
    update();
  }

  function fillShopBasics() {
    document.querySelectorAll("[data-shop-name]").forEach(function (n) {
      n.textContent = SHOP.name;
    });
    document.querySelectorAll("[data-shop-tagline]").forEach(function (n) {
      n.textContent = SHOP.tagline;
    });
    document.querySelectorAll("[data-shop-intro]").forEach(function (n) {
      n.textContent = SHOP.intro;
    });
    document.querySelectorAll("[data-shop-call]").forEach(function (n) {
      n.setAttribute("href", "tel:" + SHOP.phone);
    });
    document.querySelectorAll("[data-shop-wa]").forEach(function (n) {
      n.setAttribute("href", waLink("السلام عليكم، عايز أستفسر عن العربيات المتاحة عندكم في " + SHOP.name));
    });
    // اللوجو: لو صاحب المعرض رفع صورة لوجو تظهر هي، وإلا يظهر الاسم بخط اللوجو.
    // أيقونة النسخة الأولى (assets/logo.svg) مش لوجو حقيقي، فبتتحسب كأن مفيش لوجو.
    var customLogo = SHOP.logo && !/logo\.svg$/i.test(SHOP.logo) ? SHOP.logo : "";
    var fullName = (SHOP.name || "أوتو أبو زين للعربيات").trim();
    var parts = fullName.split(/\s+/);
    var nameMain = parts.slice(0, 2).join(" ");
    var nameSub = parts.slice(2).join(" ");
    document.querySelectorAll(".wordmark").forEach(function (w) {
      var m = w.querySelector("[data-shop-name-main]");
      var s = w.querySelector("[data-shop-name-sub]");
      if (m) m.textContent = nameMain;
      if (s) { s.textContent = nameSub; s.hidden = !nameSub; }
      w.hidden = !!customLogo;
    });
    document.querySelectorAll(".brand__logo").forEach(function (img) {
      if (customLogo) { img.src = customLogo; img.hidden = false; }
      else { img.hidden = true; }
    });
    setHeroStill(SHOP.hero);
    renderHeroVideo();
    if (document.title.indexOf("تفاصيل") === -1) {
      var brandTitle = window.AZ_I18N && window.AZ_I18N.s ? window.AZ_I18N.s(SHOP.name) : SHOP.name;
      var taglineTitle = window.AZ_I18N && window.AZ_I18N.s ? window.AZ_I18N.s(SHOP.tagline) : SHOP.tagline;
      document.title = brandTitle + " | " + taglineTitle;
    }
    renderSocials();
  }

  /* ---------- الصفحة الرئيسية ---------- */
  /* ---------- الفلتر والبحث ---------- */
  var FILTER = { brand: "", cond: "", q: "", yMin: "", yMax: "", pMin: "", pMax: "", trans: "", sort: "new" };

  function carMatches(car, ignoreBrand) {
    if (!ignoreBrand && FILTER.brand && (car.brand || "غير محدد") !== FILTER.brand) return false;
    if (FILTER.cond && (car.condition || "used") !== FILTER.cond) return false;
    if (FILTER.trans && String(car.transmission || "") !== FILTER.trans) return false;
    var y = Number(car.year) || 0;
    var pr = Number(car.price) || 0;
    if (FILTER.yMin && y < Number(FILTER.yMin)) return false;
    if (FILTER.yMax && y > Number(FILTER.yMax)) return false;
    if (FILTER.pMin && pr < Number(FILTER.pMin)) return false;
    if (FILTER.pMax && pr > Number(FILTER.pMax)) return false;
    var q = FILTER.q.trim().toLowerCase();
    if (q) {
      var hay = [
        car.name, car.brand, car.year, car.transmission, car.fuel, car.color, car.status,
        car.rating && car.rating.verdict
      ].join(" ").toLowerCase();
      // كل كلمة في البحث لازم تكون موجودة، عشان "كورولا 2019" تلاقي العربية
      var words = q.split(/\s+/);
      for (var i = 0; i < words.length; i++) {
        if (words[i] && hay.indexOf(words[i]) === -1) return false;
      }
    }
    return true;
  }

  function cardHtml(car) {
    return (
      '<a class="car-card" href="car.html?id=' + encodeURIComponent(car.id) + '">' +
        '<div class="car-card__media">' +
          '<img src="' + esc(car.photos[0]) + '" alt="' + esc(car.name + " " + car.year) + '" loading="lazy" />' +
          '<span class="badge">' + esc(car.status || "متاحة") + "</span>" +
          '<span class="badge badge--year">' + esc(car.year) + "</span>" +
        "</div>" +
        '<div class="car-card__body">' +
          '<h3 class="car-card__title">' + esc(car.name) + " " + esc(car.year) + "</h3>" +
          '<div class="meta">' +
            "<span>" + km(car.mileage) + "</span>" +
            "<span>" + esc(car.transmission) + "</span>" +
            "<span>" + esc(car.fuel) + "</span>" +
          "</div>" +
          '<div class="car-card__foot">' +
            '<span class="price">' + money(car.price) + "</span>" +
            '<span class="rating-line">' + stars(car.rating.overall) + "<b>" + esc(car.rating.overall) + "</b></span>" +
          "</div>" +
        "</div>" +
      "</a>"
    );
  }

  function renderBrandChips() {
    var box = document.getElementById("brand-chips");
    if (!box) return;
    var base = CARS.filter(function (c) { return carMatches(c, true); });
    var counts = {};
    base.forEach(function (c) {
      var b = c.brand || "غير محدد";
      counts[b] = (counts[b] || 0) + 1;
    });
    var html = '<button type="button" class="chip-btn' + (FILTER.brand ? "" : " is-active") +
      '" data-brand="">الكل (' + base.length + ")</button>";
    Object.keys(counts)
      .sort(function (a, b) { return counts[b] - counts[a]; })
      .forEach(function (b) {
        html += '<button type="button" class="chip-btn' + (FILTER.brand === b ? " is-active" : "") +
          '" data-brand="' + esc(b) + '">' + esc(b) + " (" + counts[b] + ")</button>";
      });
    box.innerHTML = html;
  }

  function renderCondChips() {
    var box = document.getElementById("cond-chips");
    if (!box) return;
    var base = CARS.filter(function (c) { return carMatches(c, true); });
    var used = base.filter(function (c) { return (c.condition || "used") === "used"; }).length;
    var fresh = base.length - used;
    var opts = [["", "الكل", base.length], ["used", "مستعملة", used], ["new", "جديدة", fresh]];
    box.innerHTML = opts
      .filter(function (o) { return o[0] === "" || o[2] > 0; })
      .map(function (o) {
        return '<button type="button" class="chip-btn' + (FILTER.cond === o[0] ? " is-active" : "") +
          '" data-cond="' + o[0] + '">' + o[1] + " (" + o[2] + ")</button>";
      })
      .join("");
  }

  function applyFilters() {
    var grid = document.getElementById("cars-grid");
    if (!grid) return;
    renderBrandChips();
    renderCondChips();

    var list = CARS.filter(function (c) { return carMatches(c); });
    if (FILTER.sort === "cheap") list.sort(function (a, b) { return a.price - b.price; });
    else if (FILTER.sort === "expensive") list.sort(function (a, b) { return b.price - a.price; });
    else if (FILTER.sort === "old") list.sort(function (a, b) { return a.year - b.year; });
    else list.sort(function (a, b) { return b.year - a.year; });

    var count = document.getElementById("cars-count");
    var active = FILTER.brand || FILTER.cond || FILTER.q || FILTER.yMin || FILTER.yMax || FILTER.pMin || FILTER.pMax || FILTER.trans;
    if (count) {
      count.textContent = active
        ? list.length + " عربية مطابقة من أصل " + CARS.length + " عربية"
        : CARS.length + " عربية متاحة دلوقتي — دوس على أي عربية تشوف تقرير فحصها وتقييمها.";
    }

    var filtersBox = document.getElementById("filters-box");
    if (!CARS.length) {
      if (filtersBox) filtersBox.hidden = !!LIVE_FAILED;
      if (LIVE_FAILED) {
        if (count) count.textContent = "";
        grid.innerHTML = loadErrorHtml();
      } else {
        grid.innerHTML = '<p class="empty">مفيش عربيات معروضة حاليًا. كلّمنا على واتساب تعرف المتاح.</p>';
      }
      return;
    }
    if (filtersBox) filtersBox.hidden = false;
    if (!list.length) {
      grid.innerHTML = '<div class="empty"><p>مفيش عربية مطابقة للفلتر ده.</p>' +
        '<button type="button" class="btn btn--dark btn--sm" id="clear-filter">امسح الفلتر</button></div>';
      var cb = document.getElementById("clear-filter");
      if (cb) cb.addEventListener("click", clearFilters);
      return;
    }
    grid.innerHTML = list.map(cardHtml).join("");
  }

  function clearFilters() {
    FILTER.brand = ""; FILTER.cond = ""; FILTER.q = ""; FILTER.yMin = ""; FILTER.yMax = "";
    FILTER.pMin = ""; FILTER.pMax = ""; FILTER.trans = "";
    ["q", "y-min", "y-max", "p-min", "p-max"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = "";
    });
    var tr = document.getElementById("trans");
    if (tr) tr.value = "";
    applyFilters();
  }

  function initFilterBounds() {
    var prices = CARS.map(function (c) { return Number(c.price) || 0; }).filter(function (v) { return v > 0; });
    var years = CARS.map(function (c) { return Number(c.year) || 0; }).filter(function (v) { return v > 0; });
    var pMin = prices.length ? Math.min.apply(null, prices) : 0;
    var pMax = prices.length ? Math.max.apply(null, prices) : 0;
    var yMin = years.length ? Math.min.apply(null, years) : 0;
    var yMax = years.length ? Math.max.apply(null, years) : 0;
    var elP1 = document.getElementById("p-min");
    var elP2 = document.getElementById("p-max");
    var elY1 = document.getElementById("y-min");
    var elY2 = document.getElementById("y-max");
    if (elP1 && pMin) elP1.placeholder = fmt(pMin);
    if (elP2 && pMax) elP2.placeholder = fmt(pMax);
    if (elY1 && yMin) elY1.placeholder = String(yMin);
    if (elY2 && yMax) elY2.placeholder = String(yMax);
    var hint = document.getElementById("price-hint");
    if (hint) {
      hint.textContent = pMin
        ? "الأسعار المتاحة دلوقتي من " + money(pMin) + " لـ " + money(pMax)
        : "";
    }
  }

  var filtersBound = false;

  function bindFilters() {
    if (filtersBound) return;   // المستمعين بيتربطوا مرة واحدة بس
    filtersBound = true;
    var q = document.getElementById("q");
    if (q) {
      var t;
      q.addEventListener("input", function () {
        clearTimeout(t);
        t = setTimeout(function () { FILTER.q = q.value; applyFilters(); }, 140);
      });
    }
    var chips = document.getElementById("brand-chips");
    if (chips) {
      chips.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("[data-brand]") : null;
        if (!b) return;
        FILTER.brand = b.getAttribute("data-brand") || "";
        applyFilters();
      });
    }
    var condBox = document.getElementById("cond-chips");
    if (condBox) {
      condBox.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("[data-cond]") : null;
        if (!b) return;
        FILTER.cond = b.getAttribute("data-cond") || "";
        applyFilters();
      });
    }
    var panel = document.getElementById("filter-panel");
    var more = document.getElementById("more-filters");
    if (more && panel) {
      more.addEventListener("click", function () {
        panel.hidden = !panel.hidden;
        more.setAttribute("aria-expanded", panel.hidden ? "false" : "true");
        more.textContent = panel.hidden ? "فلتر متقدم" : "إخفاء الفلتر";
      });
    }
    function bindRange(id, key) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", function () { FILTER[key] = el.value; applyFilters(); });
    }
    bindRange("y-min", "yMin");
    bindRange("y-max", "yMax");
    bindRange("p-min", "pMin");
    bindRange("p-max", "pMax");
    var tr = document.getElementById("trans");
    if (tr) tr.addEventListener("change", function () { FILTER.trans = tr.value; applyFilters(); });
    var sort = document.getElementById("sort");
    if (sort) sort.addEventListener("change", function () { FILTER.sort = sort.value; applyFilters(); });
  }

  function renderHome() {
    var grid = document.getElementById("cars-grid");
    if (!grid) return;
    initFilterBounds();
    bindFilters();
    applyFilters();
    renderContact();
  }

  /* ---------- كارت التواصل ---------- */
  function renderContact() {
    var box = document.getElementById("contact-body");
    if (!box) return;

    var addressHtml = SHOP.address
      ? '<div class="contact-row"><span class="contact-row__label">العنوان</span><span class="contact-row__value">' + esc(SHOP.address) + "</span></div>"
      : '<div class="contact-row"><span class="contact-row__label">العنوان</span><span class="contact-row__value">هيتكتب هنا عنوان المعرض</span></div>';

    var mapsHtml;
    if (SHOP.mapsQuery) {
      mapsHtml =
        '<a class="btn btn--line" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' +
        encodeURIComponent(SHOP.mapsQuery) + '">افتح الموقع على الخريطة</a>';
    } else {
      mapsHtml = '<p class="maps-note">لينك الخريطة هيظهر هنا بعد ما نضيف عنوان المعرض.</p>';
    }

    box.innerHTML =
      '<div class="contact-row"><span class="contact-row__label">الموبايل</span>' +
        '<span class="contact-row__value" dir="ltr">' + esc(SHOP.phoneDisplay) + "</span></div>" +
      '<div class="contact-row"><span class="contact-row__label">مواعيد العمل</span>' +
        '<span class="contact-row__value">' + esc(SHOP.workingHours) + "</span></div>" +
      addressHtml +
      '<div class="contact-actions">' +
        '<a class="btn btn--wa" href="' + waLink("السلام عليكم، عايز أستفسر عن العربيات المتاحة عندكم") + '" target="_blank" rel="noopener">كلّمنا على واتساب</a>' +
        '<a class="btn btn--dark" href="tel:' + esc(SHOP.phone) + '">اتصل بالمعرض</a>' +
        mapsHtml +
      "</div>";
  }

  /* ---------- صفحة تفاصيل العربية ---------- */
  function renderDetail() {
    var body = document.getElementById("car-body");
    if (!body) return;

    var id = new URLSearchParams(window.location.search).get("id");
    var car = id ? byId(id) : null;

    if (!car) {
      body.innerHTML = LIVE_FAILED
        ? loadErrorHtml("مش قادرين نحمّل بيانات العربية دلوقتي.")
        : '<p class="empty">مفيش عربية بالرقم ده. <a href="index.html" style="color:#10243c;font-weight:700">ارجع لكل العربيات</a></p>';
      return;
    }

    var detailBrand = window.AZ_I18N && window.AZ_I18N.s ? window.AZ_I18N.s(SHOP.name) : SHOP.name;
    document.title = car.name + " " + car.year + " | " + detailBrand;

    var checks = car.inspection.items.map(function (it) {
      var st = it.status || "ok";
      return (
        '<div class="check check--' + st + '">' +
          '<span class="check__icon" aria-hidden="true">' + (STATUS_ICON[st] || "✓") + "</span>" +
          '<div class="check__body">' +
            '<div class="check__label">' + esc(it.label) +
              '<span class="check__tag">' + esc(STATUS_TEXT[st] || "") + "</span></div>" +
            (it.note ? '<div class="check__note">' + esc(it.note) + "</div>" : "") +
          "</div>" +
        "</div>"
      );
    }).join("");

    var bars = (car.rating.breakdown || []).map(function (b) {
      var pct = Math.max(0, Math.min(100, (Number(b.value) / 5) * 100));
      return (
        '<div class="bar-row"><span>' + esc(b.label) + "</span><span>" + esc(b.value) + " من 5</span>" +
        '<div class="bar"><div class="bar__fill" style="width:' + pct + '%"></div></div></div>'
      );
    }).join("");

    var thumbs = car.photos.map(function (src, i) {
      return (
        '<button class="gallery__thumb' + (i === 0 ? " is-active" : "") + '" type="button" data-photo="' + esc(src) + '" aria-label="صورة ' + (i + 1) + '">' +
          '<img src="' + esc(src) + '" alt="" loading="lazy" />' +
        "</button>"
      );
    }).join("");

    // الميديا الأساسية فوق: فيديو لو صاحب المعرض اختاره، وإلا الصورة الأولى زي العادة
    var useVideo = !!(car.primaryVideo && heroVideoAllowed());
    var mainMedia = useVideo
      ? '<video class="gallery__video" id="gallery-main" autoplay muted loop playsinline preload="metadata"' +
          ' poster="' + esc(car.photos[0] || "") + '" src="' + esc(car.primaryVideo) +
          '" aria-label="فيديو ' + esc(car.name) + '"></video>'
      : '<img id="gallery-main" src="' + esc(car.photos[0]) + '" alt="' + esc(car.name + " " + car.year) + '" />';

    body.innerHTML =
      '<div class="gallery">' +
        '<div class="gallery__main">' + mainMedia + "</div>" +
        (car.photos.length > 1 ? '<div class="gallery__thumbs">' + thumbs + "</div>" : "") +
      "</div>" +

      '<div class="detail__head">' +
        "<div>" +
          '<h1 class="detail__title">' + esc(car.name) + " " + esc(car.year) + "</h1>" +
          '<p class="detail__sub">' + esc(car.status || "متاحة") + " — معاينة في المعرض</p>" +
        "</div>" +
        '<div class="detail__price">' + money(car.price) + "</div>" +
      "</div>" +

      (car.videos && car.videos.length
        ? '<section class="panel">' +
            '<h2 class="panel__title">فيديو العربية</h2>' +
            '<p class="panel__note">شوف العربية نفسها، مش صور بس.</p>' +
            '<div class="videos">' +
            car.videos.map(function (src, i) {
              return '<video class="car-video" controls playsinline preload="metadata" poster="' +
                esc(car.photos[0] || "") + '" src="' + esc(src) + '" aria-label="فيديو ' + (i + 1) + ' للعربية"></video>';
            }).join("") +
            "</div>" +
          "</section>"
        : "") +

      '<section class="panel">' +
        '<h2 class="panel__title">بيانات العربية</h2>' +
        '<div class="specs">' +
          spec("الموديل", car.name + " " + car.year) +
          spec("السنة", car.year) +
          spec("الكيلومترات", km(car.mileage)) +
          spec("الفتيس", car.transmission) +
          spec("الوقود", car.fuel) +
          spec("اللون", car.color || "—") +
        "</div>" +
      "</section>" +

      '<section class="panel">' +
        '<h2 class="panel__title">تقييمي للعربية</h2>' +
        '<p class="panel__note">التقييم ده رأيي الشخصي بعد فحص العربية، مش تقييم تجاري.</p>' +
        '<div class="rating-top">' +
          '<div class="rating-big">' + esc(car.rating.overall) + "<span> من 5</span></div>" +
          stars(car.rating.overall) +
        "</div>" +
        '<p class="verdict">' + esc(car.rating.verdict) + "</p>" +
        '<div class="bars">' + bars + "</div>" +
      "</section>" +

      '<section class="panel">' +
        '<h2 class="panel__title">تقرير الفحص والتوثيق</h2>' +
        '<p class="panel__note">' + esc(car.inspection.summary) + " — آخر فحص: " + esc(car.inspection.date) + "</p>" +
        '<div style="margin-top:8px">' + checks + "</div>" +
      "</section>" +
      (car.docsPublic && car.docs && car.docs.length
        ? '<section class="panel">' +
            '<h2 class="panel__title">مستندات وتوثيق</h2>' +
            '<p class="panel__note">صور الأوراق والتوثيق الخاص بالعربية، معروضة بموافقة صاحب المعرض.</p>' +
            '<div class="docs-grid">' +
            car.docs.map(function (d) {
              return '<a class="doc-thumb" href="' + esc(d) + '" target="_blank" rel="noopener">' +
                '<img src="' + esc(d) + '" alt="مستند" loading="lazy" /></a>';
            }).join("") +
            "</div>" +
          "</section>"
        : "");

    // لو الفيديو الأساسي مش عارف يشتغل، بنرجع للصورة على طول
    var gv = body.querySelector(".gallery__video");
    if (gv) {
      gv.addEventListener("error", function () { showPhoto(gv, car.photos[0], car); });
      var gp = gv.play();
      if (gp && gp.catch) gp.catch(function () {});
    }

    // معرض الصور: الضغط على صورة صغيرة يغيّر الصورة الكبيرة
    body.querySelectorAll(".gallery__thumb").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var main = document.getElementById("gallery-main");
        if (!main) return;
        var src = btn.getAttribute("data-photo");
        if (main.tagName === "VIDEO") showPhoto(main, src, car);
        else main.src = src;
        body.querySelectorAll(".gallery__thumb").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
      });
    });

    // شريط التواصل الثابت تحت
    var cta = document.getElementById("sticky-cta");
    if (cta) {
      cta.hidden = false;
      cta.innerHTML =
        '<a class="btn btn--wa" target="_blank" rel="noopener" href="' + waLink(carWaMessage(car)) + '">كلمني عن العربية دي</a>' +
        '<a class="btn btn--dark" href="tel:' + esc(SHOP.phone) + '">اتصل</a>';
    }
  }

  function showPhoto(node, src, car) {
    var img = document.createElement("img");
    img.id = "gallery-main";
    img.src = src;
    img.alt = car.name + " " + car.year;
    if (node.parentNode) node.parentNode.replaceChild(img, node);
  }

  function spec(label, value) {
    return (
      '<div class="spec"><div class="spec__label">' + esc(label) + "</div>" +
      '<div class="spec__value">' + esc(value) + "</div></div>"
    );
  }

  /* ---------- تحميل البيانات من قاعدة البيانات ---------- */
  var SB = window.AZ_CONFIG || null;

  function sbHeaders() {
    return { apikey: SB.supabaseKey, Authorization: "Bearer " + SB.supabaseKey };
  }

  function formatPhone(v) {
    var d = String(v || "").replace(/[^0-9]/g, "");
    if (d.length === 11) return d.slice(0, 4) + " " + d.slice(4, 7) + " " + d.slice(7);
    return v;
  }

  // الأعمدة اللي الصفحة العامة بتقراها. docs مش منها: صور الأوراق مش بتوصل
  // للمتصفح غير لو صاحب المعرض فعّل عرضها للعربية دي.
  var PUBLIC_CAR_COLS = [
    "id", "name", "year", "price", "mileage", "transmission", "fuel", "color",
    "status", "brand", "condition", "photos", "videos", "primary_video",
    "inspection", "rating", "docs_public"
  ].join(",");

  function mapCar(c) {
    return {
      id: c.id,
      name: c.name,
      year: c.year,
      price: c.price,
      mileage: c.mileage,
      transmission: c.transmission,
      fuel: c.fuel,
      color: c.color,
      status: c.status || "متاحة",
      brand: c.brand || "",
      condition: c.condition || "used",
      photos: c.photos && c.photos.length ? c.photos : ["assets/photos/placeholder-exterior.svg"],
      docs: [],
      docsPublic: c.docs_public === true,
      videos: c.videos || [],
      primaryVideo: c.primary_video || "",
      inspection: c.inspection || { summary: "", date: "", items: [] },
      rating: c.rating || { overall: 0, verdict: "", breakdown: [] }
    };
  }

  // لينك مؤقت (ساعة) لصورة ورقة. المستندات في باكت خاص، ومحدش يقدر يعمل
  // لينك غير لو صاحب المعرض فعّل عرض أوراق العربية دي.
  async function signDocPath(path) {
    if (!path) return "";
    if (/^https?:/i.test(path)) return path;        // لينك قديم عام
    if (/^(assets\/|\/)/i.test(path)) return path;  // ملف جوه الموقع نفسه
    try {
      var url = SB.supabaseUrl + "/storage/v1/object/sign/car-docs/" +
        path.split("/").map(encodeURIComponent).join("/");
      var r = await fetchT(url, {
        method: "POST",
        headers: {
          apikey: SB.supabaseKey,
          Authorization: "Bearer " + SB.supabaseKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ expiresIn: 3600 })
      }, 8000);
      if (!r.ok) return "";
      var j = await r.json();
      return j && j.signedURL ? SB.supabaseUrl + "/storage/v1" + j.signedURL : "";
    } catch (e) { return ""; }
  }

  // صور الأوراق بتتجاب لوحدها، وبس للعربية اللي صاحب المعرض وافق يعرضها
  async function loadApprovedDocs(car) {
    if (!car || !car.docsPublic || !SB || !window.fetch) return;
    try {
      var r = await fetchT(
        SB.supabaseUrl + "/rest/v1/cars?select=docs&id=eq." + encodeURIComponent(car.id),
        { headers: sbHeaders() },
        8000
      );
      if (!r.ok) return;
      var rows = await r.json();
      var paths = (Array.isArray(rows) && rows[0] && Array.isArray(rows[0].docs)) ? rows[0].docs : [];
      var urls = await Promise.all(paths.map(signDocPath));
      car.docs = urls.filter(function (u) { return !!u; });
    } catch (e) {}
  }

  // طلب النت بياخد وقت محدود. لو السيرفر علّق، بنعتبره فشل مش نستنى للأبد.
  function fetchT(url, opts, ms) {
    if (!window.AbortController) return fetch(url, opts);
    var ac = new AbortController();
    var t = setTimeout(function () { ac.abort(); }, ms || 10000);
    var o = {};
    for (var k in (opts || {})) if (Object.prototype.hasOwnProperty.call(opts, k)) o[k] = opts[k];
    o.signal = ac.signal;
    return fetch(url, o).then(
      function (r) { clearTimeout(t); return r; },
      function (e) { clearTimeout(t); throw e; }
    );
  }

  // بيرجع true لو الداتا الحقيقية وصلت. أي فشل بيرجع false والقايمة بتفضل فاضية.
  async function loadData() {
    if (!SB || !window.fetch) return false;
    try {
      var shopRes = await fetchT(SB.supabaseUrl + "/rest/v1/shop?select=*&id=eq.1", { headers: sbHeaders() }, 10000);
      var carsRes = await fetchT(
        SB.supabaseUrl + "/rest/v1/cars?select=" + PUBLIC_CAR_COLS + "&is_hidden=eq.false&order=sort_order.asc",
        { headers: sbHeaders() },
        10000
      );
      if (!shopRes.ok || !carsRes.ok) return false;

      var shops = await shopRes.json();
      var cars = await carsRes.json();
      if (!Array.isArray(cars)) return false;

      if (Array.isArray(shops) && shops.length) {
        var s = shops[0];
        SHOP = {
          name: "أوتو أبو زين للعربيات",
          tagline: s.tagline || SHOP.tagline,
          intro: (s.intro || SHOP.intro).replace(/أبو زين للعربيات/g, "أوتو أبو زين للعربيات"),
          phoneDisplay: formatPhone(s.phone) || SHOP.phoneDisplay,
          phone: s.phone || SHOP.phone,
          whatsapp: s.whatsapp || SHOP.whatsapp,
          address: s.address || "",
          workingHours: s.hours || SHOP.workingHours,
          mapsQuery: s.maps_query || "",
          logo: s.logo_url || SHOP.logo,
          hero: s.hero_url || "",
          heroVideo: s.hero_video_url || "",
          heroPoster: s.hero_poster_url || "",
          social: {
            whatsapp: s.whatsapp_url || "",
            facebook: s.facebook_url || "",
            messenger: s.messenger_url || "",
            instagram: s.instagram_url || "",
            twitter: s.twitter_url || "",
            tiktok: s.tiktok_url || "",
            youtube: s.youtube_url || ""
          }
        };
      }

      // بنستبدل القايمة بالكامل، حتى لو الداتا رجعت فاضية
      CARS.length = 0;
      cars.forEach(function (c) { CARS.push(mapCar(c)); });
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------- تشغيل ---------- */
  function showDemoBanner() {
    var b = document.getElementById("demo-banner");
    if (!b) return;
    b.hidden = false;
    document.body.classList.add("is-demo");
  }

  // رسالة الفشل: مفيش عربيات أمثلة مكان الحقيقية
  function loadErrorHtml(title) {
    return (
      '<div class="empty empty--error" role="alert">' +
        '<p class="empty__title">' + esc(title || "مش قادرين نحمّل بيانات العربيات دلوقتي.") + "</p>" +
        "<p>يمكن النت قطع، أو الموقع بيحدّث البيانات. جرّب تحدّث الصفحة بعد شوية، أو كلّمنا على واتساب ونقولك المتاح.</p>" +
        '<div class="empty__actions">' +
          '<a class="btn btn--wa" target="_blank" rel="noopener" href="' +
            waLink("السلام عليكم، عايز أعرف العربيات المتاحة عندكم دلوقتي") +
            '">كلّمنا على واتساب</a>' +
          '<a class="btn btn--dark" href="tel:' + esc(SHOP.phone) + '">اتصل بالمعرض</a>' +
          '<button type="button" class="btn btn--line" onclick="location.reload()">حدّث الصفحة</button>' +
        "</div>" +
      "</div>"
    );
  }

  async function boot() {
    if (DEMO) {
      SAMPLE_CARS.forEach(function (c) {
        c.docsPublic = true; // في الديمو بنوريهم عادي، هم أمثلة
        CARS.push(c);
      });
      showDemoBanner();
    } else {
      var ok = await loadData();
      LIVE_FAILED = !ok;
    }

    fillShopBasics();

    var id = "";
    try { id = new URLSearchParams(window.location.search).get("id") || ""; } catch (e) {}
    var car = id ? byId(id) : null;
    if (car && car.docsPublic && !DEMO) await loadApprovedDocs(car);

    renderHome();
    renderDetail();

    // لما الزائر يغيّر اللغة: بنعيد بناء اللينكات اللي فيها كلام (زي رسالة واتساب)
    document.addEventListener("az:lang", function () {
      fillShopBasics();
      renderHome();
      renderDetail();
    });

    document.dispatchEvent(new Event("az:ready"));
  }
  boot();
})();
