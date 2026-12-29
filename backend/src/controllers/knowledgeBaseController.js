const Knowledge = require('../models/knowledgeBaseModel');
const { isValidObjectId, handleError } = require('../utils/http');

const KNOWLEDGE_FIELDS = ['question', 'answer', 'category'];

function pick(source, fields) {
  const result = {};
  fields.forEach((field) => {
    if (source && source[field] !== undefined) {
      result[field] = source[field];
    }
  });
  return result;
}

exports.postKnowledge = async (ctx) => {
  try {
    const doc = new Knowledge(pick(ctx.request.body, KNOWLEDGE_FIELDS));
    const saved = await doc.save();
    ctx.status = 201;
    ctx.body = saved;
  } catch (error) {
    handleError(ctx, error, 'Erro ao criar conhecimento');
  }
};

exports.getKnowledge = async (ctx) => {
  try {
    const knowledge = await Knowledge.find().sort({ createdAt: -1 });
    ctx.body = knowledge;
  } catch (error) {
    handleError(ctx, error, 'Erro ao listar conhecimento');
  }
};

exports.updateKnowledge = async (ctx) => {
  try {
    const { id } = ctx.params;
    if (!isValidObjectId(id)) {
      ctx.status = 400;
      ctx.body = { error: 'ID inválido' };
      return;
    }
    const updated = await Knowledge.findByIdAndUpdate(
      id,
      pick(ctx.request.body, KNOWLEDGE_FIELDS),
      { new: true, runValidators: true }
    );
    if (!updated) {
      ctx.status = 404;
      ctx.body = { error: 'Conhecimento não encontrado' };
      return;
    }
    ctx.body = updated;
  } catch (error) {
    handleError(ctx, error, 'Erro ao atualizar conhecimento');
  }
};

exports.removeKnowledge = async (ctx) => {
  try {
    const { id } = ctx.params;
    if (!isValidObjectId(id)) {
      ctx.status = 400;
      ctx.body = { error: 'ID inválido' };
      return;
    }
    const removed = await Knowledge.findByIdAndDelete(id);
    if (!removed) {
      ctx.status = 404;
      ctx.body = { error: 'Conhecimento não encontrado' };
      return;
    }
    ctx.body = { message: 'Conhecimento removido com sucesso' };
  } catch (error) {
    handleError(ctx, error, 'Erro ao remover conhecimento');
  }
};
