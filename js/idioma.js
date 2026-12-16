// Bandeira do país + tradução automática (Google Tradutor). O original do site é em português.
(function () {
  var btn = document.getElementById("lang"), menu = document.getElementById("lang-menu");
  if (!btn || !menu) return;
  // código do idioma: [nome, bandeira padrão]
  var L = { pt: ["Português", "br"], en: ["English", "us"], es: ["Español", "es"], fr: ["Français", "fr"], de: ["Deutsch", "de"], it: ["Italiano", "it"], ru: ["Русский", "ru"], "zh-CN": ["中文", "cn"], ja: ["日本語", "jp"], ko: ["한국어", "kr"], hi: ["हिन्दी", "in"], ar: ["العربية", "sa"] };
  var PAISES = { pt: "BR PT AO MZ CV GW ST TL", es: "ES AR MX CO CL PE VE EC BO PY UY CR PA GT HN NI SV DO CU", fr: "FR SN CI", de: "DE AT", it: "IT", ru: "RU BY", "zh-CN": "CN", ja: "JP", ko: "KR", hi: "IN", ar: "SA AE EG MA DZ IQ JO", en: "US GB AU NZ IE CA ZA NG" };

  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function doNavegador() {
    var n = (navigator.language || "pt").slice(0, 2);
    return n === "zh" ? "zh-CN" : (L[n] ? n : "en");
  }
  function doPais(cc) {
    for (var k in PAISES) if (PAISES[k].split(" ").indexOf(cc) > -1) return k;
    return doNavegador();
  }
  function bandeira(cc) {
    btn.innerHTML = '<img src="https://flagcdn.com/w40/' + cc.toLowerCase() + '.png" alt="' + cc.toUpperCase() + '">';
  }
  function cookie(v) {
    var fim = ";path=/" + (v ? "" : ";max-age=0");
    document.cookie = "googtrans=" + v + fim;
    if (location.hostname.indexOf(".") > -1) document.cookie = "googtrans=" + v + fim + ";domain=." + location.hostname;
  }
  function traduzir(lang) {
    if (lang === "pt") { cookie(""); return; }
    cookie("/pt/" + lang);
    document.documentElement.lang = lang;
    window.iniciarTradutor = function () {
      new google.translate.TranslateElement({ pageLanguage: "pt", autoDisplay: false }, "gt");
    };
    var s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=iniciarTradutor";
    document.body.appendChild(s);
  }
  function aplicar(cc) {
    var escolhido = ler("relay-lang");
    var lang = L[escolhido] ? escolhido : doPais(cc);
    bandeira(escolhido ? L[lang][1] : cc);
    btn.title = L[lang][0];
    traduzir(lang);
  }

  Object.keys(L).forEach(function (k) {
    var b = document.createElement("button");
    b.type = "button";
    b.innerHTML = '<img src="https://flagcdn.com/w40/' + L[k][1] + '.png" alt="" loading="lazy">' + L[k][0];
    b.addEventListener("click", function () {
      gravar("relay-lang", k);
      if (k === "pt") cookie("");
      else cookie("/pt/" + k);
      location.reload();
    });
    menu.appendChild(b);
  });
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
    btn.setAttribute("aria-expanded", !menu.hidden);
  });
  document.addEventListener("click", function () { menu.hidden = true; btn.setAttribute("aria-expanded", false); });

  // país pelo IP; se falhar, usa a região do navegador
  var reserva = ((navigator.language || "").split("-")[1] || L[doNavegador()][1]).toUpperCase();
  if (!window.fetch) { aplicar(reserva); return; }
  fetch("https://ipwho.is/?fields=country_code")
    .then(function (r) { return r.json(); })
    .then(function (d) { aplicar(d.country_code || reserva); })
    .catch(function () { aplicar(reserva); });
})();
