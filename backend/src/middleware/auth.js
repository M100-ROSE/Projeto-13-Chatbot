const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../utils/jwtSecret');

module.exports = async (ctx, next) => {
  const authHeader = ctx.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    ctx.status = 401;
    ctx.body = { error: 'Token não fornecido' };
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    ctx.status = 401;
    ctx.body = { error: 'Token não fornecido' };
    return;
  }

  let secret;
  try {
    secret = getJwtSecret();
  } catch (error) {
    ctx.status = 500;
    ctx.body = { error: 'JWT_SECRET não configurado' };
    return;
  }

  try {
    ctx.user = jwt.verify(token, secret);
  } catch (error) {
    ctx.status = 401;
    ctx.body = { error: 'Token inválido ou expirado' };
    return;
  }

  await next();
};
