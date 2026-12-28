const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

function isValidObjectId(id) {
  return typeof id === 'string' && OBJECT_ID_PATTERN.test(id);
}

function handleError(ctx, error, fallbackMessage) {
  if (error && error.name === 'ValidationError') {
    ctx.status = 400;
    ctx.body = { error: error.message };
    return;
  }
  if (error && error.name === 'CastError') {
    ctx.status = 400;
    ctx.body = { error: 'ID inválido' };
    return;
  }
  if (error && error.code === 11000) {
    ctx.status = 400;
    ctx.body = { error: 'Registro duplicado' };
    return;
  }
  ctx.status = 500;
  ctx.body = { error: fallbackMessage };
}

module.exports = { isValidObjectId, handleError };
