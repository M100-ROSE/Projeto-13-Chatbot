const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { postKnowledge, getKnowledge } = require('../controllers/knowledgeBaseController');

router.use(authMiddleware);

router.post('/', postKnowledge);
router.get('/', getKnowledge);

module.exports = router;
