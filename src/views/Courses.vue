<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFitnessStore } from '../stores/fitness'
import type { GroupCourse, CourseStatus } from '../types'
import { ElMessage } from 'element-plus'
import { Plus, Search, Refresh, View, Edit, DataAnalysis, User } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const store = useFitnessStore()
const router = useRouter()

const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref('')

const filterCategory = ref('')
const filterStatus = ref('')
const filterKeyword = ref('')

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

const categoryOptions = computed(() => {
  const set = new Set(store.groupCourses.map((c) => c.category))
  return [{ label: '全部类别', value: '' }, ...Array.from(set).map((c) => ({ label: c, value: c }))]
})

const form = ref({
  name: '',
  coachId: '',
  coachName: '',
  category: '瑜伽',
  difficulty: '初级' as const,
  maxCapacity: 20,
  currentCapacity: 0,
  classDate: dayjs().format('YYYY-MM-DD'),
  startTime: '10:00',
  endTime: '11:00',
  duration: 60,
  classroom: '',
  status: '未开始' as CourseStatus,
})

const filteredList = computed(() => {
  return store.groupCourses.filter((c) => {
    if (filterCategory.value && c.category !== filterCategory.value) return false
    if (filterStatus.value && c.status !== filterStatus.value) return false
    if (filterKeyword.value) {
      const kw = filterKeyword.value.toLowerCase()
      if (
        !c.name.toLowerCase().includes(kw) &&
        !c.coachName.toLowerCase().includes(kw) &&
        !c.classroom.toLowerCase().includes(kw)
      )
        return false
    }
    return true
  })
})

function handleCoachChange() {
  const coach = store.coaches.find((c) => c.id === form.value.coachId)
  if (coach) form.value.coachName = coach.name
}

function calcDuration() {
  if (form.value.startTime && form.value.endTime) {
    const [sh, sm] = form.value.startTime.split(':').map(Number)
    const [eh, em] = form.value.endTime.split(':').map(Number)
    form.value.duration = (eh * 60 + em) - (sh * 60 + sm)
  }
}

function openAdd() {
  isEdit.value = false
  editId.value = ''
  form.value = {
    name: '',
    coachId: '',
    coachName: '',
    category: '瑜伽',
    difficulty: '初级',
    maxCapacity: 20,
    currentCapacity: 0,
    classDate: dayjs().format('YYYY-MM-DD'),
    startTime: '10:00',
    endTime: '11:00',
    duration: 60,
    classroom: '',
    status: '未开始',
  }
  dialogVisible.value = true
}

function openEdit(row: GroupCourse) {
  isEdit.value = true
  editId.value = row.id
  form.value = { ...row } as typeof form.value
  dialogVisible.value = true
}

function handleSubmit() {
  if (!form.value.name) return ElMessage.warning('请输入课程名称')
  if (!form.value.coachId) return ElMessage.warning('请选择授课教练')
  if (!form.value.classroom) return ElMessage.warning('请输入教室')
  if (form.value.duration <= 0) return ElMessage.warning('结束时间必须晚于开始时间')

  if (isEdit.value) {
    store.updateGroupCourse(editId.value, { ...form.value })
    ElMessage.success('课程已更新')
  } else {
    store.addGroupCourse({ ...form.value })
    ElMessage.success('课程已创建')
  }
  dialogVisible.value = false
}

function handleChangeStatus(row: GroupCourse, status: CourseStatus) {
  store.changeGroupCourseStatus(row.id, status)
  ElMessage.success('状态已更新')
}

function handleJoin(row: GroupCourse) {
  if (row.currentCapacity >= row.maxCapacity) {
    ElMessage.warning('课程名额已满')
    return
  }
  store.joinGroupCourse(row.id)
  ElMessage.success('报名成功')
}

function resetFilter() {
  filterCategory.value = ''
  filterStatus.value = ''
  filterKeyword.value = ''
}

function goDetail(id: string) {
  router.push(`/courses/${id}`)
}
</script>

<template>
  <div class="page">
    <div class="page-top">
      <div>
        <h2 class="page-title">团课运营</h2>
        <p class="page-desc">管理所有团体课程的发布、报名和运营</p>
      </div>
      <div class="page-actions">
        <el-button :icon="DataAnalysis" @click="router.push('/statistics')">统计分析</el-button>
        <el-button type="primary" :icon="Plus" @click="openAdd">发布课程</el-button>
      </div>
    </div>

    <div class="stat-row">
      <div class="mini-stat">
        <span class="ms-label">课程总数</span>
        <span class="ms-value">{{ store.groupCourses.length }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">今日课程</span>
        <span class="ms-value ms-orange">{{ store.todayGroupCourses.length }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">今日总名额</span>
        <span class="ms-value ms-info">
          {{ store.todayGroupCourses.reduce((sum, c) => sum + c.maxCapacity, 0) }}
        </span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">今日已报名</span>
        <span class="ms-value ms-success">
          {{ store.todayGroupCourses.reduce((sum, c) => sum + c.currentCapacity, 0) }}
        </span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">平均报名率</span>
        <span class="ms-value ms-primary">
          {{ store.groupCourses.length ? Math.round(store.groupCourses.reduce((sum, c) => sum + (c.currentCapacity / c.maxCapacity) * 100, 0) / store.groupCourses.length) : 0 }}%
        </span>
      </div>
    </div>

    <div class="filter-card">
      <el-form :inline="true" class="filter-form">
        <el-form-item label="课程类别">
          <el-select v-model="filterCategory" placeholder="全部类别" style="width: 140px">
            <el-option v-for="opt in categoryOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="课程状态">
          <el-select v-model="filterStatus" placeholder="全部状态" style="width: 130px">
            <el-option label="全部" value="" />
            <el-option label="未开始" value="未开始" />
            <el-option label="进行中" value="进行中" />
            <el-option label="已完成" value="已完成" />
            <el-option label="已取消" value="已取消" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="filterKeyword" placeholder="课程/教练/教室" :prefix-icon="Search" clearable style="width: 240px" />
        </el-form-item>
        <el-form-item>
          <el-button :icon="Refresh" @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never" class="table-card">
      <el-table :data="filteredList" style="width: 100%">
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column label="课程信息" min-width="180">
          <template #default="{ row }">
            <div class="course-cell">
              <span class="cc-name">{{ row.name }}</span>
              <span class="cc-meta">
                <el-tag :type="difficultyMap[row.difficulty]" size="small" effect="plain">{{ row.difficulty }}</el-tag>
                {{ row.category }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="日期时间" width="180">
          <template #default="{ row }">
            <div class="date-cell">
              <span class="dc-main">{{ row.classDate }}</span>
              <span class="dc-sub">{{ row.startTime }} - {{ row.endTime }} ({{ row.duration }}分钟)</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="coachName" label="教练" width="100" />
        <el-table-column prop="classroom" label="教室" width="130" />
        <el-table-column label="报名情况" width="140">
          <template #default="{ row }">
            <div class="enroll-wrap">
              <div class="enroll-bar">
                <div
                  class="enroll-fill"
                  :style="{ width: `${(row.currentCapacity / row.maxCapacity) * 100}%` }"
                  :class="{ full: row.currentCapacity >= row.maxCapacity }"
                ></div>
              </div>
              <span class="enroll-num" :class="{ full: row.currentCapacity >= row.maxCapacity }">
                {{ row.currentCapacity }} / {{ row.maxCapacity }}
              </span>
            </div>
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
              <el-button link type="warning" size="small" :icon="User" :disabled="row.status !== '未开始' || row.currentCapacity >= row.maxCapacity" @click="handleJoin(row)">
                代报名
              </el-button>
              <el-dropdown trigger="click" @command="(cmd: string | number | object) => handleChangeStatus(row, cmd as CourseStatus)">
                <el-button link type="success" size="small">状态</el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="未开始">未开始</el-dropdown-item>
                    <el-dropdown-item command="进行中">进行中</el-dropdown-item>
                    <el-dropdown-item command="已完成">已完成</el-dropdown-item>
                    <el-dropdown-item command="已取消">已取消</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              <el-button link type="info" size="small" :icon="Edit" @click="openEdit(row)">编辑</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑课程' : '发布课程'" width="600px" destroy-on-close>
      <el-form :model="form" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="14">
            <el-form-item label="课程名称" required>
              <el-input v-model="form.name" placeholder="如 流瑜伽、动感单车" />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="授课教练" required>
              <el-select v-model="form.coachId" placeholder="请选择" style="width: 100%" @change="handleCoachChange">
                <el-option v-for="c in store.coaches" :key="c.id" :label="c.name" :value="c.id" :disabled="c.status === '请假'" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="课程类别">
              <el-select v-model="form.category" style="width: 100%">
                <el-option label="瑜伽" value="瑜伽" />
                <el-option label="有氧" value="有氧" />
                <el-option label="搏击" value="搏击" />
                <el-option label="舞蹈" value="舞蹈" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="难度等级">
              <el-select v-model="form.difficulty" style="width: 100%">
                <el-option label="初级" value="初级" />
                <el-option label="中级" value="中级" />
                <el-option label="高级" value="高级" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="容纳人数">
              <el-input-number v-model="form.maxCapacity" :min="1" :max="100" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="上课日期">
              <el-date-picker v-model="form.classDate" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="开始时间">
              <el-time-picker v-model="form.startTime" format="HH:mm" value-format="HH:mm" style="width: 100%" @change="calcDuration" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="结束时间">
              <el-time-picker v-model="form.endTime" format="HH:mm" value-format="HH:mm" style="width: 100%" @change="calcDuration" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="课程时长">
              <el-input-number v-model="form.duration" :min="15" :step="15" :max="240" style="width: 100%" />
              <span style="margin-left: 6px; font-size: 12px; color: #999">分钟</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上课教室" required>
              <el-input v-model="form.classroom" placeholder="如 1号瑜伽室" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="课程状态">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="未开始" value="未开始" />
            <el-option label="进行中" value="进行中" />
            <el-option label="已完成" value="已完成" />
            <el-option label="已取消" value="已取消" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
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

.ms-orange { color: #ff6b00; }
.ms-info { color: #909399; }
.ms-success { color: #67c23a; }
.ms-primary { color: #409eff; }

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

.course-cell {
  display: flex;
  flex-direction: column;
  line-height: 1.5;
}

.cc-name {
  font-weight: 500;
  color: #1f2937;
}

.cc-meta {
  font-size: 12px;
  color: #9ca3af;
  display: flex;
  align-items: center;
  gap: 6px;
}

.date-cell {
  display: flex;
  flex-direction: column;
  line-height: 1.4;
}

.dc-main {
  font-weight: 500;
  color: #1f2937;
}

.dc-sub {
  font-size: 12px;
  color: #6b7280;
}

.enroll-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.enroll-bar {
  height: 6px;
  background: #f3f4f6;
  border-radius: 3px;
  overflow: hidden;
}

.enroll-fill {
  height: 100%;
  background: linear-gradient(90deg, #ff8c3a, #ff6b00);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.enroll-fill.full {
  background: linear-gradient(90deg, #f87171, #ef4444);
}

.enroll-num {
  font-size: 12px;
  color: #374151;
  font-weight: 500;
}

.enroll-num.full {
  color: #ef4444;
  font-weight: 600;
}

.op-btns {
  display: flex;
  gap: 4px;
}
</style>
