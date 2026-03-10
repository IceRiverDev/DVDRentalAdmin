<template>
  <div>
    <!-- Stat Cards -->
    <el-row :gutter="16" class="stat-row">
      <el-col :span="6" v-for="s in stats" :key="s.label">
        <el-card shadow="hover" class="stat-card" :style="{ borderTop: `4px solid ${s.color}` }">
          <div class="stat-inner">
            <div>
              <div class="stat-value">{{ s.value }}</div>
              <div class="stat-label">{{ s.label }}</div>
            </div>
            <el-icon :size="40" :color="s.color"><component :is="s.icon" /></el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <!-- Revenue Summary -->
      <el-col :span="8">
        <PageCard title="💳 收入概况">
          <el-descriptions :column="1" border size="small">
            <el-descriptions-item label="总支付笔数">{{ summary.total_payments?.toLocaleString() }}</el-descriptions-item>
            <el-descriptions-item label="总收入">$ {{ summary.total_revenue?.toFixed(2) }}</el-descriptions-item>
            <el-descriptions-item label="平均单笔">$ {{ summary.avg_payment?.toFixed(2) }}</el-descriptions-item>
          </el-descriptions>
        </PageCard>
      </el-col>

      <!-- Overdue Rentals -->
      <el-col :span="16">
        <PageCard title="⚠️ 逾期未还（前 10 条）">
          <el-table :data="overdueList" size="small" stripe>
            <el-table-column prop="rental_id" label="租借ID" width="80" />
            <el-table-column prop="customer_id" label="客户ID" width="80" />
            <el-table-column prop="inventory_id" label="库存ID" width="80" />
            <el-table-column prop="rental_date" label="租借时间">
              <template #default="{ row }">{{ formatDate(row.rental_date) }}</template>
            </el-table-column>
            <el-table-column label="逾期天数">
              <template #default="{ row }">
                <el-tag type="danger">{{ daysSince(row.rental_date) }} 天</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </PageCard>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { paymentApi } from '@/api/payments'
import { rentalApi } from '@/api/rentals'
import { filmApi } from '@/api/films'
import { customerApi } from '@/api/customers'
import PageCard from '@/components/common/PageCard.vue'
import { Film, User, ShoppingCart, Money } from '@element-plus/icons-vue'

const summary = ref({})
const overdueList = ref([])
const stats = ref([
  { label: '影片总数', value: '-', icon: 'Film', color: '#409eff' },
  { label: '客户总数', value: '-', icon: 'User', color: '#67c23a' },
  { label: '租借总数', value: '-', icon: 'ShoppingCart', color: '#e6a23c' },
  { label: '总收入 ($)', value: '-', icon: 'Money', color: '#f56c6c' },
])

const formatDate = (d) => d ? new Date(d).toLocaleString('zh-CN') : '-'
const daysSince = (d) => Math.floor((Date.now() - new Date(d)) / 86400000)

let mounted = true
onBeforeRouteLeave(() => { mounted = false })
onBeforeUnmount(() => { mounted = false })

onMounted(async () => {
  try {
    const [films, customers, rentals, paySum, overdue] = await Promise.all([
      filmApi.list({ page: 1, size: 1 }),
      customerApi.list({ page: 1, size: 1 }),
      rentalApi.list({ page: 1, size: 1 }),
      paymentApi.summary(),
      rentalApi.overdue({ page: 1, size: 10 }),
    ])
    if (!mounted) return
    stats.value[0].value = films.total?.toLocaleString()
    stats.value[1].value = customers.total?.toLocaleString()
    stats.value[2].value = rentals.total?.toLocaleString()
    stats.value[3].value = paySum.total_revenue?.toFixed(2)
    summary.value = paySum
    overdueList.value = overdue.items
  } catch (_) {}
})
</script>

<style scoped>
.stat-row { margin-bottom: 16px; }
.stat-card { border-radius: 8px; }
.stat-inner { display: flex; justify-content: space-between; align-items: center; }
.stat-value { font-size: 28px; font-weight: 700; color: #303133; }
.stat-label { font-size: 13px; color: #909399; margin-top: 4px; }
</style>
