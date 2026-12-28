const Message = require('../models/messageModel');
const { isValidObjectId, handleError } = require('../utils/http');

const MESSAGE_FIELDS = ['conversationId', 'sender', 'receiver', 'content'];

function pick(source, fields) {
  const result = {};
  fields.forEach((field) => {
    if (source && source[field] !== undefined) {
      result[field] = source[field];
    }
  });
  return result;
}

exports.sendMessage = async (ctx) => {
  try {
    const { conversationId, sender, receiver, content } = ctx.request.body || {};
    if (!conversationId || !sender || !content) {
      ctx.status = 400;
      ctx.body = { error: 'conversationId, sender e content são obrigatórios' };
      return;
    }
    const message = new Message({
      conversationId,
      sender,
      receiver: receiver || (sender === 'user' ? 'customer' : 'user'),
      content,
      timestamp: Date.now(),
    });
    const saved = await message.save();
    ctx.status = 201;
    ctx.body = saved;
  } catch (error) {
    handleError(ctx, error, 'Erro ao enviar mensagem');
  }
};

exports.getMessages = async (ctx) => {
  try {
    const { conversationId, sender, receiver } = ctx.query || {};
    const query = {};
    if (conversationId) query.conversationId = conversationId;
    if (sender) query.sender = sender;
    if (receiver) query.receiver = receiver;
    const messages = await Message.find(query).sort({ timestamp: -1 });
    ctx.body = messages;
  } catch (error) {
    handleError(ctx, error, 'Erro ao listar mensagens');
  }
};

exports.getByConversation = async (ctx) => {
  try {
    const { conversationId } = ctx.params;
    const messages = await Message.find({ conversationId }).sort({
      timestamp: -1,
    });
    ctx.body = messages;
  } catch (error) {
    handleError(ctx, error, 'Erro ao buscar mensagens');
  }
};

exports.updateMessage = async (ctx) => {
  try {
    const { id } = ctx.params;
    if (!isValidObjectId(id)) {
      ctx.status = 400;
      ctx.body = { error: 'ID inválido' };
      return;
    }
    const updated = await Message.findByIdAndUpdate(
      id,
      pick(ctx.request.body, MESSAGE_FIELDS),
      { new: true, runValidators: true }
    );
    if (!updated) {
      ctx.status = 404;
      ctx.body = { error: 'Mensagem não encontrada' };
      return;
    }
    ctx.body = updated;
  } catch (error) {
    handleError(ctx, error, 'Erro ao atualizar mensagem');
  }
};

exports.removeMessage = async (ctx) => {
  try {
    const { id } = ctx.params;
    if (!isValidObjectId(id)) {
      ctx.status = 400;
      ctx.body = { error: 'ID inválido' };
      return;
    }
    const removed = await Message.findByIdAndDelete(id);
    if (!removed) {
      ctx.status = 404;
      ctx.body = { error: 'Mensagem não encontrada' };
      return;
    }
    ctx.body = { message: 'Mensagem removida com sucesso' };
  } catch (error) {
    handleError(ctx, error, 'Erro ao remover mensagem');
  }
};
