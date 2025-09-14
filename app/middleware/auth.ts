import { useAuthStore } from '~~/stores/auth';

export default defineNuxtRouteMiddleware((to, from) => {
  const authStore = useAuthStore();
  authStore.initializeAuth();

  const publicRoutes = ['/', '/login', '/register'];

  if (!authStore.isLoggedIn && !publicRoutes.includes(to.path)) {
    return navigateTo('/login');
  }

  if (authStore.isLoggedIn && publicRoutes.includes(to.path) && to.path !== '/') {
    return navigateTo('/dashboard');
  }
});