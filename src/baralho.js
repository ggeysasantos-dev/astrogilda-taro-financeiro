// Etapa 1 — Sorteio da mesa (equivale ao prompt 1).
// O sorteio é feito AQUI, pelo código, com o gerador criptográfico do Node.
// A IA nunca escolhe cartas: ela só recebe o resultado já gravado.

const crypto = require('crypto');

const MAIORES = [
  'O Louco', 'O Mago', 'A Sacerdotisa', 'A Imperatriz', 'O Imperador', 'O Hierofante',
  'Os Enamorados', 'O Carro', 'A Força', 'O Eremita', 'A Roda da Fortuna', 'A Justiça',
  'O Enforcado', 'A Morte', 'A Temperança', 'O Diabo', 'A Torre', 'A Estrela', 'A Lua',
  'O Sol', 'O Julgamento', 'O Mundo'
];
const ROMANOS = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII',
  'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
const VALORES = ['Ás', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez',
  'Valete', 'Cavaleiro', 'Rainha', 'Rei'];
const NAIPES = ['Copas', 'Espadas', 'Paus', 'Ouros'];

const GRUPOS = [
  {
    grupo: 1, pergunta: 'Qual é a minha situação financeira atual?', periodo: null,
    titulo_pagina: 'Sua situação financeira atual',
    funcoes: ['realidade financeira atual',
      'fatores ocultos ou pouco percebidos que influenciam essa realidade',
      'relação emocional e comportamental com o dinheiro']
  },
  {
    grupo: 2, pergunta: 'Existe possibilidade de melhora financeira a curto prazo?', periodo: 'próximos 30 a 90 dias',
    titulo_pagina: 'Possibilidade de melhora a curto prazo',
    funcoes: ['tendência financeira a curto prazo', 'oportunidades que podem surgir',
      'condições necessárias para aproveitar essas oportunidades']
  },
  {
    grupo: 3, pergunta: 'O que tenho feito de errado na minha vida financeira?', periodo: null,
    titulo_pagina: 'Erros e bloqueios financeiros',
    funcoes: ['comportamento que pode prejudicar o crescimento financeiro',
      'padrão emocional, crença limitante ou bloqueio', 'atitude que precisa ser modificada']
  },
  {
    grupo: 4, pergunta: 'Como será minha vida financeira a longo prazo?', periodo: 'próximos 6 a 12 meses',
    titulo_pagina: 'Seu financeiro a longo prazo',
    funcoes: ['tendência financeira a longo prazo', 'desafios para alcançar estabilidade',
      'potencial de crescimento, estabilidade e prosperidade']
  },
  {
    grupo: 5, pergunta: 'Qual é o conselho do Tarô para melhorar meu financeiro?', periodo: null,
    titulo_pagina: 'Conselho financeiro do Tarô',
    funcoes: ['o que precisa ser abandonado', 'o que precisa ser desenvolvido',
      'direção que deve ser considerada']
  }
];

// Nome de arquivo da imagem da carta: "a-roda-da-fortuna.jpg", "dez-de-copas.jpg" etc.
function slug(nome) {
  return nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function montarBaralho() {
  const baralho = MAIORES.map((nome, i) => ({
    nome, arcano: 'Maior', naipe: null, numero: i, romano: ROMANOS[i]
  }));
  for (const naipe of NAIPES) {
    for (const valor of VALORES) {
      baralho.push({ nome: `${valor} de ${naipe}`, arcano: 'Menor', naipe, numero: null, romano: null });
    }
  }
  baralho.forEach(c => { c.imagem = slug(c.nome); });
  if (baralho.length !== 78) throw new Error('Baralho incompleto');
  return baralho;
}

function agoraSaoPaulo() {
  const p = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  }).formatToParts(new Date()).reduce((o, x) => (o[x.type] = x.value, o), {});
  return {
    data: `${p.day}/${p.month}/${p.year}`,
    carimbo: `${p.year}${p.month}${p.day}-${p.hour}${p.minute}${p.second}`
  };
}

// Sorteio sem reposição: embaralhamento Fisher-Yates parcial com crypto.randomInt.
function sortearMesa() {
  const baralho = montarBaralho();
  for (let i = 0; i < 15; i++) {
    const j = crypto.randomInt(i, baralho.length);
    [baralho[i], baralho[j]] = [baralho[j], baralho[i]];
  }
  const cartas = baralho.slice(0, 15).map((c, k) => {
    const g = GRUPOS[Math.floor(k / 3)];
    return {
      ...c,
      posicao: k + 1,
      grupo: g.grupo,
      pergunta: g.pergunta,
      periodo: g.periodo,
      funcao: g.funcoes[k % 3],
      orientacao: crypto.randomInt(2) === 1 ? 'Invertida' : 'Normal'
    };
  });
  const agora = agoraSaoPaulo();
  return {
    tiragem_id: `AST-FIN-${agora.carimbo}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    data_consulta: agora.data,
    baralho: 'Rider-Waite-Smith (78 cartas)',
    metodo: 'Sorteio sem reposição por embaralhamento Fisher-Yates com crypto.randomInt ' +
      '(gerador criptográfico do servidor), executado pelo programa e fora da inteligência artificial. ' +
      'Orientação normal/invertida sorteada de forma independente para cada carta.',
    cartas
  };
}

module.exports = { sortearMesa, montarBaralho, GRUPOS, slug };
