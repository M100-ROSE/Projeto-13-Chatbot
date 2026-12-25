const Conversation = require('../models/conversationModel');

exports.getAll = async (req, res) => {
  try {
    const conversations = await Conversation.find({ userId: req.user?.id })
      .sort({ createdAt: -1 });
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar conversas' });
  }
};

exports.getById = async (req, res) => {
  try {
    const conv = await Conversation.findById(req.params.id);
    if (!conv) {
      return res.status(404).json({ error: 'Conversa não encontrada' });
    }
    res.json(conv);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar conversa' });
  }
};

exports.create = async (req, res) => {
  try {
    const { text, userId } = req.body;
    const conversation = new Conversation({ text, userId });
    const saved = await conversation.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    const conv = await Conversation.findByIdAndUpdate(
      id,
      { text },
      { new: true, runValidators: true }
    );
    if (!conv) {
      return res.status(404).json({ error: 'Conversa não encontrada' });
    }
    res.json(conv);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar conversa' });
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    await Conversation.findByIdAndDelete(id);
    res.json({ message: 'Conversa removida com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover conversa' });
  }
};
