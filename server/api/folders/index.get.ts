import { defineEventHandler } from 'h3';
import connectToDatabase from '~~/server/utils/mongodb';
import Folder from '~~/server/models/Folder';

export default defineEventHandler(async (event) => {
    await connectToDatabase();
    const userId = event.context.user?.userId;

    if (!userId) {
        event.node.res.statusCode = 401;
        return { message: 'Autenticação necessária.' };
    }

    try {
        const folders = await Folder.find({ userId }).sort({ title: 1 });
        return folders;
    } catch (error) {
        event.node.res.statusCode = 500;
        return { message: 'Erro interno do servidor ao buscar pastas.' };
    }
});