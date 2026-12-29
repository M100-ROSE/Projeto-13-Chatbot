const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const {
  sendMessage,
  getMessages,
  getByConversation,
  updateMessage,
  removeMessage,
} = require('../controllers/messageController');

const canRead = [authMiddleware, requireRole('admin', 'gerente', 'funcionario', 'cliente')];
const canWrite = [authMiddleware, requireRole('admin', 'gerente', 'funcionario')];
const canDelete = [authMiddleware, requireRole('admin', 'gerente')];

module.exports = function registerMessageRoutes(router, base = '') {
  router.get(base, ...canRead, getMessages);
  router.post(base, ...canWrite, sendMessage);
  router.get(`${base}/:conversationId`, ...canRead, getByConversation);
  router.put(`${base}/:id`, ...canWrite, updateMessage);
  router.delete(`${base}/:id`, ...canDelete, removeMessage);
};
