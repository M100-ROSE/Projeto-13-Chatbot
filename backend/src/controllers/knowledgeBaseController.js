const Knowledge = require('../models/knowledgeBaseModel');

exports.postKnowledge = async (req, res) => {
  try {
    const { question, answer, category } = req.body;
    const doc = new Knowledge({ question, answer, category });
    const saved = await doc.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getKnowledge = async (req, res) => {
  try {
    const knowledge = await Knowledge.find().sort({ createdAt: -1 });
    res.json(knowledge);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar conhecimento' });
  }
};
