const path = require('path');
const fs = require('fs');

describe('Chatbot Backend - estrutura de arquivos', () => {
  it('modelo Conversation existe', () => {
    const p = path.resolve(__dirname, '..', 'src', 'Models', 'conversationModel.js');
    expect(fs.existsSync(p)).toBe(true);
  });

  it('modelo Message existe', () => {
    const p = path.resolve(__dirname, '..', 'src', 'Models', 'messageModel.js');
    expect(fs.existsSync(p)).toBe(true);
  });

  it('modelo Intent existe', () => {
    const p = path.resolve(__dirname, '..', 'src', 'Models', 'intentModel.js');
    expect(fs.existsSync(p)).toBe(true);
  });

  it('modelo Knowledge existe', () => {
    const p = path.resolve(__dirname, '..', 'src', 'Models', 'knowledgeBaseModel.js');
    expect(fs.existsSync(p)).toBe(true);
  });

  it('rotas de chatbot existem', () => {
    const rotas = ['conversation', 'message', 'intent', 'knowledge'];
    for (const r of rotas) {
      const p = path.resolve(__dirname, '..', 'src', 'Routes', `${r}.js`);
      expect(fs.existsSync(p)).toBe(true);
    }
  });

  it('controladores de chatbot existem', () => {
    const controladores = [
      'conversationController',
      'messageController',
      'intentController',
      'knowledgeBaseController',
    ];
    for (const c of controladores) {
      const p = path.resolve(__dirname, '..', 'src', 'Controllers', `${c}.js`);
      expect(fs.existsSync(p)).toBe(true);
    }
  });
});
