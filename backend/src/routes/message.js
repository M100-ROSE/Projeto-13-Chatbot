const authMiddleware = require('../middleware/auth');
const {
  sendMessage,
  getMessages,
  getByConversation,
  updateMessage,
  removeMessage,
} = require('../controllers/messageController');

module.exports = function registerMessageRoutes(router, base = '') {
  router.get(base, authMiddleware, getMessages);
  router.post(base, authMiddleware, sendMessage);
  router.get(`${base}/:conversationId`, authMiddleware, getByConversation);
  router.put(`${base}/:id`, authMiddleware, updateMessage);
  router.delete(`${base}/:id`, authMiddleware, removeMessage);
};
