const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Conversation = require('../src/models/conversationModel');
const packageJson = require('../package.json');

jest.setTimeout(20000);

const src = path.join(__dirname, '..', 'src');

function listen(app) {
  return new Promise((resolve, reject) => {
    const server = app.listen(0, '127.0.0.1', () => resolve(server));
    server.on('error', reject);
  });
}

function closeServer(server) {
  return new Promise((resolve) => server.close(resolve));
}

describe('Chatbot - Estrutura e modelos', () => {
  it('deve conter os models do domínio (caminhos em minúsculas)', () => {
    [
      'models/conversationModel.js',
      'models/messageModel.js',
      'models/intentModel.js',
      'models/knowledgeBaseModel.js',
      'models/inventoryModel.js',
      'models/userModel.js',
    ].forEach((f) => expect(fs.existsSync(path.join(src, f))).toBe(true));
  });

  it('deve conter as rotas do domínio como módulos Koa', () => {
    [
      'auth',
      'conversation',
      'message',
      'intent',
      'knowledge',
      'estoque',
      'financeiro',
      'relatorios',
      'usuarios',
      'vendas',
    ].forEach((name) => {
      const register = require(`../src/routes/${name}`);
      expect(typeof register).toBe('function');
    });
  });

  it('deve rejeitar conversa sem conversationId, text ou userId', () => {
    const error = new Conversation({}).validateSync();
    expect(error.errors.conversationId).toBeDefined();
    expect(error.errors.text).toBeDefined();
    expect(error.errors.userId).toBeDefined();
  });

  it('não deve depender mais do Express', () => {
    expect(packageJson.dependencies).not.toHaveProperty('express');
    const routeFiles = fs.readdirSync(path.join(src, 'routes'));
    routeFiles.forEach((file) => {
      const content = fs.readFileSync(path.join(src, 'routes', file), 'utf8');
      expect(content).not.toMatch(/require\(['"]express['"]\)/);
    });
  });

  it('deve responder health e exigir autenticação nas rotas protegidas', async () => {
    const { createApp } = require('../server');
    const server = await listen(createApp());
    try {
      const base = `http://127.0.0.1:${server.address().port}`;
      const health = await fetch(`${base}/api/health`);
      expect(health.status).toBe(200);
      const healthBody = await health.json();
      expect(healthBody.status).toBe('online');

      const unauthorized = await fetch(`${base}/api/intencoes`);
      expect(unauthorized.status).toBe(401);

      const placeholder = await fetch(`${base}/api/vendas`);
      expect(placeholder.status).toBe(200);
      expect((await placeholder.json()).message).toContain('placeholder');
    } finally {
      await closeServer(server);
    }
  });
});

describe('Chatbot - API com MongoDB', () => {
  const mongoose = require('mongoose');
  const { createApp, connectDb } = require('../server');
  const { createAdmin } = require('../scripts/create-admin');
  const { startMongo } = require('./helpers/mongo');

  let mongo;
  let server;
  let baseUrl;
  let token;
  let userId;

  const request = async (method, url, { payload, authToken = token } = {}) => {
    const headers = {};
    if (authToken) headers.authorization = `Bearer ${authToken}`;
    if (payload !== undefined) headers['content-type'] = 'application/json';
    const response = await fetch(`${baseUrl}${url}`, {
      method,
      headers,
      body: payload !== undefined ? JSON.stringify(payload) : undefined,
    });
    const text = await response.text();
    let result;
    try {
      result = text ? JSON.parse(text) : null;
    } catch (error) {
      result = text;
    }
    return { statusCode: response.status, result };
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
    mongo = await startMongo();
    await connectDb(mongo.uri);
    await mongoose.connection.dropDatabase();
    await createAdmin({ name: 'Admin Teste', email: 'admin@teste.com', password: 'senha123' });
    const app = createApp();
    server = await listen(app);
    baseUrl = `http://127.0.0.1:${server.address().port}`;
    const login = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'admin@teste.com', password: 'senha123' },
    });
    expect(login.statusCode).toBe(200);
    token = login.result.token;
    userId = login.result.user.id;
  });

  afterAll(async () => {
    if (server) await closeServer(server);
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  });

  it('registra, autentica e rejeita credenciais inválidas', async () => {
    const invalid = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Sem Senha', email: 'sem@teste.com' },
    });
    expect(invalid.statusCode).toBe(400);

    const registered = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Atendente Teste',
        email: 'atendente@teste.com',
        password: 'senha123',
        role: 'admin',
      },
    });
    expect(registered.statusCode).toBe(201);
    expect(registered.result.token).toBeTruthy();
    expect(registered.result.user.role).toBe('cliente');

    const duplicate = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Outro', email: 'atendente@teste.com', password: 'senha123' },
    });
    expect(duplicate.statusCode).toBe(400);

    const wrongLogin = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'atendente@teste.com', password: 'errada' },
    });
    expect(wrongLogin.statusCode).toBe(401);

    const login = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'atendente@teste.com', password: 'senha123' },
    });
    expect(login.statusCode).toBe(200);
    expect(login.result.token).toBeTruthy();
  });

  it('nega acesso por papel e só admin altera papéis', async () => {
    const registered = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Cliente Invasor',
        email: 'invasor@teste.com',
        password: 'senha123',
        role: 'admin',
      },
    });
    expect(registered.statusCode).toBe(201);
    expect(registered.result.user.role).toBe('cliente');
    const clienteToken = registered.result.token;
    const clienteId = registered.result.user.id;

    expect((await request('GET', '/api/intencoes', { authToken: clienteToken })).statusCode).toBe(403);
    expect((await request('GET', '/api/conhecimento', { authToken: clienteToken })).statusCode).toBe(200);
    expect((await request('GET', '/api/mensagens', { authToken: clienteToken })).statusCode).toBe(200);
    const blockedCreate = await request('POST', '/api/intencoes', {
      authToken: clienteToken,
      payload: { intent: 'x', description: 'y', examples: ['oi'] },
    });
    expect(blockedCreate.statusCode).toBe(403);

    const selfPromote = await request('PUT', `/api/auth/users/${clienteId}/role`, {
      authToken: clienteToken,
      payload: { role: 'admin' },
    });
    expect(selfPromote.statusCode).toBe(403);

    const adminPromote = await request('PUT', `/api/auth/users/${clienteId}/role`, {
      payload: { role: 'funcionario' },
    });
    expect(adminPromote.statusCode).toBe(200);
    expect(adminPromote.result.role).toBe('funcionario');
  });

  it('executa CRUD de conversas', async () => {
    const created = await request('POST', '/api/conversas', {
      payload: { text: 'Olá, preciso de ajuda', userId: '000000000000000000000000' },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.conversationId).toBeTruthy();
    expect(created.result.userId).toBe(userId);
    const id = created.result._id;
    const conversationId = created.result.conversationId;

    const list = await request('GET', '/api/conversas');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === id)).toBe(true);

    const byId = await request('GET', `/api/conversas/${id}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.text).toBe('Olá, preciso de ajuda');

    const updated = await request('PUT', `/api/conversas/${id}`, {
      payload: { text: 'Conversa atualizada' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.text).toBe('Conversa atualizada');

    const aliasGet = await request('GET', `/api/conversations/${id}`);
    expect(aliasGet.statusCode).toBe(200);

    const removed = await request('DELETE', `/api/conversas/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/conversas/${id}`);
    expect(notFound.statusCode).toBe(404);

    const duplicate = await request('POST', '/api/conversas', {
      payload: { conversationId, text: 'Outra' },
    });
    expect(duplicate.statusCode).toBe(201);
    await request('DELETE', `/api/conversas/${duplicate.result._id}`);
  });

  it('executa CRUD de mensagens', async () => {
    const missing = await request('POST', '/api/mensagens', {
      payload: { conversationId: 'conv-1', sender: 'user' },
    });
    expect(missing.statusCode).toBe(400);

    const created = await request('POST', '/api/mensagens', {
      payload: {
        conversationId: 'conv-1',
        sender: 'user',
        content: 'Oi, tudo bem?',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.receiver).toBe('customer');
    const id = created.result._id;

    const list = await request('GET', '/api/mensagens?conversationId=conv-1&sender=user');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === id)).toBe(true);

    const byConversation = await request('GET', '/api/mensagens/conv-1');
    expect(byConversation.statusCode).toBe(200);
    expect(byConversation.result.some((item) => item._id === id)).toBe(true);

    const updated = await request('PUT', `/api/mensagens/${id}`, {
      payload: { content: 'Mensagem editada', receiver: 'agent' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.content).toBe('Mensagem editada');
    expect(updated.result.receiver).toBe('agent');

    const aliasList = await request('GET', '/api/messages?conversationId=conv-1');
    expect(aliasList.statusCode).toBe(200);
    expect(aliasList.result.length).toBe(1);

    const removed = await request('DELETE', `/api/mensagens/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('DELETE', `/api/mensagens/${id}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de intenções', async () => {
    const created = await request('POST', '/api/intencoes', {
      payload: {
        intent: 'saudacao',
        description: 'Cliente cumprimenta',
        examples: ['oi', 'olá', 'bom dia'],
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.intent).toBe('saudacao');
    expect(created.result.examples).toEqual(['oi', 'olá', 'bom dia']);
    const id = created.result._id;

    const list = await request('GET', '/api/intencoes');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === id)).toBe(true);

    const updated = await request('PUT', `/api/intencoes/${id}`, {
      payload: { description: 'Cumprimento inicial', examples: ['oi', 'olá'] },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.description).toBe('Cumprimento inicial');
    expect(updated.result.examples).toEqual(['oi', 'olá']);

    const alias = await request('GET', '/api/intents');
    expect(alias.statusCode).toBe(200);

    const invalidId = await request('PUT', '/api/intencoes/nao-e-id', { payload: { intent: 'x' } });
    expect(invalidId.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/intencoes/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('PUT', `/api/intencoes/${id}`, { payload: { intent: 'x' } });
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de base de conhecimento', async () => {
    const created = await request('POST', '/api/conhecimento', {
      payload: {
        question: 'Qual o horário de atendimento?',
        answer: 'De segunda a sexta, das 8h às 18h.',
        category: 'atendimento',
      },
    });
    expect(created.statusCode).toBe(201);
    const id = created.result._id;

    const list = await request('GET', '/api/conhecimento');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === id)).toBe(true);

    const updated = await request('PUT', `/api/conhecimento/${id}`, {
      payload: { answer: 'De segunda a sexta, das 9h às 18h.', category: 'horarios' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.answer).toBe('De segunda a sexta, das 9h às 18h.');
    expect(updated.result.category).toBe('horarios');

    const alias = await request('GET', '/api/knowledge');
    expect(alias.statusCode).toBe(200);

    const removed = await request('DELETE', `/api/conhecimento/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', '/api/conhecimento');
    expect(notFound.result.some((item) => item._id === id)).toBe(false);
  });

  it('executa CRUD e movimentação de estoque', async () => {
    const created = await request('POST', '/api/estoque', {
      payload: {
        name: 'Headset de atendimento',
        sku: 'HEADSET-001',
        quantity: 3,
        minQuantity: 5,
        category: 'eletronico',
        price: 199.9,
      },
    });
    expect(created.statusCode).toBe(201);
    const id = created.result._id;

    const lowStock = await request('GET', '/api/estoque?lowStock=true');
    expect(lowStock.statusCode).toBe(200);
    expect(lowStock.result.some((item) => item._id === id)).toBe(true);

    const byId = await request('GET', `/api/estoque/${id}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/estoque/${id}`, {
      payload: { name: 'Headset atualizado', price: 210 },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Headset atualizado');

    const stock = await request('PUT', `/api/estoque/${id}/stock`, {
      payload: { quantity: 10 },
    });
    expect(stock.statusCode).toBe(200);
    expect(stock.result.quantity).toBe(10);

    const invalidStock = await request('PUT', `/api/estoque/${id}/stock`, {
      payload: { quantity: -1 },
    });
    expect(invalidStock.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/estoque/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/estoque/${id}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('rejeita JSON inválido', async () => {
    const response = await fetch(`${baseUrl}/api/intencoes`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
      },
      body: '{json-invalido',
    });
    expect(response.status).toBe(400);
    expect((await response.json()).error).toBe('JSON inválido');
  });
});
