import { defineEventHandler, readBody } from 'h3';
import Note from '~~/server/models/Note';
import connectToDatabase from '~~/server/utils/mongodb';

export default defineEventHandler(async (event) => {
  await connectToDatabase();
  const body = await readBody(event);
  const { title, contentJson, contentHtml, contentText, folderId, tags } = body;
  const userId = event.context.user.userId;

  if (!title || !userId) {
    event.node.res.statusCode = 422;
    return { message: 'O título e o ID do usuário são obrigatórios' };
  }

  const note = new Note({
    title,
    contentJson: contentJson || {},
    contentHtml: contentHtml || '',
    contentText: contentText || '',
    userId,
    folderId: folderId || null,
    tags: tags || [],
  });

  await note.save();
  event.node.res.statusCode = 201;
  return note;
});