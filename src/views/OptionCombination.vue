<template>
  <div class="option-combination">
    <div class="page-header">
      <h1>期权组合分析</h1>
      <p>构建期权组合，分析损益结构，制定投资策略</p>
    </div>

    <div class="combination-container">
      <!-- 左侧：添加期权和组合管理 -->
      <div class="left-panel">
        <!-- 筛选条件 -->
        <el-card class="filter-card">
          <template #header>
            <span>期权筛选</span>
          </template>
          <div class="filter-form">
            <el-form :model="filters" label-width="80px" size="small">
              <el-form-item label="标的代码">
                <el-select v-model="filters.underlying" placeholder="选择标的" clearable>
                  <el-option
                    v-for="underlying in underlyings"
                    :key="underlying.code"
                    :label="`${underlying.code} ${underlying.name}`"
                    :value="underlying.code"
                  />
                </el-select>
              </el-form-item>
              
              <el-form-item label="期权类型">
                <el-select v-model="filters.optionType" placeholder="选择类型">
                  <el-option label="全部" value="all" />
                  <el-option label="认购期权" value="call" />
                  <el-option label="认沽期权" value="put" />
                </el-select>
              </el-form-item>
              
              <el-form-item label="到期月份">
                <el-select v-model="filters.expiryMonth" placeholder="选择月份" clearable>
                  <el-option
                    v-for="month in expiryMonths"
                    :key="month"
                    :label="formatExpiryMonth(month)"
                    :value="month"
                  />
                </el-select>
              </el-form-item>
            </el-form>
          </div>
        </el-card>

        <!-- 期权列表 -->
        <el-card class="option-list-card">
          <template #header>
            <span>期权列表</span>
          </template>
          <div class="option-list">
            <div
              v-for="option in filteredOptions"
              :key="option.f12"
              class="option-item"
              @click="selectOption(option)"
            >
              <div class="option-name">{{ option.f14 }}</div>
              <div class="option-info">
                <span class="strike-price">行权价: {{ formatNumber(option.f161 / 1000, 3) }}</span>
                <span class="current-price">现价: {{ formatNumber(option.f2 / 1000, 0) }}</span>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 添加持仓表单 -->
        <el-card v-if="selectedOption" class="add-position-card">
          <template #header>
            <span>添加持仓</span>
          </template>
          <div class="add-form">
            <div class="selected-option">
              <h4>{{ selectedOption.f14 }}</h4>
              <p>行权价: {{ formatNumber(selectedOption.f161 / 1000, 3) }} | 现价: {{ formatNumber(selectedOption.f2 / 1000, 0) }}</p>
            </div>
            
            <el-form :model="addForm" label-width="80px" size="small">
              <el-form-item label="方向">
                <el-radio-group v-model="addForm.direction">
                  <el-radio label="buy">买入</el-radio>
                  <el-radio label="sell">卖出</el-radio>
                </el-radio-group>
              </el-form-item>
              
              <el-form-item label="数量">
                <el-input-number
                  v-model="addForm.quantity"
                  :min="1"
                  :max="100"
                  controls-position="right"
                />
              </el-form-item>
              
              <el-form-item label="权利金">
                <el-input-number
                  v-model="addForm.premium"
                  :precision="3"
                  :step="0.001"
                  :min="0"
                  controls-position="right"
                />
              </el-form-item>
              
              <el-form-item>
                <el-button type="primary" @click="addPosition">添加到组合</el-button>
                <el-button @click="cancelSelection">取消</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-card>

        <!-- 当前组合 -->
        <el-card class="positions-card">
          <template #header>
            <div class="positions-header">
              <span>当前组合 ({{ positions.length }})</span>
              <el-button v-if="positions.length > 0" type="danger" size="small" @click="clearPositions">
                清空组合
              </el-button>
            </div>
          </template>
          <div v-if="positions.length === 0" class="empty-positions">
            <el-empty description="暂无持仓，请添加期权合约" />
          </div>
          <div v-else class="positions-list">
            <div
              v-for="(position, index) in positions"
              :key="position.id"
              class="position-item"
            >
              <div class="position-info">
                <div class="position-name">{{ position.option.f14 }}</div>
                <div class="position-details">
                  <span :class="position.quantity > 0 ? 'buy' : 'sell'">
                    {{ position.quantity > 0 ? '买入' : '卖出' }} {{ Math.abs(position.quantity) }}手
                  </span>
                  <span class="premium">权利金: {{ formatNumber(position.premium, 3) }}</span>
                </div>
              </div>
              <el-button
                type="danger"
                size="small"
                text
                @click="removePosition(index)"
              >
                删除
              </el-button>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 右侧：损益图表和分析 -->
      <div class="right-panel">
        <!-- 损益图表 -->
        <el-card class="chart-card">
          <template #header>
            <span>损益分析图</span>
          </template>
          <div class="chart-container">
            <div ref="chartRef" class="chart" />
          </div>
        </el-card>

        <!-- 分析结果 -->
        <el-card v-if="positions.length > 0" class="analysis-card">
          <template #header>
            <span>组合分析</span>
          </template>
          <div class="analysis-content">
            <el-row :gutter="20">
              <el-col :span="12">
                <div class="metric-item">
                  <div class="metric-label">最大收益</div>
                  <div class="metric-value profit">{{ formatNumber(profitLossAnalysis.maxProfit, 2) }}</div>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="metric-item">
                  <div class="metric-label">最大损失</div>
                  <div class="metric-value loss">{{ formatNumber(profitLossAnalysis.maxLoss, 2) }}</div>
                </div>
              </el-col>
            </el-row>
            
            <el-row :gutter="20">
              <el-col :span="12">
                <div class="metric-item">
                  <div class="metric-label">总成本</div>
                  <div class="metric-value">{{ formatNumber(totalCost, 2) }}</div>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="metric-item">
                  <div class="metric-label">盈亏平衡点</div>
                  <div class="metric-value">
                    <span v-if="profitLossAnalysis.breakevenPoints.length === 0">无</span>
                    <span v-else>
                      {{ profitLossAnalysis.breakevenPoints.map(p => formatNumber(p, 3)).join(', ') }}
                    </span>
                  </div>
                </div>
              </el-col>
            </el-row>

            <div v-if="profitLossAnalysis.inflectionPoints.length > 0" class="inflection-points">
              <div class="metric-label">关键拐点</div>
              <div class="inflection-list">
                <div
                  v-for="(point, index) in profitLossAnalysis.inflectionPoints"
                  :key="index"
                  class="inflection-item"
                >
                  <span class="point-type">{{ getInflectionTypeText(point.type) }}</span>
                  <span class="point-price">价格: {{ formatNumber(point.price, 3) }}</span>
                  <span class="point-profit">损益: {{ formatNumber(point.profit, 2) }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useOptionStore } from '@/stores/modules/option'
import { formatNumber } from '@/utils/formatters'
import { 
  analyzeProfitLoss, 
  isCallOption, 
  calculateDaysToExpiry 
} from '@/utils/optionCombination'
import { OptionData, OptionPosition } from '@/types/option'
import * as echarts from 'echarts'

// 使用期权数据store
const optionStore = useOptionStore()

// 响应式数据
const chartRef = ref<HTMLElement>()
const selectedOption = ref<OptionData | null>(null)
const positions = ref<OptionPosition[]>([])

// 筛选条件
const filters = ref({
  underlying: '',
  optionType: 'all' as 'all' | 'call' | 'put',
  expiryMonth: ''
})

// 添加持仓表单
const addForm = ref({
  direction: 'buy' as 'buy' | 'sell',
  quantity: 1,
  premium: 0
})

// 图表实例
let chartInstance: echarts.ECharts | null = null

// 计算属性
const filteredOptions = computed(() => {
  let filtered = [...optionStore.data]
  
  if (filters.value.underlying) {
    filtered = filtered.filter(option => option.f331 === filters.value.underlying)
  }
  
  if (filters.value.optionType !== 'all') {
    filtered = filtered.filter(option => {
      const isCall = isCallOption(option.f14)
      return filters.value.optionType === 'call' ? isCall : !isCall
    })
  }
  
  if (filters.value.expiryMonth) {
    filtered = filtered.filter(option => {
      const expiryMonth = option.f301 ? option.f301.toString().substring(0, 6) : ''
      return expiryMonth === filters.value.expiryMonth
    })
  }
  
  return filtered.slice(0, 50) // 限制显示数量
})

const underlyings = computed(() => {
  const uniqueUnderlyings = Array.from(
    new Set(optionStore.data.map(option => option.f331))
  ).map(code => {
    const option = optionStore.data.find(o => o.f331 === code)
    return {
      code,
      name: option?.f333 || code
    }
  })
  return uniqueUnderlyings.sort((a, b) => a.code.localeCompare(b.code))
})

const expiryMonths = computed(() => {
  const months = Array.from(
    new Set(
      optionStore.data
        .map(option => option.f301 ? option.f301.toString().substring(0, 6) : '')
        .filter(month => month)
    )
  )
  return months.sort()
})

const profitLossAnalysis = computed(() => {
  return analyzeProfitLoss(positions.value)
})

const totalCost = computed(() => {
  return positions.value.reduce((sum, pos) => sum + (pos.premium * pos.quantity), 0)
})

// 方法
const selectOption = (option: OptionData) => {
  selectedOption.value = option
  addForm.value.premium = option.f2 / 1000 // 使用当前价格作为默认权利金
}

const cancelSelection = () => {
  selectedOption.value = null
  addForm.value = {
    direction: 'buy',
    quantity: 1,
    premium: 0
  }
}

const addPosition = () => {
  if (!selectedOption.value) return
  
  const position: OptionPosition = {
    id: Date.now().toString(),
    option: selectedOption.value,
    quantity: addForm.value.direction === 'buy' ? addForm.value.quantity : -addForm.value.quantity,
    premium: addForm.value.premium
  }
  
  positions.value.push(position)
  cancelSelection()
}

const removePosition = (index: number) => {
  positions.value.splice(index, 1)
}

const clearPositions = () => {
  positions.value = []
}

const formatExpiryMonth = (month: string) => {
  if (month.length !== 6) return month
  const year = month.substring(0, 4)
  const mon = month.substring(4, 6)
  return `${year}年${mon}月`
}

const getInflectionTypeText = (type: string) => {
  switch (type) {
    case 'max': return '极大值'
    case 'min': return '极小值'
    case 'breakeven': return '平衡点'
    default: return '拐点'
  }
}

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return
  
  chartInstance = echarts.init(chartRef.value)
  updateChart()
}

// 更新图表
const updateChart = () => {
  if (!chartInstance) return
  
  const { points, inflectionPoints, maxProfit, maxLoss, priceRange } = profitLossAnalysis.value
  
  if (points.length === 0) {
    chartInstance.setOption({
      title: {
        text: '请添加期权合约构建组合',
        left: 'center',
        top: 'middle',
        textStyle: {
          color: '#999',
          fontSize: 16
        }
      },
      xAxis: { show: false },
      yAxis: { show: false },
      series: []
    })
    return
  }

  // 损益曲线数据
  const lineData = points.map(p => [p.price, p.profit])
  
  // 拐点标记线
  const inflectionLines = inflectionPoints.map(point => ({
    xAxis: point.price,
    lineStyle: {
      color: '#666',
      type: 'dashed',
      width: 2
    },
    label: {
      show: true,
      position: 'end',
      formatter: `价格: ${point.price.toFixed(3)}\n损益: ${point.profit.toFixed(2)}`,
      fontSize: 12,
      fontWeight: 'bold',
      color: '#000',
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
    }
  }))

  const option = {
    title: {
      text: `最大收益: ${formatNumber(maxProfit, 2)}  最大损失: ${formatNumber(maxLoss, 2)}`,
      left: 10,
      top: 10,
      textStyle: {
        fontSize: 14,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const point = params[0]
        return `标的价格: ${point.data[0].toFixed(3)}<br/>损益: ${point.data[1].toFixed(2)}`
      }
    },
    grid: {
      left: 60,
      right: 60,
      top: 60,
      bottom: 60
    },
    xAxis: {
      type: 'value',
      name: '标的价格(元)',
      nameLocation: 'middle',
      nameGap: 40,
      min: priceRange?.min,
      max: priceRange?.max,
      axisLine: { 
        show: true,
        lineStyle: {
          color: '#666'
        }
      },
      axisTick: { 
        show: true,
        lineStyle: {
          color: '#666'
        }
      },
      axisLabel: {
        formatter: '{value}'
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#f0f0f0',
          type: 'solid',
          width: 1
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '损益(元)',
      nameLocation: 'middle',
      nameGap: 40,
      axisLine: { 
        show: true,
        lineStyle: {
          color: '#666'
        }
      },
      axisTick: { 
        show: true,
        lineStyle: {
          color: '#666'
        }
      },
      axisLabel: {
        formatter: '{value}'
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#f0f0f0',
          type: 'solid',
          width: 1
        }
      }
    },
    series: [
      {
        name: '损益曲线',
        type: 'line',
        data: lineData,
        smooth: false,
        lineStyle: {
          width: 3,
          color: '#409eff'
        },
        itemStyle: {
          color: '#409eff'
        },
        symbol: 'none',
        markLine: {
          symbol: ['none', 'none'],
          data: [
            // 成本线
            {
              yAxis: -totalCost.value,
              lineStyle: {
                color: '#f56c6c',
                type: 'solid',
                width: 2
              },
              label: {
                show: true,
                position: 'end',
                formatter: `成本: ${formatNumber(-totalCost.value, 2)}`,
                fontSize: 12,
                fontWeight: 'bold',
                color: '#f56c6c',
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                padding: [4, 8],
                borderRadius: 4
              }
            },
            // 拐点标记线
            ...inflectionLines
          ]
        }
      }
    ]
  }
  
  chartInstance.setOption(option, true)
}

// 监听组合变化，更新图表
watch(positions, () => {
  nextTick(() => {
    updateChart()
  })
}, { deep: true })

// 处理窗口大小变化
const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

// 生命周期
onMounted(async () => {
  // 获取期权数据
  if (optionStore.data.length === 0) {
    await optionStore.fetchOptionData()
  }
  
  // 初始化图表
  nextTick(() => {
    initChart()
  })
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<style lang="scss" scoped>
.option-combination {
  padding: 20px;
  
  .page-header {
    text-align: center;
    margin-bottom: 30px;
    
    h1 {
      font-size: 28px;
      color: #303133;
      margin-bottom: 8px;
    }
    
    p {
      color: #606266;
      font-size: 16px;
    }
  }
  
  .combination-container {
    display: flex;
    gap: 20px;
    height: calc(100vh - 200px);
    
    .left-panel {
      width: 400px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      overflow-y: auto;
      
      .filter-card {
        .filter-form {
          .el-form-item {
            margin-bottom: 16px;
          }
        }
      }
      
      .option-list-card {
        flex: 1;
        
        .option-list {
          max-height: 300px;
          overflow-y: auto;
          
          .option-item {
            padding: 12px;
            border: 1px solid #e4e7ed;
            border-radius: 4px;
            margin-bottom: 8px;
            cursor: pointer;
            transition: all 0.3s;
            
            &:hover {
              border-color: #409eff;
              background-color: #f0f9ff;
            }
            
            .option-name {
              font-weight: 600;
              color: #303133;
              margin-bottom: 4px;
            }
            
            .option-info {
              display: flex;
              justify-content: space-between;
              font-size: 12px;
              color: #606266;
            }
          }
        }
      }
      
      .add-position-card {
        .selected-option {
          background-color: #f0f9ff;
          padding: 12px;
          border-radius: 4px;
          margin-bottom: 16px;
          
          h4 {
            margin: 0 0 4px;
            color: #409eff;
          }
          
          p {
            margin: 0;
            font-size: 12px;
            color: #606266;
          }
        }
        
        .add-form {
          .el-form-item {
            margin-bottom: 16px;
          }
        }
      }
      
      .positions-card {
        .positions-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .empty-positions {
          padding: 20px 0;
        }
        
        .positions-list {
          max-height: 300px;
          overflow-y: auto;
          
          .position-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px;
            border: 1px solid #e4e7ed;
            border-radius: 4px;
            margin-bottom: 8px;
            
            .position-info {
              flex: 1;
              
              .position-name {
                font-weight: 600;
                color: #303133;
                margin-bottom: 4px;
              }
              
              .position-details {
                display: flex;
                gap: 12px;
                font-size: 12px;
                
                .buy {
                  color: #f56c6c;
                }
                
                .sell {
                  color: #67c23a;
                }
                
                .premium {
                  color: #606266;
                }
              }
            }
          }
        }
      }
    }
    
    .right-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 20px;
      
      .chart-card {
        flex: 1;
        
        .chart-container {
          height: 100%;
          min-height: 400px;
          
          .chart {
            width: 100%;
            height: 100%;
          }
        }
      }
      
      .analysis-card {
        .analysis-content {
          .metric-item {
            text-align: center;
            padding: 12px;
            border: 1px solid #e4e7ed;
            border-radius: 4px;
            margin-bottom: 12px;
            
            .metric-label {
              font-size: 12px;
              color: #909399;
              margin-bottom: 4px;
            }
            
            .metric-value {
              font-size: 16px;
              font-weight: 600;
              color: #303133;
              
              &.profit {
                color: #f56c6c;
              }
              
              &.loss {
                color: #67c23a;
              }
            }
          }
          
          .inflection-points {
            margin-top: 20px;
            
            .metric-label {
              font-size: 14px;
              font-weight: 600;
              color: #303133;
              margin-bottom: 12px;
            }
            
            .inflection-list {
              .inflection-item {
                display: flex;
                justify-content: space-between;
                padding: 8px 12px;
                background-color: #f5f7fa;
                border-radius: 4px;
                margin-bottom: 8px;
                font-size: 12px;
                
                .point-type {
                  color: #409eff;
                  font-weight: 600;
                }
                
                .point-price,
                .point-profit {
                  color: #606266;
                }
              }
            }
          }
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .option-combination {
    .combination-container {
      flex-direction: column;
      height: auto;
      
      .left-panel {
        width: 100%;
        max-height: 600px;
      }
      
      .right-panel {
        .chart-card {
          .chart-container {
            min-height: 300px;
          }
        }
      }
    }
  }
}
</style> 