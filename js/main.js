(function () {
  "use strict";

  var nav = document.querySelector("nav");
  var links = document.querySelectorAll(".links a");
  var sections = document.querySelectorAll("header[id], section[id]");

  // Sombra no menu ao rolar a página
  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Animação de entrada dos cards e títulos
  var items = [].filter.call(document.querySelectorAll(".card, details, .box, h2, h3, table, .sub, .story>p, .legacy, .quote, .contrib, .hero-txt>*, .belt, .join .cta, .join p, footer .fgrid>div"), function (el) {
    // fora o palco que já anima sozinho, e sem animar duas vezes o que está dentro de outro bloco
    return !el.closest(".steps") && !el.parentElement.closest(".card, details, .box, .legacy, .quote, .contrib, footer .fgrid>div");
  });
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

  // Menu no celular
  var menu = document.getElementById("menu"), list = document.getElementById("menu-links");
  function setMenu(open) {
    list.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", open);
  }
  menu.addEventListener("click", function () { setMenu(!list.classList.contains("open")); });
  links.forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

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

(function () {
  var btn = document.getElementById("pause"), hero = document.getElementById("top");
  if (!btn || !hero) return;
  btn.addEventListener("click", function () {
    var on = hero.classList.toggle("paused");
    btn.textContent = on ? "Retomar" : "Pausar";
    btn.setAttribute("aria-pressed", on);
  });
})();

// Chuva de código azul (estilo Matrix) no fundo do topo
(function () {
  var cv = document.getElementById("rain"), hero = document.getElementById("top");
  if (!cv || !hero) return;
  var ctx = cv.getContext("2d");
  var chars = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789<>{}/".split("");
  var size = 16, cols = 0, drops = [], w = 0, h = 0, last = 0;
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    var r = hero.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (r.width === w && Math.abs(r.height - h) < 120) return;
    w = r.width; h = r.height;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
    cols = Math.ceil(w / size);
    drops = [];
    for (var i = 0; i < cols; i++) drops.push(Math.random() * -h / size);
  }

  function frame(t) {
    requestAnimationFrame(frame);
    if (hero.classList.contains("paused") || t - last < 45) return;
    last = t;
    step();
  }

  function step() {
    ctx.fillStyle = "rgba(0,0,0,.07)";
    ctx.fillRect(0, 0, w, h);
    ctx.font = size + "px ui-monospace, Menlo, Consolas, monospace";
    for (var i = 0; i < cols; i++) {
      var y = drops[i] * size;
      if (y > 0) {
        ctx.fillStyle = "#dbf1ff";
        ctx.fillText(chars[(Math.random() * chars.length) | 0], i * size, y);
        ctx.fillStyle = "#2f86ff";
        ctx.fillText(chars[(Math.random() * chars.length) | 0], i * size, y - size);
      }
      if (y > h && Math.random() > 0.975) drops[i] = 0;
      drops[i] += 0.55 + (i % 5) * 0.12;
    }
  }

  resize();
  window.addEventListener("resize", resize);
  if (still) { for (var k = 0; k < 90; k++) step(); } else requestAnimationFrame(frame);
})();

// Palco único que muda conforme a rolagem (intro + passos)
[].forEach.call(document.querySelectorAll(".steps-track"), function (track) {
  var n = +track.dataset.n || 1;
  var intro = track.querySelector(".st-intro"), body = track.querySelector(".st-body");
  var scr = track.querySelectorAll(".st-scr"), txt = track.querySelectorAll(".st-t"), dash = track.querySelectorAll(".st-dash i");
  var ticking = false;
  function update() {
    ticking = false;
    var r = track.getBoundingClientRect(), total = track.offsetHeight - window.innerHeight;
    var p = Math.min(Math.max(-r.top / total, 0), 0.999);
    var i = Math.floor(p * n);
    intro.classList.toggle("on", i === 0);
    body.classList.toggle("on", i > 0);
    scr.forEach(function (el, k) { el.classList.toggle("on", k === i - 1); });
    txt.forEach(function (el, k) { el.classList.toggle("on", k === i - 1); });
    dash.forEach(function (el, k) {
      el.style.setProperty("--f", Math.min(Math.max(p * n - k, 0), 1).toFixed(3));
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
});

// Navbar: esconde ao descer, volta ao subir, e traço que desliza entre os links
(function () {
  var nav = document.querySelector("nav"), box = document.getElementById("menu-links");
  var last = window.scrollY;
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    if (Math.abs(y - last) < 6) return;
    nav.classList.toggle("away", y > last && y > 300 && !box.classList.contains("open"));
    last = y;
  }, { passive: true });

  var ind = document.createElement("i");
  ind.className = "ind";
  box.appendChild(ind);
  function move(a) {
    ind.style.opacity = a ? 1 : 0;
    if (!a) return;
    ind.style.width = a.offsetWidth + "px";
    ind.style.transform = "translateX(" + a.offsetLeft + "px)";
  }
  function rest() { move(box.querySelector("a.on")); }
  box.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("mouseenter", function () { move(a); });
    a.addEventListener("focus", function () { move(a); });
  });
  box.addEventListener("mouseleave", rest);
  new MutationObserver(rest).observe(box, { subtree: true, attributes: true, attributeFilter: ["class"] });
})();

// Convite do rodapé: nome, membros online e link vêm ao vivo do widget do Discord
(function () {
  var box = document.getElementById("invite");
  if (!box || !window.fetch) return;
  fetch("https://discord.com/api/guilds/1065813783437643837/widget.json")
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (d) {
      if (d.name) box.querySelector("b").textContent = d.name;
      if (typeof d.presence_count === "number") box.querySelector("em").textContent = "● " + d.presence_count + " online";
      if (/^https:\/\//.test(d.instant_invite || "")) box.href = d.instant_invite;
    })
    .catch(function () {});
})();
