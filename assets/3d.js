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

  function init() { buildScene(); tilt(); parallax(); }
  document.addEventListener("az:ready", init);
  setTimeout(init, 900);
})();
