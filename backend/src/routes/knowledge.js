const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const {
  postKnowledge,
  getKnowledge,
  updateKnowledge,
  removeKnowledge,
} = require('../controllers/knowledgeBaseController');

const canRead = [authMiddleware, requireRole('admin', 'gerente', 'funcionario', 'cliente')];
const canWrite = [authMiddleware, requireRole('admin', 'gerente', 'funcionario')];
const canDelete = [authMiddleware, requireRole('admin', 'gerente')];

module.exports = function registerKnowledgeRoutes(router, base = '') {
  router.get(base, ...canRead, getKnowledge);
  router.post(base, ...canWrite, postKnowledge);
  router.put(`${base}/:id`, ...canWrite, updateKnowledge);
  router.delete(`${base}/:id`, ...canDelete, removeKnowledge);
};
