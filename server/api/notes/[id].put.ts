import { defineEventHandler, readBody, getRouterParams } from 'h3';
import connectToDatabase from '~~/server/utils/mongodb';
import Note from '~~/server/models/Note';

export default defineEventHandler(async (event) => {
  await connectToDatabase();
  const { id } = getRouterParams(event);
  const body = await readBody(event);
  const { title, contentHtml, contentText, folderId, tags } = body;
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

  note.title = title || note.title;
  note.contentHtml = contentHtml !== undefined ? contentHtml : note.contentHtml; // Atualizando contentHtml
  note.contentText = contentText !== undefined ? contentText : note.contentText; // Atualizando contentText
  note.folderId = folderId || note.folderId;
  note.tags = tags || note.tags;

  await note.save();
  event.node.res.statusCode = 200;
  return note;
});