const Intent = require('../models/intentModel');
const { isValidObjectId, handleError } = require('../utils/http');

const INTENT_FIELDS = ['intent', 'description', 'examples'];

function pick(source, fields) {
  const result = {};
  fields.forEach((field) => {
    if (source && source[field] !== undefined) {
      result[field] = source[field];
    }
  });
  return result;
}

exports.postIntents = async (ctx) => {
  try {
    const intentDoc = new Intent(pick(ctx.request.body, INTENT_FIELDS));
    const saved = await intentDoc.save();
    ctx.status = 201;
    ctx.body = saved;
  } catch (error) {
    handleError(ctx, error, 'Erro ao criar intenção');
  }
};

exports.getIntents = async (ctx) => {
  try {
    const intents = await Intent.find().sort({ createdAt: -1 });
    ctx.body = intents;
  } catch (error) {
    handleError(ctx, error, 'Erro ao listar intenções');
  }
};

exports.updateIntent = async (ctx) => {
  try {
    const { id } = ctx.params;
    if (!isValidObjectId(id)) {
      ctx.status = 400;
      ctx.body = { error: 'ID inválido' };
      return;
    }
    const updated = await Intent.findByIdAndUpdate(
      id,
      pick(ctx.request.body, INTENT_FIELDS),
      { new: true, runValidators: true }
    );
    if (!updated) {
      ctx.status = 404;
      ctx.body = { error: 'Intenção não encontrada' };
      return;
    }
    ctx.body = updated;
  } catch (error) {
    handleError(ctx, error, 'Erro ao atualizar intenção');
  }
};

exports.removeIntent = async (ctx) => {
  try {
    const { id } = ctx.params;
    if (!isValidObjectId(id)) {
      ctx.status = 400;
      ctx.body = { error: 'ID inválido' };
      return;
    }
    const removed = await Intent.findByIdAndDelete(id);
    if (!removed) {
      ctx.status = 404;
      ctx.body = { error: 'Intenção não encontrada' };
      return;
    }
    ctx.body = { message: 'Intenção removida com sucesso' };
  } catch (error) {
    handleError(ctx, error, 'Erro ao remover intenção');
  }
};
