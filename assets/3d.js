/* =========================================================
   حركة وعمق 3D: ميل بسيط للكروت + بارالاكس للهيرو
   كل الحركة بـ transform بس، ومتوقفة لو المستخدم طالب تقليل الحركة
   ========================================================= */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function buildScene() {
    var host = document.querySelector(".hero .wrap");
    if (!host || host.querySelector(".hero__scene")) return;
    var imgs = Array.prototype.slice.call(document.querySelectorAll(".car-card__media img"), 0, 3).map(function (i) {
      return i.currentSrc || i.src;
    }).filter(Boolean);
    if (!imgs.length) return;
    var scene = document.createElement("div");
    scene.className = "hero__scene";
    scene.setAttribute("aria-hidden", "true");
    scene.innerHTML = imgs.map(function (src) {
      return '<div class="scene-card"><img src="' + src + '" alt="" loading="lazy" /></div>';
    }).join("");
    host.appendChild(scene);
  }

  function tilt() {
    if (reduce) return;
    document.querySelectorAll(".car-card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "rotateX(" + (-py * 7).toFixed(2) + "deg) rotateY(" + (px * 9).toFixed(2) + "deg) translateY(-4px)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
      card.addEventListener("pointercancel", function () { card.style.transform = ""; });
    });
  }

  function parallax() {
    if (reduce) return;
    var scene = document.querySelector(".hero__scene");
    if (!scene) return;
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY || window.pageYOffset || 0;
        scene.style.transform = "translateY(" + Math.min(y * 0.06, 20).toFixed(1) + "px)";
        ticking = false;
      });
    }, { passive: true });
  }

  // رفع خفيف للعناصر وهي داخلة الشاشة وقت السكرول
  function reveal() {
    if (reduce || !("IntersectionObserver" in window)) return;
    var els = Array.prototype.slice.call(
      document.querySelectorAll(".section__head, .panel, .car-card, .filters, .contact-card, .site-footer")
    );
    var vh = window.innerHeight || 800;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    els.forEach(function (el) {
      if (el.getBoundingClientRect().top > vh * 0.92) {
        el.classList.add("reveal");
        io.observe(el);
      }
    });
  }

  // ميل خفيف لصورة العربية الكبيرة (ماوس بس)
  function galleryTilt() {
    if (reduce || !window.matchMedia || !window.matchMedia("(hover:hover)").matches) return;
    var g = document.querySelector(".gallery__main");
    if (!g) return;
    g.addEventListener("pointermove", function (e) {
      var r = g.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      g.style.transform = "rotateX(" + (-py * 3).toFixed(2) + "deg) rotateY(" + (px * 4).toFixed(2) + "deg)";
    });
    g.addEventListener("pointerleave", function () { g.style.transform = ""; });
  }

  var started = false;
  function init() {
    if (started) return;
    started = true;
    buildScene(); tilt(); parallax(); reveal(); galleryTilt();
  }
  document.addEventListener("az:ready", init);
  setTimeout(init, 900);
})();
