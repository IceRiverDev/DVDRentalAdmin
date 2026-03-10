<template>
  <div>
    <PageCard>
      <template #actions>
        <el-button type="primary" :icon="Plus" @click="openCreate">新增影片</el-button>
      </template>
      <!-- Search Bar -->
      <el-form :inline="true" :model="query" class="search-form">
        <el-form-item label="标题">
          <el-input v-model="query.title" placeholder="搜索标题" clearable @keyup.enter="fetchList" />
        </el-form-item>
        <el-form-item label="评级">
          <el-select v-model="query.rating" placeholder="全部" clearable style="width:110px">
            <el-option v-for="r in ratings" :key="r" :label="r" :value="r" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="query.category_id" placeholder="全部" clearable style="width:130px">
            <el-option v-for="c in categories" :key="c.category_id" :label="c.name" :value="c.category_id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="fetchList">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- Table -->
      <el-table :data="list" v-loading="loading" stripe border @sort-change="handleSortChange">
        <el-table-column prop="film_id" label="ID" width="70" sortable="custom" />
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip sortable="custom" />
        <el-table-column prop="release_year" label="年份" width="80" sortable="custom" />
        <el-table-column prop="rating" label="评级" width="80" sortable="custom">
          <template #default="{ row }">
            <el-tag :type="ratingType(row.rating)" size="small">{{ row.rating }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rental_rate" label="租金" width="80" sortable="custom">
          <template #default="{ row }">$ {{ row.rental_rate }}</template>
        </el-table-column>
        <el-table-column prop="length" label="时长(分)" width="90" sortable="custom" />
        <el-table-column prop="rental_duration" label="租期(天)" width="90" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="openDetail(row)" />
            <el-button link type="warning" :icon="Edit" @click="openEdit(row)" />
            <el-popconfirm title="确认删除？" @confirm="handleDelete(row.film_id)">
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
    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑影片' : '新增影片'" width="580px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="标题" prop="title"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="年份" prop="release_year"><el-input-number v-model="form.release_year" :min="1888" :max="2100" /></el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="租金" prop="rental_rate"><el-input-number v-model="form.rental_rate" :precision="2" :step="0.5" :min="0" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="租期(天)"><el-input-number v-model="form.rental_duration" :min="1" /></el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="评级">
              <el-select v-model="form.rating">
                <el-option v-for="r in ratings" :key="r" :label="r" :value="r" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="语言" prop="language_id">
              <el-select v-model="form.language_id">
                <el-option v-for="l in languages" :key="l.language_id" :label="l.name.trim()" :value="l.language_id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="时长(分)"><el-input-number v-model="form.length" :min="1" /></el-form-item>
        <el-form-item label="替换成本"><el-input-number v-model="form.replacement_cost" :precision="2" :min="0" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- Detail Drawer -->
    <el-drawer v-model="drawerVisible" :title="'影片详情 #' + detailData?.film_id" size="500px" destroy-on-close>
      <template v-if="detailData">
        <el-descriptions :column="2" border size="small" class="mb-16">
          <el-descriptions-item label="标题" :span="2">{{ detailData.title }}</el-descriptions-item>
          <el-descriptions-item label="年份">{{ detailData.release_year }}</el-descriptions-item>
          <el-descriptions-item label="评级"><el-tag :type="ratingType(detailData.rating)" size="small">{{ detailData.rating }}</el-tag></el-descriptions-item>
          <el-descriptions-item label="语言">{{ detailData.language_rel?.name?.trim() }}</el-descriptions-item>
          <el-descriptions-item label="时长">{{ detailData.length }} 分钟</el-descriptions-item>
          <el-descriptions-item label="租金">$ {{ detailData.rental_rate }}</el-descriptions-item>
          <el-descriptions-item label="租期">{{ detailData.rental_duration }} 天</el-descriptions-item>
          <el-descriptions-item label="分类" :span="2">
            <el-tag v-for="c in detailData.categories" :key="c.category_id" class="mr-4" size="small">{{ c.name }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="描述" :span="2">{{ detailData.description }}</el-descriptions-item>
        </el-descriptions>
        <div class="detail-section-title">演员阵容（{{ detailData.actors?.length }}）</div>
        <el-table :data="detailData.actors" size="small" stripe>
          <el-table-column prop="actor_id" label="ID" width="60" />
          <el-table-column prop="first_name" label="名" />
          <el-table-column prop="last_name" label="姓" />
        </el-table>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus, Search, Edit, Delete, View } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { filmApi } from '@/api/films'
import { referenceApi } from '@/api/reference'
import PageCard from '@/components/common/PageCard.vue'

const ratings = ['G', 'PG', 'PG-13', 'R', 'NC-17']
const ratingType = (r) => ({ G: 'success', PG: 'primary', 'PG-13': 'warning', R: 'danger', 'NC-17': 'danger' }[r] || 'info')

const list = ref([]), total = ref(0), loading = ref(false)
const page = ref(1), pageSize = ref(20)
const categories = ref([]), languages = ref([])
const query = reactive({ title: '', rating: '', category_id: '' })
const sortBy = ref(''), sortOrder = ref('asc')

const handleSortChange = ({ prop, order }) => {
  sortBy.value = prop || ''
  sortOrder.value = order === 'descending' ? 'desc' : 'asc'
  fetchList()
}

const dialogVisible = ref(false), drawerVisible = ref(false)
const editingId = ref(null), saving = ref(false)
const detailData = ref(null)
const formRef = ref()
const form = reactive({ title: '', release_year: 2024, language_id: 1, rental_duration: 3, rental_rate: 4.99, length: null, replacement_cost: 19.99, rating: 'G', description: '' })
const rules = { title: [{ required: true, message: '请输入标题' }], language_id: [{ required: true, message: '请选择语言' }] }

const fetchList = async () => {
  loading.value = true
  try {
    const params = { page: page.value, size: pageSize.value }
    if (query.title) params.title = query.title
    if (query.rating) params.rating = query.rating
    if (query.category_id) params.category_id = query.category_id
    if (sortBy.value) { params.sort_by = sortBy.value; params.order = sortOrder.value }
    const res = await filmApi.list(params)
    list.value = res.items; total.value = res.total
  } finally { loading.value = false }
}
const resetQuery = () => { Object.assign(query, { title: '', rating: '', category_id: '' }); fetchList() }

const openCreate = () => { editingId.value = null; Object.assign(form, { title: '', release_year: 2024, language_id: 1, rental_duration: 3, rental_rate: 4.99, length: null, replacement_cost: 19.99, rating: 'G', description: '' }); dialogVisible.value = true }
const openEdit = (row) => { editingId.value = row.film_id; Object.assign(form, row); dialogVisible.value = true }
const openDetail = async (row) => { detailData.value = await filmApi.get(row.film_id); drawerVisible.value = true }

const handleSubmit = async () => {
  await formRef.value.validate()
  saving.value = true
  try {
    editingId.value ? await filmApi.update(editingId.value, form) : await filmApi.create(form)
    ElMessage.success('保存成功'); dialogVisible.value = false; fetchList()
  } finally { saving.value = false }
}
const handleDelete = async (id) => { await filmApi.remove(id); ElMessage.success('删除成功'); fetchList() }

onMounted(async () => {
  fetchList()
  ;[categories.value, languages.value] = await Promise.all([referenceApi.categories(), referenceApi.languages()])
})
</script>

<style scoped>
.search-form { margin-bottom: 16px; }
.pagination { margin-top: 16px; justify-content: flex-end; }
.mb-16 { margin-bottom: 16px; }
.mr-4 { margin-right: 4px; }
.detail-section-title { font-weight: 600; margin-bottom: 8px; color: #303133; }
</style>
