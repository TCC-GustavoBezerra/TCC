
import { defineStore } from 'pinia';

interface AuthState {
  token: string | null;
  name: string | null;
  userEmail: string | null;
  userId: string | null;
  avatarUrl: string | null;
  isLoggedIn: boolean;
  createdAt: string | null;
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    token: null,
    name: null,
    userEmail: null,
    userId: null,
    avatarUrl: null,
    isLoggedIn: false,
    createdAt: null,
  }),
  actions: {
    async login(email: string, password: string) {
      try {
        useCookie('auth_token').value = null;

        const { data, error } = await useFetch<
          | { message: string }
          | {
            message: string;
            token: string;
            email: string;
            userId: string;
            name: string;
            avatarUrl: string;
            createdAt: string;
          }
        >('/api/login', {
          method: 'POST',
          body: { email, password },
        });

        if (error.value) {
          throw new Error(error.value.data?.message || 'Falha no login!');
        }

        const res = data.value;
        if (!res || !('token' in res)) {
          throw new Error(res?.message || 'Resposta do servidor inválida');
        }

        this.$reset();
        this.token = res.token;
        this.name = res.name;
        this.userEmail = res.email;
        this.userId = res.userId;
        this.avatarUrl = res.avatarUrl;
        this.isLoggedIn = true;
        this.createdAt = res.createdAt;

        useCookie('auth_token', {
          maxAge: 3600,
          httpOnly: false,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
        }).value = this.token;

        return true;
      } catch (err) {
        throw err;
      }
    },

    async register(formData: FormData) {
      try {
        const { data, error } = await useFetch('/api/register', {
          method: 'POST',
          body: formData,
        });

        if (error.value) {
          throw new Error(error.value.data?.message || 'Falha no registro!');
        }

        if (data.value) {
          const email = formData.get('email') as string;
          const password = formData.get('password') as string;
          if (email && password) {
            await this.login(email, password);
          } else {
            throw new Error('Email ou senha não fornecidos para login.');
          }
        }

        return data.value;
      } catch (error) {
        throw error;
      }
    },

    async logout() {
      try {
        this.token = null;
        this.userEmail = null;
        this.name = null;
        this.avatarUrl = null;
        this.userId = null;
        this.isLoggedIn = false;
        this.createdAt = null;

        const tokenCookie = useCookie('auth_token');
        tokenCookie.value = null;

        await navigateTo('/login', { external: true, replace: true });
      } catch (err) {
        await navigateTo('/login', { external: true, replace: true });
      }
    },

    async initializeAuth() {
      const tokenCookie = useCookie('auth_token');
      if (!tokenCookie.value) {
        this.isLoggedIn = false;
        this.token = null;
        return;
      }

      this.token = tokenCookie.value;
      this.isLoggedIn = true;

      try {
        const { data, error } = await useFetch('/api/me');
        if (error.value) {
          await this.logout();
          return;
        }

        if (data.value) {
          this.userId = data.value.userId;
          this.userEmail = data.value.email;
          this.name = data.value.name;
          this.avatarUrl = data.value.avatarUrl;
          this.createdAt = data.value.createdAt;
        }
      } catch (err) {
        await this.logout();
      }
    }
  },
});