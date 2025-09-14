<template>
    <div class="w-full space-y-6 px-2 pt-6">
        <div class="flex items-center gap-3">
            <i class="i-lucide-notebook text-2xl" />
            <h1 class="text-3xl font-bold">Minhas Notas</h1>
        </div>

        <div v-if="loading" class="flex items-center justify-center py-12">
            <div class="flex items-center gap-3">
                <i class="i-lucide-loader-2 animate-spin text-xl" />
                <span class="text-lg">Carregando...</span>
            </div>
        </div>

        <div v-else class="space-y-4">
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div class="rounded-lg p-4 border border-primary">
                    <div class="flex items-center gap-3">
                        <i class="i-lucide-sticky-note text-xl" />
                        <div>
                            <p class="text-sm text-muted">Total de Notas</p>
                            <p class="text-2xl font-bold">{{ stats.totalNotes }}</p>
                        </div>
                    </div>
                </div>

                <div class="rounded-lg p-4 border border-primary">
                    <div class="flex items-center gap-3">
                        <i class="i-lucide-folder text-xl" />
                        <div>
                            <p class="text-sm text-muted">Pastas</p>
                            <p class="text-2xl font-bold">{{ stats.totalFolders }}</p>
                        </div>
                    </div>
                </div>

                <div class="rounded-lg p-4 border border-primary">
                    <div class="flex items-center gap-3">
                        <i class="i-lucide-file-text text-xl" />
                        <div>
                            <p class="text-sm text-muted">Sem Pasta</p>
                            <p class="text-2xl font-bold">{{ stats.totalNotesWithoutFolder }}</p>
                        </div>
                    </div>
                </div>

                <div class="rounded-lg p-4 border border-primary">
                    <div class="flex items-center gap-3">
                        <div>
                            <p class="text-sm text-muted">Tags Únicas</p>
                            <p class="text-2xl font-bold">{{ stats.totalTags }}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="rounded-lg border border-primary overflow-hidden">
                <div
                    class="flex flex-col sm:flex-row sm:justify-between sm:items-center p-2 gap-1 border-b border-primary">
                    <div class="flex items-center gap-2">
                        <UInput v-model="globalFilter" placeholder="Buscar notas, pastas ou tags..." class="w-full"
                            size="md" />
                    </div>
                    <div class="text-sm text-muted">
                        {{ table?.tableApi?.getFilteredRowModel().rows.length ?? 0 }}
                        {{ (table?.tableApi?.getFilteredRowModel().rows.length ?? 0) === 1 ? 'resultado' : 'resultados'
                        }}
                    </div>
                </div>

                <UTable ref="table" :data="notes" :columns="columns" :grouping="['folder_id']"
                    :grouping-options="grouping_options" v-model:pagination="pagination"
                    v-model:global-filter="globalFilter"
                    :pagination-options="{ getPaginationRowModel: getPaginationRowModel() }" :ui="{
                        root: 'min-w-full',
                        td: 'empty:p-0 px-4 py-3',
                        th: 'px-4 py-3 bg-elevated/50',
                        tr: 'hover:bg-elevated/50 transition-colors',
                        tbody: 'my-table-tbody'
                    }" class="w-full">

                    <template #title-cell="{ row }">
                        <div v-if="row.getIsGrouped()" class="flex items-center gap-2 py-2">
                            <UButton variant="outline" color="neutral" class="mr-2" size="xs"
                                :icon="row.getIsExpanded() ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
                                @click="row.toggleExpanded()" />

                            <UIcon v-if="row.original?.folderId" name="i-lucide-folder" class="text-lg" />
                            <UIcon v-else name="i-lucide-folder" class="text-lg" />

                            <strong class="text-md font-semibold">
                                {{ row.original?.folderId?.title || 'Sem Pasta' }}
                            </strong>

                            <UBadge variant="subtle" class="ml-2">
                                {{ row.getLeafRows().length }} {{ row.getLeafRows().length === 1 ? 'nota' : 'notas' }}
                            </UBadge>
                        </div>
                    </template>
                </UTable>

                <div class="flex items-center justify-between border-t border-primary px-6 py-4">
                    <div class="text-sm text-muted">
                        Mostrando {{ Math.min((pagination.pageIndex * pagination.pageSize) + 1,
                            table?.tableApi?.getFilteredRowModel().rows.length ?? 0) }}
                        a {{ Math.min((pagination.pageIndex + 1) * pagination.pageSize,
                            table?.tableApi?.getFilteredRowModel().rows.length ?? 0) }}
                        de {{ table?.tableApi?.getFilteredRowModel().rows.length ?? 0 }}
                        {{ (table?.tableApi?.getFilteredRowModel().rows.length ?? 0) === 1 ? 'resultado' : 'resultados'
                        }}
                        {{ globalFilter ? `para "${globalFilter}"` : '' }}
                    </div>

                    <UPagination :default-page="(table?.tableApi?.getState().pagination.pageIndex ?? 0) + 1"
                        :items-per-page="table?.tableApi?.getState().pagination.pageSize ?? 10"
                        :total="table?.tableApi?.getFilteredRowModel().rows.length ?? 0"
                        @update:page="(p: number) => table?.tableApi?.setPageIndex(p - 1)" />
                </div>
            </div>

            <div v-if="notes.length === 0" class="text-center py-12">
                <div class="flex flex-col items-center gap-4">
                    <i class="i-lucide-sticky-note text-6xl text-muted" />
                    <div>
                        <h3 class="text-xl font-semibold mb-2">Nenhuma nota encontrada</h3>
                        <p class="text-muted mb-4">Comece criando sua primeira nota!</p>
                        <UButton size="lg" icon="i-lucide-plus" @click="$router.push('/notes/new')">
                            Criar Nova Nota
                        </UButton>
                    </div>
                </div>
            </div>

            <div v-else-if="globalFilter && (table?.tableApi?.getFilteredRowModel().rows.length ?? 0) === 0"
                class="text-center py-12">
                <div class="flex flex-col items-center gap-4">
                    <i class="i-lucide-search-x text-6xl text-muted" />
                    <div>
                        <h3 class="text-xl font-semibold mb-2">Nenhum resultado encontrado</h3>
                        <p class="text-muted mb-4">
                            Não encontramos nenhuma nota, pasta ou tag que corresponda a "{{ globalFilter }}"
                        </p>
                        <UButton variant="outline" @click="globalFilter = ''">
                            Limpar filtro
                        </UButton>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, h, resolveComponent } from 'vue';
import { definePageMeta } from '#imports';
import type { TableColumn } from '@nuxt/ui';
import { getGroupedRowModel, type GroupingOptions } from '@tanstack/vue-table';
import { getPaginationRowModel } from '@tanstack/vue-table';

definePageMeta({
    middleware: ['auth'],
    layout: 'dashboard'
});

const UButton = resolveComponent('UButton');
const UBadge = resolveComponent('UBadge');
const UInput = resolveComponent('UInput');
const toast = useToast();
const table = useTemplateRef('table');
const notes = ref<INote[]>([]);
const loading = ref(true);
const globalFilter = ref('');

const stats = ref({
    totalNotes: 0,
    totalFolders: 0,
    totalTags: 0,
    totalNotesWithoutFolder: 0
});

const pagination = ref({
    pageIndex: 0,
    pageSize: 10
});

const grouping_options = ref<GroupingOptions>({
    groupedColumnMode: 'remove',
    getGroupedRowModel: getGroupedRowModel()
});


interface IFolder {
    _id: string;
    title: string;
    userId: string;
    parent: string | null;
    children?: string[];
    createdAt: string;
    updatedAt: string;
}

interface INote {
    _id: string;
    title: string;
    contentHtml: string;
    contentText: string;
    userId: string;
    folderId?: IFolder | null;
    tags?: string[];
    createdAt: string;
    updatedAt: string;
}

const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const renderTags = (tags?: string[]) => {
    if (!tags || tags.length === 0) {
        return h('span', { class: 'text-muted text-sm' }, 'Sem tags');
    }

    const displayedTags = tags.slice(0, 2);
    const hasMoreTags = tags.length > 2;

    return h(
        'div',
        { class: 'flex flex-wrap gap-1 items-center' },
        [
            ...displayedTags.map(tag =>
                h(UBadge, {
                    key: tag,
                    variant: 'subtle',
                    size: 'sm',
                    class: 'text-xs'
                }, () => tag)
            ),
            hasMoreTags ? h('span', { class: 'text-muted text-sm' }, '...') : null
        ].filter(Boolean)
    );
};

const columns: TableColumn<INote>[] = [
    {
        id: 'folder_id',
        accessorFn: row => row.folderId?._id || 'sem-pasta'
    },
    {
        accessorKey: 'title',
        header: 'Título',
        cell: ({ row }) => {
            if (row.getIsGrouped()) {
                return `${row.getValue('title')} notas`;
            } else {
                return h(
                    'a',
                    {
                        href: `/notes/${row.original._id}`,
                        class: 'text-primary hover:underline font-medium'
                    },
                    row.original.title
                );
            }
        },
        aggregationFn: 'count',
        meta: {
            class: {
                td: 'font-medium max-w-xs'
            }
        }
    },
    {
        accessorKey: 'tags',
        header: 'Tags',
        cell: ({ row }) => {
            if (row.getIsGrouped()) {
                const uniqueTags = new Set(
                    row.getLeafRows().flatMap(leafRow => leafRow.original.tags || [])
                );
                return h('span', { class: 'text-sm text-muted' },
                    `${uniqueTags.size} ${uniqueTags.size === 1 ? 'tag' : 'tags'} únicos`
                );
            } else {
                return renderTags(row.original.tags);
            }
        },
        meta: {
            class: {
                th: 'text-center w-48',
                td: 'text-center max-w-48'
            }
        }
    },
    {
        accessorKey: 'createdAt',
        header: 'Criado em',
        cell: ({ row }) => {
            if (row.getIsGrouped()) {
                const folderCreatedAt = row.original?.folderId?.createdAt;
                return formatDate(folderCreatedAt);
            } else {
                return formatDate(row.original.createdAt);
            }
        },
        meta: {
            class: {
                th: 'text-center w-40',
                td: 'text-center text-sm text-muted'
            }
        },
    },
    {
        accessorKey: 'updatedAt',
        header: 'Atualizado em',
        cell: ({ row }) => {
            if (row.getIsGrouped()) {
                const folderUpdatedAt = row.original?.folderId?.updatedAt;
                return formatDate(folderUpdatedAt);
            } else {
                return formatDate(row.original.updatedAt);
            }
        },
        meta: {
            class: {
                th: 'text-center w-40',
                td: 'text-center text-sm text-muted'
            }
        }
    }
];

onMounted(async () => {
    loading.value = true;

    try {
        // Fetch totals from the new endpoint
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

        const data = await $fetch<INote[]>('/api/notes/all');

        if (!data) {
            toast.add({
                title: 'Erro ao carregar notas.',
                color: 'error',
                duration: 5000
            });
            return;
        }

        notes.value = data;
    } catch (err: any) {
        toast.add({
            title: 'Falha na requisição.',
            description: err.message || String(err),
            color: 'error',
            duration: 5000
        });
    } finally {
        loading.value = false;
    }
});
</script>

<style scoped>
.max-w-xs {
    max-width: 20rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.max-w-48 {
    max-width: 12rem;
}

.transition-colors {
    transition: background-color 0.2s ease-in-out;
}
</style>