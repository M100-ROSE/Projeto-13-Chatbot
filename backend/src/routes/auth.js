const authController = require('../controllers/authController');

module.exports = function registerAuthRoutes(router, base = '') {
  router.post(`${base}/register`, authController.register);
  router.post(`${base}/login`, authController.login);
};
