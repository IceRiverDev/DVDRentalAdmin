<template>
  <div>
    <el-tabs v-model="activeTab">
      <el-tab-pane label="全部租借" name="all" />
      <el-tab-pane name="overdue">
        <template #label>
          <span>逾期未还 <el-badge :value="overdueTotal" type="danger" /></span>
        </template>
      </el-tab-pane>
    </el-tabs>

    <PageCard>
      <template #actions>
        <el-button type="primary" :icon="Plus" @click="dialogVisible = true">新建租借</el-button>
      </template>

      <el-table :data="list" v-loading="loading" stripe border row-class-name="rental-row" @sort-change="handleSortChange">
        <el-table-column prop="rental_id" label="ID" width="80" sortable="custom" />
        <el-table-column prop="customer_id" label="客户ID" width="90" sortable="custom" />
        <el-table-column prop="inventory_id" label="库存ID" width="90" />
        <el-table-column prop="staff_id" label="员工ID" width="90" />
        <el-table-column prop="rental_date" label="租借时间" min-width="160" sortable="custom">
          <template #default="{ row }">{{ formatDate(row.rental_date) }}</template>
        </el-table-column>
        <el-table-column prop="return_date" label="归还时间" min-width="160" sortable="custom">
          <template #default="{ row }">
            <span v-if="row.return_date">{{ formatDate(row.return_date) }}</span>
            <el-tag v-else type="danger" size="small">未归还</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button v-if="!row.return_date" link type="success" @click="handleReturn(row)">归还</el-button>
            <el-popconfirm title="确认删除？" @confirm="handleDelete(row.rental_id)">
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
    <el-dialog v-model="dialogVisible" title="新建租借" width="420px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="库存ID" prop="inventory_id"><el-input-number v-model="form.inventory_id" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="客户ID" prop="customer_id"><el-input-number v-model="form.customer_id" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="员工ID" prop="staff_id"><el-input-number v-model="form.staff_id" :min="1" style="width:100%" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCreate" :loading="saving">确认租借</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue'
import { Plus, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { rentalApi } from '@/api/rentals'
import PageCard from '@/components/common/PageCard.vue'

const activeTab = ref('all')
const list = ref([]), total = ref(0), loading = ref(false)
const overdueTotal = ref(0)
const page = ref(1), pageSize = ref(20)
const sortBy = ref(''), sortOrder = ref('asc')

const handleSortChange = ({ prop, order }) => {
  sortBy.value = prop || ''
  sortOrder.value = order === 'descending' ? 'desc' : 'asc'
  fetchList()
}
const dialogVisible = ref(false), saving = ref(false)
const formRef = ref()
const form = reactive({ inventory_id: null, customer_id: null, staff_id: 1 })
const rules = { inventory_id: [{ required: true }], customer_id: [{ required: true }], staff_id: [{ required: true }] }
const formatDate = (d) => d ? new Date(d).toLocaleString('zh-CN') : '-'

const fetchList = async () => {
  loading.value = true
  try {
    const api = activeTab.value === 'overdue' ? rentalApi.overdue : rentalApi.list
    const params = { page: page.value, size: pageSize.value }
    if (sortBy.value && activeTab.value !== 'overdue') { params.sort_by = sortBy.value; params.order = sortOrder.value }
    const res = await api(params)
    list.value = res.items; total.value = res.total
  } finally { loading.value = false }
}
const fetchOverdueCount = async () => {
  const res = await rentalApi.overdue({ page: 1, size: 1 })
  overdueTotal.value = res.total
}
watch(activeTab, () => { page.value = 1; fetchList() })

const handleCreate = async () => {
  await formRef.value.validate(); saving.value = true
  try { await rentalApi.create(form); ElMessage.success('租借成功'); dialogVisible.value = false; fetchList(); fetchOverdueCount() }
  finally { saving.value = false }
}
const handleReturn = async (row) => {
  await ElMessageBox.confirm(`确认归还租借 #${row.rental_id}？`)
  await rentalApi.return(row.rental_id, {}); ElMessage.success('归还成功'); fetchList(); fetchOverdueCount()
}
const handleDelete = async (id) => { await rentalApi.remove(id); ElMessage.success('删除成功'); fetchList() }

onMounted(() => { fetchList(); fetchOverdueCount() })
</script>

<style scoped>
.pagination { margin-top: 16px; justify-content: flex-end; }
</style>
