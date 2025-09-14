<template>
  <UPage class="w-full min-h-screen -mt-14">
    <UPageHero headline="Organize suas ideias com eficiência"
      title="O sistema de gestão de notas inteligente que você merece"
      description="My Notes App é uma aplicação web moderna construída com Nuxt 4, Vue 3, TypeScript e Tailwind CSS. Com um editor de blocos avançado baseado em TipTap e uma busca full-text poderosa utilizando MongoDB, você pode criar, organizar e encontrar suas notas com facilidade e rapidez."
      orientation="horizontal" :links="links" class="max-h-[975px] sm:max-h-[1280px] xl:max-h-[750px]">
      <ClientOnly>
        <img :src="dark.value == 'dark' ? '/screenshots/webp/image7.webp' : '/screenshots/webp/image4.webp'"
          alt="App screenshot" class="rounded-lg shadow-2xl ring ring-default" />
      </ClientOnly>
    </UPageHero>

    <UPageSection class="max-h-[250px] xl:max-h-[200px]">
      <h2 class="text-3xl font-semibold text-center">Construído com as Melhores Tecnologias</h2>
      <UMarquee pause-on-hover>
        <UIcon name="i-simple-icons-nuxt" class="size-10 shrink-0" />
        <UIcon name="i-simple-icons-vuedotjs" class="size-10 shrink-0" />
        <UIcon name="i-simple-icons-typescript" class="size-10 shrink-0" />
        <UIcon name="i-simple-icons-mongodb" class="size-10 shrink-0" />
        <UIcon name="i-simple-icons-docker" class="size-10 shrink-0" />
        <UIcon name="i-simple-icons-visualstudiocode" class="size-10 shrink-0" />
      </UMarquee>
    </UPageSection>

    <UPageSection class="max-h-[800px] xl:max-h-[750px]">
      <UPageSection title="Uma Experiência Visualmente Intuitiva"
        description="Navegue por uma interface projetada para manter o foco no que realmente importa: suas ideias."
        class="max-h-[250px] xl:max-h-[200px]" />
      <div class="relative w-full h-[400px] bg-muted overflow-hidden rounded-2xl">
        <UMarquee reverse orientation="vertical" :overlay="false" :ui="{
          root: '[--duration:40s] absolute w-[460px] -left-[100px] -top-[300px] h-[940px] transform-3d rotate-x-55 rotate-y-0 rotate-z-30'
        }">
          <img v-for="i in 4" :key="i" :src="`/screenshots/webp/image${i}.webp`" width="460" height="258"
            :alt="`Nuxt UI Screenshot ${i}`" class="aspect-video border border-default rounded-lg bg-white" />
        </UMarquee>
        <UMarquee orientation="vertical" :overlay="false" :ui="{
          root: '[--duration:40s] absolute w-[460px] -top-[400px] left-[480px] h-[1160px] transform-3d rotate-x-55 rotate-y-0 rotate-z-30'
        }">
          <img v-for="i in [5, 6, 7, 8]" :key="i" :src="`/screenshots/webp/image${i}.webp`" width="460" height="258"
            :alt="`Nuxt UI Screenshot ${i}`" class="aspect-video border border-default rounded-lg bg-white" />
        </UMarquee>
        <UMarquee reverse orientation="vertical" :overlay="false" :ui="{
          root: 'hidden md:flex [--duration:40s] absolute w-[460px] -top-[300px] left-[1020px] h-[1060px] transform-3d rotate-x-55 rotate-y-0 rotate-z-30'
        }">
          <img v-for="i in [9, 10, 11, 12]" :key="i" :src="`/screenshots/webp/image${i}.webp`" width="460" height="258"
            :alt="`Nuxt UI Screenshot ${i}`" class="aspect-video border border-default rounded-lg bg-white" />
        </UMarquee>
      </div>
    </UPageSection>

    <UPageSection class="max-h-[700px] xl:max-h-[300px]">
      <UPageGrid>
        <UPageFeature icon="i-heroicons-pencil-square-20-solid" title="Editor em Blocos Moderno"
          description="Construa suas notas com blocos de texto, listas, imagens e mais. Uma experiência de edição flexível e intuitiva com o poder do TipTap." />
        <UPageFeature icon="i-heroicons-folder-open-20-solid" title="Organização Hierárquica"
          description="Organize suas notas em pastas e subpastas ilimitadas. Mantenha tudo no seu devido lugar, da forma que fizer mais sentido para você." />
        <UPageFeature icon="i-heroicons-magnifying-glass-circle-20-solid" title="Busca Full-Text Instantânea"
          description="Encontre qualquer informação em segundos. Nossa busca avançada com MongoDB indexa todo o conteúdo para que você nunca perca uma ideia." />
        <UPageFeature icon="i-heroicons-lock-closed-20-solid" title="Segurança e Privacidade"
          description="Suas notas são protegidas com autenticação segura (JWT e bcrypt), garantindo que apenas você tenha acesso às suas informações." />
      </UPageGrid>
    </UPageSection>

    <UPageSection>
      <UPageCTA title="Pronto para organizar suas ideias?"
        description="Crie sua conta gratuita e comece a transformar a maneira como você gerencia suas notas hoje mesmo."
        class="flex justify-center items-center" :links="links" />
    </UPageSection>
  </UPage>
</template>

<script setup lang="ts">
import { useAuthStore } from '~~/stores/auth';
import { onMounted } from 'vue';
import type { ButtonProps } from '#ui/types';
import { ClientOnly } from '#components';

const authStore = useAuthStore();
const dark = useColorMode()

onMounted(() => {
  if (authStore.isLoggedIn) {
    navigateTo('/dashboard');
  }
});

const links = ref<ButtonProps[]>([
  {
    label: 'Comece Gratuitamente',
    to: '/register',
    icon: 'i-heroicons-sparkles-20-solid',
    size: 'lg',
  },
  {
    label: 'Já sou cliente',
    to: '/login',
    color: 'neutral',
    variant: 'ghost',
    trailingIcon: 'i-heroicons-arrow-right-on-rectangle-20-solid',
    size: 'lg'
  }
]);
</script>