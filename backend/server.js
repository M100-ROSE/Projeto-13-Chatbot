require('dotenv').config();
const Koa = require('koa');
const mongoose = require('mongoose');
const { getJwtSecret } = require('./src/utils/jwtSecret');
const { Router } = require('./src/utils/router');

function corsMiddleware() {
  const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return async (ctx, next) => {
    const origin = ctx.headers.origin;
    if (origin && (allowedOrigins.includes('*') || allowedOrigins.includes(origin))) {
      ctx.set('Access-Control-Allow-Origin', origin);
      ctx.set('Vary', 'Origin');
      ctx.set('Access-Control-Allow-Credentials', 'true');
    }
    ctx.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    ctx.set('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');

    if (ctx.method === 'OPTIONS') {
      ctx.status = 204;
      return;
    }
    await next();
  };
}

function jsonBodyMiddleware() {
  return async (ctx, next) => {
    if (['POST', 'PUT', 'PATCH'].includes(ctx.method)) {
      const chunks = [];
      for await (const chunk of ctx.req) {
        chunks.push(chunk);
      }
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        ctx.request.body = {};
      } else {
        try {
          ctx.request.body = JSON.parse(raw);
        } catch (error) {
          ctx.status = 400;
          ctx.body = { error: 'JSON inválido' };
          return;
        }
      }
    } else {
      ctx.request.body = {};
    }
    await next();
  };
}

function createApp() {
  const app = new Koa();

  app.use(async (ctx, next) => {
    try {
      await next();
    } catch (error) {
      ctx.status = error.status || 500;
      ctx.body = { error: error.expose ? error.message : 'Erro interno do servidor' };
    }
  });

  app.use(corsMiddleware());
  app.use(jsonBodyMiddleware());

  app.use(async (ctx, next) => {
    if (ctx.method === 'GET' && ctx.path === '/api/health') {
      ctx.body = {
        status: 'online',
        service: 'Chatbot',
        timestamp: new Date().toISOString(),
      };
      return;
    }
    await next();
  });

  const mount = (base, registerRoutes) => {
    const router = new Router();
    registerRoutes(router, base);
    app.use(router.middleware());
  };

  mount('/api/auth', require('./src/routes/auth'));
  mount('/api/conversas', require('./src/routes/conversation'));
  mount('/api/conversations', require('./src/routes/conversation'));
  mount('/api/mensagens', require('./src/routes/message'));
  mount('/api/messages', require('./src/routes/message'));
  mount('/api/intencoes', require('./src/routes/intent'));
  mount('/api/intents', require('./src/routes/intent'));
  mount('/api/conhecimento', require('./src/routes/knowledge'));
  mount('/api/knowledge', require('./src/routes/knowledge'));
  mount('/api/estoque', require('./src/routes/estoque'));
  mount('/api/inventory', require('./src/routes/estoque'));

  mount('/api/financeiro', require('./src/routes/financeiro'));
  mount('/api/relatorios', require('./src/routes/relatorios'));
  mount('/api/usuarios', require('./src/routes/usuarios'));
  mount('/api/vendas', require('./src/routes/vendas'));

  app.use(async (ctx) => {
    ctx.status = 404;
    ctx.body = { error: 'Rota não encontrada' };
  });

  return app;
}

async function connectDb(uri = process.env.MONGO_URI || 'mongodb://localhost:27017/chatbot_db') {
  await mongoose.connect(uri);
}

function listen(app, port, host) {
  return new Promise((resolve, reject) => {
    const server = app.listen(port, host, () => resolve(server));
    server.on('error', reject);
  });
}

async function init() {
  getJwtSecret();
  const app = createApp();
  await connectDb();
  const port = Number(process.env.PORT) || 5000;
  const host = process.env.HOST || '0.0.0.0';
  const server = await listen(app, port, host);
  console.log('Servidor rodando na porta ' + port);
  return { app, server };
}

if (require.main === module) {
  init()
    .then(({ server }) => {
      const shutdown = async () => {
        try {
          server.close();
          await mongoose.disconnect();
          process.exit(0);
        } catch (error) {
          process.exit(1);
        }
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    })
    .catch((error) => {
      console.error('Falha ao iniciar servidor:', error.message);
      process.exit(1);
    });
}

module.exports = { createApp, connectDb, init };
