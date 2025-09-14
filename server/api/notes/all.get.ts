import { defineEventHandler } from 'h3';
import connectToDatabase from '~~/server/utils/mongodb';
import Note from '~~/server/models/Note';

export default defineEventHandler(async (event) => {
    await connectToDatabase();

    const userId = event.context.user?.userId;

    if (!userId) {
        event.node.res.statusCode = 401;
        return { message: 'Autenticação necessária.' };
    }

    try {
        const notes = await Note.find({ userId })
            .populate('folderId')
            .sort({ createdAt: -1 });

        return notes;
    } catch (error) {
        event.node.res.statusCode = 500;
        return { message: 'Erro interno do servidor ao buscar notas.' };
    }
});