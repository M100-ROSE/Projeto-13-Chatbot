const mongoose = require('mongoose');

const knowledgeSchema = new mongoose.Schema({
  question: String,
  answer: String,
  category: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Knowledge', knowledgeSchema);
