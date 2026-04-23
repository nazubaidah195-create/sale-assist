<template>
  <div class="animate-fade-in flex-col gap-6 h-full">
    <header class="flex justify-between items-center">
      <div>
        <h2>渠道配置 (Channel Configuration)</h2>
        <p class="text-muted">管理您的渠道聚合组与明细渠道</p>
      </div>
      <button class="btn btn-primary" @click="openGroupModal()">+ 新建渠道组</button>
    </header>
    
    <div class="flex gap-6" style="flex: 1">
      <div class="glass-panel flex-col" style="flex: 1; padding: 1.5rem">
        <h3 class="mb-4">渠道组列表</h3>
        <div v-if="loading">加载中...</div>
        <ul v-else class="group-list">
          <li v-for="group in tree" :key="group.group_id" class="group-item flex justify-between items-center" :class="{ active: selectedGroup?.group_id === group.group_id }" @click="selectedGroup = group">
            <span>{{ group.group_name }}</span>
            <div class="actions">
              <button class="btn-icon" @click.stop="openGroupModal(group)">✎</button>
              <button class="btn-icon text-danger" @click.stop="deleteGroup(group.group_id)">✕</button>
            </div>
          </li>
        </ul>
      </div>
      <div class="glass-panel flex-col" style="flex: 2; padding: 1.5rem">
        <div v-if="selectedGroup" class="w-full">
          <div class="flex justify-between items-center mb-4">
            <h3>{{ selectedGroup.group_name }} - 下属渠道</h3>
            <button class="btn btn-outline" @click="openChannelModal()">+ 新建渠道</button>
          </div>
          <div class="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>渠道名称</th>
                  <th>业务语境</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="ch in selectedGroup.channels" :key="ch.channel_id">
                  <td>{{ ch.channel_name }}</td>
                  <td>{{ ch.business_context || '-' }}</td>
                  <td>
                    <button class="btn btn-outline" style="padding: 0.25rem 0.75rem; margin-right: 0.5rem" @click="openChannelModal(ch)">编辑</button>
                    <button class="btn btn-outline" style="padding: 0.25rem 0.75rem; color: var(--color-danger); border-color: var(--color-danger)" @click="deleteChannel(ch.channel_id)">删除</button>
                  </td>
                </tr>
                <tr v-if="!selectedGroup.channels.length">
                  <td colspan="3" style="text-align: center">该组暂无渠道</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div v-else class="flex items-center justify-center h-full">
          <p class="text-muted">选择左侧渠道组以查看</p>
        </div>
      </div>
    </div>

    <!-- Group Modal -->
    <div class="modal-overlay" v-if="showGroupModal">
      <div class="modal-content glass-panel">
        <h3 class="mb-4">{{ editingGroup ? '编辑渠道组' : '新建渠道组' }}</h3>
        <form @submit.prevent="submitGroup" class="flex-col gap-4">
          <div class="input-group">
            <label>渠道组名称</label>
            <input type="text" v-model="groupForm.group_name" class="input-field" required />
          </div>
          <div class="input-group">
            <label>漏斗配置 (JSON 格式)</label>
            <textarea v-model="groupForm.funnel_config" class="input-field" rows="6" required></textarea>
            <small class="text-muted">示例: [{"step_name": "展现", "unit": "次", "order": 1}]</small>
          </div>
          <div class="flex justify-end gap-4 mt-4">
            <button type="button" class="btn btn-outline" @click="showGroupModal = false">取消</button>
            <button type="submit" class="btn btn-primary">保存</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Channel Modal -->
    <div class="modal-overlay" v-if="showChannelModal">
      <div class="modal-content glass-panel">
        <h3 class="mb-4">{{ editingChannel ? '编辑渠道' : '新建渠道' }}</h3>
        <form @submit.prevent="submitChannel" class="flex-col gap-4">
          <div class="input-group">
            <label>渠道名称</label>
            <input type="text" v-model="channelForm.channel_name" class="input-field" required />
          </div>
          <div class="input-group">
            <label>业务语境 (选填)</label>
            <textarea v-model="channelForm.business_context" class="input-field" rows="3"></textarea>
          </div>
          <div class="flex justify-end gap-4 mt-4">
            <button type="button" class="btn btn-outline" @click="showChannelModal = false">取消</button>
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

const tree = ref([]);
const loading = ref(false);
const selectedGroup = ref(null);

const fetchTree = async () => {
  loading.value = true;
  try {
    const { data } = await api.get('/channels/tree');
    tree.value = data;
    if (selectedGroup.value) {
      selectedGroup.value = data.find(g => g.group_id === selectedGroup.value.group_id) || null;
    }
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};

// Group logic
const showGroupModal = ref(false);
const editingGroup = ref(null);
const groupForm = reactive({ group_name: '', funnel_config: '' });

const openGroupModal = (group = null) => {
  editingGroup.value = group;
  if (group) {
    groupForm.group_name = group.group_name;
    groupForm.funnel_config = JSON.stringify(group.funnel_config, null, 2);
  } else {
    groupForm.group_name = '';
    groupForm.funnel_config = '[\n  {"step_name": "点击", "unit": "次", "order": 1}\n]';
  }
  showGroupModal.value = true;
};

const submitGroup = async () => {
  try {
    let parsedFunnel;
    try {
      parsedFunnel = JSON.parse(groupForm.funnel_config);
    } catch {
      return alert('漏斗配置 JSON 格式错误');
    }

    if (editingGroup.value) {
      await api.put(`/channels/groups/${editingGroup.value.group_id}`, {
        group_name: groupForm.group_name,
        funnel_config: parsedFunnel
      });
    } else {
      await api.post('/channels/groups', {
        group_name: groupForm.group_name,
        funnel_config: parsedFunnel
      });
    }
    showGroupModal.value = false;
    fetchTree();
  } catch (err) {
    alert(err.response?.data?.error || '操作失败');
  }
};

const deleteGroup = async (id) => {
  if (!confirm('确定要删除该渠道组吗？')) return;
  try {
    await api.delete(`/channels/groups/${id}`);
    if (selectedGroup.value?.group_id === id) selectedGroup.value = null;
    fetchTree();
  } catch (err) {
    alert(err.response?.data?.error || '删除失败');
  }
};

// Channel logic
const showChannelModal = ref(false);
const editingChannel = ref(null);
const channelForm = reactive({ channel_name: '', business_context: '' });

const openChannelModal = (channel = null) => {
  editingChannel.value = channel;
  if (channel) {
    channelForm.channel_name = channel.channel_name;
    channelForm.business_context = channel.business_context || '';
  } else {
    channelForm.channel_name = '';
    channelForm.business_context = '';
  }
  showChannelModal.value = true;
};

const submitChannel = async () => {
  if (!selectedGroup.value) return;
  try {
    if (editingChannel.value) {
      await api.put(`/channels/${editingChannel.value.channel_id}`, {
        channel_name: channelForm.channel_name,
        business_context: channelForm.business_context
      });
    } else {
      await api.post('/channels', {
        group_id: selectedGroup.value.group_id,
        channel_name: channelForm.channel_name,
        business_context: channelForm.business_context
      });
    }
    showChannelModal.value = false;
    fetchTree();
  } catch (err) {
    alert(err.response?.data?.error || '操作失败');
  }
};

const deleteChannel = async (id) => {
  if (!confirm('确定要删除该渠道吗？将执行软删除。')) return;
  try {
    await api.delete(`/channels/${id}`);
    fetchTree();
  } catch (err) {
    alert(err.response?.data?.error || '删除失败');
  }
};

onMounted(fetchTree);
</script>

<style scoped>
.mb-4 { margin-bottom: 1rem; }
.mt-4 { margin-top: 1rem; }
.w-full { width: 100%; }
.group-list { list-style: none; padding: 0; }
.group-item {
  padding: 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.05);
  margin-bottom: 0.5rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}
.group-item:hover { background: rgba(99, 102, 241, 0.1); }
.group-item.active { background: rgba(99, 102, 241, 0.2); border-left: 3px solid var(--color-primary); }
.btn-icon { background: transparent; border: none; color: var(--color-text-muted); cursor: pointer; padding: 0.25rem; font-size: 1rem; }
.btn-icon:hover { color: var(--color-text-main); }
.text-danger:hover { color: var(--color-danger); }

.modal-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(4px);
}
.modal-content { padding: 2rem; width: 100%; max-width: 500px; background: var(--color-bg); }
.text-muted { color: var(--color-text-muted); }
</style>
