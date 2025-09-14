import { defineEventHandler } from 'h3';
import connectToDatabase from '~~/server/utils/mongodb';
import Note from '~~/server/models/Note';
import Folder from '~~/server/models/Folder';

export default defineEventHandler(async (event) => {
    await connectToDatabase();

    const userId = event.context.user?.userId;

    if (!userId) {
        event.node.res.statusCode = 401;
        return { message: 'Não autorizado: O ID do usuário é obrigatório.' };
    }

    try {
        const totalNotes = await Note.countDocuments({ userId });
        const totalFolders = await Folder.countDocuments({ userId });
        const notesWithTags = await Note.find({ userId }, { tags: 1 });
        const allTags = notesWithTags.flatMap(note => note.tags || []);
        const uniqueTags = Array.from(new Set(allTags));
        const totalTags = uniqueTags.length;

        const totalNotesWithoutFolder = await Note.countDocuments({
            userId,
            $or: [
                { folderId: null },
                { folderId: { $exists: false } }
            ]
        }) || 0;

        return {
            totalNotes,
            totalFolders,
            totalTags,
            totalNotesWithoutFolder
        };
    } catch (err) {
        event.node.res.statusCode = 500;
        return { message: 'Erro interno ao calcular totais.' };
    }
});
