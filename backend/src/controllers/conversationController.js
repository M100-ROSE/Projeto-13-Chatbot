const crypto = require('crypto');
const Conversation = require('../models/conversationModel');
const { isValidObjectId, handleError } = require('../utils/http');

exports.getAll = async (ctx) => {
  try {
    const conversations = await Conversation.find({ userId: ctx.user.id })
      .sort({ createdAt: -1 });
    ctx.body = conversations;
  } catch (error) {
    handleError(ctx, error, 'Erro ao listar conversas');
  }
};

exports.getById = async (ctx) => {
  try {
    const { id } = ctx.params;
    if (!isValidObjectId(id)) {
      ctx.status = 400;
      ctx.body = { error: 'ID inválido' };
      return;
    }
    const conv = await Conversation.findById(id);
    if (!conv) {
      ctx.status = 404;
      ctx.body = { error: 'Conversa não encontrada' };
      return;
    }
    ctx.body = conv;
  } catch (error) {
    handleError(ctx, error, 'Erro ao buscar conversa');
  }
};

exports.create = async (ctx) => {
  try {
    const { conversationId, text } = ctx.request.body || {};
    const conversation = new Conversation({
      conversationId: conversationId || crypto.randomUUID(),
      text,
      userId: ctx.user.id,
    });
    const saved = await conversation.save();
    ctx.status = 201;
    ctx.body = saved;
  } catch (error) {
    handleError(ctx, error, 'Erro ao criar conversa');
  }
};

exports.update = async (ctx) => {
  try {
    const { id } = ctx.params;
    if (!isValidObjectId(id)) {
      ctx.status = 400;
      ctx.body = { error: 'ID inválido' };
      return;
    }
    const { text } = ctx.request.body || {};
    const conv = await Conversation.findByIdAndUpdate(
      id,
      { text },
      { new: true, runValidators: true }
    );
    if (!conv) {
      ctx.status = 404;
      ctx.body = { error: 'Conversa não encontrada' };
      return;
    }
    ctx.body = conv;
  } catch (error) {
    handleError(ctx, error, 'Erro ao atualizar conversa');
  }
};

exports.remove = async (ctx) => {
  try {
    const { id } = ctx.params;
    if (!isValidObjectId(id)) {
      ctx.status = 400;
      ctx.body = { error: 'ID inválido' };
      return;
    }
    const conv = await Conversation.findByIdAndDelete(id);
    if (!conv) {
      ctx.status = 404;
      ctx.body = { error: 'Conversa não encontrada' };
      return;
    }
    ctx.body = { message: 'Conversa removida com sucesso' };
  } catch (error) {
    handleError(ctx, error, 'Erro ao remover conversa');
  }
};
