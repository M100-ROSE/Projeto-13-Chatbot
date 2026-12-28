const authMiddleware = require('../middleware/auth');
const {
  postKnowledge,
  getKnowledge,
  updateKnowledge,
  removeKnowledge,
} = require('../controllers/knowledgeBaseController');

module.exports = function registerKnowledgeRoutes(router, base = '') {
  router.get(base, authMiddleware, getKnowledge);
  router.post(base, authMiddleware, postKnowledge);
  router.put(`${base}/:id`, authMiddleware, updateKnowledge);
  router.delete(`${base}/:id`, authMiddleware, removeKnowledge);
};
