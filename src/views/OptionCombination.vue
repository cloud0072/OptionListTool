<template>
  <div class="option-combination">


    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 上半部分：左侧损益图，右侧合约筛选 -->
      <div class="upper-section">
        <!-- 左侧：损益分析图 (75%宽度) -->
        <div class="left-section">
          <div class="chart-container">
            <div class="chart-header">
              <div class="header-left">
                <el-icon class="title-icon">
                  <TrendCharts/>
                </el-icon>
                <span>合约组合分析 - 损益分析图</span>
              </div>
              <div class="header-right">
                <span class="data-count">可用数据: <el-text type="primary">{{ totalCount }}</el-text> 条</span>
              </div>
            </div>
            <div ref="chartRef" class="profit-chart"/>
          </div>
        </div>

        <!-- 右侧：合约筛选与添加 (25%宽度) -->
        <div class="right-section">
          <div class="filter-container">
            <div class="filter-header">
              <span>合约筛选与添加</span>
            </div>

            <!-- 参数设置表单 -->
            <div class="params-section">
              <!-- 第一行：标的代码 + 期权类型 -->
              <div class="param-row">
                <div class="param-item">
                  <label class="param-label">标的代码</label>
                  <el-select v-model="filters.underlying" placeholder="选择标的" clearable size="default"
                             style="width: 100%;">
                    <el-option v-for="underlying in underlyings" :key="underlying.code" :label="underlying.code"
                               :value="underlying.code"/>
                  </el-select>
                </div>
                <div class="param-item">
                  <label class="param-label">期权类型</label>
                  <el-select v-model="filters.optionType" placeholder="选择类型" size="default" style="width: 100%;">
                    <el-option label="全部类型" value="all"/>
                    <el-option label="认购期权" value="call"/>
                    <el-option label="认沽期权" value="put"/>
                  </el-select>
                </div>
              </div>

              <!-- 第二行：到期月份 + 选择合约 -->
              <div class="param-row">
                <div class="param-item">
                  <label class="param-label">到期月份</label>
                  <el-select v-model="filters.expiryMonth" placeholder="选择月份" clearable size="default"
                             style="width: 100%;">
                    <el-option v-for="month in expiryMonths" :key="month" :label="formatExpiryMonth(month)"
                               :value="month"/>
                  </el-select>
                </div>
                <div class="param-item">
                  <label class="param-label">选择合约</label>
                  <el-select v-model="selectedContract" placeholder="选择合约" size="default" style="width: 100%;" filterable
                             value-key="f12">
                    <el-option v-for="option in filteredOptions" :key="option.f12" :label="option.f14" :value="option">
                      <div class="contract-option">
                        <div class="contract-name">{{ option.f14 }}</div>
                        <div class="contract-info">
                          <span>行权价: {{ formatNumber(option.f161 / 1000, 3) }}</span>
                          <span>现价: {{ formatNumber(option.f2, 0) }}</span>
                        </div>
                      </div>
                    </el-option>
                  </el-select>
                </div>
              </div>

              <!-- 第三行：买卖方向 + 数量 -->
              <div class="param-row">
                <div class="param-item">
                  <label class="param-label">买卖方向</label>
                  <el-select v-model="addForm.direction" size="default" style="width: 100%;">
                    <el-option label="买入开仓" value="buy"/>
                    <el-option label="卖出开仓" value="sell"/>
                  </el-select>
                </div>
                <div class="param-item">
                  <label class="param-label">数量</label>
                  <el-input-number v-model="addForm.quantity" :min="1" :max="100" size="default" style="width: 100%;"
                                   controls-position="right"/>
                </div>
              </div>

              <!-- 第四行：权利金 + 合约信息 -->
              <div class="param-row">
                <div class="param-item">
                  <label class="param-label">权利金</label>
                  <el-input-number v-model="addForm.premium" :precision="0" :step="1" :min="0" size="default"
                                   style="width: 100%;" controls-position="right"/>
                </div>
                <div class="param-item">
                  <label class="param-label">行权价格</label>
                  <el-input
                    :value="selectedContract ? formatNumber(selectedContract.f161 / 1000, 3) : '-'"
                    size="default"
                    style="width: 100%;"
                    readonly
                  />
                </div>
              </div>

              <!-- 第五行：希腊字母显示 -->
              <div class="param-row">
                <div class="param-item">
                  <label class="param-label">Delta</label>
                  <el-input
                    :value="selectedContract ? formatNumber(selectedContract.f325 / 10000, 4) : '-'"
                    size="default"
                    style="width: 100%;"
                    readonly
                  />
                </div>
                <div class="param-item">
                  <label class="param-label">Gamma</label>
                  <el-input
                    :value="selectedContract ? formatNumber(selectedContract.f326 / 10000, 4) : '-'"
                    size="default"
                    style="width: 100%;"
                    readonly
                  />
                </div>
              </div>

              <div class="add-actions">
                <el-button
                  type="primary"
                  size="default"
                  :disabled="!selectedContract"
                  @click="addToPosition"
                  style="width: 100%;"
                >
                  <el-icon>
                    <Plus/>
                  </el-icon>
                  添加
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 下半部分：当前组合 (25%高度) -->
      <div class="lower-section">
        <div class="positions-container">
          <div class="positions-header">
            <div class="header-left">
              <span>当前组合 ({{ positions.length }})</span>
            </div>
            <div class="header-right">
              <el-button size="default" :disabled="positions.length === 0" @click="clearPositions">
                <el-icon>
                  <Delete/>
                </el-icon>
                清空
              </el-button>
              <el-button type="success" size="default" :disabled="positions.length === 0" @click="saveCombination">
                <el-icon>
                  <Star/>
                </el-icon>
                收藏
              </el-button>
              <el-button type="primary" size="default" @click="showImportDialog">
                <el-icon>
                  <Download/>
                </el-icon>
                导入
              </el-button>
            </div>
          </div>

          <div v-if="positions.length === 0" class="empty-state">
            <el-empty image-size="64" description="暂无合约，请添加期权合约到组合"/>
          </div>

          <div v-else class="positions-content">
            <!-- 组合列表 -->
            <el-table :data="positions" class="positions-table" size="default" show-summary :summary-method="getSummaries">
              <el-table-column type="index" label="序号" width="70" align="center"/>
              <el-table-column label="标的代码" width="90" align="center">
                <template #default="{ row }">
                  <el-text>{{ row.option.f331 }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="期权类型" width="90" align="center">
                <template #default="{ row }">
                  <el-tag :type="isCallOption(row.option.f14) ? 'primary' : 'success'" size="small">
                    {{ isCallOption(row.option.f14) ? '认购' : '认沽' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="行权价" width="90" align="right">
                <template #default="{ row }">
                  <el-text>{{ formatNumber(row.option.f161 / 1000, 3) }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="合约价格" width="90" align="right">
                <template #default="{ row }">
                  <el-text>{{ formatNumber(row.premium, 0) }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="买卖方向" width="90" align="center">
                <template #default="{ row }">
                  <el-tag :type="row.quantity > 0 ? 'success' : 'danger'" size="small">
                    {{ row.quantity > 0 ? '买入' : '卖出' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="数量" width="70" align="center">
                <template #default="{ row }">
                  <el-text>{{ Math.abs(row.quantity) }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="合约价值" width="120" align="right">
                <template #default="{ row }">
                  <el-text :type="getContractValueType(row)">
                    {{ formatContractValue(calculateContractValue(row)) }}
                  </el-text>
                </template>
              </el-table-column>
              <el-table-column label="到期天数" width="90" align="center">
                <template #default="{ row }">
                  <el-text>{{ calculateDaysToExpiry(row.option.f301) }}天</el-text>
                </template>
              </el-table-column>
              <el-table-column label="时间价值" width="90" align="right">
                <template #default="{ row }">
                  <el-text>{{ formatNumber(row.option.f298, 0) }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="隐含波动率" width="110" align="right">
                <template #default="{ row }">
                  <el-text>{{ formatNumber(row.option.f249 / 100, 2) }}%</el-text>
                </template>
              </el-table-column>
              <el-table-column label="Delta" width="90" align="right">
                <template #default="{ row }">
                  <el-text>{{ formatNumber(row.option.f325 / 10000, 4) }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="Gamma" width="90" align="right">
                <template #default="{ row }">
                  <el-text>{{ formatNumber(row.option.f326 / 10000, 4) }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="90" align="center" fixed="right">
                <template #default="{ row, $index }">
                  <el-button type="danger" size="small" text @click="removePosition($index)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>

    <!-- 导入组合对话框 -->
    <el-dialog v-model="importDialogVisible" title="导入收藏的组合" width="800px">
      <div v-if="savedCombinations.length === 0" class="empty-combinations">
        <el-empty description="暂无收藏的组合"/>
      </div>
      <div v-else>
        <el-table :data="savedCombinations" max-height="500">
          <el-table-column prop="name" label="组合名称" min-width="200"/>
          <el-table-column label="合约数量" width="100" align="center">
            <template #default="{ row }">
              {{ row.positions.length }}
            </template>
          </el-table-column>
          <el-table-column label="创建时间" width="180">
            <template #default="{ row }">
              {{ new Date(row.createdAt).toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" align="center">
            <template #default="{ row, $index }">
              <el-button type="primary" size="small" @click="importSingleCombination(row)">
                导入
              </el-button>
              <el-button type="danger" size="small" text @click="deleteSavedCombination($index)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="importDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {ref, computed, onMounted, onUnmounted, nextTick, watch} from 'vue'
import {useOptionStore} from '@/stores/modules/option'
import {formatNumber} from '@/utils/formatters'
import {
  analyzeProfitLoss,
  isCallOption,
  calculateDaysToExpiry,
} from '@/utils/optionCombination'
import {OptionData, OptionPosition} from '@/types/option'
import * as echarts from 'echarts'
import {TrendCharts, Plus, View, Delete, Star, Download} from '@element-plus/icons-vue'
import {ElMessage} from 'element-plus'

// 使用期权数据store
const optionStore = useOptionStore()

// 响应式数据
const chartRef = ref<HTMLElement>()
const selectedContract = ref<OptionData | null>(null)
const positions = ref<OptionPosition[]>([])
const importDialogVisible = ref(false)
const savedCombinations = ref<any[]>([])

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
const totalCount = computed(() => optionStore.data.length)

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

  return filtered.sort((a, b) => {
    // 先按标的代码排序，再按行权价排序
    if (a.f331 !== b.f331) {
      return a.f331.localeCompare(b.f331)
    }
    return (a.f161 || 0) - (b.f161 || 0)
  }).slice(0, 100) // 限制显示数量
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

// 合计计算
const totalQuantity = computed(() => {
  return positions.value.reduce((sum, pos) => sum + Math.abs(pos.quantity), 0)
})

const totalContractValue = computed(() => {
  return positions.value.reduce((sum, pos) => sum + calculateContractValue(pos), 0)
})

const totalDelta = computed(() => {
  return positions.value.reduce((sum, pos) => {
    const delta = pos.option.f325 / 10000 // 转换为小数
    return sum + delta * pos.quantity // Delta需要乘以数量
  }, 0)
})

const totalGamma = computed(() => {
  return positions.value.reduce((sum, pos) => {
    const gamma = pos.option.f326 / 10000 // 转换为小数
    return sum + gamma * pos.quantity // Gamma需要乘以数量
  }, 0)
})


// 监听选中合约变化，自动设置权利金
watch(selectedContract, (newContract) => {
  if (newContract) {
    // 权利金应该与期权列表中最新价显示格式一致，直接使用原值不除以任何数
    addForm.value.premium = newContract.f2 // 直接使用f2原值，与期权列表最新价格式一致
  }
})

// 方法
const addToPosition = () => {
  if (!selectedContract.value) return

  const position: OptionPosition = {
    id: Date.now().toString(),
    option: selectedContract.value,
    quantity: addForm.value.direction === 'buy' ? addForm.value.quantity : -addForm.value.quantity,
    premium: addForm.value.premium
  }

  positions.value.push(position)

  // 重置表单
  selectedContract.value = null
  addForm.value = {
    direction: 'buy',
    quantity: 1,
    premium: 0
  }
}

const removePosition = (index: number) => {
  positions.value.splice(index, 1)
}

// 清空组合
const clearPositions = () => {
  positions.value = []
  nextTick(() => {
    updateChart()
  })
  ElMessage.success('组合已清空')
}

// 收藏组合功能
const saveCombination = () => {
  if (positions.value.length === 0) return

  // 保存期权合约代码、数量、买卖方向
  const combinationData = {
    id: Date.now().toString(),
    name: `组合_${new Date().toLocaleString()}`,
    positions: positions.value.map(pos => ({
      contractCode: pos.option.f12, // 合约代码
      quantity: pos.quantity, // 数量（正数买入，负数卖出）
      premium: pos.premium // 权利金
    })),
    createdAt: new Date().toISOString()
  }

  const saved = JSON.parse(localStorage.getItem('optionCombinations') || '[]')
  saved.push(combinationData)
  localStorage.setItem('optionCombinations', JSON.stringify(saved))

  ElMessage.success('组合已收藏')
}

// 显示导入对话框
const showImportDialog = () => {
  loadSavedCombinations()
  importDialogVisible.value = true
}

// 加载已保存的组合
const loadSavedCombinations = () => {
  savedCombinations.value = JSON.parse(localStorage.getItem('optionCombinations') || '[]')
}

// 删除已保存的组合
const deleteSavedCombination = (index: number) => {
  savedCombinations.value.splice(index, 1)
  localStorage.setItem('optionCombinations', JSON.stringify(savedCombinations.value))
  ElMessage.success('组合已删除')
}

// 导入单个组合
const importSingleCombination = (combination: any) => {
  // 清空当前组合
  positions.value = []

  // 根据收藏的合约代码添加期权
  combination.positions.forEach((savedPos: any) => {
    // 从期权数据中找到对应的合约
    const optionData = optionStore.data.find((option: any) => option.f12 === savedPos.contractCode)
    if (optionData) {
      const position: OptionPosition = {
        id: Date.now().toString() + Math.random(),
        option: optionData,
        quantity: savedPos.quantity,
        premium: savedPos.premium
      }
      positions.value.push(position)
    }
  })

  // 关闭对话框
  importDialogVisible.value = false
  ElMessage.success(`已导入组合：${combination.name}`)
}

// 计算合约价值
const calculateContractValue = (position: OptionPosition): number => {
  // 合约价值 = 权利金 × 数量（带符号）
  // 买入合约为正值，卖出合约为负值
  // 权利金已经是万分之一元单位，数量是手数，每手10000份
  // 所以合约价值 = 权利金(万分之一元) × 数量(手，带符号) = 万分之一元
  return position.premium * position.quantity
}

// 获取合约价值显示类型
const getContractValueType = (position: OptionPosition): string => {
  const value = calculateContractValue(position)
  return value >= 0 ? 'success' : 'danger'
}

// 格式化合约价值显示
const formatContractValue = (value: number): string => {
  if (value >= 0) {
    return `+${formatNumber(value, 0)}`
  } else {
    return formatNumber(value, 0)
  }
}

const formatExpiryMonth = (month: string) => {
  if (month.length !== 6) return month
  const year = month.substring(0, 4)
  const mon = month.substring(4, 6)
  return `${year}年${mon}月`
}

// 合计行方法
const getSummaries = (param: any) => {
  const {columns} = param
  const sums: string[] = []
  columns.forEach((column: any, index: number) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    if (index === 1) {
      // 标的代码
      sums[index] = '-'
      return
    }
    if (index === 2) {
      // 期权类型
      sums[index] = '-'
      return
    }
    if (index === 3) {
      // 行权价
      sums[index] = '-'
      return
    }
    if (index === 4) {
      // 合约价格
      sums[index] = '-'
      return
    }
    if (index === 5) {
      // 买卖方向
      sums[index] = '-'
      return
    }
    if (index === 6) {
      // 数量合计
      sums[index] = totalQuantity.value.toString()
      return
    }
    if (index === 7) {
      // 合约价值合计
      sums[index] = formatContractValue(totalContractValue.value)
      return
    }
    if (index === 8) {
      // 到期天数
      sums[index] = '-'
      return
    }
    if (index === 9) {
      // 时间价值
      sums[index] = '-'
      return
    }
    if (index === 10) {
      // 隐含波动率
      sums[index] = '-'
      return
    }
    if (index === 11) {
      // Delta合计
      sums[index] = formatNumber(totalDelta.value, 4)
      return
    }
    if (index === 12) {
      // Gamma合计
      sums[index] = formatNumber(totalGamma.value, 4)
      return
    }
    sums[index] = '-'
  })
  return sums
}

// 图表相关方法
const initChart = () => {
  if (!chartRef.value) return

  chartInstance = echarts.init(chartRef.value)
  updateChart()
}

const updateChart = () => {
  if (!chartInstance) return

  const {points, inflectionPoints, maxProfit, maxLoss, priceRange} = profitLossAnalysis.value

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
      xAxis: {show: false},
      yAxis: {show: false},
      series: []
    })
    return
  }

  // 转换数据格式供图表使用
  const lineData = points.map((point: any) => [point.price, point.profit])

  // 导数为零的点的竖虚线标记
  const inflectionLines = inflectionPoints.map((point: any) => ({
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
  }));

  // 计算总成本
  const totalCost = positions.value.reduce((sum, pos) => sum + (pos.premium * pos.quantity), 0);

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
        const point = params[0];
        return `标的价格: ${point.data[0].toFixed(3)}<br/>当前损益: ${point.data[1].toFixed(2)}`;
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
      },
      show: true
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
      },
      show: true
    },
    series: [
      {
        name: '损益曲线',
        type: 'line',
        data: lineData,
        smooth: false,
        lineStyle: {
          width: 3,
          color: '#1976d2'
        },
        itemStyle: {
          color: '#1976d2'
        },
        symbol: 'none',
        markLine: {
          symbol: ['none', 'none'],
          data: [
            // 成本线
            // {
            //   yAxis: -totalCost,
            //   lineStyle: {
            //     color: '#f44336',
            //     type: 'solid',
            //     width: 2
            //   },
            //   label: {
            //     show: true,
            //     position: 'end',
            //     formatter: `成本: ${formatNumber(-totalCost, 2)}`,
            //     fontSize: 12,
            //     fontWeight: 'bold',
            //     color: '#f44336',
            //     backgroundColor: 'rgba(255, 255, 255, 0.8)',
            //     padding: [4, 8],
            //     borderRadius: 4
            //   }
            // },
            // 导数为零的点的竖虚线
            ...inflectionLines
          ]
        }
      }
    ]
  }

  console.log('option', option)
  chartInstance.setOption(option)
}

const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

// 监听组合变化，更新图表
watch(positions, () => {
  nextTick(() => {
    updateChart()
  })
}, {deep: true})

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
  height: calc(100vh - 60px - 40px);
  display: flex;
  flex-direction: column;

  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12px;
    overflow: hidden;

    .upper-section {
      display: flex;
      gap: 12px;
      height: 60%;

      .left-section {
        width: 70%;

        .chart-container {
          height: 100%;
          border: 1px solid #e4e7ed;
          border-radius: 6px;
          background: #fff;
          display: flex;
          flex-direction: column;

          .chart-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 16px;
            background: #fff;

            .header-left {
              display: flex;
              align-items: center;
              gap: 8px;
              font-weight: 600;
              font-size: 15px;
              color: #303133;

              .title-icon {
                font-size: 18px;
                color: #409eff;
              }
            }

            .header-right {
              .data-count {
                color: #606266;
                font-size: 13px;
                font-weight: normal;
              }
            }
          }

          .profit-chart {
            flex: 1;
            padding: 8px;
          }
        }
      }

      .right-section {
        width: 30%;

        .filter-container {
          height: 100%;
          border: 1px solid #e4e7ed;
          border-radius: 6px;
          background: #fff;
          display: flex;
          flex-direction: column;

          .filter-header {
            padding: 12px 16px;
            background: #fff;
            font-weight: 600;
            font-size: 15px;
            color: #303133;
          }

          .params-section {
            padding: 12px;
            overflow-y: auto;

            .param-row {
              display: flex;
              gap: 8px;
              margin-bottom: 12px;

              .param-item {
                flex: 1;

                .param-label {
                  display: block;
                  font-size: 13px;
                  color: #606266;
                  margin-bottom: 6px;
                  font-weight: 500;
                }

                .contract-option {
                  .contract-name {
                    font-weight: 500;
                    color: #303133;
                    margin-bottom: 2px;
                    font-size: 12px;
                  }

                  .contract-info {
                    display: flex;
                    justify-content: space-between;
                    font-size: 10px;
                    color: #909399;
                  }
                }
              }
            }

            .add-actions {
              margin-top: 16px;
            }
          }
        }
      }
    }

    .lower-section {
      height: 40%;

      .positions-container {
        height: 100%;
        border: 1px solid #e4e7ed;
        border-radius: 6px;
        background: #fff;
        display: flex;
        flex-direction: column;

        .positions-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          background: #fff;

          .header-left {
            font-weight: 600;
            font-size: 15px;
            color: #303133;
          }

          .header-right {
            display: flex;
            align-items: center;
            gap: 8px;
          }
        }

        .empty-state {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .positions-content {
          flex: 1;
          padding: 8px;
          overflow: hidden;

          .positions-table {
            height: 100%;
            overflow: auto;
          }
        }
      }
    }
  }
}

// 深度选择器样式
:deep(.el-table) {
  .el-table__header-wrapper {
    th {
      background-color: #fafafa;
      font-weight: 600;
    }
  }
}

// 表格样式优化
:deep(.positions-table) {
  .el-table__body-wrapper {
    overflow-y: auto;
  }
}

// 导入对话框样式
.empty-combinations {
  padding: 40px 0;
  text-align: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>