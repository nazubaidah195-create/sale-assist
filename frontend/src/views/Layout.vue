<template>
  <div class="layout-wrapper flex">
    <!-- Sidebar -->
    <aside class="sidebar glass-panel flex-col">
      <div class="sidebar-header flex items-center gap-2">
        <div class="logo-box"></div>
        <h2>SaleAssist</h2>
      </div>
      <nav class="sidebar-nav flex-col gap-2">
        <router-link to="/" class="nav-item">驾驶舱 (Dashboard)</router-link>
        <router-link to="/personnel" class="nav-item">组织人员 (Personnel)</router-link>
        <router-link to="/channels" class="nav-item">渠道配置 (Channels)</router-link>
        <router-link to="/targets" class="nav-item">目标管理 (Targets)</router-link>
        <router-link to="/records" class="nav-item">数据填报 (Data Entry)</router-link>
      </nav>
      <div class="sidebar-footer">
        <button class="btn btn-outline" @click="handleLogout" style="width: 100%">退出登录</button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="main-content">
      <router-view></router-view>
    </main>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<style scoped>
.layout-wrapper {
  min-height: 100vh;
}

.sidebar {
  width: 260px;
  border-radius: 0;
  border-top: none;
  border-bottom: none;
  border-left: none;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  margin-bottom: 2rem;
}

.logo-box {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  border-radius: var(--radius-sm);
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.nav-item {
  text-decoration: none;
  color: var(--color-text-muted);
  padding: 0.75rem 1rem;
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  font-weight: 500;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: var(--color-text-main);
}

.nav-item.router-link-exact-active {
  background: rgba(99, 102, 241, 0.15);
  color: var(--color-primary);
  border-left: 3px solid var(--color-primary);
}

.sidebar-footer {
  margin-top: auto;
}

.main-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
  max-height: 100vh;
}
</style>
