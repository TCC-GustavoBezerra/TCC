<template>
  <ClientOnly>
    <UButton
      :icon="isDark ? 'i-heroicons-moon-20-solid' : 'i-heroicons-sun-20-solid'"
      color="neutral"
      variant="ghost"
      aria-label="Theme"
      class="cursor-pointer"
      @click="isDark = !isDark"
    />

    <template #fallback>
      <div class="w-8 h-8"></div>
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
const colorMode = useColorMode();

const isDark = computed({
  get () {
    return colorMode.value === 'dark'
  },
  set (_isDark) {
    colorMode.preference = _isDark ? 'dark' : 'light'
  }
});

</script>