<template>
  <div class="animate-fade-in flex-col gap-6">
    <header>
      <h2>数据填报 (Data Entry)</h2>
      <p style="color: var(--color-text-muted)">录入日度销售及漏斗转化量度</p>
    </header>
    
    <div class="glass-panel" style="padding: 2rem; max-width: 600px">
      <form class="flex-col gap-4">
        <div class="input-group">
          <label>归属日期</label>
          <input type="date" class="input-field" required />
        </div>
        <div class="input-group">
          <label>明细渠道</label>
          <select class="input-field" required>
            <option value="">请选择渠道</option>
          </select>
        </div>
        
        <div class="input-group">
          <label>销售额 (元)</label>
          <input type="number" step="0.01" class="input-field" required />
        </div>
        
        <div class="input-group">
          <label>退款额 (元)</label>
          <input type="number" step="0.01" class="input-field" required />
        </div>
        
        <button type="submit" class="btn btn-primary" style="margin-top: 1rem">提交数据</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';
</script>
