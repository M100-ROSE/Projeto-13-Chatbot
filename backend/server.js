const Koa = require('koa');
const cors = require('koa-cors');
const Router = require('koa-router');
const bodyParser = require('koa-bodyparser');
const helmet = require('koa-helmet');
const morgan = require('koa-morgan');
const mongoose = require('mongoose');
const app = new Koa();
const router = new Router();
const PORT = process.env.PORT || 5000;
app.use(helmet()); app.use(cors()); app.use(morgan('dev')); app.use(bodyParser());
router.get('/api/health', async (ctx) => {
  ctx.body = { status: 'online', service: 'Chatbot', timestamp: new Date().toISOString() };
});
router.use('/api/intencoes', require('./src/routes/intencoes').routes());
app.use(router.routes()).use(router.allowedMethods());
if (require.main === module) {
  app.listen(PORT, () => console.log('Servidor rodando na porta ' + PORT));
}
module.exports = app;