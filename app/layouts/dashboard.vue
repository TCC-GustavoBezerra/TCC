<template>
  <div class="relative min-h-screen">
    <DashboardAppBar @toggle-sidebar="toggleSidebar" />

    <div class="flex pt-[56px]">
      <aside :class="[
        'fixed top-[58px] left-0 h-[calc(100vh-56px)] overflow-y-auto',
        'flex flex-col p-1 flex-shrink-0 z-10',
        'md:border-r border-primary',
        sidebarOpen ? 'w-full md:w-64' : 'items-center hidden md:flex md:w-14'
      ]">
        <UModal title="Pesquisar Notas e Pastas" v-model:open="open" :close="{
          color: 'primary',
          variant: 'outline',
          class: 'rounded-full'
        }">
          <UButton variant="outline" icon="i-heroicons-magnifying-glass" :class="[
            sidebarOpen ? 'justify-start' : 'justify-center  w-10',
            'mb-2 cursor-pointer'
          ]">
            <span v-if="sidebarOpen">Buscar...</span>
            <div v-if="sidebarOpen" class="ml-auto flex items-end gap-1 text-xs text-gray-500">
              <UKbd>Ctrl + k</UKbd>
            </div>
          </UButton>

          <template #body>
            <UCommandPalette :groups="searchGroups" :loading="searchLoading"
              :fuse="{ fuseOptions: { includeMatches: true, keys: ['label', 'suffix', 'keywords'] } }"
              placeholder="Buscar notas, pastas, tags..." no-data="Nenhum resultado encontrado"
              @update:model-value="onSearchSelect" @update:search-term="onSearchQueryUpdate" class="h-80" />
          </template>
        </UModal>

        <UNavigationMenu :items="sidebarLinks" orientation="vertical" :collapsed="!sidebarOpen"
          :class="[sidebarOpen ? 'flex-1 items-stretch' : 'flex-1 self-center pt-2']" />

        <div class="space-y-2 mt-4">
          <div v-on:click="navigateTo('/profile')"
            class="flex items-center gap-4 border border-primary rounded-md p-2 hover:bg-primary text-primary hover:text-zinc-950 cursor-pointer">
            <ClientOnly>
              <UAvatar :src="authStore.avatarUrl!" size="sm" :alt="authStore.name || authStore.userEmail || 'Avatar'" />
              <div :class="[sidebarOpen ? 'flex' : 'hidden', 'flex-1 items-center justify-between']">
                <p class="text-ellipsis text-sm font-semibold">{{ authStore.userEmail }}</p>
                <UIcon name="i-material-symbols-unfold-more" class="h-5 w-5" />
              </div>
            </ClientOnly>
          </div>

          <UButton icon="i-heroicons-arrow-left-on-rectangle" color="error" variant="outline" block size="md"
            @click="handleLogout" class="cursor-pointer">
            <span v-if="sidebarOpen">Sair</span>
          </UButton>
        </div>
      </aside>

      <UDropdownMenu :items="sidebarLinksDrop" class="absolute bottom-6 right-6 z-20 rounded-full elevation-3"
        :class="[sidebarOpen ? 'invisible' : 'visible']">
        <UButton icon="i-lucide-menu" color="primary" variant="solid"
          class="flex items-center justify-center sm:hidden w-12 h-12 shadow-md" />
      </UDropdownMenu>

      <main :class="[
        'flex-1 md:px-4',
        'h-[calc(100vh-56px)] overflow-y-auto',
        sidebarOpen ? 'hidden md:block md:ml-64' : 'mx-2 md:ml-14'
      ]">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useAuthStore } from '~~/stores/auth';
import { useDebounceFn } from '@vueuse/core';
import type { DropdownMenuItem, NavigationMenuItem } from '#ui/types';
import { UKbd } from '#components';
import type { INote } from '~~/server/models/Note';
import type { IFolder } from '~~/server/models/Folder';

const authStore = useAuthStore();
const sidebarOpen = ref(false);
const searchLoading = ref(false);
const searchResults = ref<SearchResponse>({ notes: [], folders: [] });
const searchQuery = ref('');
const open = ref(false);

interface SearchResponse {
  notes: INote[];
  folders: IFolder[];
}

defineShortcuts({
  meta_k: () => {
    open.value = !open.value;
  }
});
const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value;
};

const performSearch = useDebounceFn(async (query: string) => {
  if (!query || query.trim().length < 2) {
    searchResults.value = { notes: [], folders: [] };
    return;
  }

  searchLoading.value = true;
  try {
    const res = await $fetch<SearchResponse>('/api/search', {
      query: { q: query.trim() }
    });

    searchResults.value = res || { notes: [], folders: [] };
  } catch (error) {
    searchResults.value = { notes: [], folders: [] };
  } finally {
    searchLoading.value = false;
  }
}, 300);

watch(searchQuery, (newQuery) => {
  performSearch(newQuery);
});

const onSearchQueryUpdate = (query: string) => {
  searchQuery.value = query;
  performSearch(query);
};

const searchGroups = computed(() => {
  const groups = [];

  if (searchResults.value.notes && searchResults.value.notes.length > 0) {
    groups.push({
      id: 'notes',
      label: 'Notas',
      items: searchResults.value.notes.map(note => ({
        id: `note-${note._id}`,
        label: note.title,
        suffix: note.contentText ? truncateText(note.contentText, 50) : '',
        keywords: note.contentText,
        icon: 'i-heroicons-document-text',
        to: `/notes/${note._id}`,
        type: 'note' as const
      }))
    });
  }

  if (searchResults.value.folders && searchResults.value.folders.length > 0) {
    groups.push({
      id: 'folders',
      label: 'Pastas',
      items: searchResults.value.folders.map(folder => ({
        id: `folder-${folder._id}`,
        label: folder.title,
        icon: 'i-heroicons-folder',
        to: `/folders/${folder._id}`,
        type: 'folder' as const
      }))
    });
  }

  return groups;
});

const onSearchSelect = (item: any) => {
  if (item && item.to) {
    open.value = !open.value;

    if (window.innerWidth < 768) {
      sidebarOpen.value = false;
    }

    navigateTo(item.to);
  }
};

const truncateText = (text: string, maxLength: number): string => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};

const handleLogout = () => {
  authStore.logout();
  navigateTo('/login');
};

const sidebarLinks = ref<NavigationMenuItem[]>([
  {
    label: 'Geral',
    type: 'label' as const,
  },
  {
    label: 'Visão Geral',
    icon: 'i-heroicons-chart-bar',
    to: '/dashboard',
  },
  {
    label: 'Notas',
    icon: 'i-heroicons-clipboard-document-list',
    children: [
      {
        label: 'Todas as Notas',
        description: 'Visualize e gerencie todas as suas notas.',
        icon: 'i-heroicons-document-text',
        to: '/notes',
      },
      {
        label: 'Criar Nova Nota',
        description: 'Comece uma nova nota do zero.',
        icon: 'i-heroicons-plus-circle',
        to: '/notes/new',
      },
    ],
  },
]);

const sidebarLinksDrop = ref<DropdownMenuItem[]>([
  {
    label: 'Buscar Notas, Pastas e tags...',
    icon: 'i-heroicons-magnifying-glass',
    kbds: ['meta', 'k'],
    color: 'primary',
    onSelect: () => {
      open.value = !open.value;
    }
  },
  {
    label: 'Geral',
    type: 'label' as const,
  },
  {
    label: 'Visão Geral',
    icon: 'i-heroicons-chart-bar',
    to: '/dashboard',
  },
  {
    label: 'Notas',
    icon: 'i-heroicons-clipboard-document-list',
    children: [
      {
        label: 'Todas as Notas',
        description: 'Visualize e gerencie todas as suas notas.',
        icon: 'i-heroicons-document-text',
        to: '/notes',
      },
      {
        label: 'Criar Nova Nota',
        description: 'Comece uma nova nota do zero.',
        icon: 'i-heroicons-plus-circle',
        color: 'primary',
        to: '/notes/new',
      },
    ],
  },
  {
    label: `Perfil: ${(authStore.name || authStore.userEmail || 'Meu Perfil')}`,
    description: 'Visualize e gerencie as informações da sua conta.',
    avatar: {
      src: authStore.avatarUrl!,
      alt: (authStore.name || authStore.userEmail || 'Avatar')
    },
    to: '/profile',
  },
  {
    label: 'Sair',
    icon: 'i-heroicons-arrow-left-on-rectangle',
    color: 'error',
    onSelect: handleLogout
  },
]);
</script>