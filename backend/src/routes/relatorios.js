module.exports = function registerRelatoriosRoutes(router, base = '') {
  router.get(base, async (ctx) => {
    ctx.body = { message: 'Endpoint relatorios placeholder' };
  });
};
