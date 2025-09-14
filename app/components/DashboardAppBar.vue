<template>
  <header class="fixed top-0 left-0 right-0 border-b border-primary z-50 ">
    <div class="mx-auto px-4 h-14 flex items-center justify-between">
      <UButton icon="i-heroicons-bars-3-20-solid" color="neutral" variant="ghost" class="-my-1 inline-flex"
        @click="$emit('toggle-sidebar')" />

      <NuxtLink to="/dashboard" class="flex items-center gap-1.5 font-bold text-xl text-primary-500 mr-auto ml-4">
        <UIcon name="i-heroicons-clipboard-document-list" class="w-6 h-6" />
        Minhas Notas
      </NuxtLink>

      <div class="flex items-center">
        <ColorModeToggle />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const emit = defineEmits(['toggle-sidebar']);
</script>