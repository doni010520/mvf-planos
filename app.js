(function () {
  'use strict';
  var P = window.MVF;
  var GUARDA = 'mvf-plano-v2';
  var reduzMov = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function reais(v) { return 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function lista(n) { return n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1] : (n[0] || ''); }

  /* Ícones (traço simples, 24x24). */
  var ICONES = {
    fibra: '<path d="M4 20c4-8 12-8 16-16"/><path d="M4 14c3-4 7-5 10-5"/><circle cx="20" cy="4" r="1.6"/><circle cx="14" cy="9" r="1.6"/>',
    ferramenta: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    wifi: '<path d="M2 8.8a15 15 0 0 1 20 0"/><path d="M5 12.5a10 10 0 0 1 14 0"/><path d="M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
    tv: '<rect x="2" y="6" width="20" height="13" rx="2"/><path d="m8 2 4 4 4-4"/><path d="m10 10.5 4 2.5-4 2.5z"/>',
    gas: '<path d="M8 3h8v3H8z"/><path d="M6 8a3 3 0 0 1 3-2h6a3 3 0 0 1 3 2v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M12 11c1.5 1.6 2 2.6 2 3.6a2 2 0 0 1-4 0c0-1 .5-2 2-3.6z"/>',
    livro: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M10 7h6"/><path d="M10 11h6"/>',
    presente: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    saude: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/><path d="M12 9v6M9 12h6"/>',
    seta: '<path d="M13 5v6h6"/><path d="M11 19H5v-6"/><path d="M19 11a7 7 0 0 0-12-4M5 13a7 7 0 0 0 12 4"/>',
    zap: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.6-.2z"/>'
  };
  function icone(nome, cls) { return '<span class="ic' + (cls ? ' ' + cls : '') + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONES[nome] || '') + '</svg></span>'; }
  function pintaIcones(raiz) { $$('[data-ic]', raiz).forEach(function (el) { el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONES[el.dataset.ic] || '') + '</svg>'; }); }

  var estado = { etapa: 1, regiao: null, lugar: null, mega: null, itens: [] };

  function salva() { try { sessionStorage.setItem(GUARDA, JSON.stringify(estado)); } catch (e) {} }
  function recupera() {
    try {
      var e = JSON.parse(sessionStorage.getItem(GUARDA) || 'null');
      if (!e || !P.porId(P.REGIOES, e.regiao)) return;
      estado.regiao = e.regiao;
      estado.lugar = e.lugar || null;
      estado.mega = P.plano(e.regiao, e.mega) ? e.mega : null;
      estado.itens = (e.itens || []).filter(function (id) { return P.porId(P.ADICIONAIS, id); });
      estado.etapa = Math.min(e.etapa || 1, estado.mega ? 4 : 2);
    } catch (x) {}
  }

  function podeIr(n) {
    if (n <= 1) return true;
    if (n === 2) return !!estado.regiao;
    return !!(estado.regiao && estado.mega);
  }

  function ir(n, foco) {
    if (!podeIr(n)) return;
    estado.etapa = n;
    $$('.painel').forEach(function (p) { p.hidden = Number(p.dataset.etapa) !== n; });
    if (n === 2) desenhaMegas();
    if (n === 3) desenhaAdicionais();
    if (n === 4) desenhaResultado();
    atualizaEtapas();
    salva();
    if (foco !== false) {
      $('.caixa').scrollIntoView({ behavior: reduzMov ? 'auto' : 'smooth', block: 'start' });
      var h = $('h2', $('.painel[data-etapa="' + n + '"]'));
      h.setAttribute('tabindex', '-1');
      h.focus({ preventScroll: true });
    }
  }

  function atualizaEtapas() {
    $('#barra').style.width = (estado.etapa * 25) + '%';
    $$('#etapas button').forEach(function (b) {
      var n = Number(b.dataset.ir);
      b.disabled = !podeIr(n);
      b.classList.toggle('feita', n < estado.etapa);
      if (n === estado.etapa) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }
  $$('[data-ir]').forEach(function (b) { b.addEventListener('click', function () { ir(Number(b.dataset.ir)); }); });

  /* 1. Cidade */
  function desenhaRegioes() {
    var html = '';
    P.REGIOES.forEach(function (r) {
      r.lugares.forEach(function (l) {
        html += '<button type="button" class="cid" data-regiao="' + r.id + '" data-lugar="' + esc(l) + '" aria-pressed="' + (l === estado.lugar) + '">' +
          '<strong>' + esc(l) + '</strong>' + (r.detalhe ? '<small>' + esc(r.detalhe) + '</small>' : '') + '</button>';
      });
    });
    $('#regioes').innerHTML = html;
    $$('#regioes .cid').forEach(function (b) {
      b.addEventListener('click', function () {
        if (estado.regiao !== b.dataset.regiao) estado.mega = null;
        estado.regiao = b.dataset.regiao;
        estado.lugar = b.dataset.lugar;
        $$('#regioes .cid').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        salva();
        setTimeout(function () { ir(2); }, reduzMov ? 0 : 200);
      });
    });
  }

  /* 2. Velocidade */
  function desenhaMegas() {
    var r = P.porId(P.REGIOES, estado.regiao);
    $('#tag-lugar').textContent = '📍 ' + estado.lugar + (r.aviso ? ' · ' + r.aviso : '');
    $('#megas').innerHTML = r.planos.map(function (p) {
      return '<button type="button" class="mega" data-mega="' + p.mega + '" aria-pressed="' + (p.mega === estado.mega) + '">' +
        '<b>' + p.mega + '</b><small>MEGA</small></button>';
    }).join('');
    $$('#megas .mega').forEach(function (b) {
      b.addEventListener('click', function () {
        estado.mega = Number(b.dataset.mega);
        $$('#megas .mega').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $('#ir-adicionais').disabled = false;
        desenhaVem();
        atualizaEtapas();
        salva();
      });
    });
    $('#ir-adicionais').disabled = !estado.mega;
    desenhaVem();
  }
  function desenhaVem() {
    var box = $('#vem');
    var p = estado.mega && P.plano(estado.regiao, estado.mega);
    if (!p) { box.hidden = true; return; }
    var itens = p.inclui.map(function (id) {
      var b = P.BENEFICIOS[id];
      return '<li>' + icone(b.icone) + '<span>' + esc(b.nome) + (b.desc ? '<small>' + esc(b.desc) + '</small>' : '') + '</span></li>';
    }).join('');
    box.innerHTML = '<p>Com ' + p.mega + ' Mega você leva:</p><ul>' + itens + '</ul>';
    box.hidden = false;
    box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
  }
  $('#ir-adicionais').addEventListener('click', function () { ir(3); });

  /* 3. Adicionais */
  function desenhaAdicionais() {
    $('#adicionais').innerHTML = P.ADICIONAIS.map(function (a) {
      var on = estado.itens.indexOf(a.id) !== -1;
      return '<label class="ad' + (on ? ' marcada' : '') + '">' +
        '<input type="checkbox" value="' + a.id + '"' + (on ? ' checked' : '') + '>' + icone(a.icone) +
        '<span class="txt"><strong>' + esc(a.nome) + '</strong><span>' + esc(a.desc) + '</span>' +
        '<em class="preco">+ ' + reais(a.preco) + ' por mês</em></span>' +
        '<span class="check" aria-hidden="true">✓</span></label>';
    }).join('');
    $$('#adicionais input').forEach(function (i) {
      i.addEventListener('change', function () {
        estado.itens = estado.itens.filter(function (x) { return x !== i.value; });
        if (i.checked) estado.itens.push(i.value);
        i.closest('.ad').classList.toggle('marcada', i.checked);
        salva();
      });
    });
  }
  $('#simular').addEventListener('click', function () { ir(4); });

  /* 4. Resultado */
  function montaValor(v) {
    var partes = v.toFixed(2).split('.');
    return '<span class="rs">R$</span><span class="int">' + partes[0] + '</span>' +
      '<span class="cents"><b>,' + partes[1] + '</b><small>/mês</small></span>';
  }
  function contaAte(el, alvo) {
    if (reduzMov) { el.innerHTML = montaValor(alvo); return; }
    var ini = null, dur = 900;
    function passo(t) {
      if (!ini) ini = t;
      var k = Math.min(1, (t - ini) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      el.innerHTML = montaValor(k < 1 ? Math.floor(alvo * e) : alvo);
      if (k < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  function desenhaResultado() {
    var r = P.calcular({ regiao: estado.regiao, mega: estado.mega, itens: estado.itens });
    var ads = r.itens.map(function (id) { return P.porId(P.ADICIONAIS, id); });
    var nomesAds = ads.map(function (a) { return a.nome; });

    var presentes = r.plano.inclui.map(function (id, i) {
      var b = P.BENEFICIOS[id];
      return '<li style="--i:' + i + '">' + icone(b.icone) + '<span>' + esc(b.nome) + (b.desc ? '<small>' + esc(b.desc) + '</small>' : '') + '</span><span class="pill">Incluso</span></li>';
    }).join('');

    var resumo = '<li><span>Internet ' + r.plano.mega + ' Mega</span><b>' + reais(r.plano.preco) + '</b></li>' +
      ads.map(function (a) { return '<li><span>' + esc(a.nome) + '</span><b>+ ' + reais(a.preco) + '</b></li>'; }).join('') +
      '<li><span>Upload (envio)</span><b>' + r.upload + ' Mega</b></li>' +
      (r.plano.inclui.indexOf('instalacao') !== -1 ? '<li><span>Instalação</span><span class="gratis">Grátis</span></li>' : '') +
      '<li class="total"><span>Total por mês</span><b>' + reais(r.total) + '</b></li>';

    var texto = 'Olá! Montei meu plano no site e quero contratar:\n' +
      '• Internet ' + r.plano.mega + ' Mega (' + reais(r.plano.preco) + ')\n' +
      (nomesAds.length ? '• ' + nomesAds.join('\n• ') + '\n' : '') +
      '• Total: ' + reais(r.total) + ' por mês\n' +
      '• Moro em: ' + estado.lugar;
    var link = 'https://wa.me/' + P.VENDAS.fone + '?text=' + encodeURIComponent(texto);

    $('#resultado').innerHTML =
      '<div class="preco-box"><p class="rot">Seu plano de <b>' + r.plano.mega + ' MEGA</b> em ' + esc(estado.lugar) + '</p>' +
        '<div class="valor" id="valor"></div>' +
        (nomesAds.length ? '<p class="itens">com ' + esc(lista(nomesAds)) + '</p>' : '') + '</div>' +
      (presentes ? '<div class="ganhou"><h3>Já vem no seu plano</h3><p>Tudo isso entra sem você pagar nada a mais.</p></div><ul class="presentes">' + presentes + '</ul>' : '') +
      '<ul class="resumo">' + resumo + '</ul>' +
      '<div class="acoes-res"><button type="button" class="bt-sec" id="alterar">Alterar escolhas</button><button type="button" class="bt-sec" id="recomecar">Começar de novo</button></div>' +
      '<div class="final"><a class="bt-zap" href="' + link + '" target="_blank" rel="noopener">' + icone('zap') + 'Contratar pelo WhatsApp</a></div>' +
      '<p class="obs">Você fala com a central de vendas da MVF NET, com o seu plano já escrito na mensagem.</p>';

    contaAte($('#valor'), r.total);
    $('#alterar').addEventListener('click', function () { ir(2); });
    $('#recomecar').addEventListener('click', function () {
      estado = { etapa: 1, regiao: null, lugar: null, mega: null, itens: [] };
      desenhaRegioes(); ir(1);
    });
  }

  /* Início */
  var zap = 'https://wa.me/' + P.VENDAS.fone;
  $('#topo-zap').href = zap;
  $('#ctt-zap').href = zap;
  $('#ctt-fone').textContent = P.VENDAS.foneTxt;
  pintaIcones(document);

  recupera();
  desenhaRegioes();
  ir(estado.etapa, false);
})();
