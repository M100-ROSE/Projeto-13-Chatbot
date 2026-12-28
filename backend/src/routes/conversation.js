const authMiddleware = require('../middleware/auth');
const {
  getAll,
  getById,
  create,
  update,
  remove,
} = require('../controllers/conversationController');

module.exports = function registerConversationRoutes(router, base = '') {
  router.get(base, authMiddleware, getAll);
  router.get(`${base}/:id`, authMiddleware, getById);
  router.post(base, authMiddleware, create);
  router.put(`${base}/:id`, authMiddleware, update);
  router.delete(`${base}/:id`, authMiddleware, remove);
};
