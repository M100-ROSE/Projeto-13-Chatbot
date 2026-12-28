# Chatbot - Projeto 13

API REST em **Koa** + **MongoDB (Mongoose)** para gerenciar conversas, mensagens, intenções, base de conhecimento e estoque, com autenticação JWT. O frontend React permite login, dashboard e CRUD de intenções.

O projeto **não** possui motor de IA/NLU nem integrações reais com WhatsApp, Telegram ou Slack: ele fornece o backend de cadastro/consulta usado por um chatbot.

## Tecnologias

- **Frontend:** React 18, React Router, Axios, CSS próprio
- **Backend:** Node.js 18+, Koa, roteador interno próprio (sem Express), parser JSON e CORS manuais
- **Banco:** MongoDB
- **Autenticação:** JWT (`jsonwebtoken`) e hash com `bcryptjs`
- **Testes:** Jest (estruturais e de integração com MongoDB)

## Estrutura

```
backend/
  server.js
  src/
    controllers/
    middleware/
    models/
    routes/
    utils/
  tests/chatbot.test.js
frontend/
  src/
    pages/
    services/
    config.js
  public/
```

## Configuração

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm start        # ou npm run dev
```

Variáveis de ambiente:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `JWT_SECRET` | Sim | Segredo para assinar/validar tokens JWT. O servidor não inicia sem ela. |
| `MONGO_URI` | Recomendada | URI do MongoDB. Padrão: `mongodb://localhost:27017/chatbot_db`. |
| `PORT` | Não | Porta HTTP do backend. Padrão: `5000`. |
| `CORS_ORIGIN` | Não | Origens permitidas, separadas por vírgula. Padrão: `http://localhost:3000`. |

O backend precisa de um MongoDB acessível. Exemplo com Docker:

```bash
docker run -d --name chatbot-mongo -p 27017:27017 mongo:7
```

### Frontend

```bash
cd frontend
npm install
npm start        # http://localhost:3000
```

O frontend usa `REACT_APP_API_URL` (padrão `http://localhost:5000`). A tela de login autentica em `/api/auth/login`; o usuário pode ser criado via `POST /api/auth/register`.

## API

Exceto `/api/health`, `/api/auth/*` e os placeholders, todas as rotas exigem `Authorization: Bearer <token>`.

### Autenticação

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica se o servidor está online. |
| `POST` | `/api/auth/register` | Cria usuário (`name`, `email`, `password`, `role` opcional). |
| `POST` | `/api/auth/login` | Autentica com `email` e `password` e retorna o token JWT. |

### Conversas (`Conversation`)

Rotas canônicas em `/api/conversas` (alias: `/api/conversations`). Campos: `conversationId` (se omitido na criação, é gerado automaticamente com UUID), `text` (obrigatório), `userId` (preenchido com o usuário do token).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/conversas` | Lista as conversas do usuário autenticado. |
| `GET` | `/api/conversas/{id}` | Busca conversa por ID. |
| `POST` | `/api/conversas` | Cria conversa (`text` obrigatório; `conversationId` opcional). |
| `PUT` | `/api/conversas/{id}` | Atualiza o `text` da conversa. |
| `DELETE` | `/api/conversas/{id}` | Remove conversa. |

### Mensagens (`Message`)

Rotas canônicas em `/api/mensagens` (alias: `/api/messages`). Campos: `conversationId`, `sender`, `receiver`, `content` (obrigatórios na criação: `conversationId`, `sender` e `content`). Se `receiver` não for enviado, usa `customer` quando `sender` é `user` e `user` nos demais casos.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/mensagens` | Lista mensagens; aceita `?conversationId=`, `?sender=` e `?receiver=`. |
| `POST` | `/api/mensagens` | Envia/cria mensagem. |
| `GET` | `/api/mensagens/{conversationId}` | Lista mensagens de uma conversa. |
| `PUT` | `/api/mensagens/{id}` | Atualiza mensagem (`conversationId`, `sender`, `receiver`, `content`). |
| `DELETE` | `/api/mensagens/{id}` | Remove mensagem. |

### Intenções (`Intent`)

Rotas canônicas em `/api/intencoes` (alias: `/api/intents`). Campos: `intent`, `description`, `examples` (lista de strings).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/intencoes` | Lista intenções. |
| `POST` | `/api/intencoes` | Cria intenção. |
| `PUT` | `/api/intencoes/{id}` | Atualiza intenção. |
| `DELETE` | `/api/intencoes/{id}` | Remove intenção. |

### Base de conhecimento (`Knowledge`)

Rotas canônicas em `/api/conhecimento` (alias: `/api/knowledge`). Campos: `question`, `answer`, `category`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/conhecimento` | Lista registros de conhecimento. |
| `POST` | `/api/conhecimento` | Cria registro. |
| `PUT` | `/api/conhecimento/{id}` | Atualiza registro. |
| `DELETE` | `/api/conhecimento/{id}` | Remove registro. |

### Estoque (`Inventory`)

Rotas canônicas em `/api/estoque` (alias: `/api/inventory`). Campos: `name`, `sku` (único), `quantity`, `minQuantity`, `maxQuantity`, `unit`, `category`, `price`, `supplier`, `status`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/estoque` | Lista itens; aceita `?category=` e `?lowStock=true`. |
| `GET` | `/api/estoque/{id}` | Busca item por ID. |
| `POST` | `/api/estoque` | Cria item. |
| `PUT` | `/api/estoque/{id}` | Atualiza item. |
| `DELETE` | `/api/estoque/{id}` | Remove item. |
| `PUT` | `/api/estoque/{id}/stock` | Define a quantidade (`{\"quantity\": 10}`). |

### Rotas placeholder

`/api/financeiro`, `/api/relatorios`, `/api/usuarios` e `/api/vendas` respondem `GET` com mensagem de placeholder. Não têm model, persistência ou regras de negócio implementadas.

## Testes

```bash
cd backend
npm test
```

- Sem `MONGO_URI`, executam 5 testes estruturais (models/rotas Koa, validação de conversa, ausência de Express, health/autenticação/placeholder).
- Com `MONGO_URI`, executam também 7 testes de integração contra MongoDB (registro/login, CRUD de conversas, mensagens, intenções, conhecimento, estoque e JSON inválido).

Exemplo:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/chatbot_test npm test
```

No PowerShell:

```powershell
$env:MONGO_URI="mongodb://127.0.0.1:27017/chatbot_test"; npm test
```

Build do frontend:

```bash
cd frontend
npm run build
```

## Limitações conhecidas

- Não há IA/NLU nem envio automático de respostas: intenções e conhecimento são apenas cadastros.
- Não há integrações com WhatsApp, Telegram, Slack ou outros canais.
- O frontend cobre login, dashboard e CRUD de intenções; conversas, mensagens, conhecimento e estoque são acessíveis apenas pela API.
- Não há tela de cadastro de usuário no frontend (use `POST /api/auth/register`).
- As rotas de financeiro, relatórios, usuários e vendas são placeholders sem persistência.
