<template>
  <div class="option-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>期权列表</span>
          <el-button type="primary" @click="loadData" :loading="loading">
            刷新数据
          </el-button>
        </div>
      </template>
      
      <!-- 过滤器区域 -->
      <div class="filters-section">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-select
              v-model="localFilters.optionType"
              placeholder="期权类型"
              @change="updateFilters"
            >
              <el-option label="全部" value="all" />
              <el-option label="认购期权" value="call" />
              <el-option label="认沽期权" value="put" />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-select
              v-model="localFilters.underlying"
              placeholder="标的代码"
              @change="updateFilters"
            >
              <el-option label="全部标的" value="" />
              <el-option
                v-for="underlying in uniqueUnderlyings"
                :key="underlying.code"
                :label="`${underlying.code} - ${underlying.name}`"
                :value="underlying.code"
              />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-select
              v-model="localFilters.expiryMonth"
              placeholder="到期月份"
              @change="updateFilters"
            >
              <el-option label="全部月份" value="" />
              <el-option
                v-for="month in uniqueExpiryMonths"
                :key="month"
                :label="month"
                :value="month"
              />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-button @click="resetFilters">重置过滤</el-button>
          </el-col>
        </el-row>
      </div>

      <!-- 数据表格 -->
      <div class="table-section">
        <el-alert
          v-if="error"
          :title="error"
          type="error"
          show-icon
          :closable="false"
          class="mb-20"
        />

        <div v-if="loading && data.length === 0" class="loading-container">
          <el-loading text="正在加载期权数据，请稍候..." />
        </div>

        <el-table
          v-else-if="filteredData.length > 0"
          :data="filteredData"
          style="width: 100%"
          height="500"
          size="small"
          stripe
        >
          <el-table-column prop="f12" label="合约代码" width="120" />
          <el-table-column prop="f14" label="合约名称" width="180" />
          <el-table-column prop="f161" label="行权价" width="100" align="right">
            <template #default="{ row }">
              {{ formatNumber(row.f161 / 1000, 3) }}
            </template>
          </el-table-column>
          <el-table-column prop="f2" label="最新价" width="100" align="right">
            <template #default="{ row }">
              <span :class="getPriceChangeClass(row.f3)">
                {{ formatNumber(row.f2, 0) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="f3" label="涨跌幅" width="100" align="right">
            <template #default="{ row }">
              <span :class="getPriceChangeClass(row.f3)">
                {{ formatPriceChange(row.f3 / 100) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="f249" label="隐含波动率" width="120" align="right">
            <template #default="{ row }">
              {{ formatPercent(row.f249 / 100, 2) }}
            </template>
          </el-table-column>
          <el-table-column prop="f334" label="标的价格" width="100" align="right">
            <template #default="{ row }">
              {{ formatNumber(row.f334 / 1000, 3) }}
            </template>
          </el-table-column>
        </el-table>

        <div v-else-if="!loading" class="no-data">
          <el-empty description="暂无数据" />
        </div>
      </div>

      <!-- 统计信息 -->
      <div v-if="lastUpdateTime" class="stats-section">
        <el-text type="info" size="small">
          数据总数：{{ data.length }} 条，筛选后：{{ filteredData.length }} 条
          | 最后更新：{{ lastUpdateTime }}
        </el-text>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useOptionStore } from '@/stores'
import { formatNumber, formatPercent, formatPriceChange, getPriceChangeClass } from '@/utils/formatters'
import type { FilterOptions } from '@/types/option'

const optionStore = useOptionStore()
const {
  data,
  loading,
  error,
  lastUpdateTime,
  filteredData,
  uniqueUnderlyings,
  uniqueExpiryMonths
} = storeToRefs(optionStore)

// 本地过滤器状态
const localFilters = ref<FilterOptions>({
  optionType: 'all',
  underlying: '',
  expiryMonth: ''
})

// 加载数据
async function loadData() {
  try {
    await optionStore.fetchOptionData()
  } catch (err) {
    console.error('数据加载失败:', err)
  }
}

// 更新过滤器
function updateFilters() {
  optionStore.updateFilters(localFilters.value)
}

// 重置过滤器
function resetFilters() {
  localFilters.value = {
    optionType: 'all',
    underlying: '',
    expiryMonth: ''
  }
  optionStore.resetFilters()
}

// 组件挂载时加载数据
onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.option-list {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 18px;
    font-weight: 600;
  }

  .filters-section {
    margin-bottom: 20px;
    padding: 20px;
    background-color: #f5f7fa;
    border-radius: 4px;
  }

  .table-section {
    margin-bottom: 20px;
  }

  .loading-container {
    height: 400px;
    position: relative;
  }

  .no-data {
    height: 400px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .stats-section {
    padding: 10px 0;
    border-top: 1px solid #e4e7ed;
    margin-top: 20px;
  }
}
</style> 