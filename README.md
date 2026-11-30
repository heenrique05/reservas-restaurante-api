# Império da Brasa: sistema de reservas

**Site no ar:** https://imperio-da-brasa.onrender.com
**Documentação da API (Swagger):** https://imperio-da-brasa-api.onrender.com/docs
**Painel do restaurante:** https://imperio-da-brasa.onrender.com/painel (botão "Entrar como visitante")

> No plano grátis do Render, a API dorme depois de 15 minutos parada. O primeiro acesso pode levar até 1 minuto.

API para um restaurante receber reservas online e diminuir as faltas. O cliente reserva pela página pública e paga um sinal por Pix. O restaurante acompanha tudo num painel com o mapa de mesas, a lista de espera e um relatório.

> Construído por etapas, uma por commit. Falta o pagamento do sinal por Pix.

## O que o sistema vai fazer

- Página pública para o cliente fazer a reserva
- Painel do restaurante com mapa de mesas
- Lista de espera quando não houver mesa livre
- Sinal por Pix, confirmado automaticamente pelo webhook do Mercado Pago
- Confirmação da reserva por WhatsApp
- Relatório de reservas, cancelamentos e faltas

## Tecnologias

- Node.js com TypeScript
- Express 5
- PostgreSQL (Neon) com Knex: migrations e consultas
- Login com JWT e senha guardada com bcrypt
- Validação com expressões regulares
- Testes com Jest e Supertest
- Documentação com Swagger (OpenAPI 3)
- Front-end em React + Vite (tema escuro, logo próprio em SVG), na pasta [`front/`](front/README.md)

## Como rodar

Precisa do Node.js e de um banco PostgreSQL (eu uso o plano grátis do [Neon](https://neon.com)).

```bash
git clone https://github.com/heenrique05/reservas-restaurante-api.git
cd reservas-restaurante-api
npm install
```

Copie o `.env.example` para `.env` e preencha o endereço do banco e o `JWT_SECRET`. Depois:

```bash
npm run db:migrate   # cria as tabelas
npm run dev          # sobe a API em http://localhost:3001
```

Com a API ligada, a documentação de todas as rotas fica em **http://localhost:3001/docs**. Dá para testar cada rota por lá, com o botão *Try it out*.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Roda em modo desenvolvimento, reiniciando a cada alteração |
| `npm test` | Roda os testes |
| `npm run test:coverage` | Roda os testes e mostra quanto do código foi testado |
| `npm run db:migrate` | Cria ou atualiza as tabelas do banco |
| `npm run db:rollback` | Desfaz a última migration |
| `npm run db:limpar` | Apaga reservas, lista de espera e mesas (os usuários ficam) |
| `npm run typecheck` | Confere os tipos sem gerar arquivos |
| `npm run build` | Gera a versão final na pasta `dist` |
| `npm start` | Roda a versão gerada pelo build |

Os testes de integração (API + banco de verdade) só rodam se a variável `DATABASE_URL_TESTE` apontar para um banco separado, só de testes, porque eles apagam os dados a cada teste.

## Site do cliente (React)

Em outro terminal, com a API ligada:

```bash
cd front
npm install
npm run dev
```

Abra http://localhost:5173. Detalhes em [`front/README.md`](front/README.md).

## Conta de demonstração

Pra quem quer conhecer o painel sem cadastro:

- **E-mail:** `visitante@imperiodabrasa.com`
- **Senha:** `Visitante@2026`

Ela vê tudo o que o dono vê, mas qualquer alteração é recusada pela API (403), e os telefones e e-mails dos clientes aparecem escondidos. A conta é criada pela migration `conta_visitante`. Na tela de login do painel tem um botão "Entrar como visitante".

## Rotas

A lista completa, com exemplos e todas as respostas possíveis, está no Swagger em `/docs`.

| Método | Rota | Login? | O que faz |
| --- | --- | --- | --- |
| GET | `/` | Não | Confere se a API está no ar |
| POST | `/usuarios` | Só no 1º | O primeiro cadastro vira o **dono**. Depois, só o dono cadastra a equipe (`nome`, `email`, `senha`, `papel` opcional) |
| GET | `/usuarios` | Dono | Lista a equipe |
| DELETE | `/usuarios/:id` | Dono | Remove alguém da equipe (menos a própria conta) |
| POST | `/tokens` | Não | Faz login (`email`, `senha`) e devolve o token |
| GET | `/usuarios/eu` | Sim | Mostra os dados de quem está logado |
| GET | `/mesas` | Sim | Lista as mesas |
| POST | `/mesas` | Dono | Cadastra uma mesa (`numero`, `lugares`) |
| POST | `/mesas/lote` | Dono | Cadastra até 50 mesas de uma vez (`numeroInicial`, `quantidade`, `lugares`) |
| DELETE | `/mesas/:id` | Dono | Apaga uma mesa que nunca teve reserva |
| PATCH | `/mesas/:id` | Dono | Altera ou desativa uma mesa (`numero`, `lugares`, `ativa`) |
| POST | `/reservas` | Não | O cliente reserva (`nomeCliente`, `telefone`, `pessoas`, `dataHora`, `email` e `observacao` opcionais) |
| GET | `/reservas?data=2026-11-20` | Sim | Reservas do dia, com o número da mesa |
| PATCH | `/reservas/:id/status` | Sim | Muda o status (`confirmada`, `cancelada`, `concluida`, `nao_compareceu`) |
| POST | `/lista-espera` | Não | Entra na fila de um horário lotado (mesmos dados da reserva) |
| GET | `/lista-espera?data=2026-11-20` | Sim | A fila do dia, em ordem de chegada |
| PATCH | `/lista-espera/:id/cancelar` | Sim | Tira alguém da fila |
| GET | `/disponibilidade?data=2026-11-20&pessoas=3` | Não | Os horários do dia que ainda têm mesa para o grupo |
| GET | `/relatorios?de=2026-11-01&ate=2026-11-30` | Dono | Reservas por status e por dia, taxa de faltas, horários mais procurados e lista de espera |

Nas rotas com login, mande o token no cabeçalho:

```
Authorization: Bearer seu-token-aqui
```

## Formato das respostas

Toda resposta segue o mesmo formato:

```json
{
  "sucesso": true,
  "dados": { "id": 1, "nome": "Henrique", "email": "henrique@teste.com", "papel": "dono" },
  "mensagem": "Usuário cadastrado"
}
```

Quando dá erro, `sucesso` vem `false` e a `mensagem` explica o motivo, sempre com o status HTTP certo (400, 401, 404, 409...).

## Regras das reservas

- O restaurante abre das 11h à 1h. As reservas começam de 30 em 30 minutos, das **11:00 às 22:30** (a última precisa caber inteira antes de fechar)
- O cliente vê os horários livres em `/disponibilidade`, escolhe um, e a API escolhe a **menor mesa livre** que caiba o grupo
- Cada reserva ocupa a mesa por **2h30**, mais **15 minutos de folga** para arrumar a mesa antes da próxima
- Quem reserva tem **5 minutos para pagar o sinal**. Não pagou, a reserva **expira sozinha** e a mesa volta a ficar livre
- Reserva cancelada, concluída, expirada ou com falta libera a mesa, e a lista de espera é avisada
- A data precisa vir com o fuso (`2026-11-20T20:00:00-03:00`), ser no futuro e no máximo 60 dias à frente
- O status só anda para a frente: aguardando sinal → confirmada → concluída (ou falta); cancelar vale até a confirmação
- Mesa com reserva no histórico não pode ser apagada, só desativada. Mesa nova, sem reservas, pode
- Até 8 pessoas por reserva. Grupo maior combina direto com a casa

**Duas pessoas pedindo a última mesa no mesmo segundo:** a reserva roda numa transaction que trava as mesas (`FOR UPDATE`). A segunda espera a primeira terminar e já enxerga a reserva dela. Há um teste que faz exatamente isso; sem a trava, ele falha em cerca de 1 a cada 4 execuções.

### Prazo do sinal

- A reserva nasce com um prazo (`expiraEm`). Dentro dele, a mesa é da pessoa; passou, a mesa já conta como livre para novas reservas, sem esperar nada
- De 30 em 30 segundos, o servidor marca as reservas vencidas como **expirada** e avisa a lista de espera
- Depois do prazo, não dá mais para confirmar a reserva: é preciso reservar de novo

### Lista de espera

- Com o horário lotado, o cliente entra na fila e recebe a posição dele. Se ainda houver mesa livre, a API manda reservar direto
- Quando uma mesa libera (cancelamento, prazo do sinal vencido, falta ou saída antes da hora), ela vai sozinha para o primeiro da fila que quer um horário que se cruza com o liberado. A reserva dele nasce "aguardando sinal", com **15 minutos para pagar**: mais tempo, porque ele precisa ver o aviso primeiro. Não pagou, a mesa passa para o próximo
- O `ReservaService` não conhece a lista de espera: ele só avisa "uma mesa liberou" a quem estiver ouvindo (padrão Observer). Se esse aviso falhar, o cancelamento continua valendo
- A fila também é travada numa transaction: se duas mesas liberarem ao mesmo tempo, ninguém ganha duas mesas. Há um teste para isso; sem a trava, ele falha em todas as execuções

As regras ficam juntas em `src/config/regras.ts`, e as peças são montadas em `src/container.ts`.

## Como o código é organizado

Cada camada tem uma responsabilidade só:

```
requisição → rota → middleware (login) → controller → service → repository → banco
```

```
src/
├── app.ts, server.ts   # Monta o Express e sobe o servidor
├── routes/             # Endereços da API e montagem das peças
├── controllers/        # Traduzem HTTP: leem o pedido e respondem
├── services/           # Regras do negócio (cadastro, login)
├── repositories/       # Conversa com o banco (interface + versão com Knex)
├── config/             # Variáveis do .env e regras do restaurante
├── database/           # Conexão (Singleton) e migrations
├── middlewares/        # Login obrigatório, permissão do dono e tratamento de erros
├── validacao/          # Validação dos dados com regex
├── auth/               # Gera e confere o JWT
├── erros/              # Classe AppError
└── tipos/              # Tipos do domínio e da resposta
```

O service depende de uma interface de repositório, e não do Knex direto. Por isso os testes usam um repositório de mentira (mock) e rodam sem banco.

## Segurança

- Só o primeiro cadastro é aberto, e ele vira o dono. Dois "primeiros" cadastros ao mesmo tempo entram um de cada vez (advisory lock), então nunca nascem dois donos
- Depois disso, só o dono cadastra gente nova; quem ele cadastra entra como funcionário, a não ser que ele peça outro dono
- Senha com 8 caracteres ou mais, letra maiúscula, minúscula, número e caractere especial
- A senha nunca é salva como foi digitada, só o hash do bcrypt, e o hash nunca sai nas respostas
- E-mail repetido é barrado pela API e também pelo banco (coluna única)
- O login responde a mesma mensagem para e-mail inexistente e senha errada
- Token alterado ou vencido é recusado
- Login e cadastro aceitam 10 tentativas a cada 15 minutos por IP; reservas sem login, 20
- A conta de demonstração é só leitura, e quem bloqueia é a API, não a tela

## Etapas

- [x] Estrutura inicial com Express e TypeScript
- [x] Tipos do domínio, tratamento de erros e resposta padrão
- [x] Banco PostgreSQL com Knex e cadastro de usuário
- [x] Login com JWT e rotas protegidas
- [x] Testes com Jest
- [x] Mesas e reservas, sem conflito de horário
- [x] Lista de espera, com a mesa passando sozinha para o primeiro da fila
- [x] Prazo do sinal com expiração automática, horário de funcionamento e horários disponíveis
- [x] Relatório para o dono
- [x] Documentação com Swagger
- [ ] Sinal por Pix com webhook
- [x] Site do cliente em React: escolher dia, ver horários, reservar ou entrar na fila
- [x] Painel do restaurante em React: login, reservas do dia, lista de espera e relatório
- [x] Mesas e equipe pelo painel (só o dono altera), com cadastro de várias mesas de uma vez
- [x] Senha forte, conta de demonstração só leitura e script pra limpar dados de teste
- [x] Pronto pra produção: limite de tentativas, testes no GitHub Actions e deploy no Render
- [x] Publicação no Render, com o banco no Neon

## Publicação (Render + Neon)

O arquivo [`render.yaml`](render.yaml) sobe tudo de uma vez no [Render](https://render.com), no plano grátis:

- **imperio-da-brasa-api**: a API. Ao ligar, roda as migrations que faltam e depois o servidor
- **imperio-da-brasa**: o site em React, como arquivos estáticos

O banco fica no Neon. No Render, só as duas URLs do Neon são preenchidas à mão; o `JWT_SECRET` o próprio Render sorteia.

No plano grátis, a API dorme depois de 15 minutos sem uso e leva até 1 minuto pra acordar. O site mostra um aviso enquanto isso. Uma reserva vencida nunca segura a mesa, mesmo com a API dormindo: a conta é feita na hora da consulta.

## Testes automáticos no GitHub

A cada push, o GitHub Actions ([`.github/workflows/testes.yml`](.github/workflows/testes.yml)) sobe um PostgreSQL, roda todos os testes da API (inclusive os de integração) e confere se o site compila.

## Autor

Henrique · [GitHub](https://github.com/heenrique05)
