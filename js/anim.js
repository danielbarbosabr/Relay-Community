// Mensagens chegam uma a uma nos painéis, com aviso de "digitando"
(function () {
  var box = document.querySelector(".cvs");
  if (!box || !window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var visible = false, step = 0;
  var panels = [].map.call(box.children, function (p) {
    var input = p.querySelector(".cv-in");
    return { msgs: p.querySelectorAll(".msg"), input: input, idle: input.textContent };
  });
  function hide() {
    panels.forEach(function (p) { p.msgs.forEach(function (m) { m.classList.add("wait"); }); });
  }
  hide();
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(box);
  setInterval(function () {
    // pausa fora da tela ou com o mouse em cima, para dar tempo de ler
    if (!visible || box.matches(":hover")) return;
    var total = panels.length * 3;
    if (step >= total + 4) { hide(); step = 0; return; }
    if (step < total) {
      var p = panels[step % panels.length], k = Math.floor(step / panels.length);
      p.msgs[k].classList.remove("wait");
      p.input.textContent = p.idle;
      var n = step + 1;
      if (n < total) {
        var q = panels[n % panels.length];
        q.input.textContent = q.msgs[Math.floor(n / panels.length)].querySelector("b").textContent + " está digitando…";
      }
    }
    step++;
  }, 1100);
})();
