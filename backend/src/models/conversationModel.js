const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  conversationId: {
    type: String,
    required: [true, 'ID da conversa é obrigatório'],
    unique: true,
  },
  text: {
    type: String,
    required: [true, 'Conteúdo da conversa é obrigatório'],
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: ['User'],
    required: [true, 'Usuário associado à conversa'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Conversation', conversationSchema);
