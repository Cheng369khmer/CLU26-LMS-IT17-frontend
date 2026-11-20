<template>
  <section class="page">
    <h1>404</h1>
    <p>{{ $t('notFound.desc') }}</p>
    <router-link to="/" class="page__back">{{ $t('notFound.backHome') }}</router-link>
  </section>
</template>