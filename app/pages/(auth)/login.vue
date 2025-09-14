<template>
  <div class="flex-1 flex items-center justify-center">
    <UCard class="w-full max-w-md p-8">
      <template #header>
        <h1 class="text-2xl font-bold text-center">Login</h1>
      </template>

      <UForm :state="state" :schema="schema" class="space-y-4" @submit="handleSubmit">
        <UFormField label="Email" name="email">
          <UInput type="email" id="email" v-model="state.email" placeholder="seu@email.com" icon="i-heroicons-envelope"
            size="lg" class="w-full" />
        </UFormField>

        <UFormField label="Senha" name="password">
          <UInput type="password" id="password" v-model="state.password" placeholder="••••••••"
            icon="i-heroicons-lock-closed" size="lg" class="w-full" />
        </UFormField>

        <UAlert v-if="error" icon="i-heroicons-exclamation-triangle" color="error" variant="soft" :title="error"
          class="mb-4" />

        <UButton type="submit" size="lg" color="primary" variant="solid" block :loading="loading">
          Entrar
        </UButton>

        <div class="mt-4 text-center">
          <NuxtLink to="/register"
            class="font-medium text-sm text-primary-500 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-200">
            Não tem uma conta? Registre-se
          </NuxtLink>
        </div>
      </UForm>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useAuthStore } from '~~/stores/auth';
import { object, string } from 'yup';

const schema = object({
  email: string().email('Email inválido.').required('Email é obrigatório.'),
  password: string().min(7, 'A senha deve ter no mínimo 7 caracteres.').required('Senha é obrigatória.'),
});

const state = reactive({
  email: '',
  password: '',
});

const error = ref<string | null>(null);
const loading = ref(false);
const authStore = useAuthStore();

const handleSubmit = async () => {
  error.value = null;
  loading.value = true;

  try {
    const success = await authStore.login(state.email, state.password);
    if (success) {
      navigateTo('/dashboard');
    }
  } catch (err: any) {
    error.value = err.message || 'Ocorreu um erro inesperado.';
  } finally {
    loading.value = false;
  }
};
</script>