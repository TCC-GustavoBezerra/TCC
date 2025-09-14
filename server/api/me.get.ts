// server/api/me.get.ts
import { defineEventHandler } from 'h3';

export default defineEventHandler((event) => {
    if (!event.context.user) {
        return { status: 401, message: 'Não autenticado' };
    }
    return event.context.user;
});
