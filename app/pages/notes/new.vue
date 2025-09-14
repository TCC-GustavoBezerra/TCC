<template>
    <UCard class="h-fit md:max-w-4xl md:mx-auto md:mt-8 md:border md:border-primary">
        <template #header>
            <h2 class="text-2xl font-bold">Criar Nova Anotação</h2>
        </template>

        <UForm :state="noteState" :schema="noteSchema" @submit="handleSubmit" class="space-y-4">
            <UFormField label="Título" name="title">
                <UInput v-model="noteState.title" placeholder="Título da sua anotação" class="w-full" />
            </UFormField>

            <UFormField label="Conteúdo" name="contentHtml">
                <ClientOnly>
                    <TipTapEditor v-model="noteState.contentHtml" @text-content-updated="updateContentText" />
                    <template #fallback>
                        <div
                            class="border border-primary dark:border-primary rounded-md p-4 flex items-center justify-center text-gray-500 min-h-[250px]">
                            Carregando editor...
                        </div>
                    </template>
                </ClientOnly>
            </UFormField>

            <UFormField label="Pasta (Opcional)" name="folderId">
                <div class="flex items-center gap-2">
                    <USelect v-model="folderId" :items="folderOptions" placeholder="Selecione uma pasta" class="w-full">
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
                <UInputTags v-model="noteState.tags" />
                <template #help>
                    Pressione Enter para adicionar uma tag.
                </template>
            </UFormField>

            <div class="flex justify-end gap-2">
                <UButton type="button" color="neutral" variant="ghost" @click="handleCancel" :disabled="loading">
                    Cancelar
                </UButton>
                <UButton type="submit" color="primary" variant="solid" :loading="loading" :disabled="loading">
                    Salvar Anotação
                </UButton>
            </div>
        </UForm>
    </UCard>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import * as yup from 'yup';
import TipTapEditor from '~/components/TipTapEditor.vue';
import { type IFolder } from '~~/server/models/Folder';

definePageMeta({
    middleware: ['auth'],
    layout: 'dashboard'
});

onMounted(() => {
    fetchFolders();
});

const toast = useToast();
const loading = ref(false);
const isFolderModalOpen = ref(false);
const folderLoading = ref(false);
const folderId = ref('');
const folders = ref<IFolder[]>([]);
const folderState = reactive({
    folderName: '',
    parentFolder: null as string | null,
});

const noteState = reactive({
    title: '',
    contentHtml: '',
    contentText: '',
    folderId: '',
    tags: [] as string[],
});

const noteSchema = yup.object({
    title: yup.string().required('O título é obrigatório.'),
    contentHtml: yup.string()
        .test('not-empty', 'O conteúdo da anotação não pode estar vazio.', (value) => {
            return !!(value && value.trim() !== '' && value !== '<p></p>');
        }),
    tags: yup.array().of(yup.string()),
});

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

const updateContentText = (text: string) => {
    noteState.contentText = text;
};

const handleSubmit = async () => {
    loading.value = true;
    try {
        const body = {
            title: noteState.title,
            contentHtml: noteState.contentHtml,
            contentText: noteState.contentText,
            folderId: folderId.value || null,
            tags: noteState.tags,
        };

        const response = await $fetch<any>('/api/notes', {
            method: 'POST',
            body: body,
        });

        toast.add({ title: 'Anotação salva com sucesso!', color: 'success' });

        if (response && response._id) {
            await navigateTo(`/notes/${response._id}`);
        } else {
            await navigateTo('/notes');
        }
    } catch (error: any) {
        toast.add({ title: 'Erro ao salvar anotação', description: error.data?.message || 'Verifique os campos e tente novamente.', color: 'error' });
    } finally {
        loading.value = false;
    }
};

const handleCancel = () => {
    navigateTo("/dashboard");
};
</script>
