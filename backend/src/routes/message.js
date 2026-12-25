const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { sendMessage, getMessages, getByConversation } = require('../controllers/messageController');

router.use(authMiddleware);

router.post('/', sendMessage);
router.get('/', getMessages);
router.get('/:conversationId', getByConversation);

module.exports = router;
