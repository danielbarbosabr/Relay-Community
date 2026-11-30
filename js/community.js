/* Fórum (opiniões e notícias): cada formulário abre uma nova Issue no GitHub; a lista é lida direto da API pública, sem token e sem arquivos */
(function () {
  "use strict";
  var REPO = "danielbarbosabr/Relay-Community";   // <- repositório da Relay
  var ready = /^[\w.-]+\/[\w.-]+$/.test(REPO) && REPO.indexOf("SEU-USUARIO") === -1;
  function $(id) { return document.getElementById(id); }
  function newUrl(title, body) {
    return "https://github.com/" + REPO + "/issues/new?title=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body);
  }
  function go(url) { if (!ready) { alert("Configure o repositório em js/community.js primeiro."); return; } window.open(url, "_blank", "noopener"); }

  $("f-opiniao").addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.target;
    var role = f.role.value.trim(), nome = f.nome.value.trim(), nota = f.nota.value;
    if (!nota) { $("rate-txt").textContent = "Escolha de 1 a 5 estrelas."; return; }
    var n = +nota, estrelas = "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
    var body = "Nome: " + nome + "\nNota: " + nota + "\n" + (role ? "Perfil: " + role + "\n" : "") + "\n" + f.text.value.trim();
    go(newUrl("Opinião · " + estrelas + " (" + nota + "/5) · " + nome, body));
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
    go(newUrl("Notícia · " + titulo, body));
  });

  $("f-sugestao").addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.target;
    var nome = f.nome.value.trim(), role = f.role.value.trim(), titulo = f.titulo.value.trim(), msg = f.msg.value.trim();
    var body = "Nome: " + nome + "\n" + (role ? "Perfil: " + role + "\n" : "") + "\n" + msg;
    go(newUrl("Sugestão · " + titulo, body));
  });

  var PANES = { op: ["f-opiniao", "l-op"], fo: ["f-forum", "l-fo"], su: ["f-sugestao", "l-su"] };
  var tabs = document.querySelectorAll(".seg button");
  function showTab(key) {
    [].forEach.call(tabs, function (b) { var on = b.dataset.tab === key; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
    Object.keys(PANES).forEach(function (k) { PANES[k].forEach(function (id) { $(id).hidden = k !== key; }); });
  }
  [].forEach.call(tabs, function (t) { t.addEventListener("click", function () { showTab(t.dataset.tab); }); });
  // links de fora do fórum (ex.: Guia rápido) que abrem direto uma aba, como o formulário de sugestões
  [].forEach.call(document.querySelectorAll("[data-open-tab]"), function (a) {
    a.addEventListener("click", function () { showTab(a.dataset.openTab); });
  });

  // ---- lista de publicações (lidas direto da API pública de Issues do GitHub) ----
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function parse(body) {
    var o = { nome: "", nota: 0, perfil: "", link: "", texto: "" }, lines = String(body || "").replace(/\r/g, "").split("\n"), i = 0, m;
    while (i < lines.length && (m = /^(Nome|Nota|Perfil):\s*(.*)$/.exec(lines[i]))) { o[m[1].toLowerCase()] = m[2].trim(); i++; }
    var rest = lines.slice(i).join("\n").trim();
    if ((m = /\n*Link:\s*(https:\/\/\S+)\s*$/.exec(rest))) { o.link = m[1]; rest = rest.slice(0, m.index).trim(); }
    o.texto = rest; o.nota = Math.max(0, Math.min(5, parseInt(o.nota, 10) || 0));
    return o;
  }
  function card(d, tipo) {
    var p = parse(d.corpo), nome = p.nome || d.autor || "Anônimo";
    var c = h("div", "card legacy");
    var ph = h("div", "ph big"); ph.appendChild(h("span", null, nome.charAt(0).toUpperCase()));
    if (d.avatar) { var im = h("img"); im.src = d.avatar; im.alt = ""; im.referrerPolicy = "no-referrer"; im.onerror = function () { im.remove(); }; ph.appendChild(im); }
    var box = h("div");
    if (tipo !== "op") { box.appendChild(h("h3", "pname", d.titulo)); box.appendChild(h("span", "pname-sub", "por " + nome)); box.appendChild(document.createElement("br")); }
    else { box.appendChild(h("h3", "pname", nome)); if (p.nota) box.appendChild(h("div", "stars-ro", "★★★★★".slice(0, p.nota) + "☆☆☆☆☆".slice(0, 5 - p.nota))); }
    if (p.perfil) { var r = h("div", "fiec role"); r.appendChild(h("span", null, p.perfil)); box.appendChild(r); }
    if (p.texto) box.appendChild(h("p", null, p.texto));
    if (p.link) { var pl = h("p"), a = h("a", "res-link", p.link); a.href = p.link; a.target = "_blank"; a.rel = "noopener noreferrer nofollow"; pl.appendChild(a); box.appendChild(pl); }
    var meta = [new Date(d.data).toLocaleDateString("pt-BR")];
    if (tipo !== "op") meta.push(d.respostas + (d.respostas === 1 ? " resposta" : " respostas"));
    var f = h("p"); var g = h("a", "res-link", "Ver no GitHub"); g.href = d.url; g.target = "_blank"; g.rel = "noopener noreferrer";
    var rp = h("a", "res-link", "Responder"); rp.href = d.url + "#issue-comment-box"; rp.target = "_blank"; rp.rel = "noopener noreferrer";
    f.appendChild(document.createTextNode(meta.join(" · ") + " · ")); f.appendChild(g);
    f.appendChild(document.createTextNode(" · ")); f.appendChild(rp); box.appendChild(f);
    c.appendChild(ph); c.appendChild(box); return c;
  }
  function empty(icon, txt) { var e = h("div", "empty"); e.appendChild(h("i", "bi " + icon)); e.appendChild(h("span", null, txt)); return e; }
  var GIF = "https://i.gifer.com/origin/e9/e9fa60adb1a26b3dfbb5bffdbcb6930f_w200.gif";
  // nada encontrado / erro: imagem + legenda pequena + link para o GitHub
  function notFound(tipo) {
    var e = h("div", "empty nf");
    var im = h("img", "nf-img"), tries = 0; im.alt = ""; im.width = 111;
    // usa só o link do GIF: 1ª tentativa sem referrer, 2ª normal; se ambas falharem, some sem ícone no lugar
    im.onerror = function () {
      tries++;
      if (tries === 1) { im.referrerPolicy = "origin"; im.src = GIF; }
      else { im.remove(); }
    };
    im.referrerPolicy = "no-referrer"; im.src = GIF;
    var t = h("small", null, "Ainda não há nada por aqui. "), pub = h("a", null, "Publique algo agora"), a = h("a", null, "Ver no GitHub");
    pub.href = "#" + PANES[tipo][0];
    a.href = "https://github.com/" + REPO + "/issues"; a.target = "_blank"; a.rel = "noopener noreferrer";
    t.appendChild(pub); t.appendChild(document.createTextNode(" ou ")); 
    t.appendChild(a); e.appendChild(im); e.appendChild(t); return e;
  }
  function fill(tipo, list) {
    var el = $("c-" + tipo); el.textContent = "";
    $("n-" + tipo).textContent = list.length ? "(" + list.length + ")" : "";
    if (!list.length) { el.appendChild(notFound(tipo)); return; }
    list.forEach(function (d) { el.appendChild(card(d, tipo)); });
  }
  function conv(i) {
    return { titulo: i.title, corpo: i.body, data: i.created_at, url: i.html_url, respostas: i.comments,
             autor: i.user ? i.user.login : "", avatar: i.user ? i.user.avatar_url : "" };
  }
  // notícias da comunidade (Issues) + novidades de programação (dev.to) na MESMA lista
  var NEWS = { comm: null, tech: null };
  function renderNews() {
    if (NEWS.comm === null && NEWS.tech === null) return;
    var el = $("c-fo"), comm = NEWS.comm || [], tech = NEWS.tech || [];
    el.textContent = "";
    $("n-fo").textContent = comm.length + tech.length ? "(" + (comm.length + tech.length) + ")" : "";
    comm.forEach(function (d) { el.appendChild(card(d, "fo")); });
    tech.forEach(function (a) { el.appendChild(newsCard(a)); });
    if (NEWS.comm !== null && NEWS.tech !== null && !comm.length && !tech.length) el.appendChild(notFound("fo"));
  }

  fetch("https://api.github.com/repos/" + REPO + "/issues?state=open&per_page=100").then(function (r) { return r.json(); }).then(function (all) {
    if (!Array.isArray(all)) throw 0;
    all = all.filter(function (i) { return !i.pull_request; });
    fill("op", all.filter(function (i) { return /^Opinião ·/.test(i.title); }).map(conv));
    NEWS.comm = all.filter(function (i) { return /^Notícia ·/.test(i.title); }).map(function (i) { var d = conv(i); d.titulo = d.titulo.replace(/^Notícia ·\s*/, ""); return d; });
    renderNews();
    fill("su", all.filter(function (i) { return /^Sugestão ·/.test(i.title); }).map(function (i) { var d = conv(i); d.titulo = d.titulo.replace(/^Sugestão ·\s*/, ""); return d; }), "su");
  }).catch(function () {
    NEWS.comm = []; renderNews();
    ["op", "su"].forEach(function (t) { var el = $("c-" + t); el.textContent = ""; $("n-" + t).textContent = ""; el.appendChild(notFound(t)); });
  });

  // ---- novidades externas: artigos recentes da comunidade brasileira no dev.to (API pública, sem chave) ----
  function newsCard(a) {
    var c = h("div", "card legacy"), ph = h("div", "ph big"), nome = (a.user && a.user.name) || "dev.to";
    ph.appendChild(h("span", null, nome.charAt(0).toUpperCase()));
    if (a.user && a.user.profile_image_90) { var im = h("img"); im.src = a.user.profile_image_90; im.alt = ""; im.referrerPolicy = "no-referrer"; im.onerror = function () { im.remove(); }; ph.appendChild(im); }
    var box = h("div"), t = h("h3", "pname"), l = h("a", "pname", a.title);
    l.href = a.url; l.target = "_blank"; l.rel = "noopener noreferrer"; t.appendChild(l); box.appendChild(t);
    box.appendChild(h("span", "pname-sub", "por " + nome)); box.appendChild(document.createElement("br"));
    var d = String(a.description || ""); if (d.length > 160) d = d.slice(0, 157).trim() + "…";
    if (d) box.appendChild(h("p", null, d));
    var f = h("p"), g = h("a", "res-link", "Ler no dev.to");
    g.href = a.url; g.target = "_blank"; g.rel = "noopener noreferrer";
    f.appendChild(document.createTextNode(new Date(a.published_at).toLocaleDateString("pt-BR") + " · ")); f.appendChild(g); box.appendChild(f);
    c.appendChild(ph); c.appendChild(box); return c;
  }
  fetch("https://dev.to/api/articles?tag=braziliandevs&per_page=6").then(function (r) { return r.json(); }).then(function (list) {
    if (!Array.isArray(list)) throw 0;
    NEWS.tech = list.filter(function (a) { return /^https:\/\//.test(a.url || ""); });
    renderNews();
  }).catch(function () { NEWS.tech = []; renderNews(); });

  // contador de estrelas do repositório, exibido no botão com o design do site
  fetch("https://api.github.com/repos/" + REPO).then(function (r) { return r.json(); }).then(function (r) {
    if (typeof r.stargazers_count !== "number") return;
    [].forEach.call(document.querySelectorAll("[data-star-count]"), function (e) { e.textContent = r.stargazers_count; });
  }).catch(function () {});

})();
