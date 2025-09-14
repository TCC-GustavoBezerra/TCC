<template>
    <div class="px-2 sm:px-4 py-6 flex flex-col items-start md:max-w-4xl md:mx-auto md:mt-8">
        <div class="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <h1 class="text-4xl md:text-5xl font-extrabold text-primary-600 dark:text-primary-400 leading-tight">
                {{ note?.title || 'Carregando Título...' }}
            </h1>
            <div class="flex flex-wrap gap-2">
                <UButton icon="i-heroicons-pencil-square" size="lg" color="primary" variant="solid" label="Editar"
                    :to="`/notes/edit/${note?._id}`" :disabled="pending || !note" />

                <UModal title="Confirmar Exclusão" description="Tem certeza que deseja excluir esta anotação?" :close="{
                    color: 'primary',
                    variant: 'outline',
                    class: 'rounded-full'
                }">
                    <UButton icon="i-heroicons-trash" size="lg" color="error" variant="solid" label="Excluir"
                        @click="isConfirmDeleteModalOpen = true" :disabled="pending || !note" />

                    <template #body>
                        <div class="flex justify-between gap-2 items-center">
                            <p class="text-sm text-gray-500">Esta ação não poderá ser desfeita.</p>
                            <UButton label="Excluir Anotação" color="error" variant="solid" :loading="deleteLoading"
                                @click="handleDeleteNote" />
                        </div>
                    </template>
                </UModal>
            </div>
        </div>

        <div v-if="pending" class="w-full text-center text-gray-500 py-20">
            <UIcon name="i-heroicons-arrow-path" class="w-10 h-10 animate-spin mb-4" />
            <p class="text-xl">Carregando anotação...</p>
        </div>

        <div v-else-if="error" class="w-full text-center text-red-500 py-20">
            <UIcon name="i-heroicons-exclamation-triangle" class="w-12 h-12 mb-4" />
            <p class="text-xl">Erro ao carregar anotação: {{ error.message }}</p>
            <p class="text-md mt-2">Por favor, tente novamente ou verifique se a URL está correta.</p>
        </div>

        <div v-else-if="note" class="w-full space-y-2">
            <div class="text-sm text-gray-500 dark:text-gray-400">
                <p>Criada em: {{ formatDateTime(note.createdAt.toString()) }}</p>
                <p v-if="note.updatedAt && note.updatedAt !== note.createdAt">
                    Última atualização: {{ formatDateTime(note.updatedAt.toString()) }}
                </p>
            </div>

            <div v-if="note.tags && note.tags.length > 0" class="flex flex-wrap gap-2">
                <UBadge v-for="tag in note.tags" :key="tag" color="primary" variant="subtle" size="md">
                    {{ tag }}
                </UBadge>
            </div>

            <div v-if="note.folderId && folderName" class="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                <UIcon name="i-heroicons-folder" class="w-5 h-5" />
                <span class="font-medium">Pasta: {{ folderName }}</span>
            </div>

            <div class="mt-6 prose dark:prose-invert max-w-none w-full text-lg leading-relaxed">
                <div class="wrap-break-word" v-html="note.contentHtml || 'Nenhum conteúdo.'" />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { UButton, UBadge, UIcon, UModal, UCard } from '#components';
import { formatDateTime } from '~~/server/utils/formatters';
import type { INote } from '~~/server/models/Note';

definePageMeta({
    layout: 'dashboard',
    middleware: ['auth']
});

const route = useRoute();
const toast = useToast();
const noteId = route.params.id as string;
const folderName = ref<string | null>(null);
const isConfirmDeleteModalOpen = ref(false);
const deleteLoading = ref(false);

const { data: note, pending, error } = await useFetch<INote>(`/api/notes/${noteId}`, {
    method: 'GET',
    transform: (response) => {
        return response || null;
    }
});



const fetchFolderName = async () => {
    if (note.value?.folderId) {
        try {
            const folder = await $fetch<any>(`/api/folders/${note.value.folderId}`);
            folderName.value = folder.title;
        } catch (e) {
            toast.add({ title: 'Erro ao carregar pasta', color: 'error' });
            folderName.value = 'Pasta Desconhecida';
        }
    } else {
        folderName.value = null;
    }
};

watch(note, (newNote) => {
    if (newNote) {
        fetchFolderName();
    }
}, { immediate: true });

const handleDeleteNote = async () => {
    deleteLoading.value = true;
    try {
        await $fetch<any>(`/api/notes/${noteId}`, {
            method: 'DELETE',
        });
        toast.add({ title: 'Nota excluída com sucesso!', color: 'success' });

        await navigateTo('/notes');
    } catch (e: any) {
        toast.add({ title: 'Erro ao excluir nota', description: e.data?.message || 'Tente novamente.', color: 'error' });
    } finally {
        deleteLoading.value = false;
        isConfirmDeleteModalOpen.value = false;
    }
};
</script>