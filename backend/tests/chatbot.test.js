const fs = require('fs');
const path = require('path');
const Conversation = require('../src/models/conversationModel');

const src = path.join(__dirname, '..', 'src');

describe('Chatbot - Estrutura e modelos', () => {
  it('deve conter os models do domínio (caminhos em minúsculas)', () => {
    [
      'models/conversationModel.js',
      'models/messageModel.js',
      'models/intentModel.js',
      'models/knowledgeBaseModel.js',
    ].forEach((f) => expect(fs.existsSync(path.join(src, f))).toBe(true));
  });

  it('deve conter as rotas do domínio', () => {
    ['routes/conversation.js', 'routes/message.js', 'routes/intent.js', 'routes/knowledge.js'].forEach((f) =>
      expect(fs.existsSync(path.join(src, f))).toBe(true)
    );
  });

  it('deve rejeitar conversa sem conversationId, text ou userId', () => {
    const error = new Conversation({}).validateSync();
    expect(error.errors.conversationId).toBeDefined();
    expect(error.errors.text).toBeDefined();
    expect(error.errors.userId).toBeDefined();
  });

  it('deve aceitar conversa válida', () => {
    const error = new Conversation({
      conversationId: 'conv-1',
      text: 'Olá',
      userId: '60d0fe4f5311236168a109ca',
    }).validateSync();
    expect(error).toBeUndefined();
  });

  it('controller de base de conhecimento deve exportar funções', () => {
    const c = require('../src/controllers/knowledgeBaseController');
    expect(typeof c.postKnowledge).toBe('function');
    expect(typeof c.getKnowledge).toBe('function');
  });

  it('rotas do chatbot devem ser routers do Express', () => {
    ['conversation', 'message', 'intent', 'knowledge'].forEach((r) => {
      const router = require(`../src/routes/${r}`);
      expect(typeof router).toBe('function');
    });
  });
});
