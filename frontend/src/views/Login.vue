<template>
  <div class="login-container flex items-center justify-center">
    <div class="glass-panel login-box animate-fade-in">
      <div class="text-center">
        <h2>欢迎登录 SaleAssist</h2>
        <p class="subtitle">全渠道销售与漏斗转化分析系统</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="input-group">
          <label for="phone">手机号码</label>
          <input type="text" id="phone" v-model="form.phone" class="input-field" placeholder="请输入手机号码" required />
        </div>
        <div class="input-group">
          <label for="password">密码</label>
          <input type="password" id="password" v-model="form.password" class="input-field" placeholder="请输入密码" required />
        </div>
        
        <div class="error-msg" v-if="errorMsg">{{ errorMsg }}</div>
        
        <button type="submit" class="btn btn-primary login-btn" :disabled="loading">
          {{ loading ? '登录中...' : '登录系统' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();

const form = reactive({
  phone: '',
  password: ''
});

const loading = ref(false);
const errorMsg = ref('');

const handleLogin = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    await authStore.login(form.phone, form.password);
    router.push('/');
  } catch (err) {
    errorMsg.value = err.response?.data?.error || '登录失败，请检查网络或凭证';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-container {
  width: 100vw;
  height: 100vh;
  background: var(--color-bg);
}

.login-box {
  width: 100%;
  max-width: 400px;
  padding: 3rem 2rem;
}

.text-center {
  text-align: center;
  margin-bottom: 2rem;
}

.subtitle {
  color: var(--color-text-muted);
  font-size: 0.875rem;
  margin-top: 0.5rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.login-btn {
  margin-top: 1rem;
  width: 100%;
}

.error-msg {
  color: var(--color-danger);
  font-size: 0.875rem;
  text-align: center;
}
</style>
