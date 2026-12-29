const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

module.exports = function registerAuthRoutes(router, base = '') {
  router.post(`${base}/register`, authController.register);
  router.post(`${base}/login`, authController.login);

  // Gerenciamento de papéis exclusivo de administradores.
  router.get(`${base}/users`, authMiddleware, requireRole('admin'), authController.listUsers);
  router.put(`${base}/users/:id/role`, authMiddleware, requireRole('admin'), authController.updateUserRole);
};
