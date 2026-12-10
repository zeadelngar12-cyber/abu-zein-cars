/* =========================================================
   لوحة أوتو أبو زين — إدارة العربيات وبيانات المعرض
   ========================================================= */
(function () {
  "use strict";

  var cfg = window.AZ_CONFIG || {};
  var sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey);

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var money = function (n) { return Number(n || 0).toLocaleString("en-US"); };
  // نصوص بتتبعت للويندو (زي رسالة التأكيد) مش بتتترجم من الصفحة، فبنترجمها هنا
  var L = function (s) { return (window.AZ_I18N && window.AZ_I18N.s) ? window.AZ_I18N.s(s) : s; };

  var state = { cars: [], shop: null, editing: null, filter: "all" };

  function toast(msg, ms) {
    var t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.hidden = true; }, ms || 2600);
  }

  /* ---------- الدخول ---------- */
  function showLogin(err) {
    $("#login-view").hidden = false;
    $("#app-view").hidden = true;
    $("#logout-btn").hidden = true;
    if (err) { var e = $("#login-error"); e.textContent = err; e.hidden = false; }
  }

  async function showApp() {
    $("#login-view").hidden = true;
    $("#app-view").hidden = false;
    $("#logout-btn").hidden = false;
    await loadCars();
    await loadShop();
  }

  $("#login-form").addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var btn = $("#login-btn");
    btn.disabled = true;
    btn.textContent = "بيدخل...";
    $("#login-error").hidden = true;
    var res = await sb.auth.signInWithPassword({
      email: $("#email").value.trim(),
      password: $("#password").value
    });
    btn.disabled = false;
    btn.textContent = "دخول";
    if (res.error) {
      showLogin("الإيميل أو الباسورد مش مظبوط. جرّب تاني.");
      return;
    }
    showApp();
  });

  $("#logout-btn").addEventListener("click", async function () {
    await sb.auth.signOut();
    showLogin();
  });

  /* ---------- التابات ---------- */
  document.querySelectorAll(".tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      document.querySelectorAll(".tab").forEach(function (t) { t.classList.remove("is-active"); });
      tab.classList.add("is-active");
      var name = tab.getAttribute("data-tab");
      $("#tab-cars").hidden = name !== "cars";
      $("#tab-settings").hidden = name !== "settings";
    });
  });

  /* ---------- الكروت: دوس على الكارت يفلتر، ودوس تاني يرجّع الكل ---------- */
  document.querySelectorAll("#car-stats [data-filter]").forEach(function (card) {
    card.addEventListener("click", function () {
      var f = card.getAttribute("data-filter");
      state.filter = (state.filter === f) ? "all" : f;
      renderStats();
      renderCars();
    });
  });

  /* ---------- تحميل العربيات ---------- */
  async function loadCars() {
    var res = await sb.from("cars").select("*").order("sort_order", { ascending: true });
    if (res.error) { toast("مشكلة في تحميل العربيات: " + res.error.message, 4000); return; }
    state.cars = res.data || [];
    renderCars();
    renderStats();
  }

  function renderCars() {
    var box = $("#cars-list");
    if (!state.cars.length) {
      box.innerHTML = '<p class="empty">مفيش عربيات لسه. دوس "أضف عربية" وابدأ.</p>';
      return;
    }
    var list = filteredCars();
    if (!list.length) {
      box.innerHTML = '<p class="empty">مفيش عربيات في التصنيف ده. دوس على نفس الكارت تاني عشان ترجع لكل العربيات.</p>';
      return;
    }
    box.innerHTML = list.map(function (c) {
      var img = (c.photos && c.photos[0]) || "assets/photos/placeholder-exterior.svg";
      return (
        '<div class="car-row">' +
          '<div class="car-row__img"><img src="' + esc(img) + '" alt="" loading="lazy" /></div>' +
          '<div class="car-row__main">' +
            '<div class="car-row__title">' + esc(c.name) + " " + esc(c.year || "") +
              (c.is_hidden ? '<span class="tag-hidden">مخفية</span>' : "") + "</div>" +
            '<div class="car-row__meta">' + money(c.price) + " ج.م · " + money(c.mileage) + " كم · " +
              esc(c.transmission || "") + " · صور: " + ((c.photos || []).length) +
              ((c.docs || []).length
                ? " · مستندات: " + c.docs.length + (c.docs_public ? " (ظاهرة للزوار)" : " (مخفية عن الزوار)")
                : "") + "</div>" +
            '<div class="car-row__actions">' +
              '<button class="mini mini--gold" data-edit="' + c.id + '">تعديل</button>' +
              '<button class="mini" data-hide="' + c.id + '">' + (c.is_hidden ? "إظهار" : "إخفاء") + "</button>" +
              '<button class="mini mini--danger" data-del="' + c.id + '">حذف</button>' +
            "</div>" +
          "</div>" +
        "</div>"
      );
    }).join("");

    box.querySelectorAll("[data-edit]").forEach(function (b) {
      b.addEventListener("click", function () { openEditor(findCar(b.getAttribute("data-edit"))); });
    });
    box.querySelectorAll("[data-hide]").forEach(function (b) {
      b.addEventListener("click", function () { toggleHidden(b.getAttribute("data-hide")); });
    });
    box.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () { removeCar(b.getAttribute("data-del")); });
    });
  }

  /* ---------- عدادات المخزون ---------- */
  var RECENT_DAYS = 7;

  function carTime(c) {
    var t = Date.parse(c.created_at || c.updated_at || "");
    return isNaN(t) ? 0 : t;
  }

  function isFresh(c) {
    return carTime(c) >= Date.now() - RECENT_DAYS * 24 * 60 * 60 * 1000;
  }

  // العربية فيها ملاحظات لو بند فحص واحد على الأقل مش "سليم" (ملاحظة أو محتاج تصليح).
  // العربية اللي ملهاش بنود فحص خالص مبتتحسبش هنا.
  function hasIssues(c) {
    var items = (c.inspection && c.inspection.items) || [];
    return items.some(function (it) {
      var s = it && it.status;
      return !!s && s !== "ok";
    });
  }

  // العربيات اللي تظهر في اللستة حسب الكارت المختار
  function filteredCars() {
    if (state.filter === "new") return state.cars.filter(isFresh);
    if (state.filter === "issues") return state.cars.filter(hasIssues);
    return state.cars;
  }

  function renderStats() {
    var box = $("#car-stats");
    if (!box) return;
    var total = state.cars.length, fresh = 0, issues = 0, hidden = 0;
    state.cars.forEach(function (c) {
      if (isFresh(c)) fresh++;
      if (hasIssues(c)) issues++;
      if (c.is_hidden) hidden++;
    });
    $("#stat-total").textContent = money(total);
    $("#stat-new").textContent = money(fresh);
    $("#stat-issues").textContent = money(issues);
    box.querySelectorAll("[data-filter]").forEach(function (b) {
      var on = b.getAttribute("data-filter") === state.filter;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var note = $("#stats-note");
    if (note) {
      note.textContent = hidden ? "منهم " + money(hidden) + " مخفية عن الموقع." : "";
      note.hidden = !hidden;
    }
    box.hidden = false;
  }

  function findCar(id) {
    for (var i = 0; i < state.cars.length; i++) if (state.cars[i].id === id) return state.cars[i];
    return null;
  }

  async function toggleHidden(id) {
    var c = findCar(id);
    if (!c) return;
    var res = await sb.from("cars").update({ is_hidden: !c.is_hidden, updated_at: new Date().toISOString() }).eq("id", id);
    if (res.error) { toast("مش عارف أغيّر الحالة: " + res.error.message, 4000); return; }
    toast(c.is_hidden ? "العربية بقت ظاهرة في الموقع" : "العربية اتخفت من الموقع");
    loadCars();
  }

  async function removeCar(id) {
    if (!confirm(L("متأكد إنك عايز تحذف العربية دي نهائي؟"))) return;
    var res = await sb.from("cars").delete().eq("id", id);
    if (res.error) { toast("مش عارف أحذف: " + res.error.message, 4000); return; }
    toast("العربية اتحذفت");
    loadCars();
  }

  /* ---------- رفع الملفات ---------- */
  async function upload(file, folder, bucket) {
    var safe = file.name.replace(/[^\w.\-]+/g, "_");
    var path = folder + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 7) + "-" + safe;
    var up = await sb.storage.from(bucket || "cars").upload(path, file, { cacheControl: "31536000", upsert: false });
    if (up.error) throw up.error;
    var pub = sb.storage.from(bucket || "cars").getPublicUrl(path);
    return pub.data.publicUrl;
  }

  /* المستندات بتروح لباكت خاص (car-docs)، وبنخزن المسار بس.
     اللينك بيتولّد وقتي (ساعة) وللزوار المسموح لهم بس. */
  var DOC_BUCKET = "car-docs";
  async function uploadDoc(file) {
    var safe = file.name.replace(/[^\w.\-]+/g, "_");
    var path = "docs/" + Date.now() + "-" + Math.random().toString(36).slice(2, 7) + "-" + safe;
    var up = await sb.storage.from(DOC_BUCKET).upload(path, file, { cacheControl: "3600", upsert: false });
    if (up.error) throw up.error;
    return path;
  }

  // لينك مؤقت (ساعة) لعرض صورة ورقة في اللوحة
  async function docPreview(pathOrUrl) {
    if (!pathOrUrl) return "";
    if (/^(https?:|assets\/|\/)/i.test(pathOrUrl)) return pathOrUrl;
    try {
      var r = await sb.storage.from(DOC_BUCKET).createSignedUrl(pathOrUrl, 3600);
      return (r && r.data && r.data.signedUrl) || "";
    } catch (e) { return ""; }
  }

  /* ---------- محرر العربية ---------- */
  $("#add-car").addEventListener("click", function () { openEditor(null); });

  function openEditor(car) {
    state.editing = car ? car.id : null;
    var c = car || {
      name: "", year: new Date().getFullYear(), price: "", mileage: "", transmission: "أوتوماتيك",
      fuel: "بنزين", color: "", status: "متاحة", photos: [], docs: [],
      inspection: { summary: "", date: "", items: [] },
      rating: { overall: "", verdict: "", breakdown: [] },
      is_hidden: false
    };
    var items = (c.inspection && c.inspection.items) || [];
    var breakdown = (c.rating && c.rating.breakdown) || [];

    $("#car-editor").hidden = false;
    $("#car-editor").innerHTML =
      '<div class="editor-card">' +
        '<h3 class="admin-h2">' + (car ? "تعديل: " + esc(c.name) : "عربية جديدة") + "</h3>" +
        '<div class="editor-grid" style="margin-top:12px">' +
          field("الماركة", '<input id="f-brand" value="' + esc(c.brand || "") + '" placeholder="مثال: تويوتا" list="brand-list" />') +
          '<datalist id="brand-list"></datalist>' +
          field("اسم العربية", '<input id="f-name" value="' + esc(c.name) + '" placeholder="مثال: تويوتا كورولا" />') +
          field("السنة", '<input id="f-year" type="number" value="' + esc(c.year || "") + '" />') +
          field("السعر (جنيه)", '<input id="f-price" type="number" value="' + esc(c.price || "") + '" />') +
          field("الكيلومترات", '<input id="f-mileage" type="number" value="' + esc(c.mileage || "") + '" />') +
          field("الفتيس", '<input id="f-transmission" value="' + esc(c.transmission || "") + '" />') +
          field("الوقود", '<input id="f-fuel" value="' + esc(c.fuel || "") + '" />') +
          field("اللون", '<input id="f-color" value="' + esc(c.color || "") + '" />') +
          field("العربية جديدة ولا مستعملة", '<select id="f-condition"><option value="used"' + ((c.condition || "used") === "used" ? " selected" : "") + '>مستعملة</option><option value="new"' + (c.condition === "new" ? " selected" : "") + '>جديدة</option></select>') +
          field("الحالة", '<input id="f-status" value="' + esc(c.status || "متاحة") + '" />') +
        "</div>" +

        '<div class="editor-section"><h3>صور العربية</h3>' +
          '<p class="hint">أول صورة هي اللي بتظهر في الكارت. تقدر ترفع أكتر من صورة مرة واحدة.</p>' +
          '<div class="thumbs" id="photo-thumbs"></div>' +
          '<label class="file-btn">+ أضف صور<input type="file" id="photo-input" accept="image/*" multiple /></label>' +
        "</div>" +

        '<div class="editor-section"><h3>فيديوهات العربية (اختياري)</h3>' +
          '<p class="hint">ارفع فيديو أو اتنين للعربية، بيظهروا في صفحة العربية جنب الصور. الأحسن من 10 لـ 20 ثانية، بدون صوت، وحجمه 5 ميجا أو أقل (أقصى حجم 10 ميجا).</p>' +
          '<div id="primary-pick" class="primary-pick"></div>' +
          '<div class="thumbs" id="car-video-thumbs"></div>' +
          '<label class="file-btn">+ أضف فيديو<input type="file" id="car-video-input" accept="video/mp4,video/webm,video/quicktime" /></label>' +
        "</div>" +

        '<div class="editor-section"><h3>مستندات وتوثيق (اختياري)</h3>' +
          '<p class="hint">لو فيه ورق أو توثيق للعربية، ارفع صورته هنا. المستندات مش بتظهر للزوار غير لما تعلّم على الخيار اللي تحت.</p>' +
          '<div class="thumbs" id="doc-thumbs"></div>' +
          '<label class="file-btn">+ أضف مستندات<input type="file" id="doc-input" accept="image/*" multiple /></label>' +
          '<label class="switch-row"><input type="checkbox" id="f-docs-public" />' +
            "<span>إظهار صور المستندات للزوار في صفحة العربية</span></label>" +
          '<p class="hint hint--warn">قبل ما ترفع أي ورقة: غطّي أو امسح أي حاجة خاصة (رقم اللوحة، رقم الشاسيه، اسم أو رقم المالك، التوقيع). أي حاجة باينة في الصورة هتبقى مرئية لأي حد لو الخيار ده اتفعّل.</p>' +
        "</div>" +

        '<div class="editor-section"><h3>تقرير الفحص</h3>' +
          field("ملخص الفحص", '<input id="f-insp-summary" value="' + esc((c.inspection && c.inspection.summary) || "") + '" placeholder="مثال: فحص كامل في مركز معتمد" />') +
          field("تاريخ الفحص", '<input id="f-insp-date" value="' + esc((c.inspection && c.inspection.date) || "") + '" placeholder="مثال: ديسمبر 2026" />') +
          '<div id="items-box" style="margin-top:10px"></div>' +
          '<button class="mini" type="button" id="add-item">+ أضف بند فحص</button>' +
        "</div>" +

        '<div class="editor-section"><h3>تقييمك للعربية</h3>' +
          '<div class="editor-grid">' +
            field("التقييم من 5", '<input id="f-rating" type="number" step="0.1" min="0" max="5" value="' + esc((c.rating && c.rating.overall) || "") + '" />') +
          "</div>" +
          field("رأيك في العربية (سطر واحد)", '<textarea id="f-verdict" placeholder="مثال: عربية نضيفة وسعرها منطقي">' + esc((c.rating && c.rating.verdict) || "") + "</textarea>") +
          '<div id="breakdown-box" style="margin-top:10px"></div>' +
          '<button class="mini" type="button" id="add-breakdown">+ أضف بند تقييم فرعي</button>' +
        "</div>" +

        '<div class="editor-actions">' +
          '<button class="btn btn--dark" id="save-car">حفظ العربية</button>' +
          '<button class="btn btn--line" id="cancel-car">إلغاء</button>' +
        "</div>" +
      "</div>";

    renderPhotos(c.photos || []);
    renderDocs(c.docs || []);
    items.forEach(function (it) { addItemRow(it); });
    breakdown.forEach(function (b) { addBreakdownRow(b); });

    $("#add-item").addEventListener("click", function () { addItemRow({}); });
    $("#add-breakdown").addEventListener("click", function () { addBreakdownRow({}); });
    $("#cancel-car").addEventListener("click", function () { $("#car-editor").hidden = true; });
    $("#save-car").addEventListener("click", saveCar);

    $("#photo-input").addEventListener("change", async function (ev) {
      var files = Array.from(ev.target.files || []);
      if (!files.length) return;
      toast("بيرفع الصور...", 4000);
      try {
        for (var i = 0; i < files.length; i++) {
          var url = await upload(files[i], "cars");
          state.draftPhotos.push(url);
        }
        renderPhotos(state.draftPhotos);
        toast("الصور اترفعت");
      } catch (e) { toast("مشكلة في رفع الصور: " + e.message, 5000); }
      ev.target.value = "";
    });

    $("#doc-input").addEventListener("change", async function (ev) {
      var files = Array.from(ev.target.files || []);
      if (!files.length) return;
      toast("بيرفع المستندات...", 4000);
      try {
        for (var i = 0; i < files.length; i++) {
          var path = await uploadDoc(files[i]);
          state.draftDocs.push(path);
        }
        renderDocs(state.draftDocs);
        toast("المستندات اترفعت");
      } catch (e) { toast("مشكلة في رفع المستندات: " + e.message, 5000); }
      ev.target.value = "";
    });

    state.draftPhotos = (c.photos || []).slice();
    state.draftDocs = (c.docs || []).slice();
    var docsPub = $("#f-docs-public");
    if (docsPub) docsPub.checked = c.docs_public === true;
    state.draftVideos = (c.videos || []).slice();
    state.draftPrimary = c.primary_video || "";
    renderCarVideos();
    addCarVideo();
    $("#car-editor").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function field(label, inputHtml) {
    return '<label class="field"><span>' + esc(label) + "</span>" + inputHtml + "</label>";
  }

  var MAX_CAR_VIDEOS = 2;

  function renderCarVideos() {
    var box = $("#car-video-thumbs");
    if (!box) return;
    var poster = (state.draftPhotos && state.draftPhotos[0]) || "";
    if (!state.draftVideos.length) {
      box.innerHTML = '<p class="hint">لسه مفيش فيديو للعربية دي.</p>';
      renderPrimaryPick();
      return;
    }
    box.innerHTML = state.draftVideos.map(function (u, i) {
      return '<div class="thumb thumb--video"><video src="' + esc(u) + '" muted loop playsinline preload="metadata"' +
        (poster ? ' poster="' + esc(poster) + '"' : "") + '></video><button data-rm-video="' + i + '">×</button></div>';
    }).join("");
    box.querySelectorAll("[data-rm-video]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = Number(b.getAttribute("data-rm-video"));
        var removed = state.draftVideos[i];
        state.draftVideos.splice(i, 1);
        if (state.draftPrimary === removed) state.draftPrimary = "";
        renderCarVideos();
      });
    });
    renderPrimaryPick();
  }

  // اختيار اللي يظهر كبير في أول صفحة العربية: الصورة الأولى ولا واحد من الفيديوهات
  function renderPrimaryPick() {
    var box = $("#primary-pick");
    if (!box) return;
    if (!state.draftVideos.length) { box.innerHTML = ""; return; }
    if (state.draftPrimary && state.draftVideos.indexOf(state.draftPrimary) === -1) state.draftPrimary = "";
    var opts = [{ v: "", label: "الصورة الأولى (زي دلوقتي)" }];
    state.draftVideos.forEach(function (u, i) { opts.push({ v: u, label: "الفيديو " + (i + 1) }); });
    box.innerHTML = '<p class="primary-pick__title">إيه اللي يظهر كبير في أول صفحة العربية؟</p>' +
      opts.map(function (o) {
        return '<label class="primary-pick__opt"><input type="radio" name="primary-media" value="' + esc(o.v) + '"' +
          (state.draftPrimary === o.v ? " checked" : "") + ' /><span>' + esc(o.label) + "</span></label>";
      }).join("");
    box.querySelectorAll('input[name="primary-media"]').forEach(function (r) {
      r.addEventListener("change", function () {
        state.draftPrimary = r.value;
        toast(r.value ? "الفيديو ده بقى هو اللي يظهر كبير في أول صفحة العربية" : "الصورة الأولى هي اللي هتظهر كبيرة");
      });
    });
  }

  function addCarVideo() {
    var input = $("#car-video-input");
    if (!input) return;
    input.addEventListener("change", async function (ev) {
      var f = ev.target.files[0];
      if (!f) return;
      if (state.draftVideos.length >= MAX_CAR_VIDEOS) {
        toast("أقصى حاجة فيديوهين للعربية. امسح واحد الأول لو عايز تبدله.", 6000);
        ev.target.value = "";
        return;
      }
      var mb = f.size / (1024 * 1024);
      if (mb > MAX_VIDEO_MB) {
        toast("الفيديو كبير (" + mb.toFixed(1) + " ميجا). أقصى حجم 10 ميجا — اضغط الفيديو الأول وارفع تاني.", 7000);
        ev.target.value = "";
        return;
      }
      if (mb > WARN_VIDEO_MB) toast("الفيديو " + mb.toFixed(1) + " ميجا، شغال بس الأحسن تحت 5 ميجا.", 6000);
      toast("بيرفع الفيديو... ممكن ياخد شوية", 9000);
      try {
        var url = await upload(f, "cars");
        state.draftVideos.push(url);
        renderCarVideos();
        toast("الفيديو اترفع ✓ دوس \"حفظ العربية\" عشان يتثبت");
      } catch (e) { toast("مشكلة في رفع الفيديو: " + e.message, 6000); }
      ev.target.value = "";
    });
  }

  function renderPhotos(list) {
    var box = $("#photo-thumbs");
    if (!box) return;
    box.innerHTML = list.map(function (u, i) {
      return '<div class="thumb"><img src="' + esc(u) + '" alt="" /><button data-rm-photo="' + i + '">×</button></div>';
    }).join("");
    box.querySelectorAll("[data-rm-photo]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.draftPhotos.splice(Number(b.getAttribute("data-rm-photo")), 1);
        renderPhotos(state.draftPhotos);
      });
    });
  }

  async function renderDocs(list) {
    var box = $("#doc-thumbs");
    if (!box) return;
    var urls = await Promise.all(list.map(docPreview));
    box.innerHTML = list.map(function (u, i) {
      var src = urls[i];
      return '<div class="thumb">' +
        (src ? '<img src="' + esc(src) + '" alt="" />' : '<span class="thumb__err">مش قادر أعرض الصورة</span>') +
        '<button data-rm-doc="' + i + '">×</button></div>';
    }).join("");
    box.querySelectorAll("[data-rm-doc]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.draftDocs.splice(Number(b.getAttribute("data-rm-doc")), 1);
        renderDocs(state.draftDocs);
      });
    });
  }

  function addItemRow(it) {
    var box = $("#items-box");
    var row = document.createElement("div");
    row.className = "item-row";
    row.innerHTML =
      '<input class="i-label" placeholder="اسم البند (مثال: الموتور)" value="' + esc(it.label || "") + '" />' +
      '<select class="i-status">' +
        '<option value="ok"' + (it.status === "ok" || !it.status ? " selected" : "") + ">سليم</option>" +
        '<option value="note"' + (it.status === "note" ? " selected" : "") + ">ملاحظة</option>" +
        '<option value="fix"' + (it.status === "fix" ? " selected" : "") + ">محتاج تصليح</option>" +
      "</select>" +
      '<input class="i-note note" placeholder="ملاحظة (اختياري)" value="' + esc(it.note || "") + '" />' +
      '<button class="mini mini--danger del" type="button">حذف البند</button>';
    row.querySelector(".del").addEventListener("click", function () { row.remove(); });
    box.appendChild(row);
  }

  function addBreakdownRow(b) {
    var box = $("#breakdown-box");
    var row = document.createElement("div");
    row.className = "item-row";
    row.innerHTML =
      '<input class="b-label" placeholder="اسم البند (مثال: الحالة الميكانيكية)" value="' + esc(b.label || "") + '" />' +
      '<input class="b-value" type="number" step="0.1" min="0" max="5" placeholder="من 5" value="' + esc(b.value || "") + '" />' +
      '<button class="mini mini--danger del" type="button">حذف</button>';
    row.querySelector(".del").addEventListener("click", function () { row.remove(); });
    box.appendChild(row);
  }

  async function saveCar() {
    var name = $("#f-name").value.trim();
    if (!name) { toast("اكتب اسم العربية الأول"); return; }

    var items = Array.from(document.querySelectorAll("#items-box .item-row")).map(function (r) {
      return {
        label: r.querySelector(".i-label").value.trim(),
        status: r.querySelector(".i-status").value,
        note: r.querySelector(".i-note").value.trim()
      };
    }).filter(function (i) { return i.label; });

    var breakdown = Array.from(document.querySelectorAll("#breakdown-box .item-row")).map(function (r) {
      return {
        label: r.querySelector(".b-label").value.trim(),
        value: Number(r.querySelector(".b-value").value || 0)
      };
    }).filter(function (b) { return b.label; });

    if (!($("#f-brand").value || "").trim()) { toast("اكتب ماركة العربية الأول (مثال: تويوتا) — الفلتر بيعتمد عليها.", 5000); return; }
    var payload = {
      brand: ($("#f-brand").value || "").trim() || null,
      condition: ($("#f-condition").value || "used"),
      name: name,
      year: Number($("#f-year").value) || null,
      price: Number($("#f-price").value) || 0,
      mileage: Number($("#f-mileage").value) || 0,
      transmission: $("#f-transmission").value.trim(),
      fuel: $("#f-fuel").value.trim(),
      color: $("#f-color").value.trim(),
      status: $("#f-status").value.trim() || "متاحة",
      photos: state.draftPhotos || [],
      docs: state.draftDocs || [],
      docs_public: !!($("#f-docs-public") && $("#f-docs-public").checked),
      videos: state.draftVideos || [],
      primary_video: state.draftPrimary || null,
      inspection: {
        summary: $("#f-insp-summary").value.trim(),
        date: $("#f-insp-date").value.trim(),
        items: items
      },
      rating: {
        overall: Number($("#f-rating").value || 0),
        verdict: $("#f-verdict").value.trim(),
        breakdown: breakdown
      },
      updated_at: new Date().toISOString()
    };

    var res;
    if (state.editing) {
      res = await sb.from("cars").update(payload).eq("id", state.editing);
    } else {
      payload.sort_order = state.cars.length;
      res = await sb.from("cars").insert(payload);
    }
    if (res.error) { toast("مش عارف أحفظ: " + res.error.message, 5000); return; }
    toast("العربية اتحفظت ✓");
    $("#car-editor").hidden = true;
    loadCars();
  }

  /* ---------- إعدادات المعرض ---------- */
  async function loadShop() {
    var res = await sb.from("shop").select("*").eq("id", 1).single();
    if (res.error) { toast("مشكلة في تحميل بيانات المعرض: " + res.error.message, 4000); return; }
    state.shop = res.data;
    renderSettings();
  }

  function renderSettings() {
    var s = state.shop || {};
    state.draftLogo = s.logo_url || "";
    state.draftHero = s.hero_url || "";
    state.draftVideo = s.hero_video_url || "";
    state.draftPoster = s.hero_poster_url || "";

    $("#settings-form").innerHTML =
      '<div class="editor-card">' +
        '<div class="editor-grid">' +
          field("اسم المعرض", '<input id="s-name" value="' + esc(s.name || "") + '" />') +
          field("الوصف القصير", '<input id="s-tagline" value="' + esc(s.tagline || "") + '" />') +
          field("الموبايل", '<input id="s-phone" dir="ltr" value="' + esc(s.phone || "") + '" />') +
          field("واتساب (20 + الرقم بدون 0)", '<input id="s-whatsapp" dir="ltr" value="' + esc(s.whatsapp || "") + '" />') +
          field("مواعيد العمل", '<input id="s-hours" value="' + esc(s.hours || "") + '" />') +
          field("العنوان", '<input id="s-address" value="' + esc(s.address || "") + '" />') +
          field("لينك الموقع على الخريطة", '<input id="s-maps" dir="ltr" value="' + esc(s.maps_query || "") + '" />') +
        "</div>" +
        field("مقدمة الصفحة الرئيسية", '<textarea id="s-intro">' + esc(s.intro || "") + "</textarea>") +

        '<div class="editor-section"><h3>لوجو المعرض</h3>' +
          '<div class="thumbs" id="logo-thumb"></div>' +
          '<label class="file-btn">+ ارفع اللوجو<input type="file" id="logo-input" accept="image/*" /></label>' +
        "</div>" +

        '<div class="editor-section"><h3>صورة المعرض</h3>' +
          '<p class="hint">صورة للمعرض أو واجهة المحل، بتظهر خلفية في أول الصفحة الرئيسية.</p>' +
          '<div class="thumbs" id="hero-thumb"></div>' +
          '<label class="file-btn">+ ارفع صورة المعرض<input type="file" id="hero-input" accept="image/*" /></label>' +
        "</div>" +

        '<div class="editor-section"><h3>فيديو أول الصفحة (اختياري)</h3>' +
          '<p class="hint">ارفع فيديو قصير يشتغل خلفية في أول الصفحة الرئيسية. الأحسن من 6 لـ 10 ثواني، بدون صوت، وحجمه 5 ميجا أو أقل. أقصى حجم مسموح 10 ميجا، وأي فيديو أكبر من كده مش هينفع يترفع.</p>' +
          '<div class="thumbs" id="video-thumb"></div>' +
          '<label class="file-btn">+ ارفع فيديو<input type="file" id="video-input" accept="video/mp4,video/webm,video/quicktime" /></label>' +
          '<p class="hint" id="video-note"></p>' +
        "</div>" +

        '<div class="editor-section"><h3>صورة الفيديو (اختياري)</h3>' +
          '<p class="hint">صورة تظهر مكان الفيديو لحد ما يبدأ يشتغل، ولو النت بطيء أو الفيديو مش موجود. لو سبتها فاضية بنستخدم صورة المعرض.</p>' +
          '<div class="thumbs" id="poster-thumb"></div>' +
          '<label class="file-btn">+ ارفع صورة الفيديو<input type="file" id="poster-input" accept="image/*" /></label>' +
        "</div>" +

        '<div class="editor-section"><h3>لينكات التواصل</h3>' +
          '<p class="hint">حط اللينك كامل زي ما هو في المتصفح، مثل https://facebook.com/abuzeincars . أي خانة تسيبها فاضية، الأيقونة بتاعتها مش هتظهر على الموقع خالص.</p>' +
          '<div class="editor-grid">' +
            field("لينك فيسبوك", '<input id="s-facebook" dir="ltr" inputmode="url" placeholder="https://facebook.com/..." value="' + esc(s.facebook_url || "") + '" />') +
            field("لينك إنستجرام", '<input id="s-instagram" dir="ltr" inputmode="url" placeholder="https://instagram.com/..." value="' + esc(s.instagram_url || "") + '" />') +
            field("لينك ماسنجر", '<input id="s-messenger" dir="ltr" inputmode="url" placeholder="https://m.me/..." value="' + esc(s.messenger_url || "") + '" />') +
            field("لينك إكس (تويتر)", '<input id="s-twitter" dir="ltr" inputmode="url" placeholder="https://x.com/..." value="' + esc(s.twitter_url || "") + '" />') +
            field("لينك تيك توك", '<input id="s-tiktok" dir="ltr" inputmode="url" placeholder="https://tiktok.com/@..." value="' + esc(s.tiktok_url || "") + '" />') +
            field("لينك يوتيوب", '<input id="s-youtube" dir="ltr" inputmode="url" placeholder="https://youtube.com/@..." value="' + esc(s.youtube_url || "") + '" />') +
            field("لينك واتساب (اختياري)", '<input id="s-whatsapp-url" dir="ltr" inputmode="url" placeholder="https://wa.me/2010..." value="' + esc(s.whatsapp_url || "") + '" />') +
          "</div>" +
          '<p class="hint">خانة واتساب لو سبتها فاضية، أيقونة واتساب بتاخد نفس رقم الواتساب اللي فوق تلقائي.</p>' +
        "</div>" +

        '<div class="editor-actions"><button class="btn btn--dark" id="save-shop">حفظ البيانات</button></div>' +
      "</div>" +

      '<div class="editor-card" id="pw-card">' +
        '<h3 class="panel__title" style="font-size:17px;margin-bottom:6px">باسورد الدخول</h3>' +
        '<p class="hint">من هنا تغيّر الباسورد اللي بتدخل بيه على اللوحة. مفيد وقت ما تسلّم الموقع لصاحب المعرض.</p>' +
        '<div class="editor-grid">' +
          field("الباسورد الحالي", '<input id="pw-current" type="password" dir="ltr" autocomplete="current-password" />') +
          field("الباسورد الجديد", '<input id="pw-new" type="password" dir="ltr" autocomplete="new-password" />') +
          field("تأكيد الباسورد الجديد", '<input id="pw-confirm" type="password" dir="ltr" autocomplete="new-password" />') +
        "</div>" +
        '<div class="editor-actions"><button type="button" class="btn btn--dark" id="save-pw">حفظ الباسورد</button></div>' +
        '<p class="admin-ok" id="pw-msg" hidden></p>' +
      "</div>";

    renderOne("#logo-thumb", state.draftLogo);
    renderOne("#hero-thumb", state.draftHero);
    renderOne("#poster-thumb", state.draftPoster);
    renderVideoPreview();

    $("#logo-input").addEventListener("change", async function (ev) {
      var f = ev.target.files[0]; if (!f) return;
      try { state.draftLogo = await upload(f, "shop", "shop"); renderOne("#logo-thumb", state.draftLogo); toast("اللوجو اترفع"); }
      catch (e) { toast("مشكلة في رفع اللوجو: " + e.message, 5000); }
      ev.target.value = "";
    });

    $("#hero-input").addEventListener("change", async function (ev) {
      var f = ev.target.files[0]; if (!f) return;
      try { state.draftHero = await upload(f, "shop", "shop"); renderOne("#hero-thumb", state.draftHero); toast("صورة المعرض اترفعت"); }
      catch (e) { toast("مشكلة في رفع الصورة: " + e.message, 5000); }
      ev.target.value = "";
    });

    $("#poster-input").addEventListener("change", async function (ev) {
      var f = ev.target.files[0]; if (!f) return;
      try { state.draftPoster = await upload(f, "shop", "shop"); renderOne("#poster-thumb", state.draftPoster); toast("صورة الفيديو اترفعت"); }
      catch (e) { toast("مشكلة في رفع الصورة: " + e.message, 5000); }
      ev.target.value = "";
    });

    $("#video-input").addEventListener("change", async function (ev) {
      var f = ev.target.files[0]; if (!f) return;
      var mb = f.size / (1024 * 1024);
      if (mb > MAX_VIDEO_MB) {
        toast("الفيديو كبير (" + mb.toFixed(1) + " ميجا). أقصى حجم 10 ميجا — اضغط الفيديو الأول وارفع تاني.", 7000);
        ev.target.value = "";
        return;
      }
      if (mb > WARN_VIDEO_MB) toast("الفيديو " + mb.toFixed(1) + " ميجا، شغال بس الأحسن تحت 5 ميجا.", 6000);
      toast("بيرفع الفيديو... ممكن ياخد شوية", 9000);
      try {
        state.draftVideo = await upload(f, "shop", "shop");
        renderVideoPreview();
        toast("الفيديو اترفع ✓");
      } catch (e) { toast("مشكلة في رفع الفيديو: " + e.message, 6000); }
      ev.target.value = "";
    });

    $("#save-shop").addEventListener("click", saveShop);
    $("#save-pw").addEventListener("click", changePassword);
  }

  /* ---------- تغيير باسورد الدخول ---------- */
  async function changePassword() {
    var msg = $("#pw-msg");
    var cur = $("#pw-current").value;
    var nw = $("#pw-new").value;
    var cf = $("#pw-confirm").value;

    function fail(t) {
      msg.className = "admin-error";
      msg.textContent = t;
      msg.hidden = false;
    }

    msg.hidden = true;
    if (!cur || !nw) return fail("اكتب الباسورد الحالي والجديد.");
    if (nw.length < 6) return fail("الباسورد الجديد لازم 6 حروف أو أرقام على الأقل.");
    if (nw !== cf) return fail("تأكيد الباسورد مش مطابق للباسورد الجديد.");

    var sess = await sb.auth.getSession();
    var email = sess.data && sess.data.session ? sess.data.session.user.email : "";
    if (!email) return fail("مفيش جلسة دخول. اعمل خروج وادخل تاني.");

    var check = await sb.auth.signInWithPassword({ email: email, password: cur });
    if (check.error) return fail("الباسورد الحالي مش صح.");

    var upd = await sb.auth.updateUser({ password: nw });
    if (upd.error) return fail("مش عارف أغيّر الباسورد: " + upd.error.message);

    $("#pw-current").value = "";
    $("#pw-new").value = "";
    $("#pw-confirm").value = "";
    msg.className = "admin-ok";
    msg.textContent = "تم تغيير الباسورد ✓ استخدم الباسورد الجديد في الدخول الجاي.";
    msg.hidden = false;
  }

  var MAX_VIDEO_MB = 10;
  var WARN_VIDEO_MB = 5;

  function renderVideoPreview() {
    var box = $("#video-thumb");
    var note = $("#video-note");
    if (!box) return;
    if (!state.draftVideo) {
      box.innerHTML = '<p class="hint">لسه مفيش فيديو. من غير فيديو، أول الصفحة بتظهر بصورة المعرض والحركة 3D زي دلوقتي.</p>';
      if (note) note.textContent = "";
      return;
    }
    box.innerHTML = '<div class="thumb thumb--video"><video src="' + esc(state.draftVideo) +
      '" muted loop playsinline preload="metadata"></video><button data-rm-video="1">×</button></div>';
    var v = box.querySelector("video");
    if (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    box.querySelector("[data-rm-video]").addEventListener("click", function () {
      state.draftVideo = "";
      renderVideoPreview();
    });
    if (note) note.textContent = "دوس \"حفظ البيانات\" عشان الفيديو يتثبت على الموقع.";
  }

  function renderOne(sel, url) {
    var box = $(sel);
    if (!box) return;
    box.innerHTML = url
      ? '<div class="thumb"><img src="' + esc(url) + '" alt="" /><button data-rm="1">×</button></div>'
      : '<p class="hint">لسه مفيش صورة.</p>';
    var b = box.querySelector("[data-rm]");
    if (b) b.addEventListener("click", function () {
      if (sel === "#logo-thumb") { state.draftLogo = ""; }
      else if (sel === "#poster-thumb") { state.draftPoster = ""; }
      else { state.draftHero = ""; }
      renderOne(sel, "");
    });
  }

  async function saveShop() {
    var payload = {
      name: $("#s-name").value.trim(),
      tagline: $("#s-tagline").value.trim(),
      phone: $("#s-phone").value.trim(),
      whatsapp: $("#s-whatsapp").value.replace(/[^0-9]/g, ""),
      hours: $("#s-hours").value.trim(),
      address: $("#s-address").value.trim(),
      maps_query: $("#s-maps").value.trim(),
      intro: $("#s-intro").value.trim(),
      logo_url: state.draftLogo || null,
      hero_url: state.draftHero || null,
      hero_video_url: state.draftVideo || null,
      hero_poster_url: state.draftPoster || null,
      facebook_url: ($("#s-facebook").value || "").trim() || null,
      instagram_url: ($("#s-instagram").value || "").trim() || null,
      messenger_url: ($("#s-messenger").value || "").trim() || null,
      twitter_url: ($("#s-twitter").value || "").trim() || null,
      tiktok_url: ($("#s-tiktok").value || "").trim() || null,
      youtube_url: ($("#s-youtube").value || "").trim() || null,
      whatsapp_url: ($("#s-whatsapp-url").value || "").trim() || null,
      updated_at: new Date().toISOString()
    };
    var res = await sb.from("shop").update(payload).eq("id", 1);
    if (res.error) { toast("مش عارف أحفظ: " + res.error.message, 5000); return; }
    toast("بيانات المعرض اتحفظت ✓");
    loadShop();
  }

  /* ---------- بدء ---------- */
  var ADMIN_EMAIL = "zeadelngar12+abuzein@gmail.com";

  (async function init() {
    var sess = await sb.auth.getSession();
    var s = sess.data && sess.data.session;
    if (s && s.user && String(s.user.email || "").toLowerCase() === ADMIN_EMAIL) {
      showApp();
    } else {
      if (s) await sb.auth.signOut();
      showLogin();
    }
  })();
})();
