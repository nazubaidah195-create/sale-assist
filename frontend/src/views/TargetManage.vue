<template>
  <div class="animate-fade-in flex-col gap-6 h-full">
    <header class="flex justify-between items-center">
      <div>
        <h2>目标管理 (Target Management)</h2>
        <p class="text-muted">设定与调整月度经营目标定额</p>
      </div>
      <button class="btn btn-primary" @click="openModal()">+ 添加定额</button>
    </header>
    
    <div class="glass-panel" style="padding: 1.5rem">
      <div class="filter-bar flex gap-4 items-center mb-6">
        <div class="input-group" style="margin: 0; width: 200px">
          <label>月份</label>
          <input type="month" v-model="selectedMonth" class="input-field" @change="fetchTargets" />
        </div>
      </div>
      
      <div v-if="loading">加载中...</div>
      <div class="table-wrapper" v-else>
        <table>
          <thead>
            <tr>
              <th>渠道名称</th>
              <th>目标金额 (元)</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="target in targets" :key="target.target_id">
              <td>{{ target.channel_name }}</td>
              <td>{{ target.target_amount.toLocaleString() }}</td>
              <td>
                <button class="btn btn-outline" style="padding: 0.25rem 0.75rem; margin-right: 0.5rem" @click="openModal(target)">编辑</button>
                <button class="btn btn-outline" style="padding: 0.25rem 0.75rem; color: var(--color-danger); border-color: var(--color-danger)" @click="deleteTarget(target.target_id)">删除</button>
              </td>
            </tr>
            <tr v-if="targets.length === 0">
              <td colspan="3" style="text-align: center; padding: 2rem">暂无目标数据</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" v-if="showModal">
      <div class="modal-content glass-panel">
        <h3 class="mb-4">{{ editingTarget ? '编辑定额' : '添加定额' }}</h3>
        <form @submit.prevent="submitTarget" class="flex-col gap-4">
          <div class="input-group">
            <label>月份</label>
            <input type="month" v-model="form.month" class="input-field" required :disabled="editingTarget !== null" />
          </div>
          <div class="input-group" v-if="!editingTarget">
            <label>渠道</label>
            <select v-model="form.channel_id" class="input-field" required>
              <optgroup v-for="group in tree" :key="group.group_id" :label="group.group_name">
                <option v-for="ch in group.channels" :key="ch.channel_id" :value="ch.channel_id">{{ ch.channel_name }}</option>
              </optgroup>
            </select>
          </div>
          <div class="input-group" v-else>
            <label>渠道</label>
            <input type="text" class="input-field" :value="editingTarget.channel_name" disabled />
          </div>
          <div class="input-group">
            <label>目标金额 (元)</label>
            <input type="number" step="0.01" v-model="form.amount" class="input-field" required />
          </div>
          <div class="flex justify-end gap-4 mt-4">
            <button type="button" class="btn btn-outline" @click="showModal = false">取消</button>
            <button type="submit" class="btn btn-primary">保存</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import api from '../api';

const selectedMonth = ref(new Date().toISOString().slice(0, 7));
const targets = ref([]);
const tree = ref([]);
const loading = ref(false);

const fetchTargets = async () => {
  loading.value = true;
  try {
    const { data } = await api.get('/targets', { params: { month: selectedMonth.value } });
    targets.value = data;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const fetchTree = async () => {
  try {
    const { data } = await api.get('/channels/tree');
    tree.value = data;
  } catch (err) {
    console.error(err);
  }
};

// Modal logic
const showModal = ref(false);
const editingTarget = ref(null);
const form = reactive({ month: '', channel_id: '', amount: '' });

const openModal = (target = null) => {
  editingTarget.value = target;
  if (target) {
    form.month = target.month;
    form.channel_id = target.channel_id;
    form.amount = target.target_amount;
  } else {
    form.month = selectedMonth.value;
    form.channel_id = '';
    form.amount = '';
  }
  showModal.value = true;
};

const submitTarget = async () => {
  try {
    await api.post('/targets', {
      month: form.month,
      channel_id: form.channel_id,
      amount: form.amount
    });
    showModal.value = false;
    fetchTargets();
  } catch (err) {
    alert(err.response?.data?.error || '操作失败');
  }
};

const deleteTarget = async (id) => {
  if (!confirm('确定要删除该定额吗？')) return;
  try {
    await api.delete(`/targets/${id}`);
    fetchTargets();
  } catch (err) {
    alert(err.response?.data?.error || '删除失败');
  }
};

onMounted(() => {
  fetchTree();
  fetchTargets();
});
</script>

<style scoped>
.mb-6 { margin-bottom: 1.5rem; }
.mb-4 { margin-bottom: 1rem; }
.mt-4 { margin-top: 1rem; }

.modal-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(4px);
}
.modal-content { padding: 2rem; width: 100%; max-width: 400px; background: var(--color-bg); }
.text-muted { color: var(--color-text-muted); }
</style>
