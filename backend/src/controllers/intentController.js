const Intent = require('../models/intentModel');

exports.postIntents = async (req, res) => {
  try {
    const { intent, description, examples } = req.body;
    const intentDoc = new Intent({ intent, description, examples });
    const saved = await intentDoc.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getIntents = async (req, res) => {
  try {
    const intents = await Intent.find().sort({ createdAt: -1 });
    res.json(intents);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar intents' });
  }
};
