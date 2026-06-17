<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  DataAnalysis,
  Calendar,
  Connection,
  Tools,
  Reading,
  TrendCharts,
  Fold,
  Expand,
  Bell,
  User
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const router = useRouter()
const route = useRoute()
const collapse = ref(false)

const menuItems = [
  { path: '/dashboard', name: '数据看板', icon: DataAnalysis },
  { path: '/private-classes', name: '私教排课', icon: Calendar },
  { path: '/courses', name: '课程运营', icon: Reading },
  { path: '/equipment', name: '器械管理', icon: Connection },
  { path: '/maintenance', name: '维护记录', icon: Tools },
  { path: '/statistics', name: '数据统计', icon: TrendCharts },
]

const currentTitle = computed(() => route.meta.title as string || '橙风健身')
const todayStr = computed(() => dayjs().format('YYYY年MM月DD日 dddd'))

function handleMenuClick(path: string) {
  router.push(path)
}
</script>

<template>
  <div class="layout-wrapper">
    <aside class="sidebar" :class="{ collapsed: collapse }">
      <div class="logo">
        <span class="logo-icon">🍊</span>
        <span v-if="!collapse" class="logo-text">橙风健身会所</span>
      </div>
      <nav class="menu">
        <div
          v-for="item in menuItems"
          :key="item.path"
          class="menu-item"
          :class="{ active: route.path.startsWith(item.path) && item.path !== '/' }"
          @click="handleMenuClick(item.path)"
        >
          <el-icon :size="20"><component :is="item.icon" /></el-icon>
          <span v-if="!collapse">{{ item.name }}</span>
        </div>
      </nav>
    </aside>

    <div class="main">
      <header class="header">
        <div class="header-left">
          <div class="collapse-btn" @click="collapse = !collapse">
            <el-icon :size="20"><component :is="collapse ? Expand : Fold" /></el-icon>
          </div>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <span class="today">{{ todayStr }}</span>
          <el-badge :value="3" class="header-badge">
            <el-button circle :icon="Bell" />
          </el-badge>
          <div class="user-info">
            <el-avatar :size="36" :icon="User" />
            <div class="user-detail" v-if="!collapse">
              <div class="user-name">管理员</div>
              <div class="user-role">运营主管</div>
            </div>
          </div>
        </div>
      </header>
      <main class="content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<style scoped>
.layout-wrapper {
  display: flex;
  height: 100vh;
  width: 100vw;
  background: #f0f2f5;
}

.sidebar {
  width: 220px;
  background: linear-gradient(180deg, #ff6b00 0%, #ff8c3a 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  flex-shrink: 0;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.08);
}

.sidebar.collapsed {
  width: 64px;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}

.logo-icon {
  font-size: 28px;
  flex-shrink: 0;
}

.logo-text {
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
}

.menu {
  flex: 1;
  padding: 12px 8px;
  overflow-y: auto;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  margin-bottom: 4px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.15);
}

.menu-item.active {
  background: rgba(255, 255, 255, 0.25);
  font-weight: 600;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}

.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.header {
  height: 60px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.collapse-btn {
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
}

.collapse-btn:hover {
  background: #f5f5f5;
  color: #ff6b00;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.today {
  color: #666;
  font-size: 14px;
}

.header-badge :deep(.el-badge__content) {
  background: #ff6b00;
  border: 1px solid #ff6b00;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.user-info :deep(.el-avatar) {
  background: #ff6b00;
}

.user-detail {
  line-height: 1.2;
}

.user-name {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.user-role {
  font-size: 12px;
  color: #999;
}

.content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
