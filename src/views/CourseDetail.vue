<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFitnessStore } from '../stores/fitness'
import { ArrowLeft, Calendar, User, MapLocation, Reading, DataAnalysis } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const store = useFitnessStore()

const id = route.params.id as string
const course = computed(() => store.groupCourses.find((c) => c.id === id))
const coach = computed(() => store.coaches.find((c) => c.id === course.value?.coachId))

const statusTypeMap: Record<string, string> = {
  未开始: 'info',
  进行中: 'warning',
  已完成: 'success',
  已取消: 'danger',
}

const difficultyMap: Record<string, string> = {
  初级: 'success',
  中级: 'warning',
  高级: 'danger',
}

const sameCoachCourses = computed(() => {
  if (!course.value) return []
  return store.groupCourses
    .filter((c) => c.coachId === course.value!.coachId && c.id !== course.value!.id)
    .slice(0, 5)
})

const enrollRate = computed(() => {
  if (!course.value) return 0
  return Math.round((course.value.currentCapacity / course.value.maxCapacity) * 100)
})

const statusColorMap: Record<string, string> = {
  未开始: '#909399',
  进行中: '#e6a23c',
  已完成: '#67c23a',
  已取消: '#f56c6c',
}

function handleJoin() {
  if (!course.value) return
  if (course.value.currentCapacity >= course.value.maxCapacity) {
    ElMessage.warning('课程名额已满')
    return
  }
  if (course.value.status !== '未开始') {
    ElMessage.warning('仅未开始的课程可报名')
    return
  }
  store.joinGroupCourse(course.value.id)
  ElMessage.success('报名成功')
}

function goBack() {
  router.back()
}
</script>

<template>
  <div class="detail-page" v-if="course">
    <div class="detail-header">
      <el-button :icon="ArrowLeft" link @click="goBack">返回列表</el-button>
      <div class="dh-right">
        <el-button :icon="DataAnalysis" @click="router.push('/statistics')">统计分析</el-button>
        <el-button
          type="primary"
          :disabled="course.status !== '未开始' || course.currentCapacity >= course.maxCapacity"
          @click="handleJoin"
        >
          代报名 ({{ course.currentCapacity }}/{{ course.maxCapacity }})
        </el-button>
      </div>
    </div>

    <div class="detail-hero">
      <div class="hero-left">
        <div class="title-row">
          <h2 class="detail-title">{{ course.name }}</h2>
          <el-tag :type="statusTypeMap[course.status]" size="large" effect="dark">{{ course.status }}</el-tag>
          <el-tag :type="difficultyMap[course.difficulty]" size="large" effect="plain">{{ course.difficulty }}</el-tag>
          <el-tag type="info" size="large" effect="plain">{{ course.category }}</el-tag>
        </div>
        <p class="detail-sub">编号 {{ course.id }} · 发布于 {{ course.createTime }}</p>
      </div>
      <div class="hero-right">
        <div class="enroll-box">
          <div class="enroll-circle">
            <svg viewBox="0 0 36 36" class="circular-chart">
              <path class="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path
                class="circle"
                :stroke="enrollRate >= 100 ? '#ef4444' : '#ff6b00'"
                stroke-dasharray="{{ enrollRate }}, 100"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <text x="18" y="20.35" class="percentage">{{ enrollRate }}%</text>
            </svg>
          </div>
          <div class="enroll-info">
            <div class="enroll-num">
              <span class="cur">{{ course.currentCapacity }}</span>
              <span class="sep">/</span>
              <span class="max">{{ course.maxCapacity }}</span>
            </div>
            <div class="enroll-label">已报名 / 总名额</div>
            <div class="enroll-left">
              剩余 <strong :class="{ full: course.maxCapacity - course.currentCapacity === 0 }">
                {{ course.maxCapacity - course.currentCapacity }}
              </strong> 个名额
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="info-grid">
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <el-icon :size="18"><Calendar /></el-icon>
            <span>课程时间</span>
          </div>
        </template>
        <div class="info-list">
          <div class="info-item">
            <span class="il-label">上课日期</span>
            <span class="il-value">{{ course.classDate }}</span>
          </div>
          <div class="info-item">
            <span class="il-label">上课时间</span>
            <span class="il-value">{{ course.startTime }} - {{ course.endTime }}</span>
          </div>
          <div class="info-item">
            <span class="il-label">课程时长</span>
            <span class="il-value">{{ course.duration }} 分钟</span>
          </div>
          <div class="info-item">
            <span class="il-label">课程状态</span>
            <el-tag :type="statusTypeMap[course.status]">{{ course.status }}</el-tag>
          </div>
        </div>
      </el-card>

      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <el-icon :size="18"><User /></el-icon>
            <span>授课教练</span>
          </div>
        </template>
        <div v-if="coach">
          <div class="coach-top">
            <el-avatar :size="52" style="background: #ff6b00">{{ coach.name[0] }}</el-avatar>
            <div class="coach-basic">
              <div class="coach-name">{{ coach.name }}</div>
              <div class="coach-id">
                <el-tag size="small" :type="coach.status === '空闲' ? 'success' : coach.status === '上课中' ? 'warning' : 'info'" effect="plain">
                  {{ coach.status }}
                </el-tag>
              </div>
            </div>
          </div>
          <div class="info-list mt">
            <div class="info-item">
              <span class="il-label">联系电话</span>
              <span class="il-value">{{ coach.phone }}</span>
            </div>
            <div class="info-item">
              <span class="il-label">擅长</span>
              <div class="tags">
                <el-tag v-for="s in coach.specialty" :key="s" type="warning" size="small" effect="light">{{ s }}</el-tag>
              </div>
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
            <el-icon :size="18"><MapLocation /></el-icon>
            <span>上课地点</span>
          </div>
        </template>
        <div class="location-box">
          <div class="location-main">📍 {{ course.classroom }}</div>
          <div class="location-hint">请提前10分钟到场签到</div>
        </div>
      </el-card>

      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <el-icon :size="18"><Reading /></el-icon>
            <span>课程信息</span>
          </div>
        </template>
        <div class="info-list">
          <div class="info-item">
            <span class="il-label">课程名称</span>
            <span class="il-value">{{ course.name }}</span>
          </div>
          <div class="info-item">
            <span class="il-label">课程类别</span>
            <el-tag type="info" effect="plain">{{ course.category }}</el-tag>
          </div>
          <div class="info-item">
            <span class="il-label">难度等级</span>
            <el-tag :type="difficultyMap[course.difficulty]" effect="plain">{{ course.difficulty }}</el-tag>
          </div>
          <div class="info-item">
            <span class="il-label">课程状态</span>
            <span class="il-value" :style="{ color: statusColorMap[course.status], fontWeight: 600 }">{{ course.status }}</span>
          </div>
        </div>
      </el-card>
    </div>

    <el-card shadow="never" v-if="sameCoachCourses.length">
      <template #header>
        <div class="card-header">
          <span>该教练其他课程</span>
          <el-button link type="primary" @click="router.push('/courses')">查看全部</el-button>
        </div>
      </template>
      <el-table :data="sameCoachCourses" size="small">
        <el-table-column prop="name" label="课程" width="140" />
        <el-table-column label="时间" width="200">
          <template #default="{ row }">
            {{ row.classDate }} {{ row.startTime }}-{{ row.endTime }}
          </template>
        </el-table-column>
        <el-table-column label="报名" width="100">
          <template #default="{ row }">{{ row.currentCapacity }}/{{ row.maxCapacity }}</template>
        </el-table-column>
        <el-table-column prop="classroom" label="教室" width="140" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTypeMap[row.status]" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="router.push(`/courses/${row.id}`)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>

  <el-empty v-else description="未找到该课程信息">
    <el-button type="primary" @click="router.push('/courses')">返回列表</el-button>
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

.detail-hero {
  background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
  border-radius: 12px;
  padding: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  border: 1px solid #fed7aa;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.detail-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #9a3412;
}

.detail-sub {
  margin: 0;
  color: #9a3412;
  opacity: 0.7;
  font-size: 13px;
}

.enroll-box {
  display: flex;
  align-items: center;
  gap: 20px;
  background: #fff;
  padding: 16px 20px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(251, 146, 60, 0.15);
}

.circular-chart {
  width: 100px;
  height: 100px;
}

.circle-bg {
  fill: none;
  stroke: #fef3c7;
  stroke-width: 3.8;
}

.circle {
  fill: none;
  stroke-width: 3.8;
  stroke-linecap: round;
  transition: stroke-dasharray 0.5s ease;
}

.percentage {
  fill: #9a3412;
  font-size: 0.5em;
  text-anchor: middle;
  font-weight: 700;
}

.enroll-info {
  line-height: 1.4;
}

.enroll-num {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.enroll-num .cur {
  font-size: 28px;
  font-weight: 700;
  color: #ff6b00;
}

.enroll-num .sep {
  font-size: 18px;
  color: #9ca3af;
  margin: 0 2px;
}

.enroll-num .max {
  font-size: 18px;
  color: #6b7280;
}

.enroll-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 4px;
}

.enroll-left {
  font-size: 13px;
  color: #374151;
}

.enroll-left strong {
  color: #ff6b00;
  font-size: 15px;
}

.enroll-left strong.full {
  color: #ef4444;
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

.coach-top {
  display: flex;
  align-items: center;
  gap: 12px;
}

.coach-basic {
  line-height: 1.4;
}

.coach-name {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  justify-content: flex-end;
}

.location-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.location-main {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.location-hint {
  font-size: 12px;
  color: #9ca3af;
  padding: 6px 10px;
  background: #fef3c7;
  border-radius: 6px;
  display: inline-block;
  width: fit-content;
}

@media (max-width: 900px) {
  .detail-hero { flex-direction: column; align-items: flex-start; }
  .info-grid { grid-template-columns: 1fr; }
}
</style>
