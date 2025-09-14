import { defineEventHandler, readMultipartFormData } from 'h3';
import connectToDatabase from '../../utils/mongodb';
import User from '../../models/User';
import { hashPassword } from '../../utils/auth';
import { promises as fs } from 'fs';
import path from 'path';

export default defineEventHandler(async (event) => {
  const formData = await readMultipartFormData(event);
  if (!formData) {
    event.node.res.statusCode = 400;
    return { message: 'Dados do formulário inválidos.' };
  }

  let name = '';
  let email = '';
  let password = '';
  let avatar: Buffer | undefined;
  let avatarFilename: string | undefined;

  for (const field of formData) {
    if (field.name === 'name') {
      name = field.data.toString();
    } else if (field.name === 'email') {
      email = field.data.toString();
    } else if (field.name === 'password') {
      password = field.data.toString();
    } else if (field.name === 'avatar' && field.filename) {
      avatar = field.data;
      avatarFilename = field.filename;
    }
  }

  if (!name || !email || !password) {
    event.node.res.statusCode = 422;
    return { message: 'Nome, email e senha são obrigatórios.' };
  }

  if (password.trim().length < 7) {
    event.node.res.statusCode = 422;
    return { message: 'A senha deve ter pelo menos 7 caracteres.' };
  }

  await connectToDatabase();

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    event.node.res.statusCode = 422;
    return { message: 'Usuário já existe!' };
  }

  let avatarPath: string | undefined;
  if (avatar && avatarFilename) {
    const uploadDir = path.join(process.cwd(), 'public/uploads');
    await fs.mkdir(uploadDir, { recursive: true });
    const uniqueFilename = `${Date.now()}-${avatarFilename}`;
    avatarPath = `/uploads/${uniqueFilename}`;
    await fs.writeFile(path.join(uploadDir, uniqueFilename), avatar);
  }

  const hashedPassword = await hashPassword(password);

  const newUser = new User({
    name,
    email,
    password: hashedPassword,
    avatarUrl: avatarPath
  });

  await newUser.save();

  event.node.res.statusCode = 201;
  return { message: 'Usuário criado com sucesso!' };
});