import { defineEventHandler, readBody } from 'h3';
import User from '~~/server/models/User';
import connectToDatabase from '~~/server/utils/mongodb';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { email, password } = body;

  if (!email || !password) {
    event.node.res.statusCode = 422;
    return { message: 'Por favor, insira um e-mail e uma senha' };
  }

  try {
    await connectToDatabase();
    const user = await User.findOne({ email });

    if (!user) {
      event.node.res.statusCode = 401;
      return { message: 'Credenciais inválidas - usuário não encontrado' };
    }

    const isValid = await verifyPassword(password, user.password);

    if (!isValid) {
      event.node.res.statusCode = 401;
      return { message: 'Credenciais inválidas - verifique sua senha' };
    }

    const token = generateAuthToken(user._id.toString());

    event.node.res.statusCode = 200;
    return {
      message: 'Login realizado com sucesso!',
      token,
      email: user.email,
      userId: user._id.toString(),
      name: user.name,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt
    };
  } catch (error) {
    event.node.res.statusCode = 500;
    return { message: 'Erro interno no servidor' };
  }
});