import { defineEventHandler, getQuery } from 'h3';
import connectToDatabase from '~~/server/utils/mongodb';
import Note from '~~/server/models/Note';
import Folder from '~~/server/models/Folder';

export default defineEventHandler(async (event) => {
    try {
        await connectToDatabase();
        const query = getQuery(event);
        const q = query.q as string;
        const userId = event.context.user?.userId;

        if (!q || q.trim() === '') {
            return { notes: [], folders: [] };
        }

        //full-text notas
        const notes = await Note.find(
            { userId, $text: { $search: q } },
            { score: { $meta: 'textScore' } }
        )
            .select('_id title contentText createdAt updatedAt score')
            .sort({ score: { $meta: 'textScore' }, updatedAt: -1 })
            .limit(20);

        //full-text pastas
        const folders = await Folder.find(
            { userId, $text: { $search: q } },
            { score: { $meta: 'textScore' } }
        )
            .select('_id title createdAt updatedAt score')
            .sort({ score: { $meta: 'textScore' }, updatedAt: -1 })
            .limit(10);

        return {
            notes: notes.map(note => ({
                _id: note._id.toString(),
                title: note.title,
                contentText: note.contentText,
                createdAt: note.createdAt,
                updatedAt: note.updatedAt,
                score: (note as any).score
            })),
            folders: folders.map(folder => ({
                _id: folder._id.toString(),
                title: folder.title,
                createdAt: folder.createdAt,
                updatedAt: folder.updatedAt,
                score: (folder as any).score
            }))
        };
    } catch (error) {
        throw createError({
            statusCode: 500,
            statusMessage: 'Erro interno do servidor ao buscar resultados'
        });
    }
});
