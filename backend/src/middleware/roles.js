const ROLES = ['admin', 'gerente', 'funcionario', 'cliente'];

function requireRole(...allowed) {
  return async (ctx, next) => {
    if (!ctx.user) {
      ctx.status = 401;
      ctx.body = { error: 'Token não fornecido' };
      return;
    }
    if (!allowed.includes(ctx.user.role)) {
      ctx.status = 403;
      ctx.body = { error: 'Acesso negado' };
      return;
    }
    await next();
  };
}

module.exports = { requireRole, ROLES };
