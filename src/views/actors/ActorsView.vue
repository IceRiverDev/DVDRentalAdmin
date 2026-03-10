<template>
  <div>
    <PageCard>
      <template #actions>
        <el-button type="primary" :icon="Plus" @click="openCreate">新增演员</el-button>
      </template>
      <el-form :inline="true" :model="query" class="search-form">
        <el-form-item label="姓名">
          <el-input v-model="query.name" placeholder="搜索姓名" clearable @keyup.enter="fetchList" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="fetchList">查询</el-button>
          <el-button @click="() => { query.name = ''; fetchList() }">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="list" v-loading="loading" stripe border @sort-change="handleSortChange">
        <el-table-column prop="actor_id" label="ID" width="80" sortable="custom" />
        <el-table-column prop="first_name" label="名" sortable="custom" />
        <el-table-column prop="last_name" label="姓" sortable="custom" />
        <el-table-column prop="last_update" label="更新时间" sortable="custom">
          <template #default="{ row }">{{ formatDate(row.last_update) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openFilms(row)">参演影片</el-button>
            <el-button link type="warning" :icon="Edit" @click="openEdit(row)" />
            <el-popconfirm title="确认删除？" @confirm="handleDelete(row.actor_id)">
              <template #reference>
                <el-button link type="danger" :icon="Delete" />
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        class="pagination"
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @change="fetchList"
      />
    </PageCard>

    <!-- Create/Edit Dialog -->
    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑演员' : '新增演员'" width="400px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="名" prop="first_name"><el-input v-model="form.first_name" /></el-form-item>
        <el-form-item label="姓" prop="last_name"><el-input v-model="form.last_name" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- Films Drawer -->
    <el-drawer v-model="filmsDrawer" :title="selectedActor?.first_name + ' ' + selectedActor?.last_name + ' — 参演影片'" size="480px">
      <el-table :data="actorFilms" v-loading="filmsLoading" size="small" stripe>
        <el-table-column prop="film_id" label="ID" width="70" />
        <el-table-column prop="title" label="标题" show-overflow-tooltip />
        <el-table-column prop="release_year" label="年份" width="80" />
        <el-table-column prop="rating" label="评级" width="80">
          <template #default="{ row }"><el-tag size="small">{{ row.rating }}</el-tag></template>
        </el-table-column>
      </el-table>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus, Search, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { actorApi } from '@/api/actors'
import PageCard from '@/components/common/PageCard.vue'

const list = ref([]), total = ref(0), loading = ref(false)
const page = ref(1), pageSize = ref(20)
const query = reactive({ name: '' })
const sortBy = ref(''), sortOrder = ref('asc')

const handleSortChange = ({ prop, order }) => {
  sortBy.value = prop || ''
  sortOrder.value = order === 'descending' ? 'desc' : 'asc'
  fetchList()
}
const dialogVisible = ref(false), filmsDrawer = ref(false)
const editingId = ref(null), saving = ref(false), filmsLoading = ref(false)
const selectedActor = ref(null), actorFilms = ref([])
const formRef = ref()
const form = reactive({ first_name: '', last_name: '' })
const rules = { first_name: [{ required: true, message: '请输入名' }], last_name: [{ required: true, message: '请输入姓' }] }
const formatDate = (d) => d ? new Date(d).toLocaleDateString('zh-CN') : '-'

const fetchList = async () => {
  loading.value = true
  try {
    const params = { page: page.value, size: pageSize.value }
    if (query.name) params.name = query.name
    if (sortBy.value) { params.sort_by = sortBy.value; params.order = sortOrder.value }
    const res = await actorApi.list(params)
    list.value = res.items; total.value = res.total
  } finally { loading.value = false }
}
const openCreate = () => { editingId.value = null; form.first_name = ''; form.last_name = ''; dialogVisible.value = true }
const openEdit = (row) => { editingId.value = row.actor_id; Object.assign(form, row); dialogVisible.value = true }
const handleSubmit = async () => {
  await formRef.value.validate()
  saving.value = true
  try {
    editingId.value ? await actorApi.update(editingId.value, form) : await actorApi.create(form)
    ElMessage.success('保存成功'); dialogVisible.value = false; fetchList()
  } finally { saving.value = false }
}
const handleDelete = async (id) => { await actorApi.remove(id); ElMessage.success('删除成功'); fetchList() }
const openFilms = async (row) => {
  selectedActor.value = row; filmsDrawer.value = true; filmsLoading.value = true
  try { actorFilms.value = await actorApi.films(row.actor_id) } finally { filmsLoading.value = false }
}
onMounted(fetchList)
</script>

<style scoped>
.search-form { margin-bottom: 16px; }
.pagination { margin-top: 16px; justify-content: flex-end; }
</style>
