<template>
  <div class="animate-fade-in flex-col gap-6 h-full">
    <header>
      <h2>经营大盘 (Dashboard)</h2>
      <p style="color: var(--color-text-muted)">全渠道核心指标与转化概览</p>
    </header>

    <div class="glass-panel" style="padding: 2rem;">
      <div class="filter-bar mb-6">
        <div class="input-group" style="width: 200px">
          <label>统计月份</label>
          <input type="month" v-model="selectedMonth" class="input-field" @change="fetchData" />
        </div>
      </div>
      
      <div v-if="loading">加载中...</div>
      <div v-else-if="!summary" style="text-align:center">暂无数据</div>
      
      <div v-else class="dashboard-grid">
        <!-- 环形进度示踪器 -->
        <div class="card progress-card flex-col items-center justify-center">
          <h3>总体累计达成</h3>
          <div class="progress-circle">
            <span class="progress-text">{{ summary.progress.toFixed(1) }}%</span>
          </div>
          <div class="stats-row flex justify-between w-full mt-4">
            <div>
              <div class="stat-label">累计销售</div>
              <div class="stat-value">¥{{ summary.totalSales.toLocaleString() }}</div>
            </div>
            <div style="text-align: right">
              <div class="stat-label">目标定额</div>
              <div class="stat-value">¥{{ summary.totalTarget.toLocaleString() }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const selectedMonth = ref(new Date().toISOString().slice(0, 7));
const summary = ref(null);
const loading = ref(false);

const fetchData = async () => {
  loading.value = true;
  try {
    const { data } = await api.get('/dashboard/summary', {
      params: { month: selectedMonth.value }
    });
    summary.value = data;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.mb-6 { margin-bottom: 1.5rem; }
.mt-4 { margin-top: 1rem; }
.w-full { width: 100%; }

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.card {
  background: rgba(0,0,0,0.2);
  border-radius: var(--radius-md);
  padding: 1.5rem;
}

.progress-circle {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  border: 10px solid var(--color-primary);
  border-top-color: var(--color-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 1.5rem 0;
  box-shadow: 0 0 20px rgba(99, 102, 241, 0.3);
}

.progress-text {
  font-size: 1.75rem;
  font-weight: 700;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.stat-label {
  font-size: 0.8rem;
  color: var(--color-text-muted);
}
.stat-value {
  font-size: 1.1rem;
  font-weight: 600;
}
</style>
