const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const estoqueController = require('../controllers/estoqueController');

const canRead = [authMiddleware, requireRole('admin', 'gerente', 'funcionario')];
const canWrite = [authMiddleware, requireRole('admin', 'gerente')];
const canDelete = [authMiddleware, requireRole('admin')];

module.exports = function registerEstoqueRoutes(router, base = '') {
  router.get(base, ...canRead, estoqueController.getAll);
  router.get(`${base}/:id`, ...canRead, estoqueController.getById);
  router.post(base, ...canWrite, estoqueController.create);
  router.put(`${base}/:id`, ...canWrite, estoqueController.update);
  router.delete(`${base}/:id`, ...canDelete, estoqueController.remove);
  router.put(`${base}/:id/stock`, ...canWrite, estoqueController.updateStock);
};
