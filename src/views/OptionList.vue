<template>
  <div class="option-list" ref="containerRef">
    <el-card>
      <template #header>
        <div class="card-header">
          <div class="title-section">
            <span class="page-title">期权列表</span>
            <!-- 统计信息移动到标题后方 -->
            <div v-if="lastUpdateTime" class="stats-info">
              <el-text type="info" size="small">
                总数：{{ data.length }} | 筛选：{{ filteredData.length }} | 更新：{{ formatUpdateTime(lastUpdateTime) }}
              </el-text>
            </div>
          </div>
          
          <!-- 右侧操作区域 -->
          <div class="header-actions">
            <!-- 筛选器组 -->
            <div class="filters-group">              
              <el-select
                v-model="localFilters.underlying"
                placeholder="标的代码"
                size="default"
                style="width: 140px;"
                @change="updateFilters"
              >
                <el-option label="全部标的" value="" />
                <el-option
                  v-for="underlying in uniqueUnderlyings"
                  :key="underlying.code"
                  :label="`${underlying.code}`"
                  :value="underlying.code"
                />
              </el-select>

              <el-select
                v-model="localFilters.optionType"
                placeholder="期权类型"
                size="default"
                style="width: 120px;"
                @change="updateFilters"
              >
                <el-option label="全部类型" value="all" />
                <el-option label="认购期权" value="call" />
                <el-option label="认沽期权" value="put" />
              </el-select>

              <el-select
                v-model="localFilters.expiryMonth"
                placeholder="到期月份"
                size="default"
                style="width: 120px;"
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

              <el-button size="default" @click="resetFilters">重置</el-button>
            </div>
            
            <!-- 刷新按钮 -->
            <el-button type="primary" size="default" @click="loadData" :loading="loading" icon="Refresh">
              刷新数据
            </el-button>
          </div>
        </div>
      </template>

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
          v-else-if="sortedData.length > 0"
          :data="sortedData"
          style="width: 100%"
          :height="tableHeight"
          size="default"
          stripe
          @sort-change="handleSortChange"
          ref="tableRef"
        >
          <!-- 合约信息 -->
          <el-table-column prop="f12" label="合约代码" min-width="100" sortable="custom">
            <template #default="{ row }">
              <el-text class="code-text">{{ row.f12 }}</el-text>
            </template>
          </el-table-column>
          
          <el-table-column prop="f14" label="合约名称" min-width="160" sortable="custom" show-overflow-tooltip>
            <template #default="{ row }">
              <el-text>{{ row.f14 }}</el-text>
            </template>
          </el-table-column>
          
          <!-- 价格信息 -->
          <el-table-column prop="f2" label="最新价" min-width="90" align="right" sortable="custom">
            <template #default="{ row }">
              <el-text :class="getPriceChangeClass(row.f3)" class="price-text">
                {{ formatNumber(row.f2, 0) }}
              </el-text>
            </template>
          </el-table-column>
          
          <el-table-column prop="f3" label="涨跌幅" min-width="90" align="right" sortable="custom">
            <template #default="{ row }">
              <el-text :class="getPriceChangeClass(row.f3)" class="change-text">
                {{ formatPriceChange(row.f3 / 100) }}
              </el-text>
            </template>
          </el-table-column>
          
          <el-table-column prop="f161" label="行权价" min-width="90" align="right" sortable="custom">
            <template #default="{ row }">
              <el-text class="strike-text">{{ formatNumber(row.f161 / 1000, 3) }}</el-text>
            </template>
          </el-table-column>
          
          <!-- 期权特有指标 -->
          <el-table-column prop="f249" label="隐含波动率" min-width="120" align="right" sortable="custom">
            <template #default="{ row }">
              <el-text class="volatility-text">{{ formatPercent(row.f249 / 100, 2) }}</el-text>
            </template>
          </el-table-column>
          
          <el-table-column prop="f250" label="折溢价率" min-width="100" align="right" sortable="custom">
            <template #default="{ row }">
              <el-text :class="getPriceChangeClass(row.f250)" class="premium-text">
                {{ formatPriceChange(row.f250 / 100) }}
              </el-text>
            </template>
          </el-table-column>
          
          <el-table-column prop="f298" label="时间价值" min-width="100" align="right" sortable="custom">
            <template #default="{ row }">
              <el-text>{{ formatNumber(row.f298, 0) }}</el-text>
            </template>
          </el-table-column>
          
          <el-table-column prop="f299" label="内在价值" min-width="100" align="right" sortable="custom">
            <template #default="{ row }">
              <el-text>{{ formatNumber(row.f299, 0) }}</el-text>
            </template>
          </el-table-column>
          
          <el-table-column prop="f300" label="理论价格" min-width="100" align="right" sortable="custom">
            <template #default="{ row }">
              <el-text>{{ formatNumber(row.f300, 0) }}</el-text>
            </template>
          </el-table-column>
          
          <!-- 希腊字母 -->
          <el-table-column prop="f325" label="Delta" min-width="90" align="right" sortable="custom">
            <template #default="{ row }">
              <el-text class="greek-text">{{ formatNumber(row.f325 / 10000, 4) }}</el-text>
            </template>
          </el-table-column>
          
          <el-table-column prop="f326" label="Gamma" min-width="90" align="right" sortable="custom">
            <template #default="{ row }">
              <el-text class="greek-text">{{ formatNumber(row.f326 / 10000, 4) }}</el-text>
            </template>
          </el-table-column>
          
          <el-table-column prop="f303" label="杠杆比率" min-width="100" align="right" sortable="custom">
            <template #default="{ row }">
              <el-text>{{ formatNumber(row.f303 / 100, 2) }}</el-text>
            </template>
          </el-table-column>
          
          <!-- 标的信息 -->
          <el-table-column prop="f334" label="标的价格" min-width="100" align="right" sortable="custom">
            <template #default="{ row }">
              <el-text :class="getPriceChangeClass(row.f335)">
                {{ formatNumber(row.f334 / 1000, 3) }}
              </el-text>
            </template>
          </el-table-column>
          
          <el-table-column prop="f335" label="标的涨跌幅" min-width="120" align="right" sortable="custom">
            <template #default="{ row }">
              <el-text :class="getPriceChangeClass(row.f335)">
                {{ formatPriceChange(row.f335 / 100) }}
              </el-text>
            </template>
          </el-table-column>
          
          <el-table-column prop="f301" label="到期时间" min-width="100" sortable="custom">
            <template #default="{ row }">
              <el-text class="expire-text">{{ formatExpireDate(row.f301) }}</el-text>
            </template>
          </el-table-column>
        </el-table>

        <div v-else-if="!loading" class="no-data">
          <el-empty description="暂无数据" />
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, nextTick, onUnmounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useOptionStore } from '@/stores'
import { formatNumber, formatPercent, formatPriceChange, getPriceChangeClass } from '@/utils/formatters'
import type { FilterOptions, SortConfig } from '@/types/option'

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

// DOM引用
const containerRef = ref<HTMLElement>()
const tableRef = ref()

// 本地过滤器状态
const localFilters = ref<FilterOptions>({
  optionType: 'all',
  underlying: '',
  expiryMonth: ''
})

// 排序状态
const sortConfig = ref<SortConfig>({
  key: null,
  direction: null
})

// 容器高度状态
const containerHeight = ref(0)

// 动态计算表格高度
const tableHeight = computed(() => {
  // 计算精确的表格高度
  const headerHeight = 70  // 卡片头部高度
  const alertHeight = error.value ? 60 : 0  // 错误提示高度
  const padding = 40  // 卡片内边距
  const cardBorder = 2  // 卡片边框
  
  // 使用实际容器高度减去各部分高度
  const calculatedHeight = containerHeight.value - headerHeight - alertHeight - padding - cardBorder
  
  // 最小高度限制
  return Math.max(calculatedHeight, 400)
})

// 排序后的数据（不再分页，显示所有数据）
const sortedData = computed(() => {
  if (!sortConfig.value.key || !sortConfig.value.direction) {
    return filteredData.value
  }
  
  const { key, direction } = sortConfig.value
  return [...filteredData.value].sort((a, b) => {
    let aVal = a[key]
    let bVal = b[key]
    
    // 处理数字类型的排序
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return direction === 'asc' ? aVal - bVal : bVal - aVal
    }
    
    // 处理字符串类型的排序
    const aStr = String(aVal).toLowerCase()
    const bStr = String(bVal).toLowerCase()
    
    if (direction === 'asc') {
      return aStr.localeCompare(bStr)
    } else {
      return bStr.localeCompare(aStr)
    }
  })
})

// 更新容器高度
const updateContainerHeight = () => {
  if (containerRef.value) {
    containerHeight.value = window.innerHeight - 32 // 32px为页面padding
  }
}

// 格式化更新时间
const formatUpdateTime = (time: string) => {
  if (!time) return ''
  // 简化时间显示，只显示时分秒
  const date = new Date(time)
  return date.toLocaleTimeString('zh-CN', { 
    hour12: false,
    hour: '2-digit', 
    minute: '2-digit',
    second: '2-digit'
  })
}

// 格式化到期时间
const formatExpireDate = (date: string | number) => {
  if (!date) return '-'
  const dateStr = String(date)
  if (dateStr.length === 8) {
    // YYYYMMDD 格式
    return `${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}-${dateStr.slice(6, 8)}`
  }
  return dateStr
}

// 处理表格排序
const handleSortChange = ({ column, prop, order }: any) => {
  if (order === null) {
    // 取消排序
    sortConfig.value = { key: null, direction: null }
  } else {
    sortConfig.value = {
      key: prop as keyof typeof data.value[0],
      direction: order === 'ascending' ? 'asc' : 'desc'
    }
  }
}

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

// 窗口大小改变事件处理
const handleResize = () => {
  updateContainerHeight()
}

// 组件挂载
onMounted(async () => {
  // 初始化容器高度
  await nextTick()
  updateContainerHeight()
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
  
  // 加载数据
  loadData()
})

// 组件卸载
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style lang="scss" scoped>
.option-list {
  height: calc(100vh - 60px - 40px);
  box-sizing: border-box;
  
  .el-card {
    height: 100%;
    
    :deep(.el-card__body) {
      height: calc(100% - 70px);
      padding: 0;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
    }
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .title-section {
      display: flex;
      align-items: center;
      gap: 16px;
      
      .page-title {
        font-size: 18px;
        font-weight: 600;
        color: #303133;
      }
      
      .stats-info {
        .el-text {
          background-color: #f0f9ff;
          padding: 4px 8px;
          border-radius: 4px;
          border: 1px solid #e1f5fe;
          font-size: 12px;
          white-space: nowrap;
        }
      }
    }
    
    .header-actions {
      display: flex;
      align-items: center;
      gap: 16px;
      
      .filters-group {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 0;
        // background-color: #f5f7fa;
        // border-radius: 6px;
        // border: 1px solid #e4e7ed;
      }
    }
  }

  .table-section {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
    
    .el-table {
      flex: 1;
      
      :deep(.el-table__header-wrapper) {
        .el-table__header {
          th {
            background-color: #fafafa;
            font-weight: 600;
            font-size: 14px;
            color: #303133;
            
            .cell {
              padding: 8px 12px;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              
              // 确保排序图标和文本在一行
              .caret-wrapper {
                // display: inline-block;
                // vertical-align: middle;
                margin-left: 4px;
                // height: 24px;
                width: 24px;
                
                .sort-caret {
                  &.ascending,
                  &.descending {
                    border-left: 5px solid transparent;
                    border-right: 5px solid transparent;
                  }
                }
              }
            }
          }
        }
      }
      
      :deep(.el-table__body-wrapper) {
        .el-table__body {
          td {
            padding: 8px 0;
            font-size: 13px;
            
            .cell {
              padding: 0 12px;
              line-height: 1.4;
            }
          }
        }
      }
    }
  }

  .loading-container {
    flex: 1;
    position: relative;
    min-height: 400px;
  }

  .no-data {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 400px;
  }
  
  // 字段样式
  .code-text {
    font-family: 'Consolas', 'Monaco', monospace;
    font-weight: 600;
    color: #409eff;
  }
  
  .price-text {
    font-weight: 600;
    font-size: 14px;
  }
  
  .change-text {
    font-weight: 600;
    font-size: 13px;
  }
  
  .strike-text {
    font-weight: 500;
    color: #606266;
  }
  
  .volatility-text {
    color: #e6a23c;
    font-weight: 500;
  }
  
  .premium-text {
    font-weight: 500;
  }
  
  .greek-text {
    font-size: 12px;
    color: #909399;
    font-family: 'Consolas', 'Monaco', monospace;
  }
  
  .underlying-code {
    font-family: 'Consolas', 'Monaco', monospace;
    color: #67c23a;
    font-weight: 500;
  }
  
  .expire-text {
    font-size: 12px;
    color: #909399;
  }
  
  // 涨跌颜色
  :deep(.rise) {
    color: #f56565 !important;
  }
  
  :deep(.fall) {
    color: #48bb78 !important;
  }
}

// 响应式设计
@media (max-width: 1400px) {
  .option-list {
    .card-header {
      .title-section {
        .stats-info {
          .el-text {
            font-size: 11px;
          }
        }
      }
      
      .header-actions {
        .filters-group {
          .el-select {
            min-width: 100px;
          }
        }
      }
    }
  }
}
</style> 