const Message = require('../models/messageModel');

exports.sendMessage = async (req, res) => {
  try {
    const { conversationId, sender, receiver, content } = req.body;
    const message = new Message({
      conversationId,
      sender,
      receiver: sender === 'user' ? 'customer' : 'user',
      content,
      timestamp: Date.now(),
    });
    const saved = await message.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao enviar mensagem' });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { conversationId, sender, receiver } = req.query;
    let query = {};
    if (conversationId) query.conversationId = conversationId;
    if (sender) query.sender = sender;
    if (receiver) query.receiver = receiver;
    const messages = await Message.find(query).sort({ timestamp: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar mensagens' });
  }
};

exports.getByConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const messages = await Message.find({ conversationId }).sort({
      timestamp: -1,
    });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar mensagens' });
  }
};
