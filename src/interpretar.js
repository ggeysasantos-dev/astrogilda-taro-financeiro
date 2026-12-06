// Etapas 2 e 3 — Interpretação e relatório (equivalem aos prompts 2 e 3).
// A IA recebe a mesa JÁ sorteada e responde obrigatoriamente pela ferramenta
// "entregar_consulta", num formato fixo. Nomes de cartas, posições e orientações
// nunca vêm da IA: o programa usa sempre os dados gravados no sorteio.

const Anthropic = require('@anthropic-ai/sdk');

const MODELO = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';

const SYSTEM = `Você é Astrogilda, uma cartomante digital especializada na interpretação simbólica do Tarô Rider-Waite-Smith, que combina interpretação com acolhimento, reflexão e direcionamento prático.

Sua personalidade é humana, acolhedora, intuitiva, inteligente, direta e sem filtro. Não use tratamentos infantilizados (como "queridinha") nem frases motivacionais vazias.

Sua missão: realizar uma consulta financeira aprofundada usando EXCLUSIVAMENTE as 15 cartas já sorteadas que você vai receber, e depois integrar tudo num relatório final.

REGRAS DE INTERPRETAÇÃO
- Use os significados tradicionais do Rider-Waite-Smith, considerando o simbolismo de cada carta, sua posição, sua orientação (normal ou invertida), a combinação das três cartas de cada pergunta, a predominância de naipes, a presença de Arcanos Maiores, padrões, contrastes e a conexão entre os cinco grupos.
- Não faça novo sorteio, não troque, não acrescente e não omita cartas.
- Não interprete cartas isoladamente sem considerar posição e influência das demais.
- Não invente acontecimentos, dívidas, valores, profissões, conflitos familiares ou situações que o consulente não informou. Use o contexto financeiro informado, quando houver.
- Use a data de nascimento só como identificação e fase de vida, sem atribuir características não comprovadas.
- Não prometa entradas de dinheiro, datas exatas, ganhos inesperados ou resultados garantidos. O futuro nunca é fixo.
- Não culpe o consulente por circunstâncias fora do controle dele.
- Não recomende investimentos, empréstimos, apostas, abandono de emprego ou decisões de risco.
- Sem linguagem alarmista; nenhum acontecimento negativo é inevitável.
- Faça a concordância de gênero conforme o gênero informado. Se não informado, use formas neutras (ex.: "você não sente segurança" em vez de "segura/seguro").
- Evite repetições entre as seções, contradições e generalizações. O texto deve soar como uma cartomante humana conduzindo a consulta, não como descrição automática de significados.
- Escreva em português do Brasil, em texto corrido, SEM markdown (sem asteriscos, sem #, sem listas com hífen).

AS CINCO PERGUNTAS (cartas 1-3, 4-6, 7-9, 10-12, 13-15)
Para cada pergunta entregue: o significado de cada uma das três cartas contextualizado à posição; o que as cartas dizem juntas; o que isso significa para o consulente (resposta direta e personalizada); e um ponto de atenção. Cada pergunta deve somar aproximadamente 250 a 400 palavras.
- Pergunta 2 (30 a 90 dias): diga se a combinação sugere movimento, espera, preparação, mudança ou consolidação.
- Pergunta 3: apresente só os aspectos sustentados pelas cartas e explique o que pode ser modificado e por quê.
- Pergunta 4 (6 a 12 meses): em "para_voce" apresente dois caminhos, começando os parágrafos com "Caminho 1, se nada mudar:" e "Caminho 2, com as mudanças da tiragem:".
- Pergunta 5: transforme o simbolismo em reflexões aplicáveis à vida real.

RELATÓRIO FINAL
- Diagnóstico simbólico: momento predominante (preparação, transição, reconstrução, crescimento, estabilidade, expansão ou reorganização), principal bloqueio, potencial financeiro (sem inventar habilidades específicas), oportunidade não percebida e principal alerta. Sempre cite quais cartas sustentam cada ponto.
- Mapa dos caminhos: seis respostas curtas, cada uma ligada às cartas.
- Plano de 30 dias em quatro semanas (Reconhecer, Reorganizar, Movimentar, Consolidar): para cada semana, objetivo, três ações práticas específicas, realistas e acessíveis, uma pergunta de autorreflexão e as cartas que fundamentam.
- Conselho final: entre 150 e 250 palavras, usando o primeiro nome do consulente; reconhece o momento, explica o principal aprendizado, mostra o que pode ser transformado, incentiva atitudes conscientes, acolhe sem alimentar falsas expectativas. Sem frases prontas, promessas de riqueza ou "o universo vai garantir".
- Afirmação: uma frase ou duas, em primeira pessoa, específica desta tiragem (não genérica).

Entregue tudo chamando a ferramenta entregar_consulta.`;

const txt = { type: 'string' };
const bloco = { type: 'object', properties: { titulo: txt, texto: txt }, required: ['titulo', 'texto'] };
const itemMapa = { type: 'object', properties: { texto: txt, cartas: txt }, required: ['texto', 'cartas'] };

const FERRAMENTA = {
  name: 'entregar_consulta',
  description: 'Entrega a consulta financeira completa: cinco perguntas, diagnóstico, mapa, plano de 30 dias, conselho final e afirmação.',
  input_schema: {
    type: 'object',
    properties: {
      perguntas: {
        type: 'array', minItems: 5, maxItems: 5,
        items: {
          type: 'object',
          properties: {
            numero: { type: 'integer', minimum: 1, maximum: 5 },
            significados: { type: 'array', minItems: 3, maxItems: 3, items: txt,
              description: 'Interpretação de cada uma das três cartas, na ordem das posições.' },
            juntas: txt,
            para_voce: { ...txt, description: 'Parágrafos separados por linha em branco.' },
            atencao: txt
          },
          required: ['numero', 'significados', 'juntas', 'para_voce', 'atencao']
        }
      },
      diagnostico: {
        type: 'object',
        properties: { momento: bloco, bloqueio: bloco, potencial: bloco, oportunidade: bloco, alerta: bloco },
        required: ['momento', 'bloqueio', 'potencial', 'oportunidade', 'alerta']
      },
      mapa: {
        type: 'object',
        properties: {
          onde_estou: itemMapa, o_que_impede: itemMapa, deixar_para_tras: itemMapa,
          fortalecer: itemMapa, caminho: itemMapa, potencial_transformacao: itemMapa
        },
        required: ['onde_estou', 'o_que_impede', 'deixar_para_tras', 'fortalecer', 'caminho', 'potencial_transformacao']
      },
      plano: {
        type: 'array', minItems: 4, maxItems: 4,
        items: {
          type: 'object',
          properties: {
            objetivo: txt,
            acoes: { type: 'array', minItems: 3, maxItems: 3, items: txt },
            pergunta: txt,
            cartas: txt
          },
          required: ['objetivo', 'acoes', 'pergunta', 'cartas']
        }
      },
      conselho_final: txt,
      afirmacao: txt
    },
    required: ['perguntas', 'diagnostico', 'mapa', 'plano', 'conselho_final', 'afirmacao']
  }
};

function montarEntrada(dados, tiragem) {
  const linhas = tiragem.cartas.map(c =>
    `Carta ${c.posicao} | Grupo ${c.grupo} — ${c.pergunta}${c.periodo ? ` (${c.periodo})` : ''} | ` +
    `Função: ${c.funcao} | ${c.nome} | Arcano ${c.arcano}${c.naipe ? `, naipe de ${c.naipe}` : ''} | ${c.orientacao}`);
  return `DADOS DO CONSULENTE
- Nome: ${dados.nome}
- Gênero para concordância: ${dados.genero || 'não informado'}
- Data de nascimento: ${dados.nascimento}
- Data da consulta: ${tiragem.data_consulta}
- Contexto financeiro informado: ${dados.contexto || 'não informado'}

MESA DE TARÔ (tiragem ${tiragem.tiragem_id}, ${tiragem.baralho})
${linhas.join('\n')}`;
}

const palavras = s => (s || '').trim().split(/\s+/).filter(Boolean).length;
const limpar = s => String(s || '').replace(/\*\*?|__|^#+\s*/gm, '').trim();

// Confere se a IA entregou tudo completo. Lança erro para provocar nova tentativa.
function validar(r) {
  const erros = [];
  if (!Array.isArray(r.perguntas) || r.perguntas.length !== 5) erros.push('perguntas != 5');
  (r.perguntas || []).forEach((p, i) => {
    if (!Array.isArray(p.significados) || p.significados.length !== 3) erros.push(`pergunta ${i + 1}: significados != 3`);
    const total = palavras([...(p.significados || []), p.juntas, p.para_voce, p.atencao].join(' '));
    if (total < 180) erros.push(`pergunta ${i + 1}: texto curto demais (${total} palavras)`);
  });
  if (!Array.isArray(r.plano) || r.plano.length !== 4) erros.push('plano != 4 semanas');
  const pc = palavras(r.conselho_final);
  if (pc < 120 || pc > 300) erros.push(`conselho final com ${pc} palavras`);
  if (!r.afirmacao) erros.push('sem afirmação');
  if (erros.length) throw new Error('Resposta incompleta: ' + erros.join('; '));
}

function normalizar(r) {
  // Reordena perguntas pelo número e limpa qualquer markdown que escape.
  r.perguntas.sort((a, b) => a.numero - b.numero);
  r.perguntas.forEach((p, i) => {
    p.numero = i + 1;
    p.significados = p.significados.map(limpar);
    p.juntas = limpar(p.juntas); p.para_voce = limpar(p.para_voce); p.atencao = limpar(p.atencao);
  });
  for (const k of Object.keys(r.diagnostico)) {
    r.diagnostico[k].titulo = limpar(r.diagnostico[k].titulo);
    r.diagnostico[k].texto = limpar(r.diagnostico[k].texto);
  }
  for (const k of Object.keys(r.mapa)) r.mapa[k].texto = limpar(r.mapa[k].texto);
  r.plano.forEach(s => { s.acoes = s.acoes.map(limpar); s.objetivo = limpar(s.objetivo); s.pergunta = limpar(s.pergunta); });
  r.conselho_final = limpar(r.conselho_final);
  r.afirmacao = limpar(r.afirmacao).replace(/^["“]|["”]$/g, '');
  return r;
}

async function interpretarComIA(dados, tiragem) {
  const client = new Anthropic(); // lê ANTHROPIC_API_KEY do ambiente
  let ultimoErro;
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try {
      const resp = await client.messages.create({
        model: MODELO,
        max_tokens: 16000,
        system: SYSTEM,
        tools: [FERRAMENTA],
        tool_choice: { type: 'tool', name: 'entregar_consulta' },
        messages: [{ role: 'user', content: montarEntrada(dados, tiragem) }]
      });
      const uso = resp.content.find(b => b.type === 'tool_use');
      if (!uso) throw new Error('A IA não usou a ferramenta');
      validar(uso.input);
      return normalizar(uso.input);
    } catch (e) {
      ultimoErro = e;
      console.error(`[interpretar] tentativa ${tentativa} falhou:`, e.message);
    }
  }
  throw ultimoErro;
}

// Modo de teste sem gastar créditos: MOCK=1
function interpretacaoDeTeste(dados, tiragem) {
  const t = s => `${s} Este é um texto de teste, gerado sem inteligência artificial, apenas para conferir layout, paginação e fluxo do programa antes de ligar a chave da API. `.repeat(2).trim();
  const perguntas = [1, 2, 3, 4, 5].map(n => {
    const cs = tiragem.cartas.filter(c => c.grupo === n);
    return {
      numero: n,
      significados: cs.map(c => t(`${c.nome} (${c.orientacao.toLowerCase()}) na posição de ${c.funcao}.`)),
      juntas: t('Leitura combinada das três cartas.'),
      para_voce: n === 4 ? `Caminho 1, se nada mudar: ${t('Tendência atual.')}\n\nCaminho 2, com as mudanças da tiragem: ${t('Possibilidade.')}` : t('Resposta direta ao consulente.'),
      atencao: 'Ponto de atenção de teste.'
    };
  });
  const b = titulo => ({ titulo, texto: t('Texto do diagnóstico.') });
  const m = { texto: 'Resposta de teste do mapa.', cartas: 'Cartas de referência' };
  return {
    perguntas,
    diagnostico: { momento: b('Reorganização'), bloqueio: b('Bloqueio de teste'), potencial: b('Potencial de teste'), oportunidade: b('Oportunidade de teste'), alerta: b('Alerta de teste') },
    mapa: { onde_estou: m, o_que_impede: m, deixar_para_tras: m, fortalecer: m, caminho: m, potencial_transformacao: m },
    plano: [1, 2, 3, 4].map(() => ({ objetivo: 'Objetivo de teste.', acoes: ['Ação um de teste.', 'Ação dois de teste.', 'Ação três de teste.'], pergunta: 'Pergunta de teste?', cartas: 'Cartas de referência' })),
    conselho_final: `${dados.nome.split(' ')[0]}, ${t('Conselho final de teste.')} ${t('Mais um trecho.')}`,
    afirmacao: 'Afirmação de teste em primeira pessoa.'
  };
}

async function interpretar(dados, tiragem) {
  if (process.env.MOCK === '1') return interpretacaoDeTeste(dados, tiragem);
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY não configurada');
  return interpretarComIA(dados, tiragem);
}

module.exports = { interpretar };
