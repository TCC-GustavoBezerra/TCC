<template>
  <div class="px-4 py-6 flex flex-col gap-6">
    <h1 class="text-xl md:text-2xl font-bold">
      Bem-vindo ao seu Dashboard, <span class="text-primary">{{ authStore.userEmail || '' }}</span>!
    </h1>

    <section class="border border-primary rounded-lg p-4 md:p-6 shadow-sm">
      <h2 class="text-lg md:text-xl font-semibold mb-4">Ações Rápidas</h2>
      <div class="flex flex-col sm:flex-row gap-4">
        <UButton icon="i-lucide-plus-circle" size="lg" variant="outline" label="Criar Nova Nota" @click="goToCreateNote"
          class="w-full sm:w-auto justify-center cursor-pointer" />
        <UButton icon="i-lucide-circle-user-round" size="lg" color="neutral" variant="outline" label="Ver Meu Perfil"
          v-on:click="navigateTo('/profile')" class="w-full sm:w-auto justify-center cursor-pointer" />
      </div>
    </section>

    <!-- Métricas Simples -->
    <section v-if="loadingStats" class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="border border-primary rounded-lg p-4 md:p-6 shadow-sm">
        <div class="flex items-center gap-3">
          <i class="i-lucide-loader-2 animate-spin text-2xl" />
          <div>
            <p class="text-sm text-muted">Total de Notas</p>
            <p class="text-2xl font-bold">Carregando...</p>
          </div>
        </div>
      </div>
      <div class="border border-primary rounded-lg p-4 md:p-6 shadow-sm">
        <div class="flex items-center gap-3">
          <i class="i-lucide-loader-2 animate-spin text-2xl" />
          <div>
            <p class="text-sm text-muted">Total de Pastas</p>
            <p class="text-2xl font-bold">Carregando...</p>
          </div>
        </div>
      </div>
      <div class="border border-primary rounded-lg p-4 md:p-6 shadow-sm">
        <div class="flex items-center gap-3">
          <i class="i-lucide-loader-2 animate-spin text-2xl" />
          <div>
            <p class="text-sm text-muted">Total de Tags</p>
            <p class="text-2xl font-bold">Carregando...</p>
          </div>
        </div>
      </div>
    </section>
    <section v-else class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="border border-primary rounded-lg p-4 md:p-6 shadow-sm">
        <div class="flex items-center gap-3">
          <i class="i-lucide-sticky-note text-2xl" />
          <div>
            <p class="text-sm text-muted">Total de Notas</p>
            <p class="text-2xl font-bold">{{ stats.totalNotes }}</p>
          </div>
        </div>
      </div>
      <div class="border border-primary rounded-lg p-4 md:p-6 shadow-sm">
        <div class="flex items-center gap-3">
          <i class="i-lucide-folder text-2xl" />
          <div>
            <p class="text-sm text-muted">Total de Pastas</p>
            <p class="text-2xl font-bold">{{ stats.totalFolders }}</p>
          </div>
        </div>
      </div>
      <div class="border border-primary rounded-lg p-4 md:p-6 shadow-sm">
        <div class="flex items-center gap-3">
          <i class="i-lucide-tags text-2xl" />
          <div>
            <p class="text-sm text-muted">Total de Tags</p>
            <p class="text-2xl font-bold">{{ stats.totalTags }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="h-auto border border-primary rounded-lg p-4 md:p-6 shadow-sm">
      <h2 class="text-lg md:text-xl font-semibold mb-4 flex items-center justify-between">
        Notas Recentes
        <UButton v-if="!pending && !error && notes && notes.length > 0" variant="ghost" to="/notes"
          icon="i-lucide-arrow-right" trailing size="sm">
          Ver todas as notas
        </UButton>
      </h2>

      <div v-if="pending" class="text-center text-muted py-8">
        <i class="i-lucide-loader-2 animate-spin text-4xl mb-2" />
        <p class="mt-2">Carregando notas...</p>
      </div>

      <div v-else-if="error" class="text-destructive text-center py-8">
        <i class="i-lucide-alert-triangle text-4xl mb-2" />
        <p>Erro ao carregar notas: {{ error.message }}</p>
        <p class="text-sm">Por favor, tente novamente mais tarde.</p>
      </div>

      <div v-else-if="notes && notes.length > 0"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <NoteCard v-for="note in notes" :key="note._id.toString()" :note="note" :folders="folderOptions"
          @view="goToNoteDetail" />
      </div>

      <div v-else class="text-muted text-center py-8">
        <i class="i-lucide-file-text text-6xl mb-4" />
        <p class="text-lg md:text-xl mb-2">Nenhuma nota recente encontrada.</p>
        <p class="text-md">Que tal <UButton variant="ghost" @click="goToCreateNote" class="p-0 h-auto">
            criar uma nova nota</UButton> para começar?</p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue';
import { UButton } from '#components';
import { useAuthStore } from '~~/stores/auth';
import NoteCard from '~/components/NoteCard.vue';
import type { INote } from '~~/server/models/Note';

definePageMeta({
  layout: 'dashboard',
  middleware: ['auth']
});

const authStore = useAuthStore();
const toast = useToast();
const folderOptions = ref<{ id: string; title: string }[]>([]);
const loadingStats = ref(false);

const stats = ref({
  totalNotes: 0,
  totalFolders: 0,
  totalTags: 0,
  totalNotesWithoutFolder: 0
});

onMounted(async () => {
  await Promise.all([fetchFolders(), fetchStats()]);
});

const {
  data: notes,
  pending,
  error
}: {
  data: Ref<INote[] | null | undefined>;
  pending: Ref<boolean>;
  error: Ref<Error | null | undefined>;
} = await useFetch<INote[]>('/api/notes', {
  method: 'GET',
  query: { limit: 10 },
  transform: (response) => {
    return response || null;
  }
});

const fetchFolders = async () => {
  try {
    const folders = await $fetch<{ _id: string; title: string }[]>('/api/folders');
    folderOptions.value = folders.map(f => ({ id: f._id, title: f.title }));
  } catch (err: any) {
    toast.add({
      title: 'Erro ao carregar pastas',
      description: err.message || 'Tente novamente mais tarde.',
      color: 'error',
      duration: 5000
    });
  }
};

const fetchStats = async () => {
  loadingStats.value = true;
  try {
    const totals = await $fetch<{
      totalNotes: number;
      totalFolders: number;
      totalTags: number;
      totalNotesWithoutFolder: number;
    }>('/api/totals');
    if (totals) {
      stats.value = {
        totalNotes: totals.totalNotes,
        totalFolders: totals.totalFolders,
        totalTags: totals.totalTags,
        totalNotesWithoutFolder: totals.totalNotesWithoutFolder
      };
    }
  } catch (err: any) {
    toast.add({
      title: 'Erro ao carregar estatísticas',
      description: err.message || 'Tente novamente mais tarde.',
      color: 'error',
      duration: 5000
    });
  } finally {
    loadingStats.value = false;
  }
};

const goToCreateNote = () => {
  nextTick(() => {
    navigateTo('/notes/new');
  });
};

const goToNoteDetail = (id: string) => {
  nextTick(() => {
    navigateTo(`/notes/${id}`);
  });
};
</script>