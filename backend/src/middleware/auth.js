const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../utils/jwtSecret');
const User = require('../models/userModel');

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
    const payload = jwt.verify(token, secret);
    const user = await User.findById(payload.id).select('_id name email role');
    if (!user) {
      ctx.status = 401;
      ctx.body = { error: 'Token inválido ou expirado' };
      return;
    }
    ctx.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch (error) {
    ctx.status = 401;
    ctx.body = { error: 'Token inválido ou expirado' };
    return;
  }

  await next();
};
