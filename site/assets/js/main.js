// Hospital de Queimaduras de Anápolis — scripts do site
(function () {
  var WHATSAPP = '5562986116800'; // (62) 98611-6800

  // Menu mobile
  var header = document.querySelector('.header');
  var menuBtn = document.querySelector('.menu-btn');
  if (header && menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    header.querySelectorAll('.menu a').forEach(function (a) {
      a.addEventListener('click', function () {
        header.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Máscara simples de telefone
  var tel = document.getElementById('f-telefone');
  if (tel) {
    tel.addEventListener('input', function () {
      var d = tel.value.replace(/\D/g, '').slice(0, 11);
      var out = d;
      if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length > 7) out = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
      tel.value = out;
    });
  }

  // Serviço pré-selecionado (?servico=... na URL ou data-servico no formulário)
  var form = document.getElementById('form-agendar');
  if (form) {
    var sel = form.querySelector('#f-servico');
    var pre = form.getAttribute('data-servico') || new URLSearchParams(location.search).get('servico');
    if (pre && sel) {
      Array.prototype.forEach.call(sel.options, function (o) { if (o.value === pre) sel.value = pre; });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (inp) {
        var field = inp.closest('.field');
        var bad = !inp.value.trim() || (inp.id === 'f-telefone' && inp.value.replace(/\D/g, '').length < 10);
        field.classList.toggle('invalid', bad);
        if (bad && ok) { inp.focus(); ok = false; }
      });
      if (!ok) return;

      var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      var linhas = [
        'Olá! Gostaria de agendar um atendimento.',
        '',
        '*Nome:* ' + v('f-nome'),
        '*Telefone:* ' + v('f-telefone'),
        '*Serviço:* ' + v('f-servico'),
        '*Atendimento:* ' + v('f-atendimento'),
        '*Melhor período:* ' + v('f-periodo')
      ];
      if (v('f-obs')) linhas.push('*Observação:* ' + v('f-obs'));

      var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(linhas.join('\n'));
      window.open(url, '_blank', 'noopener');
    });

    form.querySelectorAll('[required]').forEach(function (inp) {
      inp.addEventListener('input', function () { inp.closest('.field').classList.remove('invalid'); });
      inp.addEventListener('change', function () { inp.closest('.field').classList.remove('invalid'); });
    });
  }

  // Animações de entrada (estilo Clinqora): os elementos sobem e aparecem
  // quando entram na tela, um depois do outro. A lista é a mesma do style.css.
  window.__anim = true;
  var root = document.documentElement;
  var SELETOR = [
    '.hero-copy > *', '.svc-hero .wrap > div:first-child > *', '.section-head > div > *', '.section-head > p',
    '.booking-copy > *', '.split > div:not(.photo) > *', '.crumbs',
    '.svc-main section > h2', '.svc-main section > p', '.svc-main section > ul.bullets',
    '.reveal', '.hero-media', '.svc-hero .photo', '.checklist li', '.logo-slot', '.mini-steps li', '.faq details', '.aside-card', '.form',
    '.section-head > .link-arrow', '.wrap > .link-arrow'
  ].join(',');
  var items = Array.prototype.slice.call(document.querySelectorAll(SELETOR));

  function mostrar(el, atraso) {
    el.style.setProperty('--ad', atraso + 's');
    el.classList.add('a-in');
    // Depois da entrada, devolve o elemento ao estilo normal (hover dos cards volta a funcionar)
    setTimeout(function () {
      el.classList.remove('a-in');
      el.classList.add('a-done');
      el.style.removeProperty('--ad');
    }, (atraso + 1) * 1000);
  }

  if (root.classList.contains('js')) {
    var pendentes = items.slice();
    var agendado = false;
    var verificar = function () {
      agendado = false;
      var limite = window.innerHeight * 0.9;
      var novos = [];
      pendentes = pendentes.filter(function (el) {
        // Entra quando o topo chega a 90% da tela (ou se já ficou para trás, ex.: link para #agendar)
        // Na primeira parte (.hero / .svc-hero), anima tudo na entrada mesmo quando empilhado no mobile
        var r = el.getBoundingClientRect();
        if (r.top < limite || el.closest('.hero, .svc-hero')) { novos.push({ el: el, r: r }); return false; }
        return true;
      });
      // Ordem de leitura: de cima para baixo, da esquerda para a direita
      novos.sort(function (a, b) {
        return (Math.round(a.r.top / 40) - Math.round(b.r.top / 40)) || (a.r.left - b.r.left);
      });
      novos.forEach(function (n, i) {
        var visivel = n.r.bottom > 0;
        mostrar(n.el, visivel ? Math.min(i * 0.12, 0.72) : 0);
      });
      if (!pendentes.length) {
        window.removeEventListener('scroll', pedir);
        window.removeEventListener('resize', pedir);
      }
    };
    var pedir = function () {
      if (!agendado) { agendado = true; requestAnimationFrame(verificar); }
    };
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    verificar();
  }

  // Ano no rodapé
  var y = document.getElementById('ano');
  if (y) y.textContent = new Date().getFullYear();
})();
