module.exports = function registerFinanceiroRoutes(router, base = '') {
  router.get(base, async (ctx) => {
    ctx.body = { message: 'Endpoint financeiro placeholder' };
  });
};
