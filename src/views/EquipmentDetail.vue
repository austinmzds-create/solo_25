<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFitnessStore } from '../stores/fitness'
import { ArrowLeft, Calendar, Location, Setting, DataAnalysis, Tools } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()
const store = useFitnessStore()

const id = route.params.id as string
const equipment = computed(() => store.equipments.find((e) => e.id === id))
const maintenanceList = computed(() => store.maintenanceRecords.filter((r) => r.equipmentId === id))

const statusTypeMap: Record<string, string> = {
  正常: 'success',
  维护中: 'warning',
  待维修: 'danger',
  已报废: 'info',
}

const maintenanceStatusTypeMap: Record<string, string> = {
  待处理: 'warning',
  处理中: 'primary',
  已完成: 'success',
}

const totalCost = computed(() => maintenanceList.value.reduce((sum, r) => sum + r.cost, 0))
const usageDays = computed(() => {
  if (!equipment.value) return 0
  const start = dayjs(equipment.value.purchaseDate)
  const now = dayjs()
  return now.diff(start, 'day')
})

function goBack() {
  router.back()
}
</script>

<template>
  <div class="detail-page" v-if="equipment">
    <div class="detail-header">
      <el-button :icon="ArrowLeft" link @click="goBack">返回列表</el-button>
      <div class="dh-right">
        <el-button :icon="DataAnalysis" @click="router.push('/statistics')">统计分析</el-button>
        <el-button type="primary" :icon="Tools" @click="router.push('/maintenance')">维护记录</el-button>
      </div>
    </div>

    <div class="detail-title-row">
      <div>
        <h2 class="detail-title">
          <span>{{ equipment.name }}</span>
          <el-tag :type="statusTypeMap[equipment.status]" size="large" effect="dark">{{ equipment.status }}</el-tag>
        </h2>
        <p class="detail-sub">编号 {{ equipment.id }} · {{ equipment.brand }} {{ equipment.model }}</p>
      </div>
    </div>

    <div class="info-grid">
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <el-icon :size="18"><Setting /></el-icon>
            <span>基本信息</span>
          </div>
        </template>
        <div class="info-list">
          <div class="info-item">
            <span class="il-label">器械类别</span>
            <el-tag type="info" effect="plain">{{ equipment.category }}</el-tag>
          </div>
          <div class="info-item">
            <span class="il-label">品牌型号</span>
            <span class="il-value">{{ equipment.brand }} {{ equipment.model }}</span>
          </div>
          <div class="info-item">
            <span class="il-label">购入日期</span>
            <span class="il-value">{{ equipment.purchaseDate }}</span>
          </div>
          <div class="info-item">
            <span class="il-label">使用天数</span>
            <span class="il-value">{{ usageDays }} 天</span>
          </div>
          <div class="info-item">
            <span class="il-label">使用次数</span>
            <span class="il-value">{{ equipment.usageCount.toLocaleString() }} 次</span>
          </div>
        </div>
      </el-card>

      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <el-icon :size="18"><Location /></el-icon>
            <span>位置与状态</span>
          </div>
        </template>
        <div class="info-list">
          <div class="info-item">
            <span class="il-label">放置位置</span>
            <span class="il-value">{{ equipment.location }}</span>
          </div>
          <div class="info-item">
            <span class="il-label">当前状态</span>
            <el-tag :type="statusTypeMap[equipment.status]">{{ equipment.status }}</el-tag>
          </div>
          <div class="info-item">
            <span class="il-label">上次维护</span>
            <span class="il-value">{{ equipment.lastMaintenanceDate }}</span>
          </div>
          <div class="info-item">
            <span class="il-label">下次维护</span>
            <span class="il-value" :class="{ warn: dayjs(equipment.nextMaintenanceDate).isBefore(dayjs().add(3, 'day')) && equipment.status !== '已报废' }">
              {{ equipment.nextMaintenanceDate }}
            </span>
          </div>
          <div class="info-item">
            <span class="il-label">累计维护费用</span>
            <span class="il-value price">¥{{ totalCost.toLocaleString() }}</span>
          </div>
        </div>
      </el-card>

      <el-card shadow="never" class="info-card full-width">
        <template #header>
          <div class="card-header">
            <el-icon :size="18"><Calendar /></el-icon>
            <span>维护历史 (共 {{ maintenanceList.length }} 条)</span>
            <el-button link type="primary" style="margin-left: auto" @click="router.push('/maintenance')">
              查看全部
            </el-button>
          </div>
        </template>
        <el-table :data="maintenanceList" size="default" v-if="maintenanceList.length">
          <el-table-column prop="id" label="记录编号" width="100" />
          <el-table-column prop="type" label="维护类型" width="110" />
          <el-table-column prop="handler" label="处理人" width="100" />
          <el-table-column label="日期" width="220">
            <template #default="{ row }">
              {{ row.startDate }} ~ {{ row.endDate }}
            </template>
          </el-table-column>
          <el-table-column prop="description" label="维护说明" show-overflow-tooltip />
          <el-table-column label="费用" width="110">
            <template #default="{ row }">
              <span :class="{ price: row.cost > 0 }">{{ row.cost > 0 ? '¥' + row.cost.toLocaleString() : '免费' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="maintenanceStatusTypeMap[row.status]" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
        <el-empty v-else description="暂无维护记录" />
      </el-card>

      <el-card shadow="never" class="info-card full-width">
        <template #header>
          <div class="card-header">
            <span>备注信息</span>
          </div>
        </template>
        <div class="notes-content">{{ equipment.notes || '暂无备注' }}</div>
      </el-card>
    </div>
  </div>

  <el-empty v-else description="未找到该器械信息">
    <el-button type="primary" @click="router.push('/equipment')">返回列表</el-button>
  </el-empty>
</template>

<style scoped>
.detail-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dh-right {
  display: flex;
  gap: 10px;
}

.detail-title-row {
  margin-bottom: 4px;
}

.detail-title {
  margin: 0 0 4px;
  font-size: 22px;
  font-weight: 600;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 12px;
}

.detail-sub {
  margin: 0;
  color: #6b7280;
  font-size: 13px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-card {
  border-radius: 10px;
}

.info-card.full-width {
  grid-column: 1 / -1;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #1f2937;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 24px;
}

.il-label {
  color: #6b7280;
  font-size: 13px;
  flex-shrink: 0;
}

.il-value {
  color: #1f2937;
  font-weight: 500;
  text-align: right;
}

.il-value.price {
  color: #ff6b00;
}

.il-value.warn {
  color: #ef4444;
  font-weight: 600;
}

.price {
  color: #ff6b00;
  font-weight: 600;
}

.notes-content {
  line-height: 1.8;
  color: #374151;
  font-size: 14px;
}

@media (max-width: 900px) {
  .info-grid { grid-template-columns: 1fr; }
}
</style>
