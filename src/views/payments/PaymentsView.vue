<template>
  <div>
    <!-- Summary Cards -->
    <el-row :gutter="16" class="mb-16">
      <el-col :span="8" v-for="s in summaryCards" :key="s.label">
        <el-card shadow="hover" class="summary-card">
          <div class="summary-inner">
            <div class="summary-val" :style="{ color: s.color }">{{ s.value }}</div>
            <div class="summary-label">{{ s.label }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <PageCard>
      <el-form :inline="true" :model="query" class="search-form">
        <el-form-item label="客户ID">
          <el-input-number v-model="query.customer_id" :min="0" placeholder="输入客户ID" controls-position="right" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="fetchList">查询</el-button>
          <el-button @click="() => { query.customer_id = null; fetchList() }">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="list" v-loading="loading" stripe border @sort-change="handleSortChange">
        <el-table-column prop="payment_id" label="ID" width="90" sortable="custom" />
        <el-table-column prop="customer_id" label="客户ID" width="90" sortable="custom" />
        <el-table-column prop="staff_id" label="员工ID" width="90" />
        <el-table-column prop="rental_id" label="租借ID" width="90" />
        <el-table-column prop="amount" label="金额" width="100" sortable="custom">
          <template #default="{ row }">
            <span class="amount">$ {{ row.amount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="payment_date" label="支付时间" min-width="160" sortable="custom">
          <template #default="{ row }">{{ formatDate(row.payment_date) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-popconfirm title="确认删除？" @confirm="handleDelete(row.payment_id)">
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
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { Search, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { paymentApi } from '@/api/payments'
import PageCard from '@/components/common/PageCard.vue'

const list = ref([]), total = ref(0), loading = ref(false)
const page = ref(1), pageSize = ref(20)
const query = reactive({ customer_id: null })
const sortBy = ref(''), sortOrder = ref('asc')
const summary = ref({})

const handleSortChange = ({ prop, order }) => {
  sortBy.value = prop || ''
  sortOrder.value = order === 'descending' ? 'desc' : 'asc'
  fetchList()
}
const formatDate = (d) => d ? new Date(d).toLocaleString('zh-CN') : '-'

let mounted = true
onBeforeRouteLeave(() => { mounted = false })
onBeforeUnmount(() => { mounted = false })

const summaryCards = computed(() => [
  { label: '总支付笔数', value: summary.value.total_payments?.toLocaleString() || '-', color: '#409eff' },
  { label: '总收入', value: summary.value.total_revenue ? `$ ${summary.value.total_revenue.toFixed(2)}` : '-', color: '#67c23a' },
  { label: '平均单笔', value: summary.value.avg_payment ? `$ ${summary.value.avg_payment.toFixed(2)}` : '-', color: '#e6a23c' },
])

const fetchList = async () => {
  loading.value = true
  try {
    const params = { page: page.value, size: pageSize.value }
    if (query.customer_id) params.customer_id = query.customer_id
    if (sortBy.value) { params.sort_by = sortBy.value; params.order = sortOrder.value }
    const res = await paymentApi.list(params)
    list.value = res.items; total.value = res.total
  } finally { loading.value = false }
}
const handleDelete = async (id) => { await paymentApi.remove(id); ElMessage.success('删除成功'); fetchList() }

onMounted(async () => {
  fetchList()
  try {
    const data = await paymentApi.summary()
    if (mounted) summary.value = data
  } catch (_) {}
})
</script>

<style scoped>
.mb-16 { margin-bottom: 16px; }
.summary-card { border-radius: 8px; }
.summary-inner { text-align: center; padding: 8px 0; }
.summary-val { font-size: 26px; font-weight: 700; }
.summary-label { font-size: 13px; color: #909399; margin-top: 6px; }
.search-form { margin-bottom: 16px; }
.pagination { margin-top: 16px; justify-content: flex-end; }
.amount { font-weight: 600; color: #67c23a; }
</style>
