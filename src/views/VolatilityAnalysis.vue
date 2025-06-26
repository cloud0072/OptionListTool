<template>
  <div class="volatility-analysis">
    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 上半部分：左侧图表，右侧参数设置 -->
      <div class="upper-section">
        <!-- 左侧：合约价值变化图 (70%宽度) -->
        <div class="left-section">
          <div class="chart-container">
            <div class="chart-header">
              <div class="header-left">
                <el-icon class="title-icon">
                  <TrendCharts/>
                </el-icon>
                <span>合约价值变化图</span>
              </div>
              <div class="header-right">
                <el-button-group>
                  <el-button
                    :type="chartType === 'price' ? 'primary' : 'default'"
                    @click="setChartType('price')"
                  >
                    价格变化
                  </el-button>
                  <el-button
                    :type="chartType === 'time' ? 'primary' : 'default'"
                    @click="setChartType('time')"
                  >
                    天数变化
                  </el-button>
                </el-button-group>

                <!-- 目标参数设置 -->
                <el-input-number
                  v-if="chartType === 'price'"
                  v-model="targetTimeToExpiry"
                  :min="0"
                  :max="365"
                  :step="1"
                  style="width: 120px;"
                  controls-position="right"
                  placeholder="目标到期天数"
                />
                <el-input-number
                  v-else
                  v-model="targetPrice"
                  :min="0"
                  :step="0.01"
                  :precision="2"
                  style="width: 120px;"
                  controls-position="right"
                  placeholder="目标标的价格"
                />
              </div>
            </div>
            <div ref="chartRef" class="profit-chart"/>
          </div>
        </div>

        <!-- 右侧：参数设置 (30%宽度) -->
        <div class="right-section">
          <div class="params-container">
            <div class="params-header">
              <span>参数设置</span>
            </div>

            <!-- 参数设置表单 -->
            <div class="params-section">
              <!-- 第一行：标的代码 + 期权类型 -->
              <div class="param-row">
                <div class="param-item">
                  <label class="param-label">标的代码</label>
                  <el-select v-model="underlyingCode" placeholder="选择标的" size="default" style="width: 100%;">
                    <el-option
                      v-for="underlying in underlyingList"
                      :key="underlying.code"
                      :label="`${underlying.code} - ${underlying.name}`"
                      :value="underlying.code"
                    />
                  </el-select>
                </div>
                <div class="param-item">
                  <label class="param-label">期权类型</label>
                  <el-select v-model="optionType" size="default" style="width: 100%;">
                    <el-option label="认购期权" value="call"/>
                    <el-option label="认沽期权" value="put"/>
                  </el-select>
                </div>
              </div>

              <!-- 第二行：行权价 + 标的价格 -->
              <div class="param-row">
                <div class="param-item">
                  <label class="param-label">行权价</label>
                  <el-select v-model="strikePrice" size="default" style="width: 100%;">
                    <el-option
                      v-for="price in availableStrikePrices"
                      :key="price"
                      :label="formatNumber(price, 2)"
                      :value="price"
                    />
                  </el-select>
                </div>
                <div class="param-item">
                  <label class="param-label">标的价格</label>
                  <el-input-number
                    v-model="underlyingPrice"
                    :step="0.01"
                    :precision="2"
                    :min="0"
                    size="default"
                    style="width: 100%;"
                    controls-position="right"
                  />
                </div>
              </div>

              <!-- 第三行：到期天数 + 买卖方向 -->
              <div class="param-row">
                <div class="param-item">
                  <label class="param-label">到期天数</label>
                  <el-input-number
                    v-model="timeToExpiry"
                    :step="1"
                    :min="0"
                    :max="365"
                    size="default"
                    style="width: 100%;"
                    controls-position="right"
                  />
                </div>
                <div class="param-item">
                  <label class="param-label">买卖方向</label>
                  <el-select v-model="direction" size="default" style="width: 100%;">
                    <el-option label="买入" value="buy"/>
                    <el-option label="卖出" value="sell"/>
                  </el-select>
                </div>
              </div>

              <!-- 第四行：无风险利率 + 隐含波动率 -->
              <div class="param-row">
                <div class="param-item">
                  <label class="param-label">无风险利率 (%)</label>
                  <el-input-number
                    v-model="riskFreeRatePercent"
                    :step="0.01"
                    :precision="2"
                    :min="0"
                    :max="20"
                    size="default"
                    style="width: 100%;"
                    controls-position="right"
                  />
                </div>
                <div class="param-item">
                  <label class="param-label">隐含波动率 (%)</label>
                  <el-input-number
                    v-model="volatilityPercent"
                    :step="0.01"
                    :precision="2"
                    :min="1"
                    :max="200"
                    size="default"
                    style="width: 100%;"
                    controls-position="right"
                  />
                </div>
              </div>

              <!-- 第五行：合约数量 + 合约价格（只读）-->
              <div class="param-row">
                <div class="param-item">
                  <label class="param-label">合约数量</label>
                  <el-input-number
                    v-model="quantity"
                    :step="1"
                    :min="1"
                    size="default"
                    style="width: 100%;"
                    controls-position="right"
                  />
                </div>
                <div class="param-item">
                  <label class="param-label">合约价格</label>
                  <el-input
                    :value="optionResult ? formatNumber(optionResult.price, 4) : '-'"
                    size="default"
                    style="width: 100%;"
                    readonly
                  />
                </div>
              </div>

              <!-- 希腊字母显示 -->
              <div class="param-row">
                <div class="param-item">
                  <label class="param-label">Delta</label>
                  <el-input
                    :value="optionResult ? formatNumber(optionResult.delta, 4) : '-'"
                    size="default"
                    style="width: 100%;"
                    readonly
                  />
                </div>
                <div class="param-item">
                  <label class="param-label">Gamma</label>
                  <el-input
                    :value="optionResult ? formatNumber(optionResult.gamma, 4) : '-'"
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
                  :disabled="!underlyingCode || !optionResult"
                  @click="handleAddOption"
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

      <!-- 下半部分：预设组合 (40%高度) -->
      <div class="lower-section">
        <div class="preset-container">
          <div class="preset-header">
            <div class="header-left">
              <span>预设组合 ({{ presetOptions.length }}个合约)</span>
            </div>
            <div class="header-right">
              <el-button size="default" :disabled="presetOptions.length === 0" @click="clearPresetOptions">
                <el-icon>
                  <Delete/>
                </el-icon>
                清空
              </el-button>
              <el-button type="success" size="default" :disabled="presetOptions.length === 0" @click="handleSaveCombination">
                <el-icon>
                  <Star/>
                </el-icon>
                收藏
              </el-button>
              <el-button type="primary" size="default" @click="showSavedDialog = true">
                <el-icon>
                  <View/>
                </el-icon>
                导入
              </el-button>
            </div>
          </div>

          <div v-if="presetOptions.length === 0" class="empty-state">
            <el-empty image-size="64" description="暂无预设组合，请添加期权合约"/>
          </div>

          <div v-else class="preset-content">
            <!-- 预设组合列表 -->
            <el-table :data="presetOptions" class="preset-table" size="default" show-summary
                      :summary-method="getPresetSummaries">
              <el-table-column type="index" label="序号" width="70" align="center"/>
              <el-table-column prop="underlyingCode" label="标的代码" width="90" align="center"/>
              <el-table-column label="期权类型" width="90" align="center">
                <template #default="{ row }">
                  <el-tag :type="row.optionType === 'call' ? 'primary' : 'success'" size="small">
                    {{ row.optionType === 'call' ? '认购' : '认沽' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="行权价" width="90" align="right">
                <template #default="{ row }">
                  <el-text>{{ formatNumber(row.strikePrice, 3) }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="标的价格" width="90" align="right">
                <template #default="{ row }">
                  <el-text>{{ formatNumber(underlyingPrice, 3) }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="合约价格" width="90" align="right">
                <template #default="{ row }">
                  <el-text>{{ row.result ? formatNumber(row.result.price, 4) : '-' }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="买卖方向" width="90" align="center">
                <template #default="{ row }">
                  <el-tag :type="row.direction === 'buy' ? 'success' : 'danger'" size="small">
                    {{ row.direction === 'buy' ? '买入' : '卖出' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="数量" width="70" align="center">
                <template #default="{ row }">
                  <el-text>{{ row.quantity }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="合约价值" width="120" align="right">
                <template #default="{ row }">
                  <el-text :type="getContractValueType(row)">
                    {{ formatContractValue(row) }}
                  </el-text>
                </template>
              </el-table-column>
              <el-table-column label="隐含波动率" width="110" align="right">
                <template #default="{ row }">
                  <el-text>{{ formatNumber(row.volatility * 100, 1) }}%</el-text>
                </template>
              </el-table-column>
              <el-table-column label="到期天数" width="90" align="center">
                <template #default="{ row }">
                  <el-text>{{ row.timeToExpiry }}天</el-text>
                </template>
              </el-table-column>
              <el-table-column label="Delta" width="90" align="right">
                <template #default="{ row }">
                  <el-text>{{ formatSingleGreek(row, 'delta') }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="Gamma" width="90" align="right">
                <template #default="{ row }">
                  <el-text>{{ formatSingleGreek(row, 'gamma') }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="90" align="center" fixed="right">
                <template #default="{ row, $index }">
                  <el-button type="danger" size="small" text @click="handleRemoveOption($index)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>

    <!-- 收藏组合对话框 -->
    <el-dialog v-model="showSavedDialog" title="收藏的组合" width="800px">
      <div v-if="savedCombinations.length === 0" class="empty-combinations">
        <el-empty description="暂无收藏的组合"/>
      </div>
      <div v-else>
        <el-table :data="savedCombinations" max-height="500">
          <el-table-column prop="name" label="组合名称" min-width="200"/>
          <el-table-column label="合约数量" width="100" align="center">
            <template #default="{ row }">
              {{ row.options.length }}
            </template>
          </el-table-column>
          <el-table-column label="保存时间" width="180">
            <template #default="{ row }">
              {{ new Date(row.timestamp).toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" align="center">
            <template #default="{ row, $index }">
              <el-button type="primary" size="small" @click="handleLoadSavedCombination(row)">
                恢复
              </el-button>
              <el-button type="danger" size="small" text @click="handleDeleteSavedCombination($index)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showSavedDialog = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {ref, computed, onMounted, onUnmounted, nextTick, watch} from 'vue'
import {useOptionStore} from '@/stores/modules/option'
import {formatNumber, formatCurrency, getUniqueUnderlyings} from '@/utils/formatters'
import {
  calculateOption,
  generatePriceChangeData,
  generateTimeChangeData,
  type OptionType,
  type Direction,
  type PresetOption,
  type OptionResult,
  type ChartDataPoint
} from '@/utils/optionVolatility'
import {
  saveVolatilityCombination,
  getSavedVolatilityCombinations,
  deleteSavedVolatilityCombination,
  isLocalStorageSupported,
  type SavedVolatilityCombination
} from '@/utils/localStorage'
import * as echarts from 'echarts'
import {TrendCharts, Plus, View, Delete, Star} from '@element-plus/icons-vue'
import {ElMessage} from 'element-plus'

// 使用期权数据store
const optionStore = useOptionStore()

// 响应式数据
const chartRef = ref<HTMLElement>()
const showSavedDialog = ref(false)
const savedCombinations = ref<SavedVolatilityCombination[]>([])

// 图表类型
type ChartType = 'price' | 'time'
const chartType = ref<ChartType>('price')

// 参数设置状态
const riskFreeRatePercent = ref(2.0) // 2%
const underlyingCode = ref('')
const strikePrice = ref(4.00)
const optionType = ref<OptionType>('call')
const quantity = ref(1)
const direction = ref<Direction>('buy')
const volatilityPercent = ref(15.0) // 15%
const underlyingPrice = ref(4.00)
const timeToExpiry = ref(30)

// 图表目标参数
const targetTimeToExpiry = ref(30)
const targetPrice = ref(4.00)

// 计算结果
const optionResult = ref<OptionResult | null>(null)

// 预设组合
const presetOptions = ref<PresetOption[]>([])

// 图表数据
const chartData = ref<ChartDataPoint[]>([])

// 图表实例
let chartInstance: echarts.ECharts | null = null

// 计算属性
const riskFreeRate = computed(() => riskFreeRatePercent.value / 100)
const volatility = computed(() => volatilityPercent.value / 100)

// 获取标的代码列表
const underlyingList = computed(() => getUniqueUnderlyings(optionStore.data))

// 获取可用的行权价列表（基于选中的标的代码）
const availableStrikePrices = computed(() => {
  if (!underlyingCode.value) return []

  const relevantOptions = optionStore.data.filter(option => option.f331 === underlyingCode.value)

  const strikePrices = relevantOptions
    .map(option => option.f161 / 1000) // 转换单位
    .filter(price => {
      // 修改为可以被0.05整除的价格
      const remainder = Math.abs(price % 0.05)
      return remainder < 0.001 || remainder > 0.049
    })
    .filter((price, index, array) => array.indexOf(price) === index) // 去重
    .sort((a, b) => a - b) // 排序

  return strikePrices
})

// 预设组合合计值
const combinationSummary = computed(() => {
  if (presetOptions.value.length === 0) {
    return {
      totalValue: 0,
      totalDelta: 0,
      totalGamma: 0
    }
  }

  return presetOptions.value.reduce((summary, option) => {
    if (!option.result) return summary

    // 计算合约价值：合约价格 × 数量 × 合约单位(10000) × 买卖系数
    const positionMultiplier = option.direction === 'buy' ? 1 : -1
    const contractValue = option.result.price * option.quantity * 10000 * positionMultiplier

    // 计算Delta和Gamma：考虑数量和买卖方向
    const positionDelta = option.result.delta * option.quantity * positionMultiplier
    const positionGamma = option.result.gamma * option.quantity * positionMultiplier

    return {
      totalValue: summary.totalValue + contractValue,
      totalDelta: summary.totalDelta + positionDelta,
      totalGamma: summary.totalGamma + positionGamma
    }
  }, {totalValue: 0, totalDelta: 0, totalGamma: 0})
})

// 当标的代码改变时，重置行权价为第一个可用值
watch(availableStrikePrices, (newPrices) => {
  if (newPrices.length > 0 && !newPrices.includes(strikePrice.value)) {
    strikePrice.value = newPrices[0]
  }
})

// 计算期权价格和希腊字母
watch([underlyingPrice, strikePrice, timeToExpiry, riskFreeRate, volatility, optionType], () => {
  const result = calculateOption({
    underlyingPrice: underlyingPrice.value,
    strikePrice: strikePrice.value,
    timeToExpiry: timeToExpiry.value,
    riskFreeRate: riskFreeRate.value,
    volatility: volatility.value,
    optionType: optionType.value
  })
  optionResult.value = result
})

// 生成图表数据
watch([presetOptions, chartType, targetTimeToExpiry, targetPrice, riskFreeRate], () => {
  if (presetOptions.value.length === 0) {
    chartData.value = []
    return
  }

  let data: ChartDataPoint[]
  if (chartType.value === 'price') {
    data = generatePriceChangeData(presetOptions.value, targetTimeToExpiry.value, riskFreeRate.value)
  } else {
    data = generateTimeChangeData(presetOptions.value, targetPrice.value, riskFreeRate.value)
  }
  chartData.value = data
}, {deep: true})

// 方法
const setChartType = (type: ChartType) => {
  chartType.value = type
}

// 添加期权到预设组合
const handleAddOption = () => {
  if (!underlyingCode.value || !optionResult.value) return

  const newOption: PresetOption = {
    id: Date.now().toString(),
    underlyingCode: underlyingCode.value,
    strikePrice: strikePrice.value,
    optionType: optionType.value,
    quantity: quantity.value,
    direction: direction.value,
    volatility: volatility.value,
    timeToExpiry: timeToExpiry.value,
    result: optionResult.value
  }

  presetOptions.value.push(newOption)
}

// 删除预设组合中的期权
const handleRemoveOption = (index: number) => {
  presetOptions.value.splice(index, 1)
}

// 清空预设组合
const clearPresetOptions = () => {
  presetOptions.value = []
  ElMessage.success('预设组合已清空')
}

// 收藏当前预设组合
const handleSaveCombination = () => {
  if (presetOptions.value.length === 0) {
    ElMessage.error('当前预设组合为空，无法收藏')
    return
  }

  if (!isLocalStorageSupported()) {
    ElMessage.error('浏览器不支持本地存储功能')
    return
  }

  try {
    saveVolatilityCombination(presetOptions.value, riskFreeRate.value, underlyingPrice.value)
    loadSavedCombinations()
    ElMessage.success('组合已收藏')
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '收藏失败')
  }
}

// 加载收藏的组合列表
const loadSavedCombinations = () => {
  if (isLocalStorageSupported()) {
    savedCombinations.value = getSavedVolatilityCombinations()
  }
}

// 导入收藏的组合
const handleLoadSavedCombination = (savedCombo: SavedVolatilityCombination) => {
  // 清空当前预设组合
  presetOptions.value = []

  // 恢复保存的无风险利率和标的价格
  riskFreeRatePercent.value = savedCombo.riskFreeRate * 100
  underlyingPrice.value = savedCombo.underlyingPrice

  // 根据保存的配置重建预设组合
  const newPresetOptions: PresetOption[] = []

  savedCombo.options.forEach(savedOpt => {
    // 使用保存的无风险利率和标的价格计算期权价格和希腊字母
    const result = calculateOption({
      underlyingPrice: savedCombo.underlyingPrice,
      strikePrice: savedOpt.strikePrice,
      timeToExpiry: savedOpt.timeToExpiry,
      riskFreeRate: savedCombo.riskFreeRate,
      volatility: savedOpt.volatility,
      optionType: savedOpt.optionType
    })

    const newOption: PresetOption = {
      id: `${savedOpt.underlyingCode}_${savedOpt.strikePrice}_${Date.now()}_${Math.random()}`,
      underlyingCode: savedOpt.underlyingCode,
      strikePrice: savedOpt.strikePrice,
      optionType: savedOpt.optionType,
      quantity: savedOpt.quantity,
      direction: savedOpt.direction,
      volatility: savedOpt.volatility,
      timeToExpiry: savedOpt.timeToExpiry,
      result: result
    }
    newPresetOptions.push(newOption)
  })

  // 设置重建的预设组合
  presetOptions.value = newPresetOptions

  ElMessage.success(`已恢复组合"${savedCombo.name}"，共${newPresetOptions.length}个合约`)
  showSavedDialog.value = false
}

// 删除收藏的组合
const handleDeleteSavedCombination = (index: number) => {
  const combo = savedCombinations.value[index]
  if (deleteSavedVolatilityCombination(combo.id)) {
    savedCombinations.value.splice(index, 1)
    ElMessage.success('已删除收藏的组合')
  } else {
    ElMessage.error('删除失败')
  }
}

// 格式化持仓希腊字母
const formatPositionGreek = (option: PresetOption, greek: 'delta' | 'gamma'): string => {
  if (!option.result) return '-'
  const positionMultiplier = option.direction === 'buy' ? 1 : -1
  const value = option.result[greek] * option.quantity * positionMultiplier
  return formatNumber(value, 4)
}

// 格式化单个合约希腊字母（不乘以数量）
const formatSingleGreek = (option: PresetOption, greek: 'delta' | 'gamma'): string => {
  if (!option.result) return '-'
  const value = option.result[greek]
  return formatNumber(value, 4)
}

// 获取合约价值显示类型
const getContractValueType = (option: PresetOption): string => {
  if (!option.result) return ''
  const positionMultiplier = option.direction === 'buy' ? 1 : -1
  const contractValue = option.result.price * option.quantity * 10000 * positionMultiplier
  return contractValue >= 0 ? 'success' : 'danger'
}

// 格式化合约价值
const formatContractValue = (option: PresetOption): string => {
  if (!option.result) return '-'
  const positionMultiplier = option.direction === 'buy' ? 1 : -1
  const contractValue = option.result.price * option.quantity * 10000 * positionMultiplier
  return formatCurrency(contractValue)
}

// 合计行方法
const getPresetSummaries = (param: any) => {
  const {columns} = param
  const sums: string[] = []
  columns.forEach((column: any, index: number) => {
    if (index === 0) {
      // 序号列显示"合计"
      sums[index] = '合计'
      return
    }
    if (index === 1 || index === 2 || index === 3 || index === 4 || index === 5 || index === 6 || index === 9 || index === 10) {
      // 标的代码、期权类型、行权价、标的价格、合约价格、买卖方向、隐含波动率、到期天数
      sums[index] = '-'
      return
    }
    if (index === 7) {
      // 数量合计
      sums[index] = presetOptions.value.reduce((sum, opt) => sum + opt.quantity, 0).toString()
      return
    }
    if (index === 8) {
      // 合约价值合计
      sums[index] = formatCurrency(combinationSummary.value.totalValue)
      return
    }
    if (index === 11) {
      // Delta合计
      sums[index] = formatNumber(combinationSummary.value.totalDelta, 4)
      return
    }
    if (index === 12) {
      // Gamma合计
      sums[index] = formatNumber(combinationSummary.value.totalGamma, 4)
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

  if (chartData.value.length === 0) {
    chartInstance.clear()
    return
  }

  // 计算X轴范围
  let xMin, xMax
  if (chartType.value === 'price' && presetOptions.value.length > 0) {
    const strikePrices = presetOptions.value.map(opt => opt.strikePrice)
    xMin = Math.min(...strikePrices) - 0.5
    xMax = Math.max(...strikePrices) + 0.5
  } else {
    xMin = Math.min(...chartData.value.map(point => point.x))
    xMax = Math.max(...chartData.value.map(point => point.x))
  }

  const option = {
    title: {
      text: chartType.value === 'price' ? '合约价值变化图 - 价格变化' : '合约价值变化图 - 天数变化',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const data = params[0]
        if (!data) return ''
        const xLabel = chartType.value === 'price' ? '标的价格' : '到期天数'
        return `
          ${xLabel}: ${formatNumber(data.axisValue, 2)}<br/>
          组合价值: ${formatCurrency(data.value[1])}<br/>
          盈亏变动: ${formatCurrency(data.value[1] - combinationSummary.value.totalValue)}
        `
      }
    },
    grid: {
      left: '10%',
      right: '10%',
      bottom: '10%',
      top: '10%'
    },
    xAxis: {
      type: 'value',
      name: chartType.value === 'price' ? '标的价格' : '到期天数',
      nameLocation: 'middle',
      nameGap: 25,
      min: xMin,
      max: xMax
    },
    yAxis: {
      type: 'value',
      name: '组合价值',
      nameLocation: 'middle',
      nameGap: 40
    },
    series: [{
      name: '组合价值',
      type: 'line',
      smooth: true,
      data: chartData.value.map(point => [point.x, point.y]),
      lineStyle: {
        width: 2,
        color: '#1976d2'
      }
    },
      // 成本价线（当有预设组合时显示）
      ...(presetOptions.value.length > 0 ? [{
        name: '成本价',
        type: 'line',
        data: [[xMin, combinationSummary.value.totalValue], [xMax, combinationSummary.value.totalValue]],
        lineStyle: {
          width: 2,
          color: '#ff4444',
          type: 'dashed'
        },
        symbol: 'none',
        label: {
          show: true,
          position: 'end',
          formatter: `成本价: ${formatCurrency(combinationSummary.value.totalValue)}`,
          backgroundColor: 'rgba(255, 68, 68, 0.8)',
          color: '#fff',
          padding: [4, 8],
          borderRadius: 4,
          fontSize: 12
        }
      }] : [])]
  }

  chartInstance.setOption(option, true)
}

const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

// 监听图表数据变化，更新图表
watch(chartData, () => {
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

  // 加载收藏的组合
  loadSavedCombinations()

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
.volatility-analysis {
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
              display: flex;
              align-items: center;
              gap: 12px;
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

        .params-container {
          height: 100%;
          border: 1px solid #e4e7ed;
          border-radius: 6px;
          background: #fff;
          display: flex;
          flex-direction: column;

          .params-header {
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

      .preset-container {
        height: 100%;
        border: 1px solid #e4e7ed;
        border-radius: 6px;
        background: #fff;
        display: flex;
        flex-direction: column;

        .preset-header {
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

        .preset-content {
          flex: 1;
          padding: 8px;
          overflow: hidden;

          .preset-table {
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