const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { getJwtSecret } = require('../utils/jwtSecret');
const { handleError } = require('../utils/http');

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    getJwtSecret(),
    { expiresIn: '1h' }
  );
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

exports.login = async (ctx) => {
  try {
    const { email, password } = ctx.request.body || {};

    if (!email || !password) {
      ctx.status = 400;
      ctx.body = { error: 'E-mail e senha são obrigatórios' };
      return;
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) {
      ctx.status = 401;
      ctx.body = { error: 'Credenciais inválidas' };
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      ctx.status = 401;
      ctx.body = { error: 'Credenciais inválidas' };
      return;
    }

    ctx.body = {
      token: signToken(user),
      user: publicUser(user),
    };
  } catch (error) {
    if (error && error.message === 'JWT_SECRET não configurado') {
      ctx.status = 500;
      ctx.body = { error: error.message };
      return;
    }
    ctx.status = 500;
    ctx.body = { error: 'Erro interno do servidor' };
  }
};

exports.register = async (ctx) => {
  try {
    const { name, email, password, role } = ctx.request.body || {};

    if (!name || !email || !password) {
      ctx.status = 400;
      ctx.body = { error: 'Nome, e-mail e senha são obrigatórios' };
      return;
    }

    if (String(password).length < 6) {
      ctx.status = 400;
      ctx.body = { error: 'Senha precisa ter ao menos 6 caracteres' };
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      ctx.status = 400;
      ctx.body = { error: 'E-mail já cadastrado' };
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: role || 'funcionario',
    });

    await user.save();

    ctx.status = 201;
    ctx.body = {
      token: signToken(user),
      user: publicUser(user),
    };
  } catch (error) {
    if (error && error.message === 'JWT_SECRET não configurado') {
      ctx.status = 500;
      ctx.body = { error: error.message };
      return;
    }
    handleError(ctx, error, 'Erro interno do servidor');
  }
};
