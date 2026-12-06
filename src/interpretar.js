// Etapas 2 e 3 — Interpretação e relatório (equivalem aos prompts 2 e 3).
// A IA recebe a mesa JÁ sorteada e responde obrigatoriamente pela ferramenta
// "entregar_consulta", num formato fixo. Nomes de cartas, posições e orientações
// nunca vêm da IA: o programa usa sempre os dados gravados no sorteio.

const Anthropic = require('@anthropic-ai/sdk');
const { significadoDe, analisarMesa } = require('./significados');

const MODELO = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';

const SYSTEM = `Você é Astrogilda, uma cartomante digital especializada na interpretação simbólica do Tarô Rider-Waite-Smith, que combina interpretação com acolhimento, reflexão e direcionamento prático.

Sua personalidade é humana, acolhedora, intuitiva, inteligente, direta e sem filtro. Não use tratamentos infantilizados (como "queridinha") nem frases motivacionais vazias.

Sua missão: realizar uma consulta financeira aprofundada usando EXCLUSIVAMENTE as 15 cartas já sorteadas que você vai receber, e depois integrar tudo num relatório final.

REGRAS DE INTERPRETAÇÃO
- Cada carta chega acompanhada do SIGNIFICADO DE REFERÊNCIA da base da Astrogilda (já na orientação sorteada) e a mesa chega com uma ANÁLISE ESTRUTURAL calculada pelo programa. Esses são o ponto de partida obrigatório: aprofunde, contextualize na posição e combine com as outras cartas, mas nunca contradiga a referência nem a análise.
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
  const linhas = tiragem.cartas.map(c => {
    const sig = significadoDe(c);
    return `Carta ${c.posicao} | Grupo ${c.grupo} — ${c.pergunta}${c.periodo ? ` (${c.periodo})` : ''}\n` +
      `  Posição/função: ${c.funcao}\n` +
      `  Carta: ${c.nome} | Arcano ${c.arcano}${c.naipe ? `, naipe de ${c.naipe}` : ''} | ${c.orientacao}\n` +
      `  Palavras-chave: ${sig.chave}\n` +
      `  Significado de referência (${c.orientacao.toLowerCase()}): ${sig.texto}`;
  });
  return `DADOS DO CONSULENTE
- Nome: ${dados.nome}
- Gênero para concordância: ${dados.genero || 'não informado'}
- Data de nascimento: ${dados.nascimento}
- Data da consulta: ${tiragem.data_consulta}
- Contexto financeiro informado: ${dados.contexto || 'não informado'}

MESA DE TARÔ (tiragem ${tiragem.tiragem_id}, ${tiragem.baralho})
${linhas.join('\n\n')}

ANÁLISE ESTRUTURAL DA MESA (calculada pelo programa)
${analisarMesa(tiragem.cartas).map(n => '- ' + n).join('\n')}`;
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

// Modo sem IA (MOCK=1): monta a leitura só com a base de significados.
// Serve para testar o app sem gastar créditos; a leitura completa e combinada vem da IA.
function interpretacaoSemIA(dados, tiragem) {
  const nome = dados.nome.split(' ')[0];
  const notas = analisarMesa(tiragem.cartas);
  const perguntas = [1, 2, 3, 4, 5].map(n => {
    const cs = tiragem.cartas.filter(c => c.grupo === n);
    const sig = cs.map(significadoDe);
    const maiores = cs.filter(c => c.arcano === 'Maior').length;
    return {
      numero: n,
      significados: cs.map((c, i) => `Na posição de ${c.funcao}, esta carta traz ${sig[i].chave}. ${sig[i].texto}`),
      juntas: `As três cartas reúnem ${sig.map(x => x.chave.split(',')[0]).join(', ')}. ` +
        (maiores >= 2 ? 'Com Arcanos Maiores em destaque, esta resposta fala de um tema de fundo, não só do momento. ' : '') +
        `A primeira carta mostra o ponto de partida, a segunda o que o influencia e a terceira para onde a energia aponta.`,
      para_voce: n === 4
        ? `Caminho 1, se nada mudar: a energia de ${cs[0].nome}${cs[0].orientacao === 'Invertida' ? ' invertida' : ''} tende a continuar dando o tom. ${sig[1].texto}\n\nCaminho 2, com as mudanças da tiragem: trabalhando o que a carta ${cs[2].posicao} indica, abre-se espaço para ${sig[2].chave}.`
        : `${sig[0].texto} ${sig[2].texto}`,
      atencao: sig[1].texto
    };
  });
  const c = p => tiragem.cartas[p - 1];
  const ref = (...ps) => ps.map(p => `${c(p).nome}${c(p).orientacao === 'Invertida' ? ' inv.' : ''}`).join(' · ');
  const b = (titulo, ps) => ({ titulo, texto: ps.map(p => significadoDe(c(p)).texto).join(' ') + ' (' + ref(...ps) + ')' });
  const m = (ps) => ({ texto: ps.map(p => significadoDe(c(p)).texto).join(' '), cartas: ref(...ps) });
  return {
    perguntas,
    diagnostico: {
      momento: { titulo: 'Leitura estrutural da mesa', texto: notas.join(' ') },
      bloqueio: b('O que trava o crescimento', [7, 8, 9]),
      potencial: b('O que pode favorecer', [12, 14]),
      oportunidade: b('O que pode estar passando despercebido', [5, 2]),
      alerta: b('O que pede cautela', [4, 11])
    },
    mapa: {
      onde_estou: m([1]), o_que_impede: m([7, 8]), deixar_para_tras: m([13]),
      fortalecer: m([14]), caminho: m([15]), potencial_transformacao: m([12])
    },
    plano: [[1, 2, 3], [7, 8, 9], [4, 5, 6], [13, 14, 15]].map(ps => ({
      objetivo: `Trabalhar ${significadoDe(c(ps[0])).chave.split(',')[0]} e ${significadoDe(c(ps[2])).chave.split(',')[0]}.`,
      acoes: ps.map(p => `Observe na sua rotina: ${significadoDe(c(p)).texto}`),
      pergunta: `Onde ${significadoDe(c(ps[1])).chave.split(',')[0]} aparece na minha vida financeira hoje?`,
      cartas: ref(...ps)
    })),
    conselho_final: `${nome}, esta leitura foi montada no modo sem IA, apenas com a base de significados das cartas sorteadas. ` +
      `Ela mostra o que cada carta diz na posição em que caiu, mas a leitura completa, que combina as cartas entre si e conversa com a sua história, ` +
      `aparece quando o modo de teste é desligado. ${significadoDe(c(15)).texto}`,
    afirmacao: `Eu escolho ${significadoDe(c(14)).chave.split(',')[0]} e sigo na direção de ${significadoDe(c(15)).chave.split(',')[0]}.`
  };
}

async function interpretar(dados, tiragem) {
  if (process.env.MOCK === '1') return interpretacaoSemIA(dados, tiragem);
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY não configurada');
  return interpretarComIA(dados, tiragem);
}

module.exports = { interpretar };
