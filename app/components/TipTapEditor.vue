<template>
    <div class="border border-gray-300 dark:border-gray-700 rounded-md" :class="{ 'fullscreen-editor': isFullscreen }">
        <div v-if="editor"
            class="p-2 border-b border-gray-300 dark:border-gray-700 flex flex-wrap justify-between items-center gap-x-1 gap-y-2">

            <!-- Font Family -->
            <USelectMenu v-model="selectedFont" :items="fontOptions" size="md" class="w-32" value-attribute="value"
                option-attribute="label">
                <template #default>
                    <span :style="{ fontFamily: selectedFont.value }">{{ selectedFontLabel }}</span>
                </template>
            </USelectMenu>


            <!-- Títulos -->
            <UButton label="H1" size="sm" variant="ghost"
                :color="editor.isActive('heading', { level: 1 }) ? 'primary' : 'neutral'"
                @click="editor.chain().focus().toggleHeading({ level: 1 }).run()" />
            <UButton label="H2" size="sm" variant="ghost"
                :color="editor.isActive('heading', { level: 2 }) ? 'primary' : 'neutral'"
                @click="editor.chain().focus().toggleHeading({ level: 2 }).run()" />
            <UButton label="H3" size="sm" variant="ghost"
                :color="editor.isActive('heading', { level: 3 }) ? 'primary' : 'neutral'"
                @click="editor.chain().focus().toggleHeading({ level: 3 }).run()" />


            <!-- Estilos de Fonte -->
            <UButton icon="i-heroicons-bold" size="sm" variant="ghost"
                :color="editor.isActive('bold') ? 'primary' : 'neutral'"
                @click="editor.chain().focus().toggleBold().run()" aria-label="Negrito" />
            <UButton icon="i-heroicons-italic" size="sm" variant="ghost"
                :color="editor.isActive('italic') ? 'primary' : 'neutral'"
                @click="editor.chain().focus().toggleItalic().run()" aria-label="Itálico" />
            <UButton icon="i-heroicons-underline" size="sm" variant="ghost"
                :color="editor.isActive('underline') ? 'primary' : 'neutral'"
                @click="editor.chain().focus().toggleUnderline().run()" aria-label="Sublinhado" />
            <UButton icon="i-heroicons-paint-brush" size="sm" variant="ghost"
                :color="editor.isActive('highlight') ? 'primary' : 'neutral'"
                @click="editor.chain().focus().toggleHighlight().run()" aria-label="Destaque" />


            <!-- Alinhamento -->
            <UButton icon="i-heroicons-bars-3-bottom-left" size="sm" variant="ghost"
                :color="editor.isActive({ textAlign: 'left' }) ? 'primary' : 'neutral'"
                @click="editor.chain().focus().setTextAlign('left').run()" aria-label="Alinhar à Esquerda" />
            <UButton icon="i-heroicons-bars-3" size="sm" variant="ghost"
                :color="editor.isActive({ textAlign: 'center' }) ? 'primary' : 'neutral'"
                @click="editor.chain().focus().setTextAlign('center').run()" aria-label="Centralizar" />
            <UButton icon="i-heroicons-bars-3-bottom-right" size="sm" variant="ghost"
                :color="editor.isActive({ textAlign: 'right' }) ? 'primary' : 'neutral'"
                @click="editor.chain().focus().setTextAlign('right').run()" aria-label="Alinhar à Direita" />
            <UButton icon="i-heroicons-bars-4" size="sm" variant="ghost"
                :color="editor.isActive({ textAlign: 'justify' }) ? 'primary' : 'neutral'"
                @click="editor.chain().focus().setTextAlign('justify').run()" aria-label="Justificar" />


            <!-- Blocos e Mídia -->
            <UButton icon="i-heroicons-list-bullet" size="sm" variant="ghost"
                :color="editor.isActive('bulletList') ? 'primary' : 'neutral'"
                @click="editor.chain().focus().toggleBulletList().run()" aria-label="Lista" />
            <UButton icon="i-heroicons-chat-bubble-left-right" size="sm" variant="ghost"
                :color="editor.isActive('blockquote') ? 'primary' : 'neutral'"
                @click="editor.chain().focus().toggleBlockquote().run()" aria-label="Citação" />
            <UButton icon="i-heroicons-code-bracket" size="sm" variant="ghost"
                :color="editor.isActive('codeBlock') ? 'primary' : 'neutral'"
                @click="editor.chain().focus().toggleCodeBlock().run()" aria-label="Bloco de Código" />
            <UButton icon="i-heroicons-link" size="sm" variant="ghost"
                :color="editor.isActive('link') ? 'primary' : 'neutral'" @click="setLink" aria-label="Adicionar Link" />
            <UButton icon="i-heroicons-photo" size="sm" variant="ghost" @click="addImage"
                aria-label="Adicionar Imagem" />
            <UButton icon="i-heroicons-video-camera" size="sm" variant="ghost" @click="addYoutubeVideo"
                aria-label="Adicionar Vídeo do YouTube" />


            <!-- Ações -->
            <UButton icon="i-heroicons-arrow-uturn-left" size="sm" variant="ghost" color="neutral"
                @click="editor.chain().focus().undo().run()" :disabled="!editor.can().undo()" aria-label="Desfazer" />
            <UButton icon="i-heroicons-arrow-uturn-right" size="sm" variant="ghost" color="neutral"
                @click="editor.chain().focus().redo().run()" :disabled="!editor.can().redo()" aria-label="Refazer" />

            <!-- Fullscreen -->
            <UButton :icon="isFullscreen ? 'i-heroicons-arrows-pointing-in' : 'i-heroicons-arrows-pointing-out'"
                size="sm" variant="outline" color="primary" @click="toggleFullscreen"
                :aria-label="isFullscreen ? 'Sair da Tela Cheia' : 'Tela Cheia'" />
        </div>

        <EditorContent :editor="editor"
            class="prose dark:prose-invert p-2 min-h-[250px] max-h-[500px] overflow-y-auto flex justify-center"
            :class="{ 'md:self-center sm:py-6': isFullscreen }" />
    </div>
</template>

<script setup lang="ts">
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';
import Highlight from '@tiptap/extension-highlight';
import Underline from '@tiptap/extension-underline';
import Typography from '@tiptap/extension-typography';
import TextAlign from '@tiptap/extension-text-align';
import FontFamily from '@tiptap/extension-font-family';
import { TextStyle } from '@tiptap/extension-text-style';
import Image from '@tiptap/extension-image';
import Youtube from '@tiptap/extension-youtube';
import { onUnmounted, watch, ref, computed } from 'vue';
import Indentation from '~/extensions/Indentation';

const props = defineProps<{
    modelValue?: string;
}>();

const emit = defineEmits(['update:modelValue', 'text-content-updated']);
const toast = useToast();

const isFullscreen = ref(false);
const toggleFullscreen = () => {
    isFullscreen.value = !isFullscreen.value;
};

declare module '@tiptap/core' {
    interface Commands<ReturnType> {
        indent: {
            increaseIndent: () => ReturnType
            decreaseIndent: () => ReturnType
        }
    }
}

const editor = useEditor({
    autofocus: true,
    content: props.modelValue || '',
    extensions: [
        StarterKit.configure({
            heading: { levels: [1, 2, 3] },
            link: false,
            underline: false,
        }),
        Placeholder.configure({ placeholder: 'Digite sua anotação aqui...' }),
        Link.configure({ openOnClick: false, autolink: true, linkOnPaste: true }),
        Highlight,
        Underline,
        Typography,
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
        FontFamily,
        TextStyle,
        Image.configure({ inline: true }),
        Youtube.configure({
            controls: false,
            nocookie: true,
            allowFullscreen: true,
            HTMLAttributes: {
                class: 'rounded-md',
            },
        }),
        Indentation
    ],
    editorProps: {
        attributes: {
            class: 'focus:outline-none'
        },
        handleKeyDown(view, event) {
            if (!editor.value) return false  // garante que editor existe

            if (event.key === 'Tab') {
                event.preventDefault()
                if (event.shiftKey) {
                    editor.value.commands.decreaseIndent()
                } else {
                    editor.value.commands.increaseIndent()
                }
                return true
            }
            return false
        }
    },
    onUpdate: ({ editor }) => {
        const htmlContent = editor.getHTML();
        const textContent = editor.getText();
        emit('update:modelValue', htmlContent);
        emit('text-content-updated', textContent);
    }
});

watch(() => props.modelValue, (newValue) => {
    if (editor.value && editor.value.getHTML() !== newValue) {
        editor.value.commands.setContent(newValue || '');
    }
});

const fontOptions = [
    { label: 'Arial', value: 'Arial, sans-serif' },
    { label: 'Georgia', value: 'Georgia, serif' },
    { label: 'Times New Roman', value: 'Times New Roman, serif' },
    { label: 'Verdana', value: 'Verdana, sans-serif' },
];

const selectedFont = ref(fontOptions[0]!);
const selectedFontLabel = computed(() => {
    const font = fontOptions.find(f => f === selectedFont.value);
    return font ? font.label : 'Fonte';
});

const setFontFamily = (fontValue: { label: string, value: string }) => {
    if (editor.value) {
        editor.value.chain().focus().setFontFamily(fontValue.value).run();
    }
};

watch(selectedFont, (newFont) => {
    if (newFont) {
        setFontFamily(newFont);
    }
});

const setLink = () => {
    if (!editor.value) return;
    const previousUrl = editor.value.getAttributes('link').href;
    const url = window.prompt('URL', previousUrl);
    if (url === null) return;
    if (url === '') {
        editor.value.chain().focus().extendMarkRange('link').unsetLink().run();
        return;
    }
    editor.value.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
};

const addImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
            const formData = new FormData();
            formData.append('file', file);
            try {
                const response = await $fetch<{ url: string }>('/api/upload', {
                    method: 'POST',
                    body: formData,
                });
                if (response.url && editor.value) {
                    editor.value.chain().focus().setImage({ src: response.url }).run();
                }
            } catch (error) {
                toast.add({ title: 'Erro ao carregar imagem', description: 'Tente novamente.', color: 'error' });
            }
        }
    };
    input.click();
};

const addYoutubeVideo = () => {
    const url = window.prompt('URL do Vídeo do YouTube');
    if (url && editor.value) {
        editor.value.commands.setYoutubeVideo({
            src: url,
        });
    }
};

onUnmounted(() => {
    if (editor.value) {
        editor.value.destroy();
    }
});
</script>

<style>
.ProseMirror {
    padding: 0.5rem;
    width: 100%;
    min-height: 100%;

    @media (width >=45rem) {
        max-width: var(--container-4xl);
    }
}

.prose {
    width: 100%;
}

.prose h1 {
    font-size: 2em;
    font-weight: 700;
}

.prose h2 {
    font-size: 1.5em;
    font-weight: 700;
}

.prose h3 {
    font-size: 1.25em;
    font-weight: 700;
}

.prose mark {
    background-color: rgb(47, 255, 64);
    padding: 0.125em 0.25em;
    border-radius: 0.25rem;
}

.dark .prose mark {
    background-color: rgb(47, 255, 64);
}

.prose u {
    text-decoration: underline;
    text-decoration-thickness: 2px;
}

.prose blockquote {
    padding-left: 1em;
    border-left: 3px solid #d1d5db;
    color: #6b7280;
    font-style: italic;
}

.dark .prose blockquote {
    border-left-color: #4b5563;
    color: #9ca3af;
}

.prose pre {
    background-color: #f3f4f6;
    color: #111827;
    padding: 0.75em 1em;
    border-radius: 0.5rem;
    white-space: pre-wrap;
}

.dark .prose pre {
    background-color: #1f2937;
    color: #e5e7eb;
}

.prose ul {
    list-style-type: disc;
    padding-left: 1.5em;
}

.prose ul li::marker {
    color: #6b7280;
}

.dark .prose ul li::marker {
    color: #9ca3af;
}

.prose a {
    color: rgb(0, 160, 13);
    text-decoration: underline;
    cursor: pointer;
}

.dark .prose a {
    color: rgb(74, 192, 83);
    text-decoration: underline;
    cursor: pointer;
}

.prose img {
    max-width: 100%;
    max-height: 400px;
    margin-left: auto;
    margin-right: auto;
    border-radius: 0.5rem;
    justify-self: center;
}

.prose iframe {
    width: 100%;
    max-width: 640px;
    align-self: center;
    aspect-ratio: 16 / 9;
    border-radius: 0.5rem;
    justify-self: center;
}

.prose p.is-editor-empty:first-child::before {
    color: var(--gray-4);
    content: attr(data-placeholder);
    float: left;
    height: 0;
    pointer-events: none;
}

.prose p {
    margin-top: 0.75em;
    margin-bottom: 0.75em;
}

.prose h1,
.prose h2,
.prose h3 {
    margin-top: 1.2em;
    margin-bottom: 0.6em;
}

.prose img,
.prose iframe {
    margin-top: 1em;
    margin-bottom: 1em;
    display: block;
}

.prose p[style*="text-indent"],
.prose h1[style*="text-indent"],
.prose h2[style*="text-indent"],
.prose h3[style*="text-indent"],
.prose blockquote[style*="text-indent"] {
    transition: text-indent 0.2s ease;
}

.fullscreen-editor {
    display: flex;
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    z-index: 50;
    background-color: var(--color-gray-100);
    display: flex;
    flex-direction: column;
}

.dark .fullscreen-editor {
    background-color: var(--color-gray-900);
}

.fullscreen-editor .prose {
    flex-grow: 1;
    max-height: none;
}
</style>