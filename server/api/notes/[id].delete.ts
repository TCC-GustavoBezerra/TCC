import { defineEventHandler, getRouterParams } from 'h3';
import connectToDatabase from '~~/server/utils/mongodb';
import Note from '~~/server/models/Note';

export default defineEventHandler(async (event) => {
  await connectToDatabase();
  const { id } = getRouterParams(event);
  const userId = event.context.user.userId;

  if (!userId) {
    event.node.res.statusCode = 401;
    return { message: 'Autenticação necessária' };
  }

  if (!id) {
    event.node.res.statusCode = 400;
    return { message: 'O ID da nota é obrigatório' };
  }

  const note = await Note.findOne({ _id: id, userId });

  if (!note) {
    event.node.res.statusCode = 404;
    return { message: 'Nota não encontrada ou você não tem permissão' };
  }

  await note.deleteOne();
  event.node.res.statusCode = 200;
  return { message: 'Nota excluída com sucesso' };
});