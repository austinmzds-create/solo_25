<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFitnessStore } from '../stores/fitness'
import type { PrivateClass, CourseStatus } from '../types'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh, Edit, Delete, View, DataAnalysis } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const store = useFitnessStore()
const router = useRouter()

const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref('')

const filterDate = ref('')
const filterStatus = ref('')
const filterCoach = ref('')
const filterKeyword = ref('')

const statusTypeMap: Record<string, string> = {
  未开始: 'info',
  进行中: 'warning',
  已完成: 'success',
  已取消: 'danger',
}

const statusOptions = [
  { label: '全部', value: '' },
  { label: '未开始', value: '未开始' },
  { label: '进行中', value: '进行中' },
  { label: '已完成', value: '已完成' },
  { label: '已取消', value: '已取消' },
]

const coachOptions = computed(() => [
  { label: '全部教练', value: '' },
  ...store.coaches.map((c) => ({ label: c.name, value: c.id })),
])

const form = ref({
  coachId: '',
  coachName: '',
  memberId: '',
  memberName: '',
  memberPhone: '',
  classDate: dayjs().format('YYYY-MM-DD'),
  startTime: '09:00',
  endTime: '10:00',
  duration: 60,
  classType: '私教课' as const,
  status: '未开始' as CourseStatus,
  notes: '',
})

const filteredList = computed(() => {
  return store.privateClasses.filter((c) => {
    if (filterDate.value && c.classDate !== filterDate.value) return false
    if (filterStatus.value && c.status !== filterStatus.value) return false
    if (filterCoach.value && c.coachId !== filterCoach.value) return false
    if (filterKeyword.value) {
      const kw = filterKeyword.value.toLowerCase()
      if (
        !c.memberName.toLowerCase().includes(kw) &&
        !c.coachName.toLowerCase().includes(kw) &&
        !c.notes.toLowerCase().includes(kw)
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
    coachId: '',
    coachName: '',
    memberId: '',
    memberName: '',
    memberPhone: '',
    classDate: dayjs().format('YYYY-MM-DD'),
    startTime: '09:00',
    endTime: '10:00',
    duration: 60,
    classType: '私教课',
    status: '未开始',
    notes: '',
  }
  dialogVisible.value = true
}

function openEdit(row: PrivateClass) {
  isEdit.value = true
  editId.value = row.id
  form.value = {
    coachId: row.coachId,
    coachName: row.coachName,
    memberId: row.memberId,
    memberName: row.memberName,
    memberPhone: row.memberPhone,
    classDate: row.classDate,
    startTime: row.startTime,
    endTime: row.endTime,
    duration: row.duration,
    classType: '私教课',
    status: row.status,
    notes: row.notes,
  }
  dialogVisible.value = true
}

function handleSubmit() {
  if (!form.value.coachId) {
    ElMessage.warning('请选择教练')
    return
  }
  if (!form.value.memberName) {
    ElMessage.warning('请输入会员姓名')
    return
  }
  if (form.value.duration <= 0) {
    ElMessage.warning('结束时间必须晚于开始时间')
    return
  }
  if (isEdit.value) {
    store.updatePrivateClass(editId.value, { ...form.value })
    ElMessage.success('排课已更新')
  } else {
    store.addPrivateClass({ ...form.value })
    ElMessage.success('排课已创建')
  }
  dialogVisible.value = false
}

function handleDelete(row: PrivateClass) {
  ElMessageBox.confirm(`确定要删除 ${row.classDate} ${row.startTime} ${row.coachName} - ${row.memberName} 的排课吗？`, '确认删除', {
    type: 'warning',
  })
    .then(() => {
      store.deletePrivateClass(row.id)
      ElMessage.success('已删除')
    })
    .catch(() => {})
}

function handleChangeStatus(row: PrivateClass, status: CourseStatus) {
  store.changePrivateClassStatus(row.id, status)
  ElMessage.success('状态已更新')
}

function resetFilter() {
  filterDate.value = ''
  filterStatus.value = ''
  filterCoach.value = ''
  filterKeyword.value = ''
}

function goToDetail(id: string) {
  router.push(`/private-classes/${id}`)
}
</script>

<template>
  <div class="page">
    <div class="page-top">
      <div>
        <h2 class="page-title">私教排课管理</h2>
        <p class="page-desc">管理所有私教课程的排期、状态和会员信息</p>
      </div>
      <div class="page-actions">
        <el-button :icon="DataAnalysis" @click="router.push('/statistics')">统计分析</el-button>
        <el-button type="primary" :icon="Plus" @click="openAdd">新增排课</el-button>
      </div>
    </div>

    <div class="filter-card">
      <el-form :inline="true" class="filter-form">
        <el-form-item label="上课日期">
          <el-date-picker v-model="filterDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 160px" />
        </el-form-item>
        <el-form-item label="课程状态">
          <el-select v-model="filterStatus" placeholder="全部状态" style="width: 130px">
            <el-option v-for="opt in statusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="授课教练">
          <el-select v-model="filterCoach" placeholder="全部教练" style="width: 140px">
            <el-option v-for="opt in coachOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="filterKeyword" placeholder="搜索会员/教练/备注" :prefix-icon="Search" clearable style="width: 220px" />
        </el-form-item>
        <el-form-item>
          <el-button :icon="Refresh" @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="stat-row">
      <div class="mini-stat">
        <span class="ms-label">总排课数</span>
        <span class="ms-value">{{ store.privateClasses.length }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">今日课程</span>
        <span class="ms-value ms-orange">{{ store.todayClasses.length }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">未开始</span>
        <span class="ms-value ms-info">{{ filteredList.filter(c => c.status === '未开始').length }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">进行中</span>
        <span class="ms-value ms-warning">{{ filteredList.filter(c => c.status === '进行中').length }}</span>
      </div>
      <div class="mini-stat">
        <span class="ms-label">已完成</span>
        <span class="ms-value ms-success">{{ filteredList.filter(c => c.status === '已完成').length }}</span>
      </div>
    </div>

    <el-card shadow="never" class="table-card">
      <el-table :data="filteredList" style="width: 100%">
        <el-table-column prop="id" label="编号" width="90" />
        <el-table-column prop="classDate" label="日期" width="120" sortable>
          <template #default="{ row }">
            <div class="date-cell">
              <span class="dc-main">{{ row.classDate }}</span>
              <span class="dc-week">{{ dayjs(row.classDate).format('ddd') }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="时间" width="130">
          <template #default="{ row }">
            <div class="time-cell">
              <span class="tc-main">{{ row.startTime }} - {{ row.endTime }}</span>
              <span class="tc-dur">{{ row.duration }}分钟</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="coachName" label="教练" width="110">
          <template #default="{ row }">
            <el-link type="primary" @click="router.push('/statistics')">{{ row.coachName }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="memberName" label="会员" width="110" />
        <el-table-column prop="memberPhone" label="会员电话" width="140" />
        <el-table-column prop="notes" label="备注" min-width="150" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTypeMap[row.status]" effect="light">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <div class="op-btns">
              <el-button link type="primary" size="small" :icon="View" @click="goToDetail(row.id)">详情</el-button>
              <el-dropdown trigger="click" @command="(cmd: string | number | object) => handleChangeStatus(row, cmd as CourseStatus)">
                <el-button link type="warning" size="small">状态</el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="未开始">未开始</el-dropdown-item>
                    <el-dropdown-item command="进行中">进行中</el-dropdown-item>
                    <el-dropdown-item command="已完成">已完成</el-dropdown-item>
                    <el-dropdown-item command="已取消">已取消</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              <el-button link type="success" size="small" :icon="Edit" @click="openEdit(row)">编辑</el-button>
              <el-button link type="danger" size="small" :icon="Delete" @click="handleDelete(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑排课' : '新增排课'" width="560px" destroy-on-close>
      <el-form :model="form" label-width="100px">
        <el-form-item label="授课教练" required>
          <el-select v-model="form.coachId" placeholder="请选择教练" style="width: 100%" @change="handleCoachChange">
            <el-option v-for="c in store.coaches" :key="c.id" :label="`${c.name} (${c.status})`" :value="c.id" :disabled="c.status === '请假'" />
          </el-select>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="会员姓名" required>
              <el-input v-model="form.memberName" placeholder="请输入会员姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="会员编号">
              <el-input v-model="form.memberId" placeholder="如 M001" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="会员电话">
          <el-input v-model="form.memberPhone" placeholder="请输入会员电话" />
        </el-form-item>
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
            <el-form-item label="时长">
              <el-input-number v-model="form.duration" :min="15" :step="15" :max="240" style="width: 100%" />
              <span style="margin-left: 6px; font-size: 12px; color: #999">分钟</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="课程类型">
              <el-select v-model="form.classType" style="width: 100%">
                <el-option label="私教课" value="私教课" />
              </el-select>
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
        <el-form-item label="备注">
          <el-input v-model="form.notes" type="textarea" :rows="3" placeholder="训练内容/注意事项等" />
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
.ms-warning { color: #e6a23c; }
.ms-success { color: #67c23a; }

.table-card {
  border-radius: 10px;
}

.date-cell {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.dc-main {
  font-weight: 500;
  color: #1f2937;
}

.dc-week {
  font-size: 11px;
  color: #9ca3af;
}

.time-cell {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.tc-main {
  font-weight: 500;
  color: #1f2937;
}

.tc-dur {
  font-size: 11px;
  color: #ff6b00;
}

.op-btns {
  display: flex;
  gap: 4px;
}
</style>
