/* Planos da MVF NET por localidade.
   Para mudar preço, velocidade ou o que vem incluso, edite só este arquivo.
   Fonte: base de conhecimento do Atendente MVF NET (MVF Chat), 16/12/2026. */
(function (raiz) {
  'use strict';

  // Central de vendas / instalação (recebe o pedido montado no simulador).
  var VENDAS = { fone: '5573982481156', foneTxt: '(73) 9 8248-1156' };

  // Benefícios que podem vir no plano. icone = nome do desenho em app.js.
  var BENEFICIOS = {
    fibra: { nome: '100% fibra óptica', icone: 'fibra' },
    instalacao: { nome: 'Instalação sem taxa', icone: 'ferramenta' },
    wifi: { nome: 'Wi-Fi grátis', icone: 'wifi' },
    tv: { nome: 'App MVF TV', desc: '+290 canais', icone: 'tv' },
    gas: { nome: '12% off no gás', desc: 'botijão Ultragaz', icone: 'gas' },
    livros: { nome: 'Digilivro e Audiolivros', icone: 'livro' },
    brinde: { nome: 'Brinde exclusivo', icone: 'presente' }
  };

  // Regiões atendidas. Cada uma tem a sua tabela de planos.
  var REGIOES = [
    {
      id: 'cidade',
      lugares: ['Iguaí', 'Ibicuí', 'Nova Canaã'],
      planos: [
        { mega: 200, preco: 59.99, inclui: ['fibra', 'instalacao', 'wifi', 'tv', 'gas', 'livros'] },
        { mega: 400, preco: 69.99, inclui: ['fibra', 'instalacao', 'wifi', 'tv', 'gas', 'livros'] },
        { mega: 700, preco: 99.99, inclui: ['fibra', 'instalacao', 'wifi', 'tv', 'gas', 'livros'] }
      ]
    },
    {
      id: 'distritos',
      detalhe: 'Distrito de Iguaí',
      lugares: ['Ibiporanga', 'Iguaibi', 'Altamira', 'Palmeirinha'],
      planos: [
        { mega: 50, preco: 49.90, inclui: ['tv', 'livros'] },
        { mega: 100, preco: 69.90, inclui: ['tv', 'gas', 'livros'] },
        { mega: 200, preco: 99.90, inclui: ['tv', 'gas', 'brinde', 'livros'] }
      ]
    },
    {
      id: 'firmino',
      detalhe: 'Só zona urbana',
      lugares: ['Firmino Alves', 'Rio do Meio'],
      aviso: 'Atendimento só na zona urbana.',
      planos: [
        { mega: 200, preco: 59.99, inclui: ['gas', 'livros'] },
        { mega: 400, preco: 69.99, inclui: ['tv', 'gas', 'livros'] },
        { mega: 800, preco: 99.99, inclui: ['tv', 'gas', 'livros'] }
      ]
    }
  ];

  // Serviços que o cliente pode somar ao plano.
  var ADICIONAIS = [
    {
      id: 'telessaude',
      nome: 'Telessaúde MVF',
      desc: 'Médico, nutricionista, personal e veterinário pelo celular, no app MediQuo. Vale pro titular e os filhos até 17 anos.',
      preco: 15,
      icone: 'saude'
    }
  ];

  function porId(lista, id) {
    for (var i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i];
    return null;
  }

  function plano(regiaoId, mega) {
    var r = porId(REGIOES, regiaoId);
    if (!r) return null;
    for (var i = 0; i < r.planos.length; i++) if (r.planos[i].mega === mega) return r.planos[i];
    return null;
  }

  // escolha = { regiao: 'cidade', mega: 400, itens: ['telessaude'] }
  function calcular(escolha) {
    var p = plano(escolha.regiao, escolha.mega);
    if (!p) throw new Error('Plano inválido');
    var itens = (escolha.itens || []).filter(function (id) { return porId(ADICIONAIS, id); });
    var total = p.preco;
    itens.forEach(function (id) { total += porId(ADICIONAIS, id).preco; });
    return { total: Math.round(total * 100) / 100, plano: p, upload: Math.round(p.mega / 10), itens: itens };
  }

  raiz.MVF = {
    VENDAS: VENDAS, BENEFICIOS: BENEFICIOS, REGIOES: REGIOES, ADICIONAIS: ADICIONAIS,
    porId: porId, plano: plano, calcular: calcular
  };
})(typeof window !== 'undefined' ? window : globalThis);
