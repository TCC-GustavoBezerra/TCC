import { defineEventHandler, getQuery } from 'h3';
import connectToDatabase from '~~/server/utils/mongodb';
import Note from '~~/server/models/Note';

export default defineEventHandler(async (event) => {
  await connectToDatabase();
  const { folderId, limit } = getQuery(event);

  const userId = event.context.user?.userId;

  if (!userId) {
    event.node.res.statusCode = 401;
    return { message: 'Não autorizado: O ID do usuário é obrigatório para acessar notas.' };
  }

  const query: any = { userId };
  if (folderId && folderId !== 'null') {
    query.folderId = folderId;
  }

  try {
    const notes = await Note.find(query)
      .populate('folderId')
      .sort({ createdAt: -1 })
      .limit(limit ? parseInt(limit as string, 10) : 10);

    return notes;
  } catch (error) {
    event.node.res.statusCode = 500;
    return { message: 'Erro interno do servidor ao buscar notas.' };
  }
});
