const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const {
  getAll,
  getById,
  create,
  update,
  remove,
} = require('../controllers/conversationController');

const canRead = [authMiddleware, requireRole('admin', 'gerente', 'funcionario', 'cliente')];
const canWrite = [authMiddleware, requireRole('admin', 'gerente', 'funcionario')];
const canDelete = [authMiddleware, requireRole('admin', 'gerente')];

module.exports = function registerConversationRoutes(router, base = '') {
  router.get(base, ...canRead, getAll);
  router.get(`${base}/:id`, ...canRead, getById);
  router.post(base, ...canWrite, create);
  router.put(`${base}/:id`, ...canWrite, update);
  router.delete(`${base}/:id`, ...canDelete, remove);
};
