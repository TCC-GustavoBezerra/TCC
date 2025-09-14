<template>
    <UCard
        class="border border-primary *:border-primary flex flex-col h-full cursor-pointer transition-colors duration-200 hover:bg-primary-500/40"
        @click="emit('view', note._id.toString())">
        <template #header>
            <h3 class="font-semibold text-lg line-clamp-1">{{ note.title }}</h3>
        </template>
        <p class="text-gray-700 dark:text-gray-300 text-sm line-clamp-3 flex-grow">
            {{ note.contentText || 'Nenhum conteúdo.' }}
        </p>
        <template #footer>
            <p class="text-xs text-gray-500 dark:text-gray-400">
                Criada em: {{ formatDateTime(note.createdAt.toString()) }}
            </p>
            <div class="mt-2 flex flex-wrap gap-1">
                <UBadge v-for="tag in note.tags" :key="tag" color="primary" variant="subtle" size="sm">
                    {{ tag }}
                </UBadge>
            </div>
            <p v-if="note.folderId" class="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Pasta: <span class="font-medium">{{ getFolderName(note.folderId.toString()) }}</span>
            </p>
        </template>
    </UCard>
</template>

<script setup lang="ts">
import { UCard, UBadge } from '#components';
import type { INote } from '~~/server/models/Note';

const props = defineProps<{
    note: INote;
    folders?: { id: string; title: string }[];
}>();

const emit = defineEmits<{
    (e: 'view', id: string): void;
}>();

const formatDateTime = (dateString: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
};

const getFolderName = (folderId: string): string => {
    if (!props.folders) return folderId;
    const folder = props.folders.find(f => f.id === folderId);
    return folder ? folder.title : 'Desconhecida';
};
</script>