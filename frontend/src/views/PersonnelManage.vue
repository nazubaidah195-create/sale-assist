<template>
  <div class="animate-fade-in flex-col gap-6">
    <header class="flex justify-between items-center">
      <div>
        <h2>组织人员 (Personnel)</h2>
        <p class="text-muted">管理当前组织的员工账号与权限</p>
      </div>
      <button class="btn btn-primary" @click="openModal()">+ 添加成员</button>
    </header>

    <div class="glass-panel" style="padding: 1.5rem">
      <div v-if="loading">加载中...</div>
      <div class="table-wrapper" v-else>
        <table>
          <thead>
            <tr>
              <th>手机号 (登录账号)</th>
              <th>角色权限</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.user_id">
              <td>{{ user.phone }}</td>
              <td>
                <span class="badge" :class="user.role === 'ADMIN' ? 'badge-primary' : 'badge-secondary'">
                  {{ user.role === 'ADMIN' ? '管理员' : '普通成员' }}
                </span>
              </td>
              <td>
                <button class="btn btn-outline" style="padding: 0.25rem 0.75rem; margin-right: 0.5rem" @click="openModal(user)">编辑</button>
                <button class="btn btn-outline" style="padding: 0.25rem 0.75rem; color: var(--color-danger); border-color: var(--color-danger)" @click="handleDelete(user.user_id)">删除</button>
              </td>
            </tr>
            <tr v-if="users.length === 0">
              <td colspan="3" style="text-align: center">暂无其他人员</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" v-if="showModal">
      <div class="modal-content glass-panel">
        <h3 style="margin-bottom: 1.5rem">{{ editingUser ? '编辑成员' : '添加成员' }}</h3>
        <form @submit.prevent="handleSubmit" class="flex-col gap-4">
          <div class="input-group" v-if="!editingUser">
            <label>手机号</label>
            <input type="text" v-model="form.phone" class="input-field" required />
          </div>
          <div class="input-group">
            <label>{{ editingUser ? '重置密码 (留空不改)' : '初始密码' }}</label>
            <input type="password" v-model="form.password" class="input-field" :required="!editingUser" />
          </div>
          <div class="input-group">
            <label>角色</label>
            <select v-model="form.role" class="input-field" required>
              <option value="MEMBER">普通成员</option>
              <option value="ADMIN">管理员</option>
            </select>
          </div>
          <div class="flex justify-end gap-4" style="margin-top: 1rem">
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

const users = ref([]);
const loading = ref(false);

const showModal = ref(false);
const editingUser = ref(null);
const form = reactive({ phone: '', password: '', role: 'MEMBER' });

const fetchUsers = async () => {
  loading.value = true;
  try {
    const { data } = await api.get('/users');
    users.value = data;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const openModal = (user = null) => {
  editingUser.value = user;
  if (user) {
    form.phone = user.phone;
    form.role = user.role;
    form.password = '';
  } else {
    form.phone = '';
    form.password = '123456';
    form.role = 'MEMBER';
  }
  showModal.value = true;
};

const handleSubmit = async () => {
  try {
    if (editingUser.value) {
      await api.put(`/users/${editingUser.value.user_id}`, {
        role: form.role,
        password: form.password || undefined
      });
    } else {
      await api.post('/users', form);
    }
    showModal.value = false;
    fetchUsers();
  } catch (err) {
    alert(err.response?.data?.error || '操作失败');
  }
};

const handleDelete = async (id) => {
  if (!confirm('确定要删除该成员吗？')) return;
  try {
    await api.delete(`/users/${id}`);
    fetchUsers();
  } catch (err) {
    alert(err.response?.data?.error || '删除失败');
  }
};

onMounted(fetchUsers);
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}
.modal-content {
  padding: 2rem;
  width: 100%;
  max-width: 400px;
  background: var(--color-bg);
}
.badge {
  padding: 0.25rem 0.75rem;
  border-radius: 99px;
  font-size: 0.8rem;
  font-weight: 600;
}
.badge-primary { background: rgba(99, 102, 241, 0.2); color: #818cf8; }
.badge-secondary { background: rgba(255, 255, 255, 0.1); color: var(--color-text-muted); }
.text-muted { color: var(--color-text-muted); }
</style>
