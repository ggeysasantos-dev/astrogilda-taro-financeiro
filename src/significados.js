// Base editorial do Tarô Financeiro — significados tradicionais Rider-Waite-Smith
// aplicados à vida financeira, para as 78 cartas, em posição normal e invertida.
// A IA recebe estes textos como referência obrigatória; ela não inventa significado.

const S = {
  // ── ARCANOS MAIORES ──────────────────────────────────────────────
  'O Louco': {
    chave: 'começo, risco, liberdade',
    normal: 'Novo começo e coragem para seguir um caminho diferente. No dinheiro, abertura para oportunidades novas, desde que o salto venha acompanhado de algum planejamento.',
    invertida: 'Imprudência: gastos por impulso, decisões sem medir consequências, ou o oposto, medo de começar que paralisa e faz perder o momento.'
  },
  'O Mago': {
    chave: 'habilidade, iniciativa, recursos',
    normal: 'Todos os recursos estão à mão. Capacidade real de transformar talento, conhecimento e iniciativa em renda; momento de agir em vez de esperar.',
    invertida: 'Talento desperdiçado ou mal direcionado: habilidades que não viram renda, falta de foco, ou propostas e negócios pouco transparentes.'
  },
  'A Sacerdotisa': {
    chave: 'intuição, segredo, prudência',
    normal: 'Prudência e observação. Ainda há informações não reveladas; é tempo de estudar, ouvir a intuição e não expor planos antes da hora.',
    invertida: 'Intuição ignorada e falta de clareza: números que não são olhados de perto, informações escondidas, decisões tomadas sem conhecer o cenário.'
  },
  'A Imperatriz': {
    chave: 'abundância, fertilidade, crescimento',
    normal: 'Abundância e crescimento natural. Projetos que florescem, conforto material, criatividade gerando frutos e capacidade de nutrir o próprio patrimônio.',
    invertida: 'Prosperidade bloqueada: cuidar de todos antes de si, criatividade parada, dependência, ou gastos excessivos com conforto e com os outros.'
  },
  'O Imperador': {
    chave: 'estrutura, controle, disciplina',
    normal: 'Estrutura, disciplina e planejamento. Estabilidade construída com regras claras, organização e autoridade sobre as próprias finanças.',
    invertida: 'Falta de estrutura ou rigidez excessiva: desorganização, dificuldade de impor limites, ou controle tão duro que trava o crescimento.'
  },
  'O Hierofante': {
    chave: 'tradição, orientação, instituições',
    normal: 'Caminhos tradicionais e seguros, aprendizado formal, instituições e conselhos de quem tem experiência.',
    invertida: 'Questionar regras herdadas sobre dinheiro; crenças familiares limitantes, ou conselhos ruins seguidos por hábito.'
  },
  'Os Enamorados': {
    chave: 'escolha, parceria, valores',
    normal: 'Escolha importante e parcerias. Decisões financeiras alinhadas aos próprios valores; sociedade ou acordo com afinidade verdadeira.',
    invertida: 'Indecisão e escolhas desalinhadas: parceria desequilibrada, conflito entre desejo e responsabilidade, decisão adiada.'
  },
  'O Carro': {
    chave: 'avanço, determinação, conquista',
    normal: 'Avanço pela determinação. Conquistas que vêm do esforço direcionado e do controle de forças opostas; foco em uma meta clara.',
    invertida: 'Falta de direção: esforço disperso em muitas frentes, perda de controle, avanço travado por não saber para onde ir.'
  },
  'A Força': {
    chave: 'autocontrole, paciência, coragem',
    normal: 'Autocontrole e coragem serena. Domínio dos impulsos de consumo, paciência para construir e confiança na própria capacidade.',
    invertida: 'Insegurança e impulsos no comando: desânimo, falta de confiança em si, dificuldade de resistir a gastos emocionais.'
  },
  'O Eremita': {
    chave: 'recolhimento, reflexão, prudência',
    normal: 'Recolhimento estratégico, reflexão e busca de conhecimento antes de agir. Planejamento cuidadoso e conselho sábio.',
    invertida: 'Isolamento excessivo: resolver tudo sem ajuda, recusar orientação, esconder o próprio trabalho; ou o inverso, pressa sem reflexão.'
  },
  'A Roda da Fortuna': {
    chave: 'ciclo, oportunidade, mudança',
    normal: 'Mudança de ciclo e movimento. Uma oportunidade ou virada favorável pode surgir; é hora de estar pronto quando a roda girar.',
    invertida: 'Ciclo instável e repetição de padrões: contratempos temporários, resistência à mudança, sensação de que tudo volta ao mesmo ponto.'
  },
  'A Justiça': {
    chave: 'equilíbrio, contratos, consequências',
    normal: 'Equilíbrio e acordos justos. Contratos, documentos e contas em ordem; colher as consequências das próprias escolhas.',
    invertida: 'Desequilíbrio: acordos desvantajosos, pendências, cobrar menos do que vale, documentos que precisam de revisão, contas que não fecham.'
  },
  'O Enforcado': {
    chave: 'pausa, nova perspectiva, espera',
    normal: 'Pausa necessária e mudança de perspectiva. Esperar e enxergar a situação de outro ângulo antes de agir.',
    invertida: 'Estagnação: sacrifícios sem retorno, decisões adiadas indefinidamente, insistência em olhar o problema do mesmo jeito.'
  },
  'A Morte': {
    chave: 'fim de ciclo, transformação',
    normal: 'Fim de um ciclo e transformação profunda. Encerrar o que não serve mais para abrir espaço a uma nova forma de lidar com o dinheiro.',
    invertida: 'Resistência ao fim: apego a fontes de renda, hábitos ou acordos que já não funcionam; transformação adiada.'
  },
  'A Temperança': {
    chave: 'equilíbrio, moderação, paciência',
    normal: 'Moderação e equilíbrio entre ganhar e gastar. Gestão harmoniosa, paciência e combinação inteligente de recursos.',
    invertida: 'Excessos e impaciência: desequilíbrio entre entradas e saídas, extremos, falta de constância.'
  },
  'O Diabo': {
    chave: 'apego, dependência, amarras',
    normal: 'Amarras materiais: consumo compulsivo, dívidas que prendem, dependência financeira, apego excessivo ao dinheiro ou ao status.',
    invertida: 'Libertação: consciência dos padrões que prendem e início do rompimento com dívidas, vícios de consumo ou dependências.'
  },
  'A Torre': {
    chave: 'ruptura, abalo, revelação',
    normal: 'Ruptura súbita de estruturas frágeis. Um abalo ou revelação que obriga a reconstruir em bases mais sólidas; relação com o dinheiro marcada por sustos.',
    invertida: 'Crise adiada ou evitada: medo de mudança necessária, abalo interno, estruturas frágeis mantidas por receio de mexer.'
  },
  'A Estrela': {
    chave: 'esperança, renovação, inspiração',
    normal: 'Esperança e recuperação gradual. Renovação, inspiração e confiança no futuro depois de um período difícil.',
    invertida: 'Desânimo e descrença: desconexão dos próprios objetivos, dificuldade de acreditar que a situação pode melhorar.'
  },
  'A Lua': {
    chave: 'incerteza, ilusão, medo',
    normal: 'Incerteza e ilusões: informações confusas, medos que distorcem a realidade, cuidado com enganos e promessas pouco claras.',
    invertida: 'A névoa se dissipa: verdades vêm à tona, medos começam a ser encarados, clareza crescente sobre a situação real.'
  },
  'O Sol': {
    chave: 'sucesso, clareza, vitalidade',
    normal: 'Sucesso, clareza e reconhecimento. Período de prosperidade, energia e resultados visíveis.',
    invertida: 'Sucesso adiado ou brilho diminuído: otimismo exagerado, resultados que demoram mais do que o esperado.'
  },
  'O Julgamento': {
    chave: 'despertar, avaliação, segunda chance',
    normal: 'Despertar e reavaliação. Chamado para uma decisão importante, segunda chance, aprender com o passado financeiro.',
    invertida: 'Autocrítica excessiva ou dificuldade de aprender com os erros; decisão importante sendo adiada.'
  },
  'O Mundo': {
    chave: 'conclusão, realização, expansão',
    normal: 'Conclusão e realização. Um ciclo se completa com sucesso e abre espaço para expansão.',
    invertida: 'Projeto inacabado: falta de fechamento, sensação de estar quase lá sem concluir.'
  },

  // ── COPAS: emoções, relações, satisfação ─────────────────────────
  'Ás de Copas': {
    chave: 'abertura, satisfação, generosidade',
    normal: 'Novo começo emocional e satisfação. Relação mais leve e aberta com o dinheiro; generosidade que volta.',
    invertida: 'Emoções bloqueadas: vazio que se tenta preencher com gastos, dificuldade de receber.'
  },
  'Dois de Copas': {
    chave: 'parceria, acordo mútuo',
    normal: 'Parceria equilibrada e acordo mútuo; sociedade ou colaboração com confiança.',
    invertida: 'Parceria desequilibrada, desentendimento, ruptura de acordo.'
  },
  'Três de Copas': {
    chave: 'celebração, rede de apoio',
    normal: 'Celebração, amizades e rede de apoio; colaboração e indicações entre pessoas próximas.',
    invertida: 'Excessos sociais e gastos com festas; ou isolamento da rede de apoio.'
  },
  'Quatro de Copas': {
    chave: 'apatia, oportunidade ignorada',
    normal: 'Apatia e insatisfação: uma oportunidade oferecida é ignorada por desinteresse ou cansaço.',
    invertida: 'Despertar: sair do tédio e voltar a aceitar novas propostas.'
  },
  'Cinco de Copas': {
    chave: 'perda, arrependimento',
    normal: 'Foco na perda e no arrependimento, sem enxergar o que ainda restou e pode ser aproveitado.',
    invertida: 'Aceitação e recuperação: seguir em frente depois de uma perda.'
  },
  'Seis de Copas': {
    chave: 'passado, nostalgia, generosidade',
    normal: 'Nostalgia e generosidade; o passado influencia as escolhas, ajudas simples, padrões aprendidos na família.',
    invertida: 'Preso ao passado: hábitos financeiros antigos que não servem mais; amadurecer a relação com o dinheiro.'
  },
  'Sete de Copas': {
    chave: 'ilusões, muitas opções',
    normal: 'Muitas opções e fantasias: dispersão, sonhos sem plano, dificuldade de escolher um caminho real.',
    invertida: 'Clareza para escolher: foco e retorno à realidade.'
  },
  'Oito de Copas': {
    chave: 'partir, buscar sentido',
    normal: 'Deixar para trás o que não satisfaz em busca de algo com mais sentido.',
    invertida: 'Medo de partir: insistir no que já não preenche, ou indecisão entre ficar e ir.'
  },
  'Nove de Copas': {
    chave: 'satisfação, desejo realizado',
    normal: 'Satisfação e desejo realizado; conforto material e contentamento.',
    invertida: 'Insatisfação ou indulgência: gastar para se sentir bem, complacência.'
  },
  'Dez de Copas': {
    chave: 'harmonia, família, bem-estar',
    normal: 'Harmonia e realização emocional; dinheiro ligado ao bem-estar da família e das pessoas próximas.',
    invertida: 'Desarmonia no lar: valores desalinhados e conflitos familiares envolvendo dinheiro.'
  },
  'Valete de Copas': {
    chave: 'sensibilidade, ideia criativa',
    normal: 'Mensagem afetiva, intuição criativa e ideias novas nascendo da sensibilidade.',
    invertida: 'Imaturidade emocional, sonhos irreais ou bloqueio criativo.'
  },
  'Cavaleiro de Copas': {
    chave: 'proposta, idealismo',
    normal: 'Proposta ou convite; agir seguindo o coração, com idealismo.',
    invertida: 'Promessas vazias, decisões românticas e pouco realistas, humor instável.'
  },
  'Rainha de Copas': {
    chave: 'empatia, cuidado, intuição',
    normal: 'Empatia, intuição e inteligência emocional; cuidar com equilíbrio.',
    invertida: 'Cuidar demais dos outros, dependência emocional, sensibilidade que leva a decisões financeiras ruins.'
  },
  'Rei de Copas': {
    chave: 'maturidade emocional, generosidade',
    normal: 'Equilíbrio emocional e generosidade com limites; decisões maduras e serenas.',
    invertida: 'Decisões financeiras tomadas pela emoção, generosidade sem limite, culpa ao cobrar, manipulação emocional.'
  },

  // ── ESPADAS: mente, decisões, conflitos ──────────────────────────
  'Ás de Espadas': {
    chave: 'clareza, verdade, decisão',
    normal: 'Clareza mental e decisão firme; uma ideia nova que corta a confusão.',
    invertida: 'Confusão e decisões equivocadas por falta de clareza.'
  },
  'Dois de Espadas': {
    chave: 'impasse, decisão adiada',
    normal: 'Impasse: evitar escolher para não sofrer, decisão importante adiada.',
    invertida: 'O impasse começa a se desfazer; ou excesso de informação travando a escolha.'
  },
  'Três de Espadas': {
    chave: 'dor, decepção',
    normal: 'Dor e decepção; mágoa ligada a uma perda ou a uma quebra de confiança.',
    invertida: 'Recuperação e superação da mágoa.'
  },
  'Quatro de Espadas': {
    chave: 'pausa, descanso, planejamento',
    normal: 'Descanso e pausa para recuperar forças e planejar em silêncio.',
    invertida: 'Esgotamento, ou hora de sair da pausa e voltar à ação.'
  },
  'Cinco de Espadas': {
    chave: 'conflito, vitória a qualquer custo',
    normal: 'Conflito e disputas; vitória que custa caro, perdas por brigas.',
    invertida: 'Reconciliação: deixar a disputa de lado.'
  },
  'Seis de Espadas': {
    chave: 'transição, águas mais calmas',
    normal: 'Transição para águas mais calmas; sair gradualmente de uma fase difícil.',
    invertida: 'Dificuldade de sair da situação; bagagem não resolvida.'
  },
  'Sete de Espadas': {
    chave: 'estratégia, atalhos, enganos',
    normal: 'Estratégia, mas também atalhos arriscados; cuidado com enganos e falta de transparência.',
    invertida: 'Verdade revelada; desistir de atalhos.'
  },
  'Oito de Espadas': {
    chave: 'prisão mental, crença limitante',
    normal: 'Sensação de prisão criada pela própria mente; crenças limitantes e medo de agir.',
    invertida: 'Libertação: novas perspectivas, sair do autoengano.'
  },
  'Nove de Espadas': {
    chave: 'ansiedade, preocupação',
    normal: 'Ansiedade e preocupação com dinheiro; medo maior que o problema real.',
    invertida: 'Ansiedade começando a diminuir; ou preocupação guardada em silêncio.'
  },
  'Dez de Espadas': {
    chave: 'fim doloroso, recomeço',
    normal: 'Fim de uma fase difícil; o pior passou e permite recomeçar.',
    invertida: 'Recuperação lenta; resistência a aceitar um fim inevitável.'
  },
  'Valete de Espadas': {
    chave: 'curiosidade, vigilância',
    normal: 'Curiosidade, vigilância e vontade de aprender; ideias novas.',
    invertida: 'Pressa, falar sem pensar, decisões precipitadas.'
  },
  'Cavaleiro de Espadas': {
    chave: 'ação rápida, ambição',
    normal: 'Ação rápida, ambição e assertividade.',
    invertida: 'Impulsividade e ação sem plano.'
  },
  'Rainha de Espadas': {
    chave: 'clareza, independência, limites',
    normal: 'Julgamento lúcido, independência e limites claros nas finanças.',
    invertida: 'Julgamento distorcido por mágoa ou dureza; limites mal colocados; frieza consigo mesmo.'
  },
  'Rei de Espadas': {
    chave: 'lógica, autoridade, racionalidade',
    normal: 'Autoridade intelectual, lógica e decisões racionais; pode indicar controle rígido e solitário.',
    invertida: 'Abuso de poder, rigidez, manipulação; razão usada para controlar.'
  },

  // ── PAUS: ação, trabalho, energia, projetos ──────────────────────
  'Ás de Paus': {
    chave: 'iniciativa, inspiração, projeto',
    normal: 'Nova iniciativa e inspiração; potencial de crescimento de um projeto ou atividade.',
    invertida: 'Atrasos e falta de motivação; energia sem direção.'
  },
  'Dois de Paus': {
    chave: 'planejamento, visão de futuro',
    normal: 'Planejamento e visão de futuro; decidir os próximos passos.',
    invertida: 'Medo do desconhecido; planejar sem executar.'
  },
  'Três de Paus': {
    chave: 'expansão, resultados iniciais',
    normal: 'Expansão e primeiros resultados do esforço; novos horizontes.',
    invertida: 'Atrasos e obstáculos à expansão.'
  },
  'Quatro de Paus': {
    chave: 'estabilidade, base sólida',
    normal: 'Estabilidade conquistada e base sólida; motivo para celebrar.',
    invertida: 'Falta de harmonia ou instabilidade na base.'
  },
  'Cinco de Paus': {
    chave: 'competição, disputas',
    normal: 'Competição e concorrência; disputas que consomem energia.',
    invertida: 'Evitar conflitos e buscar acordos; ou tensão interna.'
  },
  'Seis de Paus': {
    chave: 'vitória, reconhecimento',
    normal: 'Vitória e reconhecimento público do trabalho.',
    invertida: 'Falta de reconhecimento; ego ferido.'
  },
  'Sete de Paus': {
    chave: 'defender posição, perseverança',
    normal: 'Defender o que conquistou com perseverança diante de desafios.',
    invertida: 'Cansaço de lutar; vontade de desistir.'
  },
  'Oito de Paus': {
    chave: 'movimento rápido, notícias',
    normal: 'Movimento rápido, notícias e agilidade nos acontecimentos.',
    invertida: 'Atrasos e frustração; pressa que atrapalha.'
  },
  'Nove de Paus': {
    chave: 'resiliência, guarda alta',
    normal: 'Resiliência e persistência, mesmo com cansaço acumulado.',
    invertida: 'Exaustão e desconfiança; à beira de desistir.'
  },
  'Dez de Paus': {
    chave: 'sobrecarga, excesso de responsabilidade',
    normal: 'Sobrecarga: carregar responsabilidades demais, esforço exaustivo e pouco retorno proporcional.',
    invertida: 'Hora de delegar e soltar fardos; ou risco de colapso por excesso.'
  },
  'Valete de Paus': {
    chave: 'entusiasmo, exploração',
    normal: 'Entusiasmo e vontade de explorar uma nova ideia de trabalho.',
    invertida: 'Falta de direção e procrastinação.'
  },
  'Cavaleiro de Paus': {
    chave: 'energia, impulso',
    normal: 'Energia, coragem e ação impulsiva em busca do novo.',
    invertida: 'Imprudência, impaciência, projetos abandonados no meio.'
  },
  'Rainha de Paus': {
    chave: 'confiança, determinação, carisma',
    normal: 'Confiança, carisma e determinação para conduzir os próprios projetos.',
    invertida: 'Insegurança e exaustão; perder a confiança em si.'
  },
  'Rei de Paus': {
    chave: 'liderança, visão, empreendedorismo',
    normal: 'Liderança, visão e espírito empreendedor.',
    invertida: 'Impulsividade, autoritarismo e expectativas altas demais.'
  },

  // ── OUROS: dinheiro, trabalho, bens materiais ────────────────────
  'Ás de Ouros': {
    chave: 'nova oportunidade financeira',
    normal: 'Semente de prosperidade: nova oportunidade financeira ou de trabalho.',
    invertida: 'Oportunidade perdida ou mal aproveitada por falta de planejamento.'
  },
  'Dois de Ouros': {
    chave: 'equilíbrio de prioridades, adaptação',
    normal: 'Malabarismo financeiro bem feito: equilibrar prioridades e se adaptar.',
    invertida: 'Desorganização: frentes demais, contas em equilíbrio frágil, fluxo de caixa descontrolado.'
  },
  'Três de Ouros': {
    chave: 'trabalho em equipe, habilidade reconhecida',
    normal: 'Trabalho em equipe e habilidade reconhecida; construir com outras pessoas.',
    invertida: 'Falta de cooperação ou trabalho sem qualidade.'
  },
  'Quatro de Ouros': {
    chave: 'controle, segurança, apego',
    normal: 'Controle e poupança; segurança, mas com risco de apego e medo de gastar.',
    invertida: 'Avareza, ou o oposto: gastos descontrolados.'
  },
  'Cinco de Ouros': {
    chave: 'escassez, dificuldade',
    normal: 'Sensação de escassez e dificuldade; a ajuda existe, mas não é percebida.',
    invertida: 'Recuperação e saída da crise.'
  },
  'Seis de Ouros': {
    chave: 'dar e receber, generosidade',
    normal: 'Equilíbrio entre dar e receber; generosidade e ajuda mútua.',
    invertida: 'Desigualdade, dívidas ou generosidade com segundas intenções.'
  },
  'Sete de Ouros': {
    chave: 'paciência, longo prazo',
    normal: 'Paciência e visão de longo prazo; avaliar o que foi plantado.',
    invertida: 'Impaciência ou retorno decepcionante do esforço.'
  },
  'Oito de Ouros': {
    chave: 'dedicação, aperfeiçoamento',
    normal: 'Dedicação, aperfeiçoamento e trabalho bem feito.',
    invertida: 'Perfeccionismo ou falta de foco.'
  },
  'Nove de Ouros': {
    chave: 'independência, autossuficiência',
    normal: 'Independência financeira e autossuficiência; colher o que construiu.',
    invertida: 'Dependência financeira ou gastos excessivos.'
  },
  'Dez de Ouros': {
    chave: 'patrimônio, legado',
    normal: 'Riqueza duradoura, patrimônio e segurança para a família.',
    invertida: 'Perdas financeiras ou conflitos envolvendo patrimônio da família.'
  },
  'Valete de Ouros': {
    chave: 'estudo, novo projeto',
    normal: 'Oportunidade de estudo ou de um projeto novo; planejamento cuidadoso.',
    invertida: 'Falta de progresso e procrastinação.'
  },
  'Cavaleiro de Ouros': {
    chave: 'eficiência, rotina, persistência',
    normal: 'Eficiência, rotina e persistência; avanço lento e seguro.',
    invertida: 'Tédio, estagnação ou acomodação.'
  },
  'Rainha de Ouros': {
    chave: 'praticidade, cuidado com recursos',
    normal: 'Praticidade e cuidado com os recursos; prosperidade que nutre.',
    invertida: 'Desequilíbrio entre trabalho e casa; autocuidado negligenciado.'
  },
  'Rei de Ouros': {
    chave: 'riqueza, gestão, segurança',
    normal: 'Sucesso material, boa gestão e segurança financeira.',
    invertida: 'Má gestão, ganância ou materialismo.'
  }
};

const TEMA_NAIPE = {
  Copas: 'emoções, vínculos e satisfação — o dinheiro atravessado pelos afetos',
  Espadas: 'mente, decisões e conflitos — clareza, medos e escolhas',
  Paus: 'ação, trabalho e energia — esforço, projetos e iniciativa',
  Ouros: 'dinheiro, trabalho e bens materiais — o lado prático das finanças'
};

function significadoDe(carta) {
  const s = S[carta.nome];
  if (!s) throw new Error(`Significado ausente para ${carta.nome}`);
  return { chave: s.chave, texto: carta.orientacao === 'Invertida' ? s.invertida : s.normal };
}

// Leitura estrutural da mesa, calculada pelo programa (não pela IA).
function analisarMesa(cartas) {
  const notas = [];
  const maiores = cartas.filter(c => c.arcano === 'Maior');
  const invertidas = cartas.filter(c => c.orientacao === 'Invertida');
  notas.push(`${maiores.length} das 15 cartas são Arcanos Maiores (${maiores.map(c => c.nome).join(', ') || 'nenhum'}). ` +
    (maiores.length >= 7 ? 'Predominância de Arcanos Maiores: momento de virada de fase, não apenas questões do dia a dia.'
      : maiores.length <= 3 ? 'Poucos Arcanos Maiores: os temas estão mais no cotidiano e nas atitudes práticas.'
      : 'Equilíbrio entre grandes temas de vida e questões práticas.'));
  notas.push(`${invertidas.length} das 15 cartas saíram invertidas. ` +
    (invertidas.length >= 9 ? 'Muita energia travada ou voltada para dentro: bloqueios internos pedem atenção antes da ação.'
      : invertidas.length <= 5 ? 'Poucas invertidas: energia mais fluida e disponível para agir.'
      : 'Mistura de fluxo e bloqueio.'));
  const cont = { Copas: 0, Espadas: 0, Paus: 0, Ouros: 0 };
  cartas.forEach(c => { if (c.naipe) cont[c.naipe]++; });
  const ordem = Object.entries(cont).sort((a, b) => b[1] - a[1]);
  notas.push('Naipes: ' + ordem.map(([n, q]) => `${n} ${q}`).join(', ') + '.');
  if (ordem[0][1] >= 3 && ordem[0][1] > ordem[1][1]) notas.push(`Predomínio de ${ordem[0][0]}: ${TEMA_NAIPE[ordem[0][0]]}.`);
  ordem.filter(([, q]) => q === 0).forEach(([n]) => notas.push(`Ausência de ${n}: pouco peso em ${TEMA_NAIPE[n].split(' — ')[0]}.`));
  const valores = {};
  cartas.filter(c => c.arcano === 'Menor').forEach(c => {
    const v = c.nome.split(' de ')[0];
    (valores[v] = valores[v] || []).push(c);
  });
  Object.entries(valores).filter(([, cs]) => cs.length >= 2).forEach(([v, cs]) =>
    notas.push(`Repetição de ${v}: ${cs.map(c => `${c.nome} (carta ${c.posicao})`).join(' e ')} — o tema dessa figura/número se reforça na mesa.`));
  [1, 2, 3, 4, 5].forEach(g => {
    const cs = cartas.filter(c => c.grupo === g);
    if (cs.every(c => c.orientacao === 'Invertida')) notas.push(`Grupo ${g} inteiro invertido: a resposta a essa pergunta ainda não está definida e depende de desbloqueios internos.`);
    if (cs.every(c => c.arcano === 'Maior')) notas.push(`Grupo ${g} só com Arcanos Maiores: essa pergunta tem peso especial na consulta.`);
  });
  return notas;
}

module.exports = { significadoDe, analisarMesa, TEMA_NAIPE, BASE: S };
