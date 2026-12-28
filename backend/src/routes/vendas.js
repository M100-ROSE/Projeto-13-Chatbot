module.exports = function registerVendasRoutes(router, base = '') {
  router.get(base, async (ctx) => {
    ctx.body = { message: 'Endpoint vendas placeholder' };
  });
};
