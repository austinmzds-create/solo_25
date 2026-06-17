<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFitnessStore } from '../stores/fitness'
import { ArrowLeft, Edit, Calendar, User, Phone, Clock, Money, DataAnalysis } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()
const store = useFitnessStore()

const id = route.params.id as string
const classData = computed(() => store.privateClasses.find((c) => c.id === id))
const coach = computed(() => store.coaches.find((c) => c.id === classData.value?.coachId))

const statusTypeMap: Record<string, string> = {
  未开始: 'info',
  进行中: 'warning',
  已完成: 'success',
  已取消: 'danger',
}

const relatedClasses = computed(() => {
  if (!classData.value) return []
  return store.privateClasses
    .filter(
      (c) => c.memberId === classData.value!.memberId && c.id !== classData.value!.id
    )
    .slice(0, 5)
})

const revenue = computed(() => {
  if (!classData.value || !coach.value) return 0
  if (classData.value.status === '已完成') {
    return coach.value.hourlyRate * (classData.value.duration / 60)
  }
  return 0
})

function goBack() {
  router.back()
}

function goEdit() {
  router.push('/private-classes')
  ElMessage.info('请在列表页点击编辑按钮')
}
</script>

<template>
  <div class="detail-page" v-if="classData">
    <div class="detail-header">
      <el-button :icon="ArrowLeft" link @click="goBack">返回列表</el-button>
      <div class="dh-right">
        <el-button :icon="DataAnalysis" @click="router.push('/statistics')">查看统计</el-button>
        <el-button type="primary" :icon="Edit" @click="goEdit">编辑</el-button>
      </div>
    </div>

    <div class="detail-title-row">
      <div>
        <h2 class="detail-title">
          <span>私教课详情</span>
          <el-tag :type="statusTypeMap[classData.status]" size="large" effect="dark">{{ classData.status }}</el-tag>
        </h2>
        <p class="detail-sub">编号 {{ classData.id }} · 创建于 {{ classData.createTime }}</p>
      </div>
    </div>

    <div class="info-grid">
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <el-icon :size="18"><Calendar /></el-icon>
            <span>课程信息</span>
          </div>
        </template>
        <div class="info-list">
          <div class="info-item">
            <span class="il-label">上课日期</span>
            <span class="il-value">{{ classData.classDate }} {{ dayjs(classData.classDate).format('dddd') }}</span>
          </div>
          <div class="info-item">
            <span class="il-label">课程时间</span>
            <span class="il-value">{{ classData.startTime }} - {{ classData.endTime }}</span>
          </div>
          <div class="info-item">
            <span class="il-label">课程时长</span>
            <span class="il-value">{{ classData.duration }} 分钟</span>
          </div>
          <div class="info-item">
            <span class="il-label">课程类型</span>
            <span class="il-value">{{ classData.classType }}</span>
          </div>
          <div class="info-item">
            <span class="il-label">课程状态</span>
            <el-tag :type="statusTypeMap[classData.status]">{{ classData.status }}</el-tag>
          </div>
        </div>
      </el-card>

      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <el-icon :size="18"><User /></el-icon>
            <span>教练信息</span>
          </div>
        </template>
        <div class="coach-info" v-if="coach">
          <div class="coach-top">
            <el-avatar :size="56" style="background: #ff6b00">{{ coach.name[0] }}</el-avatar>
            <div class="coach-basic">
              <div class="coach-name">{{ coach.name }}</div>
              <div class="coach-id">{{ coach.id }} · {{ coach.status }}</div>
            </div>
          </div>
          <div class="info-list mt">
            <div class="info-item">
              <span class="il-label">联系电话</span>
              <span class="il-value">{{ coach.phone }}</span>
            </div>
            <div class="info-item">
              <span class="il-label">擅长领域</span>
              <div class="tags">
                <el-tag v-for="s in coach.specialty" :key="s" type="warning" effect="light">{{ s }}</el-tag>
              </div>
            </div>
            <div class="info-item">
              <span class="il-label">课时费</span>
              <span class="il-value price">¥{{ coach.hourlyRate }} / 小时</span>
            </div>
            <div class="info-item">
              <span class="il-label">历史排课</span>
              <span class="il-value">{{ coach.totalClasses }} 节</span>
            </div>
          </div>
        </div>
      </el-card>

      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <el-icon :size="18"><Phone /></el-icon>
            <span>会员信息</span>
          </div>
        </template>
        <div class="info-list">
          <div class="info-item">
            <span class="il-label">会员姓名</span>
            <span class="il-value">{{ classData.memberName }}</span>
          </div>
          <div class="info-item">
            <span class="il-label">会员编号</span>
            <span class="il-value">{{ classData.memberId || '-' }}</span>
          </div>
          <div class="info-item">
            <span class="il-label">联系电话</span>
            <span class="il-value">{{ classData.memberPhone || '-' }}</span>
          </div>
          <div class="info-item">
            <span class="il-label">历史私教课</span>
            <span class="il-value">
              {{ store.privateClasses.filter(c => c.memberId === classData?.memberId).length }} 节
            </span>
          </div>
        </div>
      </el-card>

      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <el-icon :size="18"><Money /></el-icon>
            <span>费用信息</span>
          </div>
        </template>
        <div class="fee-box">
          <div class="fee-item">
            <span class="fi-label">课时单价</span>
            <span class="fi-value">{{ coach ? '¥' + coach.hourlyRate + '/h' : '-' }}</span>
          </div>
          <div class="fee-item">
            <span class="fi-label">本次时长</span>
            <span class="fi-value">{{ classData.duration }} 分钟 ({{ (classData.duration / 60).toFixed(1) }}h)</span>
          </div>
          <div class="fee-divider"></div>
          <div class="fee-item big">
            <span class="fi-label">本次应收</span>
            <span class="fi-value price">¥{{ revenue.toLocaleString() }}</span>
          </div>
          <div class="fee-hint" v-if="classData.status !== '已完成'">
            课程状态为「{{ classData.status }}」，完成后计入营收
          </div>
        </div>
      </el-card>
    </div>

    <el-card shadow="never" class="notes-card">
      <template #header>
        <div class="card-header">
          <el-icon :size="18"><Clock /></el-icon>
          <span>训练备注</span>
        </div>
      </template>
      <div class="notes-content">{{ classData.notes || '暂无备注' }}</div>
    </el-card>

    <el-card shadow="never" v-if="relatedClasses.length">
      <template #header>
        <div class="card-header">
          <span>该会员近期排课</span>
          <el-button link type="primary" @click="router.push('/private-classes')">查看全部</el-button>
        </div>
      </template>
      <el-table :data="relatedClasses" size="small">
        <el-table-column prop="classDate" label="日期" width="120" />
        <el-table-column label="时间" width="140">
          <template #default="{ row }">{{ row.startTime }} - {{ row.endTime }}</template>
        </el-table-column>
        <el-table-column prop="coachName" label="教练" width="100" />
        <el-table-column prop="notes" label="备注" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTypeMap[row.status]" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="router.push(`/private-classes/${row.id}`)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-empty v-else description="该会员暂无历史排课" />
  </div>

  <el-empty v-else description="未找到该课程信息">
    <el-button type="primary" @click="router.push('/private-classes')">返回列表</el-button>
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

.info-list.mt {
  margin-top: 16px;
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
  font-size: 15px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  justify-content: flex-end;
}

.coach-info {
  display: flex;
  flex-direction: column;
}

.coach-top {
  display: flex;
  align-items: center;
  gap: 14px;
}

.coach-basic {
  line-height: 1.4;
}

.coach-name {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

.coach-id {
  font-size: 12px;
  color: #6b7280;
}

.fee-box {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.fee-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fi-label {
  color: #6b7280;
  font-size: 13px;
}

.fi-value {
  color: #1f2937;
  font-weight: 500;
}

.fee-divider {
  height: 1px;
  background: #f3f4f6;
  margin: 4px 0;
}

.fee-item.big .fi-label {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}

.fee-item.big .fi-value {
  font-size: 22px;
  font-weight: 700;
}

.price {
  color: #ff6b00;
}

.fee-hint {
  font-size: 12px;
  color: #9ca3af;
  padding: 8px 12px;
  background: #fef3c7;
  border-radius: 6px;
}

.notes-card {
  border-radius: 10px;
}

.notes-content {
  padding: 8px 0;
  line-height: 1.8;
  color: #374151;
  font-size: 14px;
  white-space: pre-wrap;
}

@media (max-width: 900px) {
  .info-grid { grid-template-columns: 1fr; }
}
</style>
