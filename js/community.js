/* Opiniões (categoria General) + fórum via GitHub Discussions (dados em data/discussions.json) */
(function () {
  "use strict";
  var REPO = "danielbarbosabr/Relay-Community";   // <- repositório da Relay
  var ready = /^[\w.-]+\/[\w.-]+$/.test(REPO) && REPO.indexOf("SEU-USUARIO") === -1;
  function $(id) { return document.getElementById(id); }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function stars(n) { return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n); }
  function newUrl(cat, title, body) {
    return "https://github.com/" + REPO + "/discussions/new?category=" + encodeURIComponent(cat) + "&title=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body);
  }
  function go(url) { if (!ready) { alert("Configure o repositório em js/community.js primeiro."); return; } window.open(url, "_blank", "noopener"); }
  function ext(a, href) { a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer nofollow"; return a; }

  var rating = 0, starBox = $("stars");
  if (starBox) for (var i = 1; i <= 5; i++) (function (v) {
    var b = mk("button", "star", "★"); b.type = "button"; b.setAttribute("aria-label", v + " de 5");
    b.onclick = function () { rating = v; [].forEach.call(starBox.children, function (s, k) { s.classList.toggle("on", k < v); }); };
    starBox.appendChild(b);
  })(i);

  $("f-opiniao").addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.target;
    if (!rating) { alert("Escolha uma nota de 1 a 5."); return; }
    var role = f.role.value.trim();
    go(newUrl("general", stars(rating) + " · " + (role || "Opinião"), "Nota: " + rating + "/5\n\n" + f.text.value.trim()));
    if (ready) $("after").hidden = false;
  });

  // foto à esquerda; nome em cima e comentário embaixo (modelo das dedicatórias)
  function person(user, avatar, cls) {
    var c = mk("div", "card legacy " + (cls || "")), ph = mk("div", "ph big"), img = mk("img");
    img.src = avatar; img.alt = user; img.referrerPolicy = "no-referrer"; img.onerror = function () { img.remove(); };
    ph.appendChild(mk("span", null, user.charAt(0).toUpperCase())); ph.appendChild(img);
    var w = mk("div"); c.appendChild(ph); c.appendChild(w); return { card: c, body: w };
  }
  function pill(t) { var d = mk("div", "fiec role"); d.appendChild(mk("span", null, t)); return d; }

  function opinion(d) {
    var p = person(d.user, d.avatar), n = /Nota:\s*([1-5])/.exec(d.body), role = d.title.split("·")[1];
    ext(p.body.appendChild(mk("a", "pname", "@" + d.user)), "https://github.com/" + encodeURIComponent(d.user));
    if (n) p.body.appendChild(mk("div", "stars-ro", stars(+n[1])));
    if (role) p.body.appendChild(pill(role.trim()));
    p.body.appendChild(mk("p", null, "“" + d.body.replace(/^Nota:.*\n+/, "").trim() + "”"));
    return p.card;
  }
  function post(d) {
    var wrap = mk("div", "thread"), p = person(d.user, d.avatar);
    p.body.appendChild(ext(mk("a", "pname", d.title), d.url));
    p.body.appendChild(pill("@" + d.user + " · " + new Date(d.date).toLocaleDateString("pt-BR")));
    var src = /Link:\s*(https:\/\/\S+)/.exec(d.body);
    p.body.appendChild(mk("p", null, d.body.replace(/\s*\n+Link:.*$/, "").trim()));
    if (src) p.body.appendChild(ext(mk("a", "res-link", "Abrir link ↗"), src[1]));
    wrap.appendChild(p.card);
    (d.replies || []).forEach(function (r) {
      var q = person(r.user, r.avatar, "reply");
      q.body.appendChild(mk("b", null, "@" + r.user));
      q.body.appendChild(mk("p", null, r.body.trim()));
      wrap.appendChild(q.card);
    });
    var more = ext(mk("a", "res-link reply-link", "Responder no GitHub (" + (d.total || 0) + ") ↗"), d.url);
    wrap.appendChild(more);
    return wrap;
  }

  // contador de estrelas do repositório, exibido no botão com o design do site
  fetch("https://api.github.com/repos/" + REPO).then(function (r) { return r.json(); }).then(function (r) {
    if (typeof r.stargazers_count !== "number") return;
    [].forEach.call(document.querySelectorAll("[data-star-count]"), function (e) { e.textContent = r.stargazers_count; });
  }).catch(function () {});

  fetch("data/discussions.json").then(function (r) { return r.json(); }).then(function (list) {
    var ops = list.filter(function (d) { return String(d.cat).normalize("NFD").replace(/[\u0300-\u036f]/g, "") === "general" && /Nota:\s*[1-5]/.test(d.body); });
    ops.forEach(function (d) { $("feed-opinioes").appendChild(opinion(d)); });
    var notes = ops.map(function (d) { var x = /Nota:\s*([1-5])/.exec(d.body); return x ? +x[1] : 0; }).filter(Boolean);
    if (notes.length) {
      var avg = notes.reduce(function (a, b) { return a + b; }, 0) / notes.length;
      var av = $("avg"); av.appendChild(mk("span", "avg-s", stars(Math.round(avg)))); av.appendChild(mk("span", "avg-t", avg.toFixed(1).replace(".", ",") + " (" + notes.length + " avaliações)"));
    }
  }).catch(function () {});
})();
