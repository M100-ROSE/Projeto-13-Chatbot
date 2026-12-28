module.exports = function registerUsuariosRoutes(router, base = '') {
  router.get(base, async (ctx) => {
    ctx.body = { message: 'Endpoint usuarios placeholder' };
  });
};
