require('dotenv').config();
const Koa = require('koa');
const app = new Koa();
const PORT = process.env.PORT || 5000;

app.use(async (ctx) => {
  if (ctx.path === '/api/health') {
    ctx.body = { status: 'online', service: 'Chatbot', timestamp: new Date().toISOString() };
    return;
  }
  ctx.status = 404;
  ctx.body = { error: 'Rota não encontrada' };
});

if (require.main === module) {
  app.listen(PORT, () => console.log('Servidor rodando na porta ' + PORT));
}
module.exports = app;
