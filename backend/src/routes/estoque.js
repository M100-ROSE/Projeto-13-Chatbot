const authMiddleware = require('../middleware/auth');
const estoqueController = require('../controllers/estoqueController');

module.exports = function registerEstoqueRoutes(router, base = '') {
  router.get(base, authMiddleware, estoqueController.getAll);
  router.get(`${base}/:id`, authMiddleware, estoqueController.getById);
  router.post(base, authMiddleware, estoqueController.create);
  router.put(`${base}/:id`, authMiddleware, estoqueController.update);
  router.delete(`${base}/:id`, authMiddleware, estoqueController.remove);
  router.put(`${base}/:id/stock`, authMiddleware, estoqueController.updateStock);
};
