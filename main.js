(function () {
  "use strict";

  var nav = document.querySelector("nav");
  var links = document.querySelectorAll(".links a");
  var sections = document.querySelectorAll("section[id]");

  // Sombra no menu ao rolar a página
  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Animação de entrada dos cards e títulos
  var items = document.querySelectorAll(".card, details, .box, h2, table");
  items.forEach(function (el) { el.classList.add("reveal"); });

  if ("IntersectionObserver" in window) {
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          reveal.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { reveal.observe(el); });

    // Destaca no menu a seção visível
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id);
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Abre apenas uma regra por vez
  var rules = document.querySelectorAll("#regras details");
  rules.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) rules.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  // Alternar tema claro/escuro
  var root = document.documentElement;
  var btn = document.getElementById("theme");
  function paint() {
    var light = root.dataset.theme === "light";
    btn.innerHTML = '<i class="bi bi-' + (light ? "moon" : "sun") + '"></i>';
  }
  paint();
  btn.addEventListener("click", function () {
    var next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try { localStorage.setItem("relay-theme", next); } catch (e) {}
    paint();
    document.dispatchEvent(new Event("relay-theme"));
  });

  // Imagens com alternativas: tenta a próxima fonte se a atual falhar
  document.querySelectorAll("img[data-fb]").forEach(function (img) {
    var list = img.dataset.fb.split("|");
    function next() {
      if (list.length) { img.src = list.shift(); } else { img.remove(); }
    }
    img.addEventListener("error", next);
    if (img.complete && img.naturalWidth === 0) next();
  });
})();
