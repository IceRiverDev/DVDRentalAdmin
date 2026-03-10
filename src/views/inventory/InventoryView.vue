<template>
  <div>
    <PageCard>
      <template #actions>
        <el-button type="primary" :icon="Plus" @click="openCreate">新增库存</el-button>
      </template>
      <el-form :inline="true" :model="query" class="search-form">
        <el-form-item label="门店">
          <el-input-number v-model="query.store_id" :min="0" controls-position="right" placeholder="门店ID" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="fetchList">查询</el-button>
          <el-button @click="() => { query.store_id = null; fetchList() }">重置</el-button>
        </el-form-item>
        <el-form-item>
          <el-divider direction="vertical" />
          <el-button :icon="Search" @click="availDrawer = true">查询可借库存</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="list" v-loading="loading" stripe border @sort-change="handleSortChange">
        <el-table-column prop="inventory_id" label="ID" width="90" sortable="custom" />
        <el-table-column prop="film_id" label="影片ID" width="90" sortable="custom" />
        <el-table-column prop="store_id" label="门店ID" width="90" sortable="custom" />
        <el-table-column prop="last_update" label="更新时间" sortable="custom">
          <template #default="{ row }">{{ formatDate(row.last_update) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-popconfirm title="确认删除？" @confirm="handleDelete(row.inventory_id)">
              <template #reference><el-button link type="danger" :icon="Delete" /></template>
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

    <!-- Create Dialog -->
    <el-dialog v-model="dialogVisible" title="新增库存" width="380px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="影片ID" prop="film_id"><el-input-number v-model="form.film_id" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="门店ID" prop="store_id"><el-input-number v-model="form.store_id" :min="1" style="width:100%" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCreate" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- Available Drawer -->
    <el-drawer v-model="availDrawer" title="查询可借库存" size="480px">
      <el-form :inline="true" :model="availQuery" style="margin-bottom:16px">
        <el-form-item label="影片ID"><el-input-number v-model="availQuery.film_id" :min="1" controls-position="right" /></el-form-item>
        <el-form-item label="门店ID"><el-input-number v-model="availQuery.store_id" :min="0" controls-position="right" /></el-form-item>
        <el-form-item><el-button type="primary" @click="fetchAvailable">查询</el-button></el-form-item>
      </el-form>
      <el-table :data="availList" v-loading="availLoading" size="small" stripe>
        <el-table-column prop="inventory_id" label="库存ID" width="90" />
        <el-table-column prop="film_id" label="影片ID" width="90" />
        <el-table-column prop="store_id" label="门店ID" width="90" />
      </el-table>
      <div v-if="availList.length === 0 && !availLoading" class="empty-tip">暂无可借库存</div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus, Search, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { inventoryApi } from '@/api/inventory'
import PageCard from '@/components/common/PageCard.vue'

const list = ref([]), total = ref(0), loading = ref(false)
const page = ref(1), pageSize = ref(20)
const query = reactive({ store_id: null })
const sortBy = ref(''), sortOrder = ref('asc')

const handleSortChange = ({ prop, order }) => {
  sortBy.value = prop || ''
  sortOrder.value = order === 'descending' ? 'desc' : 'asc'
  fetchList()
}
const dialogVisible = ref(false), availDrawer = ref(false)
const saving = ref(false), availLoading = ref(false)
const availList = ref([]), availQuery = reactive({ film_id: 1, store_id: null })
const formRef = ref()
const form = reactive({ film_id: null, store_id: null })
const rules = { film_id: [{ required: true }], store_id: [{ required: true }] }
const formatDate = (d) => d ? new Date(d).toLocaleDateString('zh-CN') : '-'

const fetchList = async () => {
  loading.value = true
  try {
    const params = { page: page.value, size: pageSize.value }
    if (query.store_id) params.store_id = query.store_id
    if (sortBy.value) { params.sort_by = sortBy.value; params.order = sortOrder.value }
    const res = await inventoryApi.list(params)
    list.value = res.items; total.value = res.total
  } finally { loading.value = false }
}
const fetchAvailable = async () => {
  availLoading.value = true
  try {
    const params = { film_id: availQuery.film_id }
    if (availQuery.store_id) params.store_id = availQuery.store_id
    const res = await inventoryApi.available(params)
    availList.value = res.items
  } finally { availLoading.value = false }
}
const openCreate = () => { form.film_id = null; form.store_id = null; dialogVisible.value = true }
const handleCreate = async () => {
  await formRef.value.validate(); saving.value = true
  try { await inventoryApi.create(form); ElMessage.success('添加成功'); dialogVisible.value = false; fetchList() }
  finally { saving.value = false }
}
const handleDelete = async (id) => { await inventoryApi.remove(id); ElMessage.success('删除成功'); fetchList() }
onMounted(fetchList)
</script>

<style scoped>
.search-form { margin-bottom: 16px; }
.pagination { margin-top: 16px; justify-content: flex-end; }
.empty-tip { text-align: center; color: #909399; padding: 20px; }
</style>
