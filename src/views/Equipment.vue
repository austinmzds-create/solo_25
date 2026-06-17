<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFitnessStore } from '../stores/fitness'
import type { Equipment, EquipmentStatus } from '../types'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh, View, Tools, DataAnalysis } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const store = useFitnessStore()
const router = useRouter()

const dialogVisible = ref(false)
const maintenanceDialogVisible = ref(false)
const addEquipForm = ref({
  name: '',
  brand: '',
  model: '',
  category: '有氧设备',
  location: '',
  purchaseDate: dayjs().format('YYYY-MM-DD'),
  status: '正常' as EquipmentStatus,
  lastMaintenanceDate: dayjs().format('YYYY-MM-DD'),
  nextMaintenanceDate: dayjs().add(30, 'day').format('YYYY-MM-DD'),
  usageCount: 0,
  notes: '',
})

const maintenanceForm = ref({
  equipmentId: '',
  equipmentName: '',
  type: '日常保养' as const,
  handler: '',
  description: '',
  cost: 0,
  startDate: dayjs().format('YYYY-MM-DD'),
  endDate: dayjs().add(1, 'day').format('YYYY-MM-DD'),
  status: '待处理' as const,
})

const filterCategory = ref('')
const filterStatus = ref('')
const filterKeyword = ref('')

const statusTypeMap: Record<string, string> = {
  正常: 'success',
  维护中: 'warning',
  待维修: 'danger',
  已报废: 'info',
}

const categoryOptions = computed(() => {
  const set = new Set(store.equipments.map((e) => e.category))
  return [{ label: '全部类别', value: '' }, ...Array.from(set).map((c) => ({ label: c, value: c }))]
})

const filteredEquipments = computed(() => {
  return store.equipments.filter((e) => {
    if (filterCategory.value && e.category !== filterCategory.value) return false
    if (filterStatus.value && e.status !== filterStatus.value) return false
    if (filterKeyword.value) {
      const kw = filterKeyword.value.toLowerCase()
      if (
        !e.name.toLowerCase().includes(kw) &&
        !e.brand.toLowerCase().includes(kw) &&
        !e.location.toLowerCase().includes(kw) &&
        !e.model.toLowerCase().includes(kw)
      )
        return false
    }
    return true
  })
})

function openAdd() {
  addEquipForm.value = {
    name: '',
    brand: '',
    model: '',
    category: '有氧设备',
    location: '',
    purchaseDate: dayjs().format('YYYY-MM-DD'),
    status: '正常',
    lastMaintenanceDate: dayjs().format('YYYY-MM-DD'),
    nextMaintenanceDate: dayjs().add(30, 'day').format('YYYY-MM-DD'),
    usageCount: 0,
    notes: '',
  }
  dialogVisible.value = true
}

function handleAddSubmit() {
  if (!addEquipForm.value.name) {
    ElMessage.warning('请输入器械名称')
    return
  }
  store.addEquipment({ ...addEquipForm.value })
  ElMessage.success('器械已添加')
  dialogVisible.value = false
}

function openMaintenance(row: Equipment) {
  maintenanceForm.value = {
    equipmentId: row.id,
    equipmentName: row.name,
    type: '日常保养',
    handler: '',
    description: '',
    cost: 0,
    startDate: dayjs().format('YYYY-MM-DD'),
    endDate: dayjs().add(1, 'day').format('YYYY-MM-DD'),
    status: '待处理',
  }
  maintenanceDialogVisible.value = true
}

function handleMaintenanceSubmit() {
  if (!maintenanceForm.value.handler) {
    ElMessage.warning('请输入处理人')
    return
  }
  if (!maintenanceForm.value.description) {
    ElMessage.warning('请输入维护说明')
    return
  }
  store.addMaintenanceRecord({ ...maintenanceForm.value })
  store.changeEquipmentStatus(maintenanceForm.value.equipmentId, '维护中')
  ElMessage.success('维护记录已创建，器械状态已更新')
  maintenanceDialogVisible.value = false
}

function handleChangeStatus(row: Equipment, status: EquipmentStatus) {
  store.changeEquipmentStatus(row.id, status)
  ElMessage.success('状态已更新')
}

function handleScrap(row: Equipment) {
  ElMessageBox.confirm(`确定要将 ${row.name} (${row.location}) 标记为报废吗？`, '确认报废', {
    type: 'warning',
  })
    .then(() => {
      store.changeEquipmentStatus(row.id, '已报废')
      ElMessage.success('已标记为报废')
    })
    .catch(() => {})
}

function resetFilter() {
  filterCategory.value = ''
  filterStatus.value = ''
  filterKeyword.value = ''
}

function goDetail(id: string) {
  router.push(`/equipment/${id}`)
}

const needMaintenance = computed(() => {
  return store.equipments.filter((e) => {
    if (e.status === '已报废') return false
    return dayjs(e.nextMaintenanceDate).isBefore(dayjs().add(3, 'day'))
  }).length
})
</script>

<template>
  <div class="page">
    <div class="page-top">
      <div>
        <h2 class="page-title">器械管理</h2>
        <p class="page-desc">管理健身会所所有器械的状态、位置和维护情况</p>
      </div>
      <div class="page-actions">
        <el-button :icon="DataAnalysis" @click="router.push('/statistics')">统计分析</el-button>
        <el-button :icon="Tools" @click="router.push('/maintenance')">维护记录</el-button>
        <el-button type="primary" :icon="Plus" @click="openAdd">新增器械</el-button>
      </div>
    </div>

    <div class="stat-row">
      <div class="mini-stat">
        <span class="ms-label">器械总数</span>
        <span class="ms-value">{{ store.equipments.length }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">正常</span>
        <span class="ms-value ms-success">{{ stats.equipmentNormal }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">维护中</span>
        <span class="ms-value ms-warning">{{ store.equipments.filter(e => e.status === '维护中').length }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">待维修</span>
        <span class="ms-value ms-danger">{{ store.equipments.filter(e => e.status === '待维修').length }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">即将到期维护</span>
        <span class="ms-value ms-orange">{{ needMaintenance }}</span>
      </div>
    </div>

    <div class="filter-card">
      <el-form :inline="true" class="filter-form">
        <el-form-item label="器械类别">
          <el-select v-model="filterCategory" placeholder="全部类别" style="width: 140px">
            <el-option v-for="opt in categoryOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="器械状态">
          <el-select v-model="filterStatus" placeholder="全部状态" style="width: 130px">
            <el-option label="全部" value="" />
            <el-option label="正常" value="正常" />
            <el-option label="维护中" value="维护中" />
            <el-option label="待维修" value="待维修" />
            <el-option label="已报废" value="已报废" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="filterKeyword" placeholder="名称/品牌/位置" :prefix-icon="Search" clearable style="width: 240px" />
        </el-form-item>
        <el-form-item>
          <el-button :icon="Refresh" @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never" class="table-card">
      <el-table :data="filteredEquipments" style="width: 100%">
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column label="器械信息" min-width="200">
          <template #default="{ row }">
            <div class="equip-cell">
              <span class="ec-name">{{ row.name }}</span>
              <span class="ec-brand">{{ row.brand }} {{ row.model }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="类别" width="100">
          <template #default="{ row }">
            <el-tag type="info" effect="plain">{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="位置" width="160" />
        <el-table-column prop="usageCount" label="使用次数" width="100" sortable />
        <el-table-column label="上次维护" width="120">
          <template #default="{ row }">
            <span class="date-sm">{{ row.lastMaintenanceDate }}</span>
          </template>
        </el-table-column>
        <el-table-column label="下次维护" width="140">
          <template #default="{ row }">
            <span
              class="date-sm"
              :class="{ warn: dayjs(row.nextMaintenanceDate).isBefore(dayjs().add(3, 'day')) && row.status !== '已报废' }"
            >
              {{ row.nextMaintenanceDate }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTypeMap[row.status]" effect="light">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <div class="op-btns">
              <el-button link type="primary" size="small" :icon="View" @click="goDetail(row.id)">详情</el-button>
              <el-button link type="warning" size="small" :icon="Tools" :disabled="row.status === '已报废'" @click="openMaintenance(row)">维护</el-button>
              <el-dropdown trigger="click" @command="(cmd: string | number | object) => handleChangeStatus(row, cmd as EquipmentStatus)">
                <el-button link type="success" size="small">状态</el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="正常">正常</el-dropdown-item>
                    <el-dropdown-item command="维护中">维护中</el-dropdown-item>
                    <el-dropdown-item command="待维修">待维修</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              <el-button link type="danger" size="small" :disabled="row.status === '已报废'" @click="handleScrap(row)">报废</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="新增器械" width="560px" destroy-on-close>
      <el-form :model="addEquipForm" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="器械名称" required>
              <el-input v-model="addEquipForm.name" placeholder="如 商用跑步机" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌">
              <el-input v-model="addEquipForm.brand" placeholder="品牌名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="型号">
              <el-input v-model="addEquipForm.model" placeholder="型号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="类别">
              <el-select v-model="addEquipForm.category" style="width: 100%">
                <el-option label="有氧设备" value="有氧设备" />
                <el-option label="力量设备" value="力量设备" />
                <el-option label="自由重量" value="自由重量" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="放置位置">
          <el-input v-model="addEquipForm.location" placeholder="如 一楼有氧区-01" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="购入日期">
              <el-date-picker v-model="addEquipForm.purchaseDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="上次维护">
              <el-date-picker v-model="addEquipForm.lastMaintenanceDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="下次维护">
              <el-date-picker v-model="addEquipForm.nextMaintenanceDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="使用次数">
              <el-input-number v-model="addEquipForm.usageCount" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="初始状态">
              <el-select v-model="addEquipForm.status" style="width: 100%">
                <el-option label="正常" value="正常" />
                <el-option label="维护中" value="维护中" />
                <el-option label="待维修" value="待维修" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="addEquipForm.notes" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAddSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="maintenanceDialogVisible" title="创建维护记录" width="520px" destroy-on-close>
      <el-alert title="创建后将自动将器械状态设置为「维护中」" type="warning" :closable="false" style="margin-bottom: 16px" />
      <el-form :model="maintenanceForm" label-width="100px">
        <el-form-item label="器械名称">
          <el-input v-model="maintenanceForm.equipmentName" disabled />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="维护类型">
              <el-select v-model="maintenanceForm.type" style="width: 100%">
                <el-option label="日常保养" value="日常保养" />
                <el-option label="故障维修" value="故障维修" />
                <el-option label="定期检查" value="定期检查" />
                <el-option label="零件更换" value="零件更换" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="处理人" required>
              <el-input v-model="maintenanceForm.handler" placeholder="维护人员" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="开始日期">
              <el-date-picker v-model="maintenanceForm.startDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预计完成">
              <el-date-picker v-model="maintenanceForm.endDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="维护费用">
          <el-input-number v-model="maintenanceForm.cost" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="维护说明" required>
          <el-input v-model="maintenanceForm.description" type="textarea" :rows="3" placeholder="请详细描述维护内容" />
        </el-form-item>
        <el-form-item label="初始状态">
          <el-select v-model="maintenanceForm.status" style="width: 100%">
            <el-option label="待处理" value="待处理" />
            <el-option label="处理中" value="处理中" />
            <el-option label="已完成" value="已完成" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="maintenanceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleMaintenanceSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { storeToRefs } from 'pinia'
const { dashboardStats: stats } = storeToRefs(useFitnessStore())
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.page-title {
  margin: 0 0 4px;
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
}

.page-desc {
  margin: 0;
  color: #6b7280;
  font-size: 13px;
}

.page-actions {
  display: flex;
  gap: 10px;
}

.stat-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
}

.mini-stat {
  background: #fff;
  border-radius: 10px;
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.ms-label {
  font-size: 12px;
  color: #6b7280;
}

.ms-value {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
}

.ms-success { color: #67c23a; }
.ms-warning { color: #e6a23c; }
.ms-danger { color: #f56c6c; }
.ms-orange { color: #ff6b00; }

.filter-card {
  background: #fff;
  border-radius: 10px;
  padding: 16px 20px 0;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.table-card {
  border-radius: 10px;
}

.equip-cell {
  display: flex;
  flex-direction: column;
  line-height: 1.4;
}

.ec-name {
  font-weight: 500;
  color: #1f2937;
}

.ec-brand {
  font-size: 12px;
  color: #9ca3af;
}

.date-sm {
  font-size: 13px;
  color: #374151;
}

.date-sm.warn {
  color: #ef4444;
  font-weight: 600;
}

.op-btns {
  display: flex;
  gap: 4px;
}
</style>
