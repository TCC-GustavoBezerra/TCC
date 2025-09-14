<template>
    <div class="p-4">
        <header class="mb-6">
            <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                Meu Perfil
            </h1>
            <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Visualize e gerencie as informações da sua conta.
            </p>
        </header>

        <UCard class="p-2 border border-primary">
            <div class="flex items-start sm:items-center flex-col sm:flex-row gap-6">
                <UAvatar :src="authStore.avatarUrl || undefined"
                    :alt="authStore.name || authStore.userEmail || 'Avatar'" class="w-[86px] h-[86px]" />
                <div class="flex-1">
                    <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
                        {{ authStore.name || 'Usuário' }}
                    </h2>
                    <p class="text-gray-600 dark:text-gray-300">
                        {{ authStore.userEmail }}
                    </p>
                </div>
                <UButton label="Editar Perfil" icon="i-heroicons-pencil-square" color="neutral" variant="outline"
                    disabled>
                    <span class="text-xs">(Em breve)</span>
                </UButton>
            </div>


            <div class="mt-6">
                <h3 class="text-lg font-medium leading-6 text-gray-900 dark:text-white">
                    Detalhes da Conta
                </h3>
                <dl class="mt-4 grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                    <div class="sm:col-span-1">
                        <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
                            Nome de Usuário
                        </dt>
                        <dd class="mt-1 text-sm text-gray-900 dark:text-white">
                            {{ authStore.name || 'Não definido' }}
                        </dd>
                    </div>
                    <div class="sm:col-span-1">
                        <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
                            Endereço de E-mail
                        </dt>
                        <dd class="mt-1 text-sm text-gray-900 dark:text-white">
                            {{ authStore.userEmail }}
                        </dd>
                    </div>
                    <div class="sm:col-span-1">
                        <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
                            ID de Usuário
                        </dt>
                        <dd
                            class="mt-1 text-sm text-gray-900 dark:text-white font-mono  bg-gray-100 dark:bg-gray-800 p-1 rounded">
                            {{ authStore.userId }}
                        </dd>
                    </div>
                    <div class="sm:col-span-1">
                        <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
                            Membro Desde
                        </dt>
                        <dd class="mt-1 text-sm text-gray-900 dark:text-white">
                            {{ formatDateTime(authStore.createdAt!) }}
                        </dd>
                    </div>
                </dl>
            </div>
        </UCard>
    </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~~/stores/auth';
import { formatDateTime } from '~~/server/utils/formatters';

definePageMeta({
    layout: 'dashboard',
    middleware: ['auth'],
});

const authStore = useAuthStore();
</script>
