import { defineEventHandler, getCookie, setCookie } from 'h3';
import { verifyAuthToken } from '../utils/auth';
import User from '../models/User'

export default defineEventHandler(async (event) => {
    if (!event.path.startsWith('/api')) return;

    const publicRoutes = ['/api/login', '/api/register', '/api/logout'];
    const normalizedPath = event.path.split('?')[0];
    if (publicRoutes.includes(normalizedPath)) {
        return;
    }

    const token = getCookie(event, 'auth_token');
    if (!token) {
        event.context.user = null;
        return;
    }

    const userId = verifyAuthToken(token);
    if (!userId) {
        setCookie(event, 'auth_token', '', {
            maxAge: 0,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
        });
        event.context.user = null;
        return;
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
        event.context.user = null;
        return;
    }

    event.context.user = {
        userId: user._id.toString(),
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
    };
});