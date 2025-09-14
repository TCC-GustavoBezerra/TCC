<template>
  <div class="flex-1 flex items-center justify-center">
    <UCard class="w-full max-w-md p-8">
      <template #header>
        <h1 class="text-2xl font-bold text-center">Registro</h1>
      </template>

      <UForm :state="state" :schema="schema" class="space-y-4" @submit="handleSubmit">
        <UFormField label="Nome" name="name">
          <UInput id="name" v-model="state.name" placeholder="Seu nome" icon="i-heroicons-user" required size="lg"
            class="w-full" />
        </UFormField>

        <UFormField label="Email" name="email">
          <UInput type="email" id="email" v-model="state.email" placeholder="seu@email.com" icon="i-heroicons-envelope"
            required size="lg" class="w-full" />
        </UFormField>

        <UFormField label="Senha" name="password">
          <UInput type="password" id="password" v-model="state.password" placeholder="••••••••"
            icon="i-heroicons-lock-closed" required size="lg" class="w-full" />
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
            A senha deve ter no mínimo 7 caracteres.
          </p>
        </UFormField>

        <UFormField name="avatar" label="Foto de Perfil" description="JPG, PNG ou WebP. Máx. 2MB.">
          <UFileUpload v-model="state.avatar" accept="image/jpeg,image/png,image/webp" v-slot="{ open, removeFile }">
            <div class="flex flex-wrap items-center gap-3">
              <UAvatar :src="state.avatar ? createObjectUrl(state.avatar) : undefined"
                :text="state.name ? getInitials(state.name) : 'U'" size="lg" class="rounded-full" />

              <UButton :label="state.avatar ? 'Alterar imagem' : 'Carregar imagem'" color="neutral" variant="outline"
                @click="open()" />
            </div>

            <p v-if="state.avatar" class="text-xs text-muted mt-1.5">
              {{ state.avatar.name }}
              <UButton label="Remover" color="error" variant="link" size="xs" class="p-0" @click="removeFile()" />
            </p>
          </UFileUpload>
        </UFormField>

        <UAlert v-if="error" icon="i-heroicons-exclamation-triangle" color="error" variant="soft" :title="error"
          class="mb-4" />

        <UButton type="submit" size="lg" color="primary" variant="solid" block :loading="loading">
          Registrar
        </UButton>

        <div class="mt-4 text-center">
          <NuxtLink to="/login"
            class="font-medium text-sm text-primary-500 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-200">
            Já tem uma conta? Entrar
          </NuxtLink>
        </div>
      </UForm>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useAuthStore } from '~~/stores/auth';
import { object, string, mixed } from 'yup';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const schema = object({
  name: string().required('Nome é obrigatório.'),
  email: string().email('Email inválido.').required('Email é obrigatório.'),
  password: string()
    .min(7, 'A senha deve ter no mínimo 7 caracteres.')
    .required('Senha é obrigatória.'),
  avatar: mixed<File>()
    .optional()
    .test('fileSize', `A imagem é muito grande. Máximo ${MAX_FILE_SIZE / (1024 * 1024)}MB.`, (value) =>
      value ? value.size <= MAX_FILE_SIZE : true
    )
    .test('fileType', 'Por favor, envie um arquivo de imagem válido (JPEG, PNG ou WebP).', (value) =>
      value ? ACCEPTED_IMAGE_TYPES.includes(value.type) : true
    ),
});

interface FormState {
  name: string;
  email: string;
  password: string;
  avatar?: File;
}

const state = reactive<FormState>({
  name: '',
  email: '',
  password: '',
  avatar: undefined,
});

const error = ref<string | null>(null);
const loading = ref(false);
const authStore = useAuthStore();

function createObjectUrl(file: File): string {
  return URL.createObjectURL(file);
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

const handleSubmit = async () => {
  error.value = null;
  loading.value = true;
  try {
    // Prepare form data for submission
    const formData = new FormData();
    formData.append('name', state.name);
    formData.append('email', state.email);
    formData.append('password', state.password);
    if (state.avatar) {
      formData.append('avatar', state.avatar);
    }

    await authStore.register(formData);
    navigateTo('/dashboard');
  } catch (err: any) {
    error.value = err.message || 'Ocorreu um erro inesperado.';
  } finally {
    loading.value = false;
  }
};
</script>