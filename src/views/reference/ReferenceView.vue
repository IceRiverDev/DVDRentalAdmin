<template>
  <div>
    <el-tabs type="border-card">
    <!-- Categories -->
    <el-tab-pane label="影片分类">
      <div style="margin-bottom:12px">
        <el-button type="primary" :icon="Plus" size="small" @click="openCatDialog()">新增分类</el-button>
      </div>
      <el-table :data="categories" size="small" stripe border v-loading="catLoading">
        <el-table-column prop="category_id" label="ID" width="80" />
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="last_update" label="更新时间">
          <template #default="{ row }">{{ formatDate(row.last_update) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button link type="warning" :icon="Edit" @click="openCatDialog(row)" />
            <el-popconfirm title="确认删除？" @confirm="deleteCategory(row.category_id)">
              <template #reference><el-button link type="danger" :icon="Delete" /></template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </el-tab-pane>

    <!-- Languages -->
    <el-tab-pane label="语言">
      <div style="margin-bottom:12px">
        <el-button type="primary" :icon="Plus" size="small" @click="openLangDialog()">新增语言</el-button>
      </div>
      <el-table :data="languages" size="small" stripe border v-loading="langLoading">
        <el-table-column prop="language_id" label="ID" width="80" />
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="last_update" label="更新时间">
          <template #default="{ row }">{{ formatDate(row.last_update) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="80">
          <template #default="{ row }">
            <el-button link type="warning" :icon="Edit" @click="openLangDialog(row)" />
          </template>
        </el-table-column>
      </el-table>
    </el-tab-pane>

    <!-- Countries -->
    <el-tab-pane label="国家">
      <el-table :data="countries" size="small" stripe border v-loading="countryLoading" style="max-height:500px; overflow:auto">
        <el-table-column prop="country_id" label="ID" width="80" />
        <el-table-column prop="country" label="国家名称" />
        <el-table-column prop="last_update" label="更新时间">
          <template #default="{ row }">{{ formatDate(row.last_update) }}</template>
        </el-table-column>
      </el-table>
    </el-tab-pane>

    <!-- Stores -->
    <el-tab-pane label="门店">
      <el-table :data="stores" size="small" stripe border>
        <el-table-column prop="store_id" label="ID" width="80" />
        <el-table-column prop="manager_staff_id" label="经理员工ID" />
        <el-table-column prop="address_id" label="地址ID" />
        <el-table-column prop="last_update" label="更新时间">
          <template #default="{ row }">{{ formatDate(row.last_update) }}</template>
        </el-table-column>
      </el-table>
    </el-tab-pane>

    <!-- Staff -->
    <el-tab-pane label="员工">
      <el-table :data="staffList" size="small" stripe border>
        <el-table-column prop="staff_id" label="ID" width="80" />
        <el-table-column label="姓名">
          <template #default="{ row }">{{ row.first_name }} {{ row.last_name }}</template>
        </el-table-column>
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="email" label="邮箱" show-overflow-tooltip />
        <el-table-column prop="store_id" label="门店ID" width="90" />
        <el-table-column prop="active" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.active ? 'success' : 'info'" size="small">{{ row.active ? '在职' : '离职' }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-tab-pane>
  </el-tabs>

  <!-- Category Dialog -->
  <el-dialog v-model="catDialogVisible" :title="editingCat ? '编辑分类' : '新增分类'" width="360px" destroy-on-close>
    <el-form ref="catFormRef" :model="catForm" :rules="{ name: [{ required: true }] }" label-width="80px">
      <el-form-item label="名称" prop="name"><el-input v-model="catForm.name" /></el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="catDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitCategory" :loading="saving">保存</el-button>
    </template>
  </el-dialog>

  <!-- Language Dialog -->
  <el-dialog v-model="langDialogVisible" :title="editingLang ? '编辑语言' : '新增语言'" width="360px" destroy-on-close>
    <el-form ref="langFormRef" :model="langForm" :rules="{ name: [{ required: true }] }" label-width="80px">
      <el-form-item label="名称" prop="name"><el-input v-model="langForm.name" /></el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="langDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitLanguage" :loading="saving">保存</el-button>
    </template>
  </el-dialog>
</div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { referenceApi } from '@/api/reference'

const categories = ref([]), languages = ref([]), countries = ref([]), stores = ref([]), staffList = ref([])
const catLoading = ref(false), langLoading = ref(false), countryLoading = ref(false)
const catDialogVisible = ref(false), langDialogVisible = ref(false)
const editingCat = ref(null), editingLang = ref(null), saving = ref(false)
const catFormRef = ref(), langFormRef = ref()
const catForm = reactive({ name: '' }), langForm = reactive({ name: '' })
const formatDate = (d) => d ? new Date(d).toLocaleDateString('zh-CN') : '-'

let mounted = true
onBeforeRouteLeave(() => { mounted = false })
onBeforeUnmount(() => { mounted = false })

const loadCategories = async () => {
  catLoading.value = true
  try {
    const data = await referenceApi.categories()
    if (mounted) categories.value = data
  } finally { if (mounted) catLoading.value = false }
}
const loadLanguages = async () => {
  langLoading.value = true
  try {
    const data = await referenceApi.languages()
    if (mounted) languages.value = data
  } finally { if (mounted) langLoading.value = false }
}

const openCatDialog = (row = null) => { editingCat.value = row; catForm.name = row?.name || ''; catDialogVisible.value = true }
const submitCategory = async () => {
  await catFormRef.value.validate(); saving.value = true
  try {
    editingCat.value ? await referenceApi.updateCategory(editingCat.value.category_id, catForm) : await referenceApi.createCategory(catForm)
    ElMessage.success('保存成功'); catDialogVisible.value = false; loadCategories()
  } finally { saving.value = false }
}
const deleteCategory = async (id) => { await referenceApi.deleteCategory(id); ElMessage.success('删除成功'); loadCategories() }

const openLangDialog = (row = null) => { editingLang.value = row; langForm.name = row?.name?.trim() || ''; langDialogVisible.value = true }
const submitLanguage = async () => {
  await langFormRef.value.validate(); saving.value = true
  try {
    editingLang.value ? await referenceApi.updateLanguage(editingLang.value.language_id, langForm) : await referenceApi.createLanguage(langForm)
    ElMessage.success('保存成功'); langDialogVisible.value = false; loadLanguages()
  } finally { saving.value = false }
}

onMounted(async () => {
  catLoading.value = true
  langLoading.value = true
  countryLoading.value = true
  try {
    const [cats, langs, ctries, strs, staff] = await Promise.all([
      referenceApi.categories(),
      referenceApi.languages(),
      referenceApi.countries(),
      referenceApi.stores(),
      referenceApi.staff(),
    ])
    if (!mounted) return
    categories.value = cats
    languages.value = langs
    countries.value = ctries
    stores.value = strs
    staffList.value = staff
  } catch (_) {
    // errors are handled by the axios interceptor
  } finally {
    if (mounted) {
      catLoading.value = false
      langLoading.value = false
      countryLoading.value = false
    }
  }
})
</script>
