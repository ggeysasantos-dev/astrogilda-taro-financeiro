# Tarô Financeiro — Astrogilda

Programa que transforma os 3 prompts do Tarô Financeiro em um app:

| Etapa | O que faz | Quem faz |
|---|---|---|
| 1. Sorteio (prompt 1) | Sorteia 15 cartas distintas das 78 e a orientação de cada uma, e grava a mesa | **O programa** (`src/baralho.js`), com gerador criptográfico — a IA nunca escolhe cartas |
| 2. Leitura (prompts 2 e 3) | Interpreta as 5 perguntas, faz diagnóstico, mapa, plano de 30 dias, conselho e afirmação | **A IA** (`src/interpretar.js`), presa a um formato fixo (tool_use); se faltar algo, tenta de novo |
| 3. Relatório | Gera o PDF de 11 páginas com a mesa e toda a leitura | **O programa** (`src/pdf.js`), com PDFKit |

A mesa é gravada **antes** da IA ver as cartas. Nomes, posições e orientações das cartas no PDF vêm sempre do sorteio gravado, nunca do texto da IA.

## Como o consulente usa

1. Preenche nome, data de nascimento (DD/MM/AAAA, sem calendário), como prefere ser tratado e, se quiser, o contexto financeiro.
2. Clica em **Abrir a mesa** → as 15 cartas aparecem de costas e se revelam uma a uma (a IA já começa a ler em paralelo).
3. A leitura aparece na tela e o **PDF baixa sozinho**. Há botão para baixar de novo.

## Colocar no ar (Railway, sem terminal)

1. No GitHub, crie um repositório novo (ex.: `astrogilda-taro-financeiro`).
2. Clique em **Add file → Upload files** e arraste **todo o conteúdo desta pasta** (menos `node_modules`, se existir). Commit.
3. No Railway, dentro do projeto da Astrogilda: **New → GitHub Repo →** escolha o repositório.
4. Em **Variables** do novo serviço, crie:
   - `ANTHROPIC_API_KEY` = sua chave da Anthropic (a mesma que o tarot-app já usa)
   - `ANTHROPIC_MODEL` = opcional (padrão: `claude-sonnet-5-5`)
5. Em **Settings → Networking → Generate Domain**. Pronto: o endereço gerado abre o app.

### Testar sem gastar créditos
Crie a variável `MOCK` = `1`. O app roda inteiro, mas com textos de teste no lugar da IA. Apague a variável para ligar a leitura de verdade.

## Imagens das cartas (opcional, mas recomendado)

Sem imagens, as cartas aparecem como molduras elegantes com nome e número. Para usar as ilustrações Rider-Waite-Smith:

- Coloque os arquivos em `public/cartas/`, **com o nome exato** da lista em `public/cartas/LISTA-DE-NOMES.txt` (ex.: `a-roda-da-fortuna.jpg`, `dez-de-copas.jpg`). Aceita `.jpg`, `.jpeg` ou `.png` no PDF; na tela, use `.jpg`.
- As cartas invertidas são giradas automaticamente na tela e no PDF.
- As ilustrações originais de Pamela Colman Smith (1909) são de domínio público; confira a fonte das imagens que você usar, porque redesenhos modernos podem ter direitos.

## Onde ficam as consultas

Cada consulta é gravada em `data/consultas/<ID>.json` (dados, mesa sorteada e leitura). No Railway esse disco é **apagado a cada novo deploy**. Se quiser guardar o histórico de forma permanente, adicione um **Volume** no serviço montado em `/app/data`.

## Rotas

- `POST /api/consulta` — cadastro + sorteio → devolve o ID e a mesa
- `POST /api/consulta/:id/interpretar` — leitura da IA (se já existe, devolve a gravada)
- `GET /api/consulta/:id/pdf` — baixa o relatório
- `GET /api/consulta/:id` — consulta completa em JSON

## Próximos passos possíveis

- Ligar ao fluxo pago `/comprar` (Mercado Pago + token de uso único), como os outros módulos.
- Versão em bobina térmica 80 mm para os eventos do Tarot Itinerante.
- Painel admin com o histórico das tiragens.
