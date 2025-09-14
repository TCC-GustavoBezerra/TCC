import { defineEventHandler, readBody } from 'h3';
import connectToDatabase from '~~/server/utils/mongodb';
import Folder from '~~/server/models/Folder';
import mongoose from 'mongoose';

export default defineEventHandler(async (event) => {
    await connectToDatabase();
    const body = await readBody(event);
    const { title, parentId } = body;
    const userId = event.context.user.userId;

    if (!userId) {
        event.node.res.statusCode = 401;
        return { message: 'Autenticação necessária.' };
    }

    if (!title || title.trim() === '') {
        event.node.res.statusCode = 400;
        return { message: 'O título da pasta é obrigatório.' };
    }

    try {
        const existingFolder = await Folder.findOne({ title, userId, parent: parentId || null });
        if (existingFolder) {
            event.node.res.statusCode = 409; // Conflict
            return { message: `Já existe uma pasta com o título "${title}" neste local.` };
        }

        const newFolder = new Folder({
            title,
            userId,
            parent: parentId || null,
        });

        await newFolder.save();

        if (parentId && mongoose.Types.ObjectId.isValid(parentId)) {
            await Folder.findByIdAndUpdate(parentId, {
                $push: { children: newFolder._id }
            });
        }

        event.node.res.statusCode = 201;
        return newFolder;
    } catch (error) {
        event.node.res.statusCode = 500;
        return { message: 'Erro interno do servidor ao criar pasta.' };
    }
});
