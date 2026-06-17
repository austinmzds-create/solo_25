<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useFitnessStore } from '../stores/fitness'
import dayjs from 'dayjs'

const store = useFitnessStore()
const router = useRouter()
const stats = computed(() => store.dashboardStats)
const activeTab = ref('overview')

const maxTrendValue = computed(() => {
  const vals = stats.value.weeklyClassTrend.flatMap((t) => [t.privateClasses, t.groupClasses])
  return Math.max(...vals, 1)
})

const maxRevValue = computed(() => {
  const vals = stats.value.revenueTrend.map((t) => t.revenue)
  return Math.max(...vals, 1)
})

const maxCoachClasses = computed(() => stats.value.coachWorkload[0]?.classes || 1)

const coachStatusStats = computed(() => [
  { name: '空闲', count: store.coaches.filter(c => c.status === '空闲').length, color: '#67c23a' },
  { name: '上课中', count: store.coaches.filter(c => c.status === '上课中').length, color: '#e6a23c' },
  { name: '休息', count: store.coaches.filter(c => c.status === '休息').length, color: '#909399' },
  { name: '请假', count: store.coaches.filter(c => c.status === '请假').length, color: '#f56c6c' },
])

const maintenanceCost = computed(() => {
  const total = store.maintenanceRecords.reduce((s, r) => s + r.cost, 0)
  const byType: Record<string, number> = {}
  store.maintenanceRecords.forEach((r) => {
    byType[r.type] = (byType[r.type] || 0) + r.cost
  })
  return { total, byType }
})

const courseCategoryStats = computed(() => {
  const map: Record<string, { count: number; enrolled: number; capacity: number }> = {}
  store.groupCourses.forEach((c) => {
    if (!map[c.category]) {
      map[c.category] = { count: 0, enrolled: 0, capacity: 0 }
    }
    map[c.category].count++
    map[c.category].enrolled += c.currentCapacity
    map[c.category].capacity += c.maxCapacity
  })
  return Object.entries(map).map(([category, data]) => ({
    category,
    ...data,
    rate: data.capacity ? Math.round((data.enrolled / data.capacity) * 100) : 0,
  }))
})

const weeklyRevenue = computed(() => {
  return stats.value.revenueTrend.reduce((s, t) => s + t.revenue, 0)
})

const statusColorMap: Record<string, string> = {
  未开始: '#909399',
  进行中: '#e6a23c',
  已完成: '#67c23a',
  已取消: '#f56c6c',
}

function quickNav(url: string) {
  router.push(url)
}
</script>

<template>
  <div class="page">
    <div class="page-top">
      <div>
        <h2 class="page-title">数据统计中心</h2>
        <p class="page-desc">全面掌握健身会所的运营数据和关键指标</p>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="stat-tabs">
      <el-tab-pane label="📊 综合概览" name="overview">
        <div class="big-stat-row">
          <div class="big-stat" @click="quickNav('/private-classes')">
            <div class="bs-label">私教排课总数</div>
            <div class="bs-value">{{ store.privateClasses.length }}</div>
            <div class="bs-footer">
              <span>今日 {{ stats.todayPrivateClasses }} 节</span>
              <el-link type="primary" :underline="false">查看 →</el-link>
            </div>
          </div>
          <div class="big-stat" @click="quickNav('/courses')">
            <div class="bs-label">团课课程总数</div>
            <div class="bs-value">{{ store.groupCourses.length }}</div>
            <div class="bs-footer">
              <span>今日 {{ stats.todayGroupClasses }} 节</span>
              <el-link type="primary" :underline="false">查看 →</el-link>
            </div>
          </div>
          <div class="big-stat" @click="quickNav('/equipment')">
            <div class="bs-label">器械总台数</div>
            <div class="bs-value">{{ stats.equipmentTotal }}</div>
            <div class="bs-footer">
              <span>正常率 {{ stats.equipmentTotal ? Math.round((stats.equipmentNormal / stats.equipmentTotal) * 100) : 0 }}%</span>
              <el-link type="primary" :underline="false">查看 →</el-link>
            </div>
          </div>
          <div class="big-stat">
            <div class="bs-label">本周总营收</div>
            <div class="bs-value price">¥{{ weeklyRevenue.toLocaleString() }}</div>
            <div class="bs-footer">
              <span>今日 ¥{{ stats.todayRevenue.toLocaleString() }}</span>
            </div>
          </div>
        </div>

        <div class="panel-row">
          <div class="panel">
            <div class="panel-header">
              <h3>近7日课程排课趋势</h3>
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
                    >
                      <span v-if="item.privateClasses > 0" class="bar-label">{{ item.privateClasses }}</span>
                    </div>
                    <div
                      class="bar bar-group"
                      :style="{ height: `${(item.groupClasses / maxTrendValue) * 100}%` }"
                    >
                      <span v-if="item.groupClasses > 0" class="bar-label">{{ item.groupClasses }}</span>
                    </div>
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

          <div class="panel">
            <div class="panel-header">
              <h3>近7日营收趋势</h3>
            </div>
            <div class="chart-box">
              <div class="chart-y">
                <span v-for="i in 5" :key="i" class="y-label">¥{{ Math.round((maxRevValue * (5 - i + 1)) / 5).toLocaleString() }}</span>
              </div>
              <div class="chart-content">
                <div v-for="item in stats.revenueTrend" :key="item.date" class="chart-col rev-col">
                  <div class="rev-bar-wrap">
                    <div
                      class="rev-bar"
                      :style="{ height: `${(item.revenue / maxRevValue) * 100}%` }"
                    >
                      <span v-if="item.revenue > 0" class="bar-label">¥{{ item.revenue }}</span>
                    </div>
                  </div>
                  <div class="x-label">{{ item.date }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="👨‍🏫 教练分析" name="coach">
        <div class="panel-row">
          <div class="panel">
            <div class="panel-header">
              <h3>教练近7日工作量排名</h3>
              <el-button link type="primary" @click="quickNav('/private-classes')">查看排课</el-button>
            </div>
            <div class="ranking-list">
              <div v-for="(item, idx) in stats.coachWorkload" :key="item.coachName" class="rank-item">
                <div class="rank-num" :class="{ top: idx < 3 }">{{ idx + 1 }}</div>
                <div class="rank-name">{{ item.coachName }}</div>
                <div class="rank-bar-wrap">
                  <div
                    class="rank-bar"
                    :style="{
                      width: `${(item.classes / maxCoachClasses) * 100}%`,
                      background: idx < 3 ? 'linear-gradient(90deg, #ff8c3a, #ff6b00)' : 'linear-gradient(90deg, #60a5fa, #3b82f6)'
                    }"
                  ></div>
                </div>
                <div class="rank-val">{{ item.classes }} 节</div>
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header">
              <h3>教练状态分布</h3>
            </div>
            <div class="status-dist">
              <div class="dist-ring">
                <div
                  class="ring"
                  :style="{
                    background: `conic-gradient(
                      ${coachStatusStats[0].color} 0deg ${coachStatusStats[0].count * 60}deg,
                      ${coachStatusStats[1].color} ${coachStatusStats[0].count * 60}deg ${(coachStatusStats[0].count + coachStatusStats[1].count) * 60}deg,
                      ${coachStatusStats[2].color} ${(coachStatusStats[0].count + coachStatusStats[1].count) * 60}deg ${(coachStatusStats[0].count + coachStatusStats[1].count + coachStatusStats[2].count) * 60}deg,
                      ${coachStatusStats[3].color} ${(coachStatusStats[0].count + coachStatusStats[1].count + coachStatusStats[2].count) * 60}deg 360deg
                    )`
                  }"
                >
                  <div class="ring-center">
                    <div class="rc-num">{{ store.coaches.length }}</div>
                    <div class="rc-label">总教练数</div>
                  </div>
                </div>
              </div>
              <div class="dist-legend">
                <div v-for="s in coachStatusStats" :key="s.name" class="legend-item">
                  <i class="dot" :style="{ background: s.color }"></i>
                  <span class="li-name">{{ s.name }}</span>
                  <span class="li-count">{{ s.count }} 人</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-header">
            <h3>教练详情列表</h3>
          </div>
          <el-table :data="store.coaches" size="default">
            <el-table-column prop="id" label="编号" width="80" />
            <el-table-column label="教练" width="140">
              <template #default="{ row }">
                <div class="coach-cell">
                  <el-avatar :size="32" style="background: #ff6b00">{{ row.name[0] }}</el-avatar>
                  <span>{{ row.name }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="phone" label="联系电话" width="140" />
            <el-table-column label="擅长领域">
              <template #default="{ row }">
                <el-tag v-for="s in row.specialty" :key="s" type="warning" effect="light" style="margin-right: 4px; margin-bottom: 2px">{{ s }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="当前状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === '空闲' ? 'success' : row.status === '上课中' ? 'warning' : row.status === '请假' ? 'danger' : 'info'" effect="light">
                  {{ row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="课时费" width="120">
              <template #default="{ row }">
                <span class="price">¥{{ row.hourlyRate }}/h</span>
              </template>
            </el-table-column>
            <el-table-column prop="totalClasses" label="历史排课" width="110" sortable />
            <el-table-column label="近7日排课" width="120">
              <template #default="{ row }">
                <el-tag type="primary" effect="plain">
                  {{ store.privateClasses.filter(pc => pc.coachId === row.id && dayjs(pc.classDate).isAfter(dayjs().subtract(7, 'day'))).length }} 节
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane label="🏋️ 器械统计" name="equipment">
        <div class="panel-row">
          <div class="panel">
            <div class="panel-header">
              <h3>器械类别分布</h3>
              <el-button link type="primary" @click="quickNav('/equipment')">器械管理</el-button>
            </div>
            <div class="cat-list">
              <div v-for="(item, idx) in stats.equipmentCategory" :key="item.category" class="cat-item">
                <div class="cat-left">
                  <i class="cat-dot" :style="{ background: ['#ff6b00','#409eff','#67c23a','#e6a23c','#909399','#8e44ad'][idx % 6] }"></i>
                  <span class="cat-name">{{ item.category }}</span>
                </div>
                <div class="cat-bar-wrap">
                  <div
                    class="cat-bar"
                    :style="{
                      width: `${(item.count / stats.equipmentTotal) * 100}%`,
                      background: ['#ff6b00','#409eff','#67c23a','#e6a23c','#909399','#8e44ad'][idx % 6]
                    }"
                  ></div>
                </div>
                <div class="cat-count">
                  {{ item.count }} 台
                  <span class="cat-rate">({{ Math.round((item.count / stats.equipmentTotal) * 100) }}%)</span>
                </div>
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header">
              <h3>维护费用统计</h3>
              <el-button link type="primary" @click="quickNav('/maintenance')">维护记录</el-button>
            </div>
            <div class="cost-box">
              <div class="cost-total">
                <span class="ct-label">累计维护费用</span>
                <span class="ct-value price">¥{{ maintenanceCost.total.toLocaleString() }}</span>
              </div>
              <div class="cost-by-type">
                <div v-for="(val, key) in maintenanceCost.byType" :key="key" class="cost-item">
                  <div class="ci-left">
                    <i class="dot dot-orange"></i>
                    <span>{{ key }}</span>
                  </div>
                  <span class="ci-value price">¥{{ val.toLocaleString() }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-header">
            <h3>器械使用排行榜 TOP 5</h3>
          </div>
          <div class="equip-rank">
            <div
              v-for="(eq, idx) in [...store.equipments].sort((a, b) => b.usageCount - a.usageCount).slice(0, 5)"
              :key="eq.id"
              class="er-item"
              @click="quickNav(`/equipment/${eq.id}`)"
            >
              <div class="er-rank" :class="{ top: idx < 3 }">{{ idx + 1 }}</div>
              <div class="er-info">
                <div class="er-name">{{ eq.name }} <span class="er-brand">{{ eq.brand }}</span></div>
                <div class="er-loc">📍 {{ eq.location }}</div>
              </div>
              <div class="er-bar-wrap">
                <div
                  class="er-bar"
                  :style="{ width: `${(eq.usageCount / (store.equipments[0] ? [...store.equipments].sort((a,b)=>b.usageCount-a.usageCount)[0].usageCount : 1)) * 100}%` }"
                ></div>
              </div>
              <div class="er-count">{{ eq.usageCount.toLocaleString() }} 次</div>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="📚 课程分析" name="courses">
        <div class="panel">
          <div class="panel-header">
            <h3>各类别课程运营数据</h3>
            <el-button link type="primary" @click="quickNav('/courses')">课程管理</el-button>
          </div>
          <el-table :data="courseCategoryStats">
            <el-table-column prop="category" label="课程类别" width="140">
              <template #default="{ row }">
                <el-tag type="warning" effect="plain">{{ row.category }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="count" label="课程数量" width="120" sortable />
            <el-table-column prop="enrolled" label="已报名人次" width="140" sortable />
            <el-table-column prop="capacity" label="总名额" width="120" sortable />
            <el-table-column label="报名情况" min-width="250">
              <template #default="{ row }">
                <div class="enroll-cell">
                  <div class="ec-bar-wrap">
                    <div
                      class="ec-bar"
                      :class="{ full: row.rate >= 100 }"
                      :style="{ width: `${Math.min(row.rate, 100)}%` }"
                    ></div>
                  </div>
                  <span class="ec-text" :class="{ full: row.rate >= 100 }">{{ row.rate }}%</span>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="panel-row">
          <div class="panel">
            <div class="panel-header">
              <h3>团课报名率 TOP 5</h3>
            </div>
            <div class="course-rank">
              <div
                v-for="(c, idx) in [...store.groupCourses].sort((a,b) => (b.currentCapacity/b.maxCapacity) - (a.currentCapacity/a.maxCapacity)).slice(0, 5)"
                :key="c.id"
                class="cr-item"
                @click="quickNav(`/courses/${c.id}`)"
              >
                <div class="cr-rank" :class="{ top: idx < 3 }">{{ idx + 1 }}</div>
                <div class="cr-info">
                  <div class="cr-name">{{ c.name }}</div>
                  <div class="cr-meta">
                    <el-tag size="small" :type="statusColorMap[c.status] === '#67c23a' ? 'success' : statusColorMap[c.status] === '#e6a23c' ? 'warning' : 'info'">
                      {{ c.status }}
                    </el-tag>
                    <span>{{ c.classDate }}</span>
                  </div>
                </div>
                <div class="cr-num">
                  <span class="cn-cur">{{ c.currentCapacity }}</span>
                  <span class="cn-sep">/</span>
                  <span class="cn-max">{{ c.maxCapacity }}</span>
                </div>
                <div class="cr-rate">
                  {{ Math.round((c.currentCapacity / c.maxCapacity) * 100) }}%
                </div>
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header">
              <h3>今日课程状态</h3>
            </div>
            <div class="today-status">
              <div v-for="(label, status) in { 未开始: '未开始', 进行中: '进行中', 已完成: '已完成', 已取消: '已取消' }" :key="status" class="ts-item">
                <div class="ts-box" :style="{ borderColor: statusColorMap[status] }">
                  <div class="ts-num" :style="{ color: statusColorMap[status] }">
                    {{ store.todayGroupCourses.filter(c => c.status === status).length + store.todayClasses.filter(c => c.status === status).length }}
                  </div>
                  <div class="ts-label">{{ label }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-top {
  margin-bottom: 4px;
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

.stat-tabs :deep(.el-tabs__header) {
  background: #fff;
  margin: 0;
  padding: 0 16px;
  border-radius: 10px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}

.big-stat-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.big-stat {
  background: #fff;
  border-radius: 12px;
  padding: 22px;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  border: 1px solid transparent;
}

.big-stat:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.08);
  border-color: #ff6b00;
}

.bs-label {
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 8px;
}

.bs-value {
  font-size: 32px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 10px;
}

.bs-value.price {
  color: #ff6b00;
}

.bs-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  border-top: 1px solid #f3f4f6;
  font-size: 12px;
  color: #6b7280;
}

.panel-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.panel {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}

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
  height: 220px;
}

.chart-y {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 4px 0 28px;
  width: 60px;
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
  gap: 10px;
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
  padding-bottom: 4px;
}

.bar {
  width: 40%;
  border-radius: 4px 4px 0 0;
  min-height: 2px;
  position: relative;
  transition: height 0.3s ease;
  display: flex;
  justify-content: center;
}

.bar-label {
  position: absolute;
  top: -16px;
  font-size: 10px;
  color: #374151;
  font-weight: 600;
  white-space: nowrap;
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

.dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 4px;
  vertical-align: middle;
}

.dot-orange { background: #ff6b00; }
.dot-blue { background: #3b82f6; }

.rev-col {
  position: relative;
}

.rev-bar-wrap {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 4px;
}

.rev-bar {
  width: 60%;
  background: linear-gradient(180deg, #a78bfa, #8b5cf6);
  border-radius: 6px 6px 0 0;
  min-height: 2px;
  position: relative;
  display: flex;
  justify-content: center;
  transition: height 0.3s ease;
}

.ranking-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rank-num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  flex-shrink: 0;
}

.rank-num.top {
  background: linear-gradient(135deg, #ff8c3a, #ff6b00);
  color: #fff;
}

.rank-name {
  width: 80px;
  font-weight: 500;
  color: #1f2937;
  flex-shrink: 0;
}

.rank-bar-wrap {
  flex: 1;
  height: 10px;
  background: #f3f4f6;
  border-radius: 5px;
  overflow: hidden;
}

.rank-bar {
  height: 100%;
  border-radius: 5px;
  transition: width 0.5s ease;
}

.rank-val {
  width: 60px;
  text-align: right;
  font-weight: 600;
  color: #ff6b00;
  flex-shrink: 0;
}

.status-dist {
  display: flex;
  align-items: center;
  gap: 30px;
}

.dist-ring { flex-shrink: 0; }

.ring {
  width: 160px;
  height: 160px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ring-center {
  width: 110px;
  height: 110px;
  border-radius: 50%;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.rc-num {
  font-size: 32px;
  font-weight: 700;
  color: #ff6b00;
}

.rc-label {
  font-size: 12px;
  color: #6b7280;
}

.dist-legend {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.li-name {
  flex: 1;
  color: #374151;
}

.li-count {
  font-weight: 600;
  color: #1f2937;
}

.coach-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.price {
  color: #ff6b00;
  font-weight: 600;
}

.cat-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.cat-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cat-left {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 110px;
  flex-shrink: 0;
}

.cat-dot {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.cat-name {
  font-weight: 500;
  color: #374151;
}

.cat-bar-wrap {
  flex: 1;
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
}

.cat-bar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s ease;
}

.cat-count {
  width: 110px;
  text-align: right;
  font-weight: 600;
  color: #1f2937;
  font-size: 14px;
}

.cat-rate {
  font-size: 12px;
  color: #9ca3af;
  font-weight: 400;
  margin-left: 4px;
}

.cost-box {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.cost-total {
  padding: 20px;
  background: linear-gradient(135deg, #fff7ed, #ffedd5);
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ct-label {
  font-size: 13px;
  color: #9a3412;
}

.ct-value {
  font-size: 30px;
  font-weight: 700;
}

.cost-by-type {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cost-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  background: #fafafa;
  border-radius: 8px;
}

.ci-left {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #374151;
}

.ci-value {
  font-size: 14px;
}

.equip-rank {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.er-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 10px;
  transition: background 0.2s ease;
  cursor: pointer;
}

.er-item:hover {
  background: #fff7ed;
}

.er-rank {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: #6b7280;
  flex-shrink: 0;
}

.er-rank.top {
  background: linear-gradient(135deg, #ff8c3a, #ff6b00);
  color: #fff;
}

.er-info {
  width: 220px;
  flex-shrink: 0;
}

.er-name {
  font-weight: 600;
  color: #1f2937;
  font-size: 14px;
}

.er-brand {
  font-size: 12px;
  color: #9ca3af;
  font-weight: 400;
}

.er-loc {
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
}

.er-bar-wrap {
  flex: 1;
  height: 6px;
  background: #f3f4f6;
  border-radius: 3px;
  overflow: hidden;
}

.er-bar {
  height: 100%;
  background: linear-gradient(90deg, #ff8c3a, #ff6b00);
  border-radius: 3px;
  transition: width 0.5s ease;
}

.er-count {
  width: 100px;
  text-align: right;
  font-weight: 600;
  color: #ff6b00;
  flex-shrink: 0;
}

.enroll-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ec-bar-wrap {
  flex: 1;
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
}

.ec-bar {
  height: 100%;
  background: linear-gradient(90deg, #ff8c3a, #ff6b00);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.ec-bar.full {
  background: linear-gradient(90deg, #f87171, #ef4444);
}

.ec-text {
  width: 50px;
  text-align: right;
  font-weight: 600;
  color: #ff6b00;
  font-size: 13px;
}

.ec-text.full {
  color: #ef4444;
}

.course-rank {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.cr-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.cr-item:hover {
  background: #fff7ed;
}

.cr-rank {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: #6b7280;
  font-size: 12px;
  flex-shrink: 0;
}

.cr-rank.top {
  background: linear-gradient(135deg, #ff8c3a, #ff6b00);
  color: #fff;
}

.cr-info {
  flex: 1;
  min-width: 0;
}

.cr-name {
  font-weight: 600;
  color: #1f2937;
  font-size: 14px;
}

.cr-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #9ca3af;
  margin-top: 2px;
}

.cr-num {
  display: flex;
  align-items: baseline;
  gap: 1px;
  flex-shrink: 0;
}

.cn-cur {
  font-size: 16px;
  font-weight: 700;
  color: #ff6b00;
}

.cn-sep {
  color: #9ca3af;
  margin: 0 1px;
}

.cn-max {
  font-size: 12px;
  color: #6b7280;
}

.cr-rate {
  width: 50px;
  text-align: right;
  font-weight: 700;
  color: #ff6b00;
  flex-shrink: 0;
}

.today-status {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.ts-item {
  display: flex;
}

.ts-box {
  flex: 1;
  padding: 16px;
  border-radius: 10px;
  border: 2px solid;
  text-align: center;
}

.ts-num {
  font-size: 28px;
  font-weight: 700;
}

.ts-label {
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
}

@media (max-width: 1200px) {
  .big-stat-row { grid-template-columns: repeat(2, 1fr); }
  .panel-row { grid-template-columns: 1fr; }
  .today-status { grid-template-columns: repeat(2, 1fr); }
}
</style>
