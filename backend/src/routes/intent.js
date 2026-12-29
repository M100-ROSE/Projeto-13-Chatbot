const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const {
  postIntents,
  getIntents,
  updateIntent,
  removeIntent,
} = require('../controllers/intentController');

const canRead = [authMiddleware, requireRole('admin', 'gerente', 'funcionario')];
const canWrite = [authMiddleware, requireRole('admin', 'gerente')];
const canDelete = [authMiddleware, requireRole('admin', 'gerente')];

module.exports = function registerIntentRoutes(router, base = '') {
  router.get(base, ...canRead, getIntents);
  router.post(base, ...canWrite, postIntents);
  router.put(`${base}/:id`, ...canWrite, updateIntent);
  router.delete(`${base}/:id`, ...canDelete, removeIntent);
};
