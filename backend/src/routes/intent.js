const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { postIntents, getIntents } = require('../controllers/intentController');

router.use(authMiddleware);

router.post('/', postIntents);
router.get('/', getIntents);

module.exports = router;
