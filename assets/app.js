/* =========================================================
   أبو زين للعربيات — سكربت الموقع
   كل البيانات في data/cars.js — مش محتاج تعدّل هنا.
   ========================================================= */
(function () {
  "use strict";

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
    var fullName = (SHOP.name || "أبو زين للعربيات").trim();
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
    if (SHOP.hero) {
      var hero = document.querySelector(".hero");
      if (hero) {
        hero.style.backgroundImage =
          "linear-gradient(165deg, rgba(16,36,60,.88), rgba(27,68,112,.92)), url(" + SHOP.hero + ")";
        hero.style.backgroundSize = "cover";
        hero.style.backgroundPosition = "center";
      }
    }
    if (document.title.indexOf("تفاصيل") === -1) {
      document.title = SHOP.name + " | " + SHOP.tagline;
    }
  }

  /* ---------- الصفحة الرئيسية ---------- */
  function renderHome() {
    var grid = document.getElementById("cars-grid");
    if (!grid) return;

    var count = document.getElementById("cars-count");
    if (count) {
      count.textContent = CARS.length + " عربية متاحة دلوقتي — دوس على أي عربية تشوف تقرير فحصها وتقييمها.";
    }

    if (!CARS.length) {
      grid.innerHTML = '<p class="empty">مفيش عربيات معروضة حاليًا. كلّمنا على واتساب تعرف المتاح.</p>';
      return;
    }

    grid.innerHTML = CARS.map(function (car) {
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
    }).join("");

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
      body.innerHTML =
        '<p class="empty">مفيش عربية بالرقم ده. <a href="index.html" style="color:#10243c;font-weight:700">ارجع لكل العربيات</a></p>';
      return;
    }

    document.title = car.name + " " + car.year + " | " + SHOP.name;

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

    body.innerHTML =
      '<div class="gallery">' +
        '<div class="gallery__main"><img id="gallery-main" src="' + esc(car.photos[0]) + '" alt="' + esc(car.name + " " + car.year) + '" /></div>' +
        (car.photos.length > 1 ? '<div class="gallery__thumbs">' + thumbs + "</div>" : "") +
      "</div>" +

      '<div class="detail__head">' +
        "<div>" +
          '<h1 class="detail__title">' + esc(car.name) + " " + esc(car.year) + "</h1>" +
          '<p class="detail__sub">' + esc(car.status || "متاحة") + " — معاينة في المعرض</p>" +
        "</div>" +
        '<div class="detail__price">' + money(car.price) + "</div>" +
      "</div>" +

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
      (car.docs && car.docs.length
        ? '<section class="panel">' +
            '<h2 class="panel__title">مستندات وتوثيق</h2>' +
            '<p class="panel__note">صور الأوراق والتوثيق الخاص بالعربية (لو موجودة).</p>' +
            '<div class="docs-grid">' +
            car.docs.map(function (d) {
              return '<a class="doc-thumb" href="' + esc(d) + '" target="_blank" rel="noopener">' +
                '<img src="' + esc(d) + '" alt="مستند" loading="lazy" /></a>';
            }).join("") +
            "</div>" +
          "</section>"
        : "");

    // معرض الصور: الضغط على صورة صغيرة يغيّر الصورة الكبيرة
    body.querySelectorAll(".gallery__thumb").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var main = document.getElementById("gallery-main");
        if (main) main.src = btn.getAttribute("data-photo");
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

  async function loadData() {
    if (!SB || !window.fetch) return;
    try {
      var shopRes = await fetch(SB.supabaseUrl + "/rest/v1/shop?select=*&id=eq.1", { headers: sbHeaders() });
      var carsRes = await fetch(
        SB.supabaseUrl + "/rest/v1/cars?select=*&is_hidden=eq.false&order=sort_order.asc",
        { headers: sbHeaders() }
      );
      if (!shopRes.ok || !carsRes.ok) return;

      var shops = await shopRes.json();
      var cars = await carsRes.json();

      if (shops && shops.length) {
        var s = shops[0];
        SHOP = {
          name: s.name || SHOP.name,
          tagline: s.tagline || SHOP.tagline,
          intro: s.intro || SHOP.intro,
          phoneDisplay: formatPhone(s.phone) || SHOP.phoneDisplay,
          phone: s.phone || SHOP.phone,
          whatsapp: s.whatsapp || SHOP.whatsapp,
          address: s.address || "",
          workingHours: s.hours || SHOP.workingHours,
          mapsQuery: s.maps_query || "",
          logo: s.logo_url || SHOP.logo,
          hero: s.hero_url || ""
        };
      }

      if (Array.isArray(cars) && cars.length) {
        CARS = cars.map(function (c) {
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
            photos: c.photos && c.photos.length ? c.photos : ["assets/photos/placeholder-exterior.svg"],
            docs: c.docs || [],
            inspection: c.inspection || { summary: "", date: "", items: [] },
            rating: c.rating || { overall: 0, verdict: "", breakdown: [] }
          };
        });
      }
    } catch (e) {
      /* لو الاتصال وقع، الموقع بيفضل شغال ببيانات data/cars.js */
    }
  }

  /* ---------- تشغيل ---------- */
  async function boot() {
    await loadData();
    fillShopBasics();
    renderHome();
    renderDetail();
    document.dispatchEvent(new Event("az:ready"));
  }
  boot();
})();
