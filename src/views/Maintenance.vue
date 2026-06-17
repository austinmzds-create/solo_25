<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFitnessStore } from '../stores/fitness'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Plus, DataAnalysis } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const store = useFitnessStore()
const router = useRouter()

const filterType = ref('')
const filterStatus = ref('')
const filterKeyword = ref('')

const statusTypeMap: Record<string, string> = {
  待处理: 'warning',
  处理中: 'primary',
  已完成: 'success',
}

const filteredList = computed(() => {
  return store.maintenanceRecords.filter((r) => {
    if (filterType.value && r.type !== filterType.value) return false
    if (filterStatus.value && r.status !== filterStatus.value) return false
    if (filterKeyword.value) {
      const kw = filterKeyword.value.toLowerCase()
      if (
        !r.equipmentName.toLowerCase().includes(kw) &&
        !r.handler.toLowerCase().includes(kw) &&
        !r.description.toLowerCase().includes(kw)
      )
        return false
    }
    return true
  })
})

const totalCost = computed(() => filteredList.value.reduce((sum, r) => sum + r.cost, 0))

function handleComplete(id: string, equipId: string) {
  store.updateMaintenanceRecord(id, { status: '已完成', endDate: dayjs().format('YYYY-MM-DD') })
  const equipment = store.equipments.find((e) => e.id === equipId)
  if (equipment && equipment.status !== '待维修' && equipment.status !== '已报废') {
    store.changeEquipmentStatus(equipId, '正常')
  }
  ElMessage.success('维护完成，器械状态已恢复')
}

function handleProgress(id: string) {
  store.updateMaintenanceRecord(id, { status: '处理中' })
  ElMessage.success('已开始处理')
}

function resetFilter() {
  filterType.value = ''
  filterStatus.value = ''
  filterKeyword.value = ''
}
</script>

<template>
  <div class="page">
    <div class="page-top">
      <div>
        <h2 class="page-title">维护记录管理</h2>
        <p class="page-desc">查看和管理所有器械的维护保养记录</p>
      </div>
      <div class="page-actions">
        <el-button :icon="DataAnalysis" @click="router.push('/statistics')">统计分析</el-button>
        <el-button :icon="Plus" @click="router.push('/equipment')">新增维护(器械页)</el-button>
      </div>
    </div>

    <div class="stat-row">
      <div class="mini-stat">
        <span class="ms-label">维护总数</span>
        <span class="ms-value">{{ store.maintenanceRecords.length }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">待处理</span>
        <span class="ms-value ms-warning">{{ store.maintenanceRecords.filter(r => r.status === '待处理').length }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">处理中</span>
        <span class="ms-value ms-primary">{{ store.maintenanceRecords.filter(r => r.status === '处理中').length }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">已完成</span>
        <span class="ms-value ms-success">{{ store.maintenanceRecords.filter(r => r.status === '已完成').length }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">累计维护费用</span>
        <span class="ms-value ms-orange">¥{{ totalCost.toLocaleString() }}</span>
      </div>
    </div>

    <div class="filter-card">
      <el-form :inline="true" class="filter-form">
        <el-form-item label="维护类型">
          <el-select v-model="filterType" placeholder="全部类型" style="width: 140px">
            <el-option label="全部" value="" />
            <el-option label="日常保养" value="日常保养" />
            <el-option label="故障维修" value="故障维修" />
            <el-option label="定期检查" value="定期检查" />
            <el-option label="零件更换" value="零件更换" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterStatus" placeholder="全部状态" style="width: 130px">
            <el-option label="全部" value="" />
            <el-option label="待处理" value="待处理" />
            <el-option label="处理中" value="处理中" />
            <el-option label="已完成" value="已完成" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="filterKeyword" placeholder="器械/处理人/说明" :prefix-icon="Search" clearable style="width: 240px" />
        </el-form-item>
        <el-form-item>
          <el-button :icon="Refresh" @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never" class="table-card">
      <el-table :data="filteredList" style="width: 100%">
        <el-table-column prop="id" label="编号" width="90" />
        <el-table-column label="器械" width="150">
          <template #default="{ row }">
            <el-link type="primary" @click="router.push(`/equipment/${row.equipmentId}`)">{{ row.equipmentName }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="维护类型" width="110">
          <template #default="{ row }">
            <el-tag type="info" effect="plain">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="handler" label="处理人" width="100" />
        <el-table-column label="维护周期" width="220">
          <template #default="{ row }">
            <div class="date-cell">
              <span>{{ row.startDate }}</span>
              <span class="arrow">→</span>
              <span>{{ row.endDate }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="费用" width="110">
          <template #default="{ row }">
            <span :class="{ price: row.cost > 0 }">{{ row.cost > 0 ? '¥' + row.cost.toLocaleString() : '免费' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="维护说明" min-width="200" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTypeMap[row.status]" effect="light">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <div class="op-btns">
              <el-button link type="warning" size="small" :disabled="row.status !== '待处理'" @click="handleProgress(row.id)">
                开始处理
              </el-button>
              <el-button link type="success" size="small" :disabled="row.status === '已完成'" @click="handleComplete(row.id, row.equipmentId)">
                标记完成
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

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
.ms-primary { color: #409eff; }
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

.date-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #374151;
}

.arrow {
  color: #9ca3af;
}

.price {
  color: #ff6b00;
  font-weight: 600;
}

.op-btns {
  display: flex;
  gap: 4px;
}
</style>
