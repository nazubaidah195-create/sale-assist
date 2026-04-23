<template>
  <div class="animate-fade-in flex-col gap-6 h-full">
    <header>
      <h2>数据填报 (Data Entry)</h2>
      <p class="text-muted">录入日度销售及漏斗转化量度</p>
    </header>
    
    <div class="glass-panel" style="padding: 2rem; max-width: 600px">
      <form @submit.prevent="submitRecord" class="flex-col gap-4">
        <div class="input-group">
          <label>归属日期</label>
          <input type="date" v-model="form.date" class="input-field" required />
        </div>
        
        <div class="input-group">
          <label>明细渠道</label>
          <select v-model="form.channel_id" class="input-field" @change="handleChannelChange" required>
            <option value="">请选择渠道</option>
            <optgroup v-for="group in tree" :key="group.group_id" :label="group.group_name">
              <option v-for="ch in group.channels" :key="ch.channel_id" :value="ch.channel_id">
                {{ ch.channel_name }}
              </option>
            </optgroup>
          </select>
        </div>
        
        <div class="flex gap-4">
          <div class="input-group" style="flex: 1">
            <label>销售额 (元)</label>
            <input type="number" step="0.01" v-model.number="form.sales" class="input-field" required />
          </div>
          
          <div class="input-group" style="flex: 1">
            <label>退款额 (元)</label>
            <input type="number" step="0.01" v-model.number="form.refund" class="input-field" required />
          </div>
        </div>

        <hr v-if="funnelSteps.length" class="divider" />

        <div v-if="funnelSteps.length">
          <h3 style="margin-bottom: 1rem">漏斗转化量度</h3>
          <div class="input-group" v-for="step in funnelSteps" :key="step.step_name">
            <label>{{ step.step_name }} ({{ step.unit }})</label>
            <input type="number" v-model.number="form.funnel_data[step.step_name]" class="input-field" required />
          </div>
        </div>

        <div class="input-group" style="margin-top: 1rem">
          <label>业务批注 (选填)</label>
          <textarea v-model="form.remark" class="input-field" rows="3" placeholder="如有异常波动请填写批注..."></textarea>
        </div>
        
        <div class="flex justify-end gap-4 mt-4">
          <button type="submit" class="btn btn-primary" :disabled="loading">
            {{ loading ? '提交中...' : '提交数据' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import api from '../api';

const tree = ref([]);
const loading = ref(false);

const form = reactive({
  date: new Date().toISOString().slice(0, 10),
  channel_id: '',
  sales: null,
  refund: null,
  funnel_data: {},
  remark: ''
});

const funnelSteps = ref([]);

const fetchTree = async () => {
  try {
    const { data } = await api.get('/channels/tree');
    tree.value = data;
  } catch (err) {
    console.error('Failed to load channels', err);
  }
};

const handleChannelChange = () => {
  form.funnel_data = {};
  funnelSteps.value = [];
  
  if (!form.channel_id) return;

  for (const group of tree.value) {
    const channel = group.channels.find(c => c.channel_id === form.channel_id);
    if (channel) {
      funnelSteps.value = Array.isArray(group.funnel_config) ? group.funnel_config : [];
      
      // Initialize model for funnel data
      funnelSteps.value.forEach(step => {
        form.funnel_data[step.step_name] = null;
      });
      break;
    }
  }
};

const submitRecord = async () => {
  loading.value = true;
  try {
    await api.post('/records', form);
    alert('提交成功！');
    // Reset form but keep date and channel
    form.sales = null;
    form.refund = null;
    form.remark = '';
    funnelSteps.value.forEach(step => {
      form.funnel_data[step.step_name] = null;
    });
  } catch (err) {
    alert(err.response?.data?.error || '提交失败');
  } finally {
    loading.value = false;
  }
};

onMounted(fetchTree);
</script>

<style scoped>
.divider {
  border: 0;
  height: 1px;
  background: var(--color-border);
  margin: 1rem 0;
}
.text-muted {
  color: var(--color-text-muted);
}
.mt-4 { margin-top: 1rem; }
</style>
