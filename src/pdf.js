// Relatório final em PDF (A4), na estrutura de 11 páginas do prompt 3.
// Se um texto não couber, o PDFKit cria página extra e o fundo é redesenhado.

const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const { GRUPOS } = require('./baralho');

const COR = {
  verde: '#0f7a5c', dourado: '#b8862b', ouro: '#d4a13a', ouroClaro: '#f3d27a',
  lilas: '#7a4fa3', lilasClaro: '#efe2fb', coral: '#e0735a', coralClaro: '#fff1ec',
  creme: '#fffaf1', menta: '#dff5ea', texto: '#3b2f4a', suave: '#8a7a99', linha: '#ecd9a8'
};
const FUNDO_NAIPE = { Copas: '#ffe6dd', Espadas: '#e3eefb', Paus: '#ffefd6', Ouros: '#dff4e9', null: '#f1e6ff' };
const DIR_CARTAS = path.join(__dirname, '..', 'public', 'cartas');
const M = 56; // margem

const AVISO = 'Esta consulta utiliza o Tarô como ferramenta simbólica de autoconhecimento e reflexão. ' +
  'As interpretações não constituem previsões garantidas nem substituem orientações financeiras profissionais.';

function imagemDaCarta(carta) {
  for (const ext of ['jpg', 'jpeg', 'png']) {
    const p = path.join(DIR_CARTAS, `${carta.imagem}.${ext}`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function fundo(doc) {
  const { width: W, height: H } = doc.page;
  doc.save();
  doc.rect(0, 0, W, H).fill(COR.creme);
  doc.fillOpacity(0.7).circle(W, 0, 210).fill(COR.lilasClaro);
  doc.circle(0, H, 210).fill(COR.menta);
  doc.fillOpacity(1).lineWidth(0.6).strokeColor('#d9b765').roundedRect(22, 22, W - 44, H - 44, 10).stroke();
  doc.restore();
  doc.fillColor(COR.texto);
}

function cabecalho(doc, kicker, titulo, sub) {
  doc.x = M; doc.y = M;
  doc.font('Helvetica').fontSize(7.5).fillColor(COR.coral).text(kicker.toUpperCase(), { characterSpacing: 1.6 });
  doc.moveDown(0.3);
  doc.font('Times-Bold').fontSize(21).fillColor(COR.verde).text(titulo);
  if (sub) doc.font('Times-Italic').fontSize(10.5).fillColor(COR.lilas).text(sub);
  doc.moveDown(0.3);
  const y = doc.y + 2;
  doc.moveTo(M, y).lineTo(doc.page.width - M, y).lineWidth(0.6).strokeColor(COR.linha).stroke();
  doc.y = y + 10;
  doc.fillColor(COR.texto);
}

function largura(doc) { return doc.page.width - 2 * M; }

function garantirEspaco(doc, altura) {
  if (doc.y + altura > doc.page.height - M) doc.addPage();
}

function subtitulo(doc, texto) {
  garantirEspaco(doc, 40);
  doc.moveDown(0.5);
  doc.font('Times-Bold').fontSize(11.5).fillColor(COR.lilas).text(texto, M, doc.y);
  doc.moveDown(0.2);
}

function paragrafo(doc, texto, opts = {}) {
  for (const p of String(texto).split(/\n\s*\n/)) {
    doc.font(opts.font || 'Times-Roman').fontSize(opts.size || 10.5).fillColor(opts.color || COR.texto)
      .text(p.trim(), M, doc.y, { width: largura(doc), align: opts.align || 'justify', lineGap: 1.6 });
    doc.moveDown(0.35);
  }
}

function caixa(doc, rotulo, texto, cor = COR.coral, fundoCor = COR.coralClaro) {
  const w = largura(doc) - 22;
  doc.font('Times-Roman').fontSize(10.8);
  const h = doc.heightOfString(texto, { width: w, lineGap: 1.6 }) + 30;
  doc.moveDown(0.4);
  garantirEspaco(doc, h);
  const y = doc.y;
  doc.save().roundedRect(M, y, largura(doc), h, 5).fill(fundoCor).restore();
  doc.save().rect(M, y, 3, h).fill(cor).restore();
  doc.font('Helvetica-Bold').fontSize(7.5).fillColor(cor).text(rotulo.toUpperCase(), M + 14, y + 8, { characterSpacing: 1.2 });
  doc.font('Times-Roman').fontSize(10.8).fillColor(COR.texto).text(texto, M + 14, y + 20, { width: w, lineGap: 1.6 });
  doc.y = y + h + 6;
}

// Desenha a carta: usa a imagem RWS se existir em public/cartas; senão, uma moldura.
function desenharCarta(doc, carta, x, y, w, h) {
  const inv = carta.orientacao === 'Invertida';
  doc.save();
  if (inv) doc.rotate(180, { origin: [x + w / 2, y + h / 2] });
  const img = imagemDaCarta(carta);
  if (img) {
    doc.roundedRect(x, y, w, h, 4).clip();
    doc.image(img, x, y, { width: w, height: h });
  } else {
    doc.roundedRect(x, y, w, h, 4).fill(COR.ouro);
    doc.roundedRect(x + 3, y + 3, w - 6, h - 6, 3).fill(FUNDO_NAIPE[carta.naipe]);
    const topo = carta.arcano === 'Maior' ? carta.romano : carta.naipe;
    doc.font('Times-Bold').fontSize(w > 55 ? 8 : 6.5).fillColor(COR.dourado)
      .text(topo, x + 4, y + 8, { width: w - 8, align: 'center' });
    doc.circle(x + w / 2, y + h / 2 - 2, w * 0.17).lineWidth(1).strokeColor(COR.verde).stroke();
    doc.circle(x + w / 2, y + h / 2 - 2, w * 0.06).fill(COR.ouro);
    doc.font('Times-Roman').fontSize(w > 55 ? 7.5 : 6.3).fillColor(COR.texto)
      .text(carta.nome, x + 4, y + h - (w > 55 ? 26 : 22), { width: w - 8, align: 'center', lineGap: -1 });
  }
  doc.restore();
  doc.font('Helvetica').fontSize(6.5).fillColor(inv ? COR.coral : COR.verde)
    .text(carta.orientacao, x - 10, y + h + 4, { width: w + 20, align: 'center' });
  doc.font('Helvetica').fontSize(6).fillColor(COR.dourado)
    .text(`CARTA ${carta.posicao}`, x - 10, y - 10, { width: w + 20, align: 'center', characterSpacing: 0.8 });
  doc.fillColor(COR.texto);
}

function capa(doc, dados, tiragem) {
  const W = doc.page.width, cx = W / 2;
  doc.font('Helvetica').fontSize(12).fillColor(COR.dourado)
    .text('A S T R O G I L D A', 0, 210, { width: W, align: 'center' });
  doc.circle(cx, 290, 22).lineWidth(1).strokeColor(COR.ouro).stroke();
  doc.circle(cx, 290, 8).fill(COR.ouro);
  doc.font('Times-Bold').fontSize(32).fillColor(COR.verde).text('Tarô Financeiro', 0, 345, { width: W, align: 'center' });
  doc.font('Times-Italic').fontSize(17).fillColor(COR.lilas).text('Os Caminhos da Prosperidade', { width: W, align: 'center' });
  const y0 = 470;
  doc.moveTo(150, y0).lineTo(W - 150, y0).lineWidth(0.6).strokeColor('#d9b765').stroke();
  const linhas = [['CONSULENTE', dados.nome], ['NASCIMENTO', dados.nascimento], ['CONSULTA', tiragem.data_consulta]];
  linhas.forEach(([r, v], i) => {
    const y = y0 + 22 + i * 26;
    doc.font('Helvetica').fontSize(7.5).fillColor(COR.coral).text(r, 150, y + 3, { width: 95, align: 'right', characterSpacing: 1.2 });
    doc.font('Times-Roman').fontSize(13).fillColor(COR.texto).text(v, 258, y, { width: W - 408 });
  });
  doc.moveTo(150, y0 + 108).lineTo(W - 150, y0 + 108).stroke();
  doc.font('Helvetica').fontSize(7).fillColor(COR.suave)
    .text(`Tiragem ${tiragem.tiragem_id}  ·  ${tiragem.baralho}  ·  15 cartas`, 0, y0 + 128, { width: W, align: 'center' });
}

function paginaMesa(doc, tiragem) {
  cabecalho(doc, 'Sua mesa de Tarô', 'As 15 cartas da sua consulta',
    'Cinco perguntas, três cartas em cada uma. As cartas invertidas aparecem giradas.');
  const w = 50, h = 84, altLinha = 124;
  let y = doc.y + 14;
  GRUPOS.forEach(g => {
    doc.font('Helvetica').fontSize(7).fillColor(COR.lilas).text(`GRUPO ${g.grupo}`, M, y + 22, { characterSpacing: 1.2 });
    doc.font('Times-Roman').fontSize(10.5).fillColor(COR.texto).text(g.pergunta, M, y + 33, { width: 150 });
    if (g.periodo) doc.font('Times-Italic').fontSize(9).fillColor(COR.coral).text(g.periodo, { width: 150 });
    const cs = tiragem.cartas.filter(c => c.grupo === g.grupo);
    cs.forEach((c, i) => desenharCarta(doc, c, 260 + i * 92, y + 8, w, h));
    y += altLinha;
    if (g.grupo < 5) {
      doc.moveTo(M, y - 6).lineTo(doc.page.width - M, y - 6).dash(2, { space: 3 }).lineWidth(0.5).strokeColor(COR.linha).stroke().undash();
    }
  });
  doc.font('Times-Italic').fontSize(8.5).fillColor(COR.suave)
    .text('Sorteio aleatório real, sem reposição, feito pelo gerador criptográfico do servidor, fora da inteligência artificial.',
      M, y + 2, { width: largura(doc), align: 'center' });
}

function paginaPergunta(doc, g, p, tiragem) {
  cabecalho(doc, `Pergunta ${g.grupo}`, g.titulo_pagina, g.periodo ? `Horizonte de reflexão: ${g.periodo}` : null);
  doc.font('Times-Italic').fontSize(10).fillColor(COR.dourado).text(`Pergunta: ${g.pergunta}`, M, doc.y);
  const cs = tiragem.cartas.filter(c => c.grupo === g.grupo);
  const w = 54, h = 90, gap = 46, x0 = (doc.page.width - (3 * w + 2 * gap)) / 2;
  const y = doc.y + 18;
  cs.forEach((c, i) => desenharCarta(doc, c, x0 + i * (w + gap), y, w, h));
  doc.y = y + h + 20;

  subtitulo(doc, 'Cartas reveladas');
  paragrafo(doc, cs.map(c => `${c.nome} (${c.orientacao.toLowerCase()})`).join('  ·  '), { align: 'left' });
  subtitulo(doc, 'O significado de cada carta');
  cs.forEach((c, i) => {
    garantirEspaco(doc, 30);
    doc.font('Times-Bold').fontSize(10.8).fillColor(COR.verde)
      .text(`${c.nome}${c.orientacao === 'Invertida' ? ' invertida' : ''} — ${c.funcao}. `, M, doc.y, { width: largura(doc), continued: true, align: 'justify', lineGap: 1.6 })
      .font('Times-Roman').fillColor(COR.texto).text(p.significados[i], { align: 'justify', lineGap: 1.6 });
    doc.moveDown(0.35);
  });
  subtitulo(doc, 'O que as cartas dizem juntas');
  paragrafo(doc, p.juntas);
  subtitulo(doc, 'O que isso significa para você');
  paragrafo(doc, p.para_voce);
  caixa(doc, 'Ponto de atenção', p.atencao);
}

function paginaDiagnostico(doc, d) {
  cabecalho(doc, 'Seu diagnóstico simbólico financeiro', 'O que a mesa inteira revela');
  const itens = [['Momento financeiro predominante', d.momento, COR.ouro], ['Principal bloqueio da prosperidade', d.bloqueio, COR.coral],
    ['Potencial financeiro', d.potencial, COR.verde], ['Oportunidade não percebida', d.oportunidade, '#9b72c7'],
    ['Principal alerta financeiro', d.alerta, COR.coral]];
  for (const [rotulo, b, cor] of itens) {
    const w = largura(doc) - 20;
    doc.font('Times-Roman').fontSize(10.3);
    const h = doc.heightOfString(b.texto, { width: w, lineGap: 1.4 }) + 44;
    garantirEspaco(doc, h);
    const y = doc.y;
    doc.save().fillOpacity(0.75).roundedRect(M, y, largura(doc), h, 5).fill('#ffffff').restore();
    doc.save().rect(M, y, 3, h).fill(cor).restore();
    doc.font('Helvetica').fontSize(7).fillColor(COR.dourado).text(rotulo.toUpperCase(), M + 12, y + 8, { characterSpacing: 1.1 });
    doc.font('Times-Bold').fontSize(12).fillColor(COR.verde).text(b.titulo, M + 12, y + 19, { width: w });
    doc.font('Times-Roman').fontSize(10.3).fillColor(COR.texto).text(b.texto, M + 12, y + 36, { width: w, align: 'justify', lineGap: 1.4 });
    doc.y = y + h + 8;
  }
}

function paginaMapa(doc, m) {
  cabecalho(doc, 'Seu mapa dos caminhos da prosperidade', 'Sua consulta em seis respostas', 'Cada resposta nasce diretamente das cartas sorteadas.');
  const itens = [['Onde estou atualmente?', m.onde_estou], ['O que pode estar me impedindo de avançar?', m.o_que_impede],
    ['O que preciso deixar para trás?', m.deixar_para_tras], ['O que preciso fortalecer?', m.fortalecer],
    ['Qual caminho merece minha atenção?', m.caminho], ['Qual é meu potencial de transformação?', m.potencial_transformacao]];
  itens.forEach(([q, it], i) => {
    const w = largura(doc) - 36;
    doc.font('Times-Roman').fontSize(10.6);
    const h = doc.heightOfString(it.texto, { width: w, lineGap: 1.5 }) + 40;
    garantirEspaco(doc, h);
    const y = doc.y;
    doc.circle(M + 12, y + 11, 11).fill(COR.ouro);
    doc.font('Times-Bold').fontSize(11).fillColor('#ffffff').text(String(i + 1), M + 1, y + 5, { width: 22, align: 'center' });
    doc.font('Times-Bold').fontSize(12).fillColor(COR.lilas).text(q, M + 36, y + 3, { width: w });
    doc.font('Times-Roman').fontSize(10.6).fillColor(COR.texto).text(it.texto, M + 36, doc.y + 2, { width: w, align: 'justify', lineGap: 1.5 });
    doc.font('Helvetica').fontSize(7.3).fillColor(COR.coral).text(it.cartas, M + 36, doc.y + 2, { width: w });
    doc.y += 12;
  });
}

function paginaPlano(doc, plano) {
  cabecalho(doc, 'Seu plano de prosperidade de 30 dias', 'Quatro semanas para mudar o rumo',
    'Um plano de reflexão e organização. Ele não recomenda investimentos, empréstimos ou decisões de risco.');
  const nomes = ['Reconhecer', 'Reorganizar', 'Movimentar', 'Consolidar'];
  const colW = (largura(doc) - 14) / 2, pad = 9, iw = colW - 2 * pad;
  const medir = s => {
    doc.font('Times-Roman').fontSize(9.6);
    let h = 34 + doc.heightOfString(`Objetivo: ${s.objetivo}`, { width: iw }) + 6;
    s.acoes.forEach((a, i) => { h += doc.heightOfString(`${i + 1}. ${a}`, { width: iw - 8 }) + 3; });
    doc.font('Times-Italic');
    h += doc.heightOfString(`“${s.pergunta}”`, { width: iw }) + 6;
    doc.font('Helvetica').fontSize(7);
    h += doc.heightOfString(`Fundamento: ${s.cartas}`, { width: iw }) + 12;
    return h;
  };
  for (let linha = 0; linha < 2; linha++) {
    const par = [plano[linha * 2], plano[linha * 2 + 1]];
    const h = Math.max(...par.map(medir));
    garantirEspaco(doc, h);
    const y = doc.y;
    par.forEach((s, k) => {
      const x = M + k * (colW + 14), n = linha * 2 + k;
      doc.save().fillOpacity(0.8).roundedRect(x, y, colW, h, 6).fill('#ffffff').restore();
      doc.roundedRect(x, y, colW, h, 6).lineWidth(0.6).strokeColor(COR.linha).stroke();
      doc.font('Helvetica').fontSize(7).fillColor(COR.coral).text(`SEMANA ${n + 1}`, x + pad, y + pad, { characterSpacing: 1.2 });
      doc.font('Times-Bold').fontSize(14).fillColor(COR.verde).text(nomes[n], x + pad, y + pad + 9);
      doc.font('Times-Bold').fontSize(9.6).fillColor(COR.texto).text('Objetivo: ', x + pad, doc.y + 2, { width: iw, continued: true })
        .font('Times-Roman').text(s.objetivo);
      doc.moveDown(0.3);
      s.acoes.forEach((a, i) => {
        doc.font('Times-Roman').fontSize(9.6).fillColor(COR.texto).text(`${i + 1}. ${a}`, x + pad + 4, doc.y, { width: iw - 8 });
        doc.y += 3;
      });
      doc.font('Times-Italic').fontSize(9.6).fillColor(COR.lilas).text(`“${s.pergunta}”`, x + pad, doc.y + 3, { width: iw });
      doc.font('Helvetica').fontSize(7).fillColor(COR.dourado).text(`Fundamento: ${s.cartas}`, x + pad, doc.y + 4, { width: iw });
    });
    doc.x = M; doc.y = y + h + 14;
  }
}

function paginaMensagem(doc, r) {
  cabecalho(doc, 'Uma mensagem da Astrogilda para você', 'Conselho final');
  doc.moveDown(0.4);
  paragrafo(doc, r.conselho_final, { size: 11.6 });
  doc.font('Times-Italic').fontSize(12).fillColor(COR.dourado).text('— Astrogilda', M, doc.y + 2, { width: largura(doc), align: 'right' });
  const texto = `“${r.afirmacao}”`;
  const w = largura(doc) - 60;
  doc.font('Times-Italic').fontSize(13.5);
  const h = doc.heightOfString(texto, { width: w, align: 'center', lineGap: 3 }) + 46;
  doc.y += 26;
  garantirEspaco(doc, h + 60);
  const y = doc.y;
  doc.save().fillOpacity(0.55).roundedRect(M, y, largura(doc), h, 8).fill(COR.lilasClaro).restore();
  doc.roundedRect(M, y, largura(doc), h, 8).lineWidth(0.6).strokeColor('#d9b765').stroke();
  doc.font('Helvetica').fontSize(7.5).fillColor(COR.dourado).text('SUA AFIRMAÇÃO DE PROSPERIDADE', M, y + 12, { width: largura(doc), align: 'center', characterSpacing: 1.3 });
  doc.font('Times-Italic').fontSize(13.5).fillColor(COR.verde).text(texto, M + 30, y + 30, { width: w, align: 'center', lineGap: 3 });
  const yAviso = doc.page.height - M - 30;
  doc.moveTo(M + 20, yAviso - 8).lineTo(doc.page.width - M - 20, yAviso - 8).lineWidth(0.5).strokeColor(COR.linha).stroke();
  doc.font('Times-Italic').fontSize(8.5).fillColor(COR.suave).text(AVISO, M + 20, yAviso, { width: largura(doc) - 40, align: 'center' });
}

function gerarPDF(consulta, destino) {
  const { dados, tiragem, interpretacao: r } = consulta;
  const doc = new PDFDocument({ size: 'A4', margins: { top: M, bottom: M, left: M, right: M }, autoFirstPage: false,
    info: { Title: `Tarô Financeiro — ${dados.nome}`, Author: 'Astrogilda' } });
  doc.on('pageAdded', () => { fundo(doc); doc.x = M; doc.y = M; });
  doc.pipe(destino);

  doc.addPage(); capa(doc, dados, tiragem);
  doc.addPage(); paginaMesa(doc, tiragem);
  GRUPOS.forEach((g, i) => { doc.addPage(); paginaPergunta(doc, g, r.perguntas[i], tiragem); });
  doc.addPage(); paginaDiagnostico(doc, r.diagnostico);
  doc.addPage(); paginaMapa(doc, r.mapa);
  doc.addPage(); paginaPlano(doc, r.plano);
  doc.addPage(); paginaMensagem(doc, r);
  doc.end();
}

module.exports = { gerarPDF };
