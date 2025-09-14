// server/utils/auth.ts
import { hash, compare } from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function hashPassword(password: string) {
  const hashedPassword = await hash(password, 12);
  return hashedPassword;
}

export async function verifyPassword(password: string, hashedPassword: string) {
  const isValid = await compare(password, hashedPassword);
  return isValid;
}

export function generateAuthToken(userId: string) {
  const config = useRuntimeConfig();
  if (!config.jwtSecret) {
    throw new Error('JWT_SECRET not defined in runtime config');
  }
  return jwt.sign({ userId }, config.jwtSecret as string, { expiresIn: '1h' });
}

export function verifyAuthToken(token: string) {
  const config = useRuntimeConfig();
  if (!config.jwtSecret) {
    throw new Error('JWT_SECRET not defined in runtime config');
  }
  try {
    const decoded = jwt.verify(token, config.jwtSecret as string) as { userId: string };
    return decoded.userId;
  } catch (error) {
    return null;
  }
}