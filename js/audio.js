// Botão que lê a página em voz alta (voz do próprio navegador), a partir do trecho visível
(function () {
  var btn = document.getElementById("audio"), voz = window.speechSynthesis;
  if (!btn) return;
  if (!voz || !window.SpeechSynthesisUtterance) { btn.hidden = true; return; }
  var lendo = false, rodada = 0;
  function icone() {
    btn.innerHTML = '<i class="bi bi-' + (lendo ? "stop-fill" : "volume-up") + '"></i>';
    btn.setAttribute("aria-pressed", lendo);
    btn.title = lendo ? "Parar leitura" : "Ouvir o site";
  }
  function parar() { lendo = false; rodada++; voz.cancel(); icone(); }
  function ler() {
    var els = [].filter.call(document.querySelectorAll("header h1, .hero-txt>p, section h2, section h3, section p, section li, section .card b"), function (el) {
      return !el.closest("[hidden], form, .steps") && el.getBoundingClientRect().bottom > 90;
    });
    var i = 0, minha = ++rodada;
    lendo = true; icone();
    (function proximo() {
      if (minha !== rodada) return;
      if (i >= els.length) { parar(); return; }
      var el = els[i++], f = new SpeechSynthesisUtterance(el.innerText);
      f.lang = document.documentElement.lang || "pt-BR";
      el.scrollIntoView({ block: "center", behavior: "smooth" });
      f.onend = proximo;
      f.onerror = function () { if (minha === rodada) parar(); };
      voz.speak(f);
    })();
  }
  btn.addEventListener("click", function () { if (lendo) parar(); else ler(); });
  window.addEventListener("pagehide", function () { voz.cancel(); });
  icone();
})();
