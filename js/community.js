/* Fórum (general) e opiniões (show-and-tell): cada formulário abre uma nova discussão no GitHub */
(function () {
  "use strict";
  var REPO = "danielbarbosabr/Relay-Community";   // <- repositório da Relay
  var ready = /^[\w.-]+\/[\w.-]+$/.test(REPO) && REPO.indexOf("SEU-USUARIO") === -1;
  function $(id) { return document.getElementById(id); }
  function newUrl(cat, title, body) {
    return "https://github.com/" + REPO + "/discussions/new?category=" + encodeURIComponent(cat) + "&title=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body);
  }
  function go(url) { if (!ready) { alert("Configure o repositório em js/community.js primeiro."); return; } window.open(url, "_blank", "noopener"); }

  $("f-opiniao").addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.target;
    var role = f.role.value.trim(), nome = f.nome.value.trim(), nota = f.nota.value;
    if (!nota) { $("rate-txt").textContent = "Escolha de 1 a 5 estrelas."; return; }
    var n = +nota, estrelas = "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
    var body = "Nome: " + nome + "\nNota: " + nota + "\n" + (role ? "Perfil: " + role + "\n" : "") + "\n" + f.text.value.trim();
    go(newUrl("show-and-tell", "Opinião · " + estrelas + " (" + nota + "/5) · " + nome, body));
    if (ready) $("after").hidden = false;
  });
  var LABELS = ["", "Ruim", "Pode melhorar", "Bom", "Muito bom", "Excelente"];
  [].forEach.call(document.querySelectorAll("#f-opiniao input[name=nota]"), function (i) {
    i.addEventListener("change", function () { $("rate-txt").textContent = i.value + " de 5 · " + LABELS[+i.value]; });
  });


  $("f-forum").addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.target;
    var nome = f.nome.value.trim(), role = f.role.value.trim(), titulo = f.titulo.value.trim();
    var link = f.link.value.trim(), msg = f.msg.value.trim();
    // mesma estrutura da opinião: Nome / Perfil no topo, depois a mensagem
    var body = "Nome: " + nome + "\n" + (role ? "Perfil: " + role + "\n" : "") + "\n" + msg;
    if (link) body += "\n\nLink: " + link;
    go(newUrl("general", titulo, body));
  });

  var tabs = document.querySelectorAll(".seg button");
  [].forEach.call(tabs, function (t) {
    t.addEventListener("click", function () {
      var op = t.dataset.tab === "op";
      [].forEach.call(tabs, function (b) { var on = b === t; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
      $("f-opiniao").hidden = !op; $("f-forum").hidden = op;
    });
  });

  // contador de estrelas do repositório, exibido no botão com o design do site
  fetch("https://api.github.com/repos/" + REPO).then(function (r) { return r.json(); }).then(function (r) {
    if (typeof r.stargazers_count !== "number") return;
    [].forEach.call(document.querySelectorAll("[data-star-count]"), function (e) { e.textContent = r.stargazers_count; });
  }).catch(function () {});

})();
