// Tarô Financeiro — Astrogilda
// Fluxo: 1) cadastro + sorteio (gravado antes da IA ver)  2) interpretação pela IA  3) PDF

const express = require('express');
const fs = require('fs');
const path = require('path');
const { sortearMesa } = require('./src/baralho');
const { interpretar } = require('./src/interpretar');
const { gerarPDF } = require('./src/pdf');

const app = express();
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Armazenamento simples em arquivos JSON (um por consulta).
const DIR = path.join(__dirname, 'data', 'consultas');
fs.mkdirSync(DIR, { recursive: true });
const arquivo = id => path.join(DIR, `${id.replace(/[^A-Z0-9-]/gi, '')}.json`);
const ler = id => (fs.existsSync(arquivo(id)) ? JSON.parse(fs.readFileSync(arquivo(id), 'utf8')) : null);
const salvar = c => fs.writeFileSync(arquivo(c.tiragem.tiragem_id), JSON.stringify(c, null, 2));

function dataValida(s) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s || '');
  if (!m) return false;
  const [d, mes, a] = [+m[1], +m[2], +m[3]];
  const dt = new Date(a, mes - 1, d);
  return dt.getFullYear() === a && dt.getMonth() === mes - 1 && dt.getDate() === d &&
    a >= 1900 && dt <= new Date();
}

// 1) Cadastro + sorteio
app.post('/api/consulta', (req, res) => {
  const nome = String(req.body.nome || '').trim().replace(/\s+/g, ' ');
  const nascimento = String(req.body.nascimento || '').trim();
  const genero = ['feminino', 'masculino'].includes(req.body.genero) ? req.body.genero : 'não informado';
  const contexto = String(req.body.contexto || '').trim().slice(0, 1500);
  if (nome.length < 2) return res.status(400).json({ erro: 'Informe o nome completo.' });
  if (!dataValida(nascimento)) return res.status(400).json({ erro: 'Data de nascimento inválida. Use DD/MM/AAAA.' });

  const tiragem = sortearMesa();
  const consulta = { dados: { nome, nascimento, genero, contexto }, tiragem, interpretacao: null, criada_em: new Date().toISOString() };
  salvar(consulta); // a mesa fica gravada ANTES de qualquer interpretação
  res.json({ id: tiragem.tiragem_id, dados: consulta.dados, tiragem });
});

// 2) Interpretação (evita chamadas duplicadas para a mesma consulta)
const emAndamento = new Map();
app.post('/api/consulta/:id/interpretar', async (req, res) => {
  const c = ler(req.params.id);
  if (!c) return res.status(404).json({ erro: 'Consulta não encontrada.' });
  if (c.interpretacao) return res.json(c.interpretacao);
  try {
    if (!emAndamento.has(c.tiragem.tiragem_id)) {
      emAndamento.set(c.tiragem.tiragem_id, interpretar(c.dados, c.tiragem).then(r => {
        c.interpretacao = r; salvar(c); return r;
      }).finally(() => emAndamento.delete(c.tiragem.tiragem_id)));
    }
    res.json(await emAndamento.get(c.tiragem.tiragem_id));
  } catch (e) {
    console.error('[interpretar]', e);
    res.status(502).json({ erro: 'A leitura não pôde ser concluída agora. Tente novamente em instantes.' });
  }
});

// 3) PDF
app.get('/api/consulta/:id/pdf', (req, res) => {
  const c = ler(req.params.id);
  if (!c || !c.interpretacao) return res.status(404).send('Consulta não encontrada ou ainda não interpretada.');
  const primeiro = c.dados.nome.split(' ')[0].normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]/g, '');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="Astrogilda-Taro-Financeiro-${primeiro || 'consulta'}.pdf"`);
  gerarPDF(c, res);
});

app.get('/api/consulta/:id', (req, res) => {
  const c = ler(req.params.id);
  c ? res.json(c) : res.status(404).json({ erro: 'Consulta não encontrada.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Tarô Financeiro rodando na porta ${PORT}${process.env.MOCK === '1' ? ' (modo teste)' : ''}`));
