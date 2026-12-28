const authMiddleware = require('../middleware/auth');
const {
  postIntents,
  getIntents,
  updateIntent,
  removeIntent,
} = require('../controllers/intentController');

module.exports = function registerIntentRoutes(router, base = '') {
  router.get(base, authMiddleware, getIntents);
  router.post(base, authMiddleware, postIntents);
  router.put(`${base}/:id`, authMiddleware, updateIntent);
  router.delete(`${base}/:id`, authMiddleware, removeIntent);
};
