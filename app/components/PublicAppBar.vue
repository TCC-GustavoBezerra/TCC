<template>
  <header class="border-b border-gray-200 dark:border-gray-800 -mb-px sticky top-0 bg-white dark:bg-gray-900 z-50">
    <div class="mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <NuxtLink to="/" class="flex items-center gap-1.5 font-bold text-xl text-gray-900 dark:text-white">
        <span class="text-sm md:text-xl">My Notes App</span>
        <UBadge label="TCC" variant="subtle" class="hidden md:block mb-0.5" />
      </NuxtLink>

      <div class="flex space-x-4 items-center">
        <nav class="flex items-center">
          <template v-if="authStore.isLoggedIn">
            <UButton label="Dashboard" icon="i-heroicons-home" to="/dashboard" color="neutral" variant="ghost" />
          </template>
          <template v-else>
            <UButton label="Login" icon="i-heroicons-arrow-right-on-rectangle" to="/login" color="neutral"
              variant="ghost" />
            <UButton label="Registro" icon="i-heroicons-user-plus" to="/register" color="neutral" variant="ghost" />
          </template>
        </nav>

        <ColorModeToggle />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useAuthStore } from '~~/stores/auth';

const authStore = useAuthStore();
</script>