<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFitnessStore } from '../stores/fitness'
import {
  Calendar,
  Reading,
  User,
  Money,
  Setting,
  Tools,
  ArrowRight
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const store = useFitnessStore()
const router = useRouter()
const stats = computed(() => store.dashboardStats)

const statusTypeMap: Record<string, string> = {
  未开始: 'info',
  进行中: 'warning',
  已完成: 'success',
  已取消: 'danger',
}



const maintenanceStatusTypeMap: Record<string, string> = {
  待处理: 'warning',
  处理中: 'primary',
  已完成: 'success',
}

const maxTrendValue = computed(() => {
  const vals = stats.value.weeklyClassTrend.flatMap((t) => [t.privateClasses, t.groupClasses])
  return Math.max(...vals, 1)
})

const maxRevValue = computed(() => {
  const vals = stats.value.revenueTrend.map((t) => t.revenue)
  return Math.max(...vals, 1)
})

function goTo(url: string) {
  router.push(url)
}
</script>

<template>
  <div class="dashboard">
    <div class="page-header">
      <div>
        <h2 class="page-title">欢迎来到橙风健身会所运营看板 👋</h2>
        <p class="page-desc">{{ dayjs().format('YYYY年MM月DD日') }} · 今日数据实时更新</p>
      </div>
    </div>

    <div class="stat-cards">
      <div class="stat-card card-orange" @click="goTo('/private-classes')">
        <div class="stat-icon"><el-icon :size="28"><Calendar /></el-icon></div>
        <div class="stat-info">
          <div class="stat-label">今日私教课</div>
          <div class="stat-value">{{ stats.todayPrivateClasses }}<span class="stat-unit">节</span></div>
          <div class="stat-action">查看详情 <el-icon><ArrowRight /></el-icon></div>
        </div>
      </div>
      <div class="stat-card card-blue" @click="goTo('/courses')">
        <div class="stat-icon"><el-icon :size="28"><Reading /></el-icon></div>
        <div class="stat-info">
          <div class="stat-label">今日团课</div>
          <div class="stat-value">{{ stats.todayGroupClasses }}<span class="stat-unit">节</span></div>
          <div class="stat-action">查看详情 <el-icon><ArrowRight /></el-icon></div>
        </div>
      </div>
      <div class="stat-card card-green" @click="goTo('/statistics')">
        <div class="stat-icon"><el-icon :size="28"><User /></el-icon></div>
        <div class="stat-info">
          <div class="stat-label">今日服务会员</div>
          <div class="stat-value">{{ stats.todayMembers }}<span class="stat-unit">人次</span></div>
          <div class="stat-action">查看统计 <el-icon><ArrowRight /></el-icon></div>
        </div>
      </div>
      <div class="stat-card card-purple" @click="goTo('/statistics')">
        <div class="stat-icon"><el-icon :size="28"><Money /></el-icon></div>
        <div class="stat-info">
          <div class="stat-label">今日营收</div>
          <div class="stat-value">¥{{ stats.todayRevenue.toLocaleString() }}</div>
          <div class="stat-action">收入分析 <el-icon><ArrowRight /></el-icon></div>
        </div>
      </div>
      <div class="stat-card card-cyan" @click="goTo('/equipment')">
        <div class="stat-icon"><el-icon :size="28"><Setting /></el-icon></div>
        <div class="stat-info">
          <div class="stat-label">器械正常</div>
          <div class="stat-value">{{ stats.equipmentNormal }}<span class="stat-unit">/ {{ stats.equipmentTotal }} 台</span></div>
          <div class="stat-action">器械管理 <el-icon><ArrowRight /></el-icon></div>
        </div>
      </div>
      <div class="stat-card card-red" @click="goTo('/maintenance')">
        <div class="stat-icon"><el-icon :size="28"><Tools /></el-icon></div>
        <div class="stat-info">
          <div class="stat-label">待处理维护</div>
          <div class="stat-value">{{ stats.equipmentMaintenance }}<span class="stat-unit">项</span></div>
          <div class="stat-action">维护记录 <el-icon><ArrowRight /></el-icon></div>
        </div>
      </div>
    </div>

    <div class="panel-row">
      <div class="panel panel-large">
        <div class="panel-header">
          <h3>近7日排课趋势</h3>
          <el-button type="primary" link @click="goTo('/statistics')">查看完整统计</el-button>
        </div>
        <div class="chart-box">
          <div class="chart-y">
            <span v-for="i in 5" :key="i" class="y-label">{{ Math.round((maxTrendValue * (5 - i + 1)) / 5) }}</span>
          </div>
          <div class="chart-content">
            <div v-for="item in stats.weeklyClassTrend" :key="item.date" class="chart-col">
              <div class="bars">
                <div
                  class="bar bar-private"
                  :style="{ height: `${(item.privateClasses / maxTrendValue) * 100}%` }"
                  :title="`私教: ${item.privateClasses}节`"
                ></div>
                <div
                  class="bar bar-group"
                  :style="{ height: `${(item.groupClasses / maxTrendValue) * 100}%` }"
                  :title="`团课: ${item.groupClasses}节`"
                ></div>
              </div>
              <div class="x-label">{{ item.date }}</div>
            </div>
          </div>
        </div>
        <div class="chart-legend">
          <span><i class="dot dot-orange"></i>私教课</span>
          <span><i class="dot dot-blue"></i>团课</span>
        </div>
      </div>

      <div class="panel panel-small">
        <div class="panel-header">
          <h3>器械类别分布</h3>
        </div>
        <div class="pie-chart">
          <div class="pie-ring">
            <div class="pie-center">
              <div class="pie-total">{{ stats.equipmentTotal }}</div>
              <div class="pie-label">器械总数</div>
            </div>
          </div>
          <div class="pie-legend">
            <div v-for="(item, idx) in stats.equipmentCategory" :key="item.category" class="pie-item">
              <i class="dot" :style="{ background: ['#ff6b00','#409eff','#67c23a','#e6a23c','#909399','#8e44ad'][idx % 6] }"></i>
              <span class="pie-name">{{ item.category }}</span>
              <span class="pie-count">{{ item.count }}台</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="panel-row">
      <div class="panel">
        <div class="panel-header">
          <h3>今日私教排课</h3>
          <el-button type="primary" link @click="goTo('/private-classes')">全部排课</el-button>
        </div>
        <el-table :data="store.todayClasses.slice(0, 5)" style="width: 100%" size="small">
          <el-table-column prop="startTime" label="时间" width="110">
            <template #default="{ row }">{{ row.startTime }}-{{ row.endTime }}</template>
          </el-table-column>
          <el-table-column prop="coachName" label="教练" width="100" />
          <el-table-column prop="memberName" label="会员" width="100" />
          <el-table-column prop="notes" label="备注" show-overflow-tooltip />
          <el-table-column prop="status" label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="statusTypeMap[row.status]" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="goTo(`/private-classes/${row.id}`)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="panel">
        <div class="panel-header">
          <h3>今日团课安排</h3>
          <el-button type="primary" link @click="goTo('/courses')">全部课程</el-button>
        </div>
        <el-table :data="store.todayGroupCourses.slice(0, 5)" style="width: 100%" size="small">
          <el-table-column prop="startTime" label="时间" width="110">
            <template #default="{ row }">{{ row.startTime }}-{{ row.endTime }}</template>
          </el-table-column>
          <el-table-column prop="name" label="课程名" width="120" />
          <el-table-column prop="coachName" label="教练" width="100" />
          <el-table-column label="报名" width="100">
            <template #default="{ row }">
              <span :class="{ 'full': row.currentCapacity >= row.maxCapacity }">{{ row.currentCapacity }}/{{ row.maxCapacity }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="statusTypeMap[row.status]" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="goTo(`/courses/${row.id}`)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <div class="panel-row">
      <div class="panel">
        <div class="panel-header">
          <h3>教练近7日工作量</h3>
          <el-button type="primary" link @click="goTo('/statistics')">更多分析</el-button>
        </div>
        <div class="workload">
          <div v-for="item in stats.coachWorkload" :key="item.coachName" class="workload-item">
            <div class="wl-left">
              <span class="wl-name">{{ item.coachName }}</span>
              <span class="wl-classes">{{ item.classes }}节</span>
            </div>
            <div class="wl-bar-wrap">
              <div
                class="wl-bar"
                :style="{
                  width: `${(item.classes / (stats.coachWorkload[0]?.classes || 1)) * 100}%`
                }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <h3>近期维护记录</h3>
          <el-button type="primary" link @click="goTo('/maintenance')">全部记录</el-button>
        </div>
        <el-table :data="store.maintenanceRecords.slice(0, 5)" style="width: 100%" size="small">
          <el-table-column prop="equipmentName" label="器械" width="120" />
          <el-table-column prop="type" label="类型" width="100" />
          <el-table-column prop="handler" label="处理人" width="90" />
          <el-table-column prop="startDate" label="日期" width="110" />
          <el-table-column prop="status" label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="maintenanceStatusTypeMap[row.status]" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <h3>近7日营收趋势</h3>
        <el-button type="primary" link @click="goTo('/statistics')">详细报表</el-button>
      </div>
      <div class="revenue-chart">
        <div class="chart-y">
          <span v-for="i in 5" :key="i" class="y-label">¥{{ Math.round((maxRevValue * (5 - i + 1)) / 5).toLocaleString() }}</span>
        </div>
        <div class="chart-content">
          <div v-for="item in stats.revenueTrend" :key="item.date" class="chart-col rev-col">
            <div
              class="rev-bar"
              :style="{ height: `${(item.revenue / maxRevValue) * 100}%` }"
              :title="`营收: ¥${item.revenue.toLocaleString()}`"
            ></div>
            <div class="rev-val">¥{{ item.revenue.toLocaleString() }}</div>
            <div class="x-label">{{ item.date }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-header {
  margin-bottom: 4px;
}

.page-title {
  margin: 0 0 4px;
  font-size: 22px;
  font-weight: 600;
  color: #1f2937;
}

.page-desc {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.stat-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  position: relative;
  overflow: hidden;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #fff;
}

.card-orange .stat-icon { background: linear-gradient(135deg, #ff6b00, #ff8c3a); }
.card-blue .stat-icon { background: linear-gradient(135deg, #3b82f6, #60a5fa); }
.card-green .stat-icon { background: linear-gradient(135deg, #22c55e, #4ade80); }
.card-purple .stat-icon { background: linear-gradient(135deg, #8b5cf6, #a78bfa); }
.card-cyan .stat-icon { background: linear-gradient(135deg, #06b6d4, #22d3ee); }
.card-red .stat-icon { background: linear-gradient(135deg, #ef4444, #f87171); }

.card-orange:hover { border: 1px solid #ff6b00; }
.card-blue:hover { border: 1px solid #3b82f6; }
.card-green:hover { border: 1px solid #22c55e; }
.card-purple:hover { border: 1px solid #8b5cf6; }
.card-cyan:hover { border: 1px solid #06b6d4; }
.card-red:hover { border: 1px solid #ef4444; }

.stat-info { flex: 1; }

.stat-label {
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.2;
}

.stat-unit {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  margin-left: 4px;
}

.stat-action {
  margin-top: 8px;
  font-size: 12px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 2px;
}

.stat-card:hover .stat-action { color: #ff6b00; }

.panel-row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
}

.panel {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  flex: 1;
}

.panel-large { grid-column: 1; }
.panel-small { grid-column: 2; }

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.chart-box {
  display: flex;
  gap: 12px;
  height: 200px;
}

.chart-y {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 4px 0;
  width: 40px;
}

.y-label {
  font-size: 11px;
  color: #9ca3af;
  text-align: right;
}

.chart-content {
  flex: 1;
  display: flex;
  align-items: flex-end;
  gap: 12px;
  border-left: 1px solid #e5e7eb;
  border-bottom: 1px solid #e5e7eb;
  padding: 4px 8px 0;
}

.chart-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
}

.bars {
  flex: 1;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 3px;
  width: 100%;
}

.bar {
  width: 40%;
  border-radius: 4px 4px 0 0;
  transition: height 0.3s ease;
  min-height: 2px;
}

.bar-private { background: linear-gradient(180deg, #ff8c3a, #ff6b00); }
.bar-group { background: linear-gradient(180deg, #60a5fa, #3b82f6); }

.x-label {
  margin-top: 8px;
  font-size: 12px;
  color: #6b7280;
}

.chart-legend {
  margin-top: 12px;
  display: flex;
  justify-content: center;
  gap: 24px;
  font-size: 13px;
  color: #6b7280;
}

.chart-legend .dot { margin-right: 6px; }

.dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  vertical-align: middle;
  margin-right: 4px;
}

.dot-orange { background: #ff6b00; }
.dot-blue { background: #3b82f6; }

.pie-chart { display: flex; align-items: center; gap: 20px; }

.pie-ring {
  width: 130px;
  height: 130px;
  border-radius: 50%;
  background: conic-gradient(
    #ff6b00 0deg 120deg,
    #409eff 120deg 220deg,
    #67c23a 220deg 290deg,
    #e6a23c 290deg 360deg
  );
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.pie-center {
  width: 90px;
  height: 90px;
  border-radius: 50%;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.pie-total {
  font-size: 24px;
  font-weight: 700;
  color: #ff6b00;
}

.pie-label {
  font-size: 11px;
  color: #6b7280;
}

.pie-legend { flex: 1; display: flex; flex-direction: column; gap: 10px; }

.pie-item {
  display: flex;
  align-items: center;
  font-size: 13px;
}

.pie-name { flex: 1; color: #374151; }
.pie-count { color: #6b7280; font-weight: 500; }

.full { color: #ef4444; font-weight: 600; }

.workload { display: flex; flex-direction: column; gap: 14px; }

.workload-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wl-left {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.wl-name { color: #374151; font-weight: 500; }
.wl-classes { color: #ff6b00; font-weight: 600; }

.wl-bar-wrap {
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
}

.wl-bar {
  height: 100%;
  background: linear-gradient(90deg, #ff6b00, #ff8c3a);
  border-radius: 4px;
  transition: width 0.5s ease;
}

.revenue-chart {
  display: flex;
  gap: 12px;
  height: 220px;
}

.rev-col {
  position: relative;
}

.rev-bar {
  width: 60%;
  background: linear-gradient(180deg, #a78bfa, #8b5cf6);
  border-radius: 6px 6px 0 0;
  min-height: 2px;
  position: absolute;
  bottom: 28px;
}

.rev-val {
  position: absolute;
  bottom: 32px;
  font-size: 11px;
  color: #8b5cf6;
  font-weight: 600;
  white-space: nowrap;
}

@media (max-width: 1200px) {
  .stat-cards { grid-template-columns: repeat(2, 1fr); }
  .panel-row { grid-template-columns: 1fr; }
  .panel-large, .panel-small { grid-column: auto; }
}
</style>
