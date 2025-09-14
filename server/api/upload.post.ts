import { defineEventHandler, readMultipartFormData } from 'h3';
import { writeFile } from 'node:fs/promises';
import { existsSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { randomUUID } from 'node:crypto';

export default defineEventHandler(async (event) => {
    const body = await readMultipartFormData(event);

    if (!body || body.length === 0) {
        event.node.res.statusCode = 400;
        return { error: 'Nenhum arquivo enviado.' };
    }

    const file = body.find(part => part.name === 'file');

    if (!file || !file.data || !file.filename) {
        event.node.res.statusCode = 400;
        return { error: 'Dados do arquivo inválidos.' };
    }
    const uploadsDir = join(process.cwd(), 'public', 'uploads');

    //cria o diretório se ele não existir
    if (!existsSync(uploadsDir)) {
        mkdirSync(uploadsDir, { recursive: true });
    }

    //nome de arquivo único para evitar conflitos
    const uniqueFilename = `${randomUUID()}${extname(file.filename)}`;
    const filePath = join(uploadsDir, uniqueFilename);

    try {
        await writeFile(filePath, file.data);

        const publicUrl = `/uploads/${uniqueFilename}`;

        event.node.res.statusCode = 201;
        return { url: publicUrl };

    } catch (error) {
        event.node.res.statusCode = 500;
        return { error: 'Erro interno do servidor ao salvar o arquivo.' };
    }
});
