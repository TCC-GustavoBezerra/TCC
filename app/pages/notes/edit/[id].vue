<template>
    <div class="flex flex-col items-start md:max-w-4xl md:mx-auto md:mt-8">
        <div v-if="pending" class="w-full text-center text-gray-500 py-20">
            <UIcon name="i-heroicons-arrow-path" class="w-10 h-10 animate-spin mb-4" />
            <p class="text-xl">Carregando anotação...</p>
        </div>

        <div v-else-if="error" class="w-full text-center text-red-500 py-20">
            <UIcon name="i-heroicons-exclamation-triangle" class="w-12 h-12 mb-4" />
            <p class="text-xl">Erro ao carregar anotação: {{ error.message }}</p>
        </div>

        <UCard v-else-if="noteState" class="w-full md:border md:border-primary">
            <template #header>
                <h1 class="text-2xl font-bold">Editar Anotação</h1>
            </template>

            <UForm :state="noteState" @submit="handleUpdateNote" class="space-y-4">
                <UFormField label="Título da Anotação" name="title" required>
                    <UInput v-model="noteState.title" placeholder="Ex: Minha Anotação Incrível" class="w-full" />
                </UFormField>

                <UFormField label="Conteúdo" name="contentHtml">
                    <ClientOnly>
                        <TipTapEditor v-model="noteState.contentHtml" @text-content-updated="updateTextContent" />
                        <template #fallback>
                            <div
                                class="border border-gray-200 dark:border-gray-700 rounded-md p-4 flex items-center justify-center text-gray-500 min-h-[250px]">
                                Carregando editor...
                            </div>
                        </template>
                    </ClientOnly>
                </UFormField>

                <UFormField label="Pasta (Opcional)" name="folderId">
                    <div class="flex items-center gap-2">
                        <USelect v-model="noteState.folderId" :items="folderOptions" placeholder="Selecione uma pasta"
                            class="w-full">
                            <template #item-label="{ item: option }">
                                <div class="flex gap-2">
                                    <span>{{ option.label }}</span>
                                    <span v-if="option.parentLabel" class="text-sm text-gray-500">Pasta Pai: {{
                                        option.parentLabel }}</span>
                                </div>
                            </template>
                        </USelect>

                        <UModal title="Criar Nova Pasta"
                            description="Preencha as informações para a criação da nova pasta..."
                            :close="{ color: 'primary', variant: 'outline', class: 'rounded-full' }">
                            <UButton icon="i-heroicons-folder-plus" size="md" color="primary" variant="outline"
                                label="Nova Pasta" @click="isFolderModalOpen = true" />
                            <template #body>
                                <UForm :state="folderState" class="space-y-4">
                                    <UFormField label="Nome da Pasta" name="folderName">
                                        <UInput v-model="folderState.folderName" placeholder="Nome da nova pasta"
                                            class="w-full" />
                                    </UFormField>
                                    <UFormField label="Pasta Pai (Opcional)" name="parentFolder">
                                        <USelect v-model="folderState.parentFolder" :items="folderOptions"
                                            placeholder="Selecione uma pasta pai" class="w-full" value-attribute="value"
                                            option-attribute="label">
                                        </USelect>
                                    </UFormField>
                                    <div class="flex justify-end gap-2">
                                        <UButton type="submit" color="primary" variant="solid" :loading="folderLoading"
                                            :disabled="folderLoading" @click="handleCreateFolder">
                                            Criar Pasta
                                        </UButton>
                                    </div>
                                </UForm>
                            </template>
                        </UModal>
                    </div>
                    <template #help>
                        Deixe em branco para nenhuma pasta específica.
                    </template>
                </UFormField>

                <UFormField label="Tags (Opcional)" name="tags">
                    <UInputTags v-model="noteState.tags" placeholder="Adicione tags..." />
                    <template #help>
                        Pressione Enter para adicionar uma tag.
                    </template>
                </UFormField>

                <div class="flex justify-end gap-4">
                    <UButton label="Cancelar" color="neutral" variant="ghost" size="lg" :to="`/notes/${noteId}`" />
                    <UButton type="submit" label="Salvar Alterações" color="primary" variant="solid" size="lg"
                        :loading="loading" />
                </div>
            </UForm>
        </UCard>
    </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue';
import type { IFolder } from '~~/server/models/Folder';

definePageMeta({
    layout: 'dashboard',
    middleware: ['auth']
});

const route = useRoute();
const loading = ref(false);
const toast = useToast();
const isFolderModalOpen = ref(false);
const folderState = reactive({
    folderName: '',
    parentFolder: null as string | null,
});
const folderLoading = ref(false);
const folderId = ref('');
const folders = ref<IFolder[]>([]);
const noteId = route.params.id as string;

onMounted(() => {
    fetchFolders();
});

const noteState = reactive({
    title: '',
    contentHtml: '',
    contentText: '',
    folderId: '',
    tags: [] as string[],
});

const { data: note, pending, error } = await useFetch<any>(`/api/notes/${noteId}`);

watch(note, (newNote) => {
    if (newNote) {
        noteState.title = newNote.title;
        noteState.contentHtml = newNote.contentHtml;
        noteState.contentText = newNote.contentText;
        noteState.folderId = newNote.folderId;
        noteState.tags = newNote.tags || [];
    }
}, { immediate: true });

const updateTextContent = (text: string) => {
    noteState.contentText = text;
};

const folderOptions = computed(() => {
    return [
        { label: 'Nenhuma Pasta', value: null, parentLabel: null },
        ...folders.value.map(f => {
            const parentFolder = folders.value.find(p => String(p._id) === String(f.parent));
            return {
                value: String(f._id),
                label: f.title,
                parentLabel: parentFolder ? parentFolder.title : null, // aqui só o pai
            };
        })
    ];
});


const fetchFolders = async () => {
    try {
        folders.value = await $fetch<IFolder[]>('/api/folders');
    } catch (e: any) {
        toast.add({
            title: 'Erro ao carregar pastas',
            description: e.data?.message || 'Tente novamente.',
            color: 'error'
        });
    }
};


const handleCreateFolder = async () => {
    folderLoading.value = true;
    try {
        const newFolder = await $fetch<IFolder>('/api/folders', {
            method: 'POST',
            body: {
                title: folderState.folderName,
                parentId: folderState.parentFolder || null,
            },
        });

        if (newFolder) {
            toast.add({ title: `Pasta "${newFolder.title}" criada com sucesso!`, color: 'success' });

            folders.value.push(newFolder); // adiciona a pasta na lista, o computed atualiza o select automaticamente
            folderId.value = String(newFolder._id);

            // Reset do formulário
            folderState.folderName = '';
            folderState.parentFolder = null;
            setTimeout(() => { isFolderModalOpen.value = false; }, 500);
        }
    } catch (error: any) {
        toast.add({ title: 'Erro ao criar pasta', description: error.data?.message || 'Tente novamente.', color: 'error' });
    } finally {
        folderLoading.value = false;
    }
};
async function handleUpdateNote() {
    loading.value = true;
    try {
        const updatedNote = await $fetch<any>(`/api/notes/${noteId}`, {
            method: 'PUT',
            body: {
                title: noteState.title,
                contentHtml: noteState.contentHtml,
                contentText: noteState.contentText,
                folderId: noteState.folderId,
                tags: noteState.tags.filter(tag => tag.trim() !== ''),
            },
        });

        toast.add({ title: 'Anotação atualizada com sucesso!', color: 'success' });
        await navigateTo(`/notes/${updatedNote._id}`);

    } catch (e: any) {
        toast.add({ title: 'Erro ao atualizar anotação', description: e.data?.message || 'Verifique os campos e tente novamente.', color: 'error' });
    } finally {
        loading.value = false;
    }
}
</script>