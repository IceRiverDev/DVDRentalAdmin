<template>
  <div>
    <PageCard>
      <template #actions>
        <el-button type="primary" :icon="Plus" @click="openCreate">新增客户</el-button>
      </template>
      <el-form :inline="true" :model="query" class="search-form">
        <el-form-item label="姓名">
          <el-input v-model="query.name" placeholder="搜索姓名" clearable />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="query.email" placeholder="搜索邮箱" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.active" placeholder="全部" clearable style="width:100px">
            <el-option label="激活" :value="true" />
            <el-option label="禁用" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="fetchList">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="list" v-loading="loading" stripe border @sort-change="handleSortChange">
        <el-table-column prop="customer_id" label="ID" width="80" sortable="custom" />
        <el-table-column label="姓名" min-width="120" sortable="custom" prop="first_name">
          <template #default="{ row }">{{ row.first_name }} {{ row.last_name }}</template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip sortable="custom" />
        <el-table-column prop="store_id" label="门店" width="80" sortable="custom" />
        <el-table-column prop="activebool" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.activebool ? 'success' : 'info'" size="small">{{ row.activebool ? '激活' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="create_date" label="注册日期" width="120" sortable="custom">
          <template #default="{ row }">{{ row.create_date }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openRentals(row)">租借记录</el-button>
            <el-button link type="warning" :icon="Edit" @click="openEdit(row)" />
            <el-popconfirm title="确认删除？" @confirm="handleDelete(row.customer_id)">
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

    <!-- Create/Edit Dialog -->
    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑客户' : '新增客户'" width="500px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="12">
          <el-col :span="12"><el-form-item label="名" prop="first_name"><el-input v-model="form.first_name" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="姓" prop="last_name"><el-input v-model="form.last_name" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="邮箱"><el-input v-model="form.email" /></el-form-item>
        <el-row :gutter="12">
          <el-col :span="12"><el-form-item label="门店ID" prop="store_id"><el-input-number v-model="form.store_id" :min="1" style="width:100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="地址ID" prop="address_id"><el-input-number v-model="form.address_id" :min="1" style="width:100%" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="状态"><el-switch v-model="form.activebool" active-text="激活" inactive-text="禁用" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- Rental History Drawer -->
    <el-drawer v-model="rentalDrawer" :title="`客户 #${selectedCustomer?.customer_id} 租借历史`" size="600px">
      <el-table :data="rentalList" v-loading="rentalLoading" size="small" stripe>
        <el-table-column prop="rental_id" label="ID" width="80" />
        <el-table-column prop="inventory_id" label="库存ID" width="90" />
        <el-table-column prop="rental_date" label="租借时间">
          <template #default="{ row }">{{ formatDate(row.rental_date) }}</template>
        </el-table-column>
        <el-table-column prop="return_date" label="归还时间">
          <template #default="{ row }">
            <span v-if="row.return_date">{{ formatDate(row.return_date) }}</span>
            <el-tag v-else type="warning" size="small">未归还</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus, Search, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { customerApi } from '@/api/customers'
import PageCard from '@/components/common/PageCard.vue'

const list = ref([]), total = ref(0), loading = ref(false)
const page = ref(1), pageSize = ref(20)
const query = reactive({ name: '', email: '', active: '' })
const sortBy = ref(''), sortOrder = ref('asc')

const handleSortChange = ({ prop, order }) => {
  sortBy.value = prop || ''
  sortOrder.value = order === 'descending' ? 'desc' : 'asc'
  fetchList()
}
const dialogVisible = ref(false), rentalDrawer = ref(false)
const editingId = ref(null), saving = ref(false), rentalLoading = ref(false)
const selectedCustomer = ref(null), rentalList = ref([])
const formRef = ref()
const form = reactive({ first_name: '', last_name: '', email: '', store_id: 1, address_id: 1, activebool: true })
const rules = { first_name: [{ required: true }], last_name: [{ required: true }], store_id: [{ required: true }], address_id: [{ required: true }] }
const formatDate = (d) => d ? new Date(d).toLocaleString('zh-CN') : '-'

const fetchList = async () => {
  loading.value = true
  try {
    const params = { page: page.value, size: pageSize.value }
    if (query.name) params.name = query.name
    if (query.email) params.email = query.email
    if (query.active !== '') params.active = query.active
    if (sortBy.value) { params.sort_by = sortBy.value; params.order = sortOrder.value }
    const res = await customerApi.list(params)
    list.value = res.items; total.value = res.total
  } finally { loading.value = false }
}
const resetQuery = () => { Object.assign(query, { name: '', email: '', active: '' }); fetchList() }
const openCreate = () => { editingId.value = null; Object.assign(form, { first_name: '', last_name: '', email: '', store_id: 1, address_id: 1, activebool: true }); dialogVisible.value = true }
const openEdit = (row) => { editingId.value = row.customer_id; Object.assign(form, row); dialogVisible.value = true }
const handleSubmit = async () => {
  await formRef.value.validate(); saving.value = true
  try {
    editingId.value ? await customerApi.update(editingId.value, form) : await customerApi.create(form)
    ElMessage.success('保存成功'); dialogVisible.value = false; fetchList()
  } finally { saving.value = false }
}
const handleDelete = async (id) => { await customerApi.remove(id); ElMessage.success('删除成功'); fetchList() }
const openRentals = async (row) => {
  selectedCustomer.value = row; rentalDrawer.value = true; rentalLoading.value = true
  try { const res = await customerApi.rentals(row.customer_id, { page: 1, size: 50 }); rentalList.value = res.items } finally { rentalLoading.value = false }
}
onMounted(fetchList)
</script>

<style scoped>
.search-form { margin-bottom: 16px; }
.pagination { margin-top: 16px; justify-content: flex-end; }
</style>
