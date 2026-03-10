<template>
  <el-card class="page-card" shadow="never">
    <template #header v-if="title">
      <div class="card-header">
        <span class="title">{{ title }}</span>
        <slot name="actions" />
      </div>
    </template>
    <slot />
  </el-card>
</template>

<script setup>
defineProps({ title: String })
</script>

<style scoped>
.page-card { border-radius: 8px; margin-bottom: 16px; }
.card-header { display: flex; align-items: center; justify-content: space-between; }
.title { font-size: 15px; font-weight: 600; color: #303133; }
</style>
