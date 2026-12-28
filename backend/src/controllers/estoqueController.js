const Inventory = require('../models/inventoryModel');
const { isValidObjectId, handleError } = require('../utils/http');

const INVENTORY_FIELDS = [
  'name',
  'sku',
  'quantity',
  'minQuantity',
  'maxQuantity',
  'unit',
  'category',
  'price',
  'supplier',
  'status',
];

function pick(source, fields) {
  const result = {};
  fields.forEach((field) => {
    if (source && source[field] !== undefined) {
      result[field] = source[field];
    }
  });
  return result;
}

exports.getAll = async (ctx) => {
  try {
    const { category, lowStock } = ctx.query || {};
    const query = {};
    if (category) query.category = category;

    const inventories = await Inventory.find(query).sort({ name: 1 });
    ctx.body = lowStock === 'true'
      ? inventories.filter((item) => item.quantity <= item.minQuantity)
      : inventories;
  } catch (error) {
    handleError(ctx, error, 'Erro ao listar itens');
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
    const item = await Inventory.findById(id);
    if (!item) {
      ctx.status = 404;
      ctx.body = { error: 'Item não encontrado' };
      return;
    }
    ctx.body = item;
  } catch (error) {
    handleError(ctx, error, 'Erro ao buscar item');
  }
};

exports.create = async (ctx) => {
  try {
    const item = new Inventory(pick(ctx.request.body, INVENTORY_FIELDS));
    const saved = await item.save();
    ctx.status = 201;
    ctx.body = saved;
  } catch (error) {
    handleError(ctx, error, 'Erro ao criar item');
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
    const item = await Inventory.findByIdAndUpdate(
      id,
      pick(ctx.request.body, INVENTORY_FIELDS),
      { new: true, runValidators: true }
    );
    if (!item) {
      ctx.status = 404;
      ctx.body = { error: 'Item não encontrado' };
      return;
    }
    ctx.body = item;
  } catch (error) {
    handleError(ctx, error, 'Erro ao atualizar item');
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
    const item = await Inventory.findByIdAndDelete(id);
    if (!item) {
      ctx.status = 404;
      ctx.body = { error: 'Item não encontrado' };
      return;
    }
    ctx.body = { message: 'Item removido com sucesso' };
  } catch (error) {
    handleError(ctx, error, 'Erro ao remover item');
  }
};

exports.updateStock = async (ctx) => {
  try {
    const { id } = ctx.params;
    if (!isValidObjectId(id)) {
      ctx.status = 400;
      ctx.body = { error: 'ID inválido' };
      return;
    }
    const { quantity } = ctx.request.body || {};
    if (quantity === undefined || quantity === null || quantity === '') {
      ctx.status = 400;
      ctx.body = { error: 'Quantidade é obrigatória' };
      return;
    }
    const numericQuantity = Number(quantity);
    if (!Number.isFinite(numericQuantity) || numericQuantity < 0) {
      ctx.status = 400;
      ctx.body = { error: 'Quantidade deve ser um número não negativo' };
      return;
    }

    const item = await Inventory.findById(id);
    if (!item) {
      ctx.status = 404;
      ctx.body = { error: 'Item não encontrado' };
      return;
    }

    item.quantity = numericQuantity;
    item.lastStockUpdate = new Date();
    ctx.body = await item.save();
  } catch (error) {
    handleError(ctx, error, 'Erro ao atualizar estoque');
  }
};
