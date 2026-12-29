require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/userModel');

async function createAdmin({
  name = process.env.ADMIN_NAME,
  email = process.env.ADMIN_EMAIL,
  password = process.env.ADMIN_PASSWORD,
  mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/chatbot_db',
} = {}) {
  if (!name || !email || !password) {
    throw new Error('Defina ADMIN_NAME, ADMIN_EMAIL e ADMIN_PASSWORD no ambiente');
  }
  if (String(password).length < 6) {
    throw new Error('ADMIN_PASSWORD precisa ter ao menos 6 caracteres');
  }
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoUri);
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const hashedPassword = await bcrypt.hash(password, 10);
  let user = await User.findOne({ email: normalizedEmail });
  if (user) {
    user.name = name;
    user.role = 'admin';
    user.password = hashedPassword;
    await user.save();
    return { user, created: false };
  }
  user = new User({ name, email: normalizedEmail, password: hashedPassword, role: 'admin' });
  await user.save();
  return { user, created: true };
}

async function main() {
  const { user, created } = await createAdmin();
  console.log(`${created ? 'Admin criado' : 'Admin atualizado'}: ${user.email}`);
  await mongoose.disconnect();
}

if (require.main === module) {
  main().catch(async (error) => {
    console.error('Falha ao criar admin:', error.message);
    try {
      await mongoose.disconnect();
    } catch (e) {
      // ignore
    }
    process.exit(1);
  });
}

module.exports = { createAdmin };
