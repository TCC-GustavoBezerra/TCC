import { defineEventHandler } from 'h3';
import Folder from '~~/server/models/Folder';
import { isValidObjectId } from 'mongoose';

export default defineEventHandler(async (event) => {
    const folderId = event.context.params?.id;

    if (!folderId || !isValidObjectId(folderId)) {
        event.res.statusCode = 400;
        return { message: 'ID da pasta inválido.' };
    }

    try {
        const folder = await Folder.findById(folderId);

        if (!folder) {
            event.res.statusCode = 404;
            return { message: 'Pasta não encontrada.' };
        }

        return folder;
    } catch (error) {
        return { message: 'Erro interno do servidor.' };
    }
});
