<template>
  <div class="profit-loss-chart">
    <h4 class="chart-title">{{ title }}</h4>
    <div class="chart-container">
      <svg :width="width" :height="height" class="chart-svg">
        <!-- 背景 -->
        <rect :width="width" :height="height" fill="white" />

        <!-- 网格线 -->
        <g v-for="ratio in [0, 0.25, 0.5, 0.75, 1]" :key="ratio">
          <!-- 垂直网格线 -->
          <line
            :x1="margin.left + ratio * chartWidth"
            :y1="margin.top"
            :x2="margin.left + ratio * chartWidth"
            :y2="height - margin.bottom"
            stroke="#f0f0f0"
            stroke-width="1"
          />
          <!-- 水平网格线 -->
          <line
            :x1="margin.left"
            :y1="margin.top + ratio * chartHeight"
            :x2="width - margin.right"
            :y2="margin.top + ratio * chartHeight"
            stroke="#f0f0f0"
            stroke-width="1"
          />
        </g>

        <!-- 零轴线 -->
        <line
          :x1="margin.left"
          :y1="margin.top + breakEvenY"
          :x2="width - margin.right"
          :y2="margin.top + breakEvenY"
          stroke="#666"
          stroke-width="2"
          stroke-dasharray="5,5"
        />

        <!-- 损益曲线 -->
        <path
          :d="pathData"
          fill="none"
          stroke="#409eff"
          stroke-width="3"
        />

        <!-- 标记盈亏平衡点 -->
        <g v-if="breakEvenPoints.length > 0">
          <circle
            v-for="(point, index) in breakEvenPoints"
            :key="index"
            :cx="margin.left + xScale(point)"
            :cy="margin.top + breakEvenY"
            r="4"
            fill="#f56c6c"
            stroke="white"
            stroke-width="2"
          />
        </g>

        <!-- X轴 -->
        <line
          :x1="margin.left"
          :y1="height - margin.bottom"
          :x2="width - margin.right"
          :y2="height - margin.bottom"
          stroke="#333"
          stroke-width="1"
        />

        <!-- Y轴 -->
        <line
          :x1="margin.left"
          :y1="margin.top"
          :x2="margin.left"
          :y2="height - margin.bottom"
          stroke="#333"
          stroke-width="1"
        />

        <!-- X轴标签 -->
        <text :x="width / 2" :y="height - 5" text-anchor="middle" font-size="12" fill="#666">
          标的价格
        </text>

        <!-- Y轴标签 -->
        <text 
          x="15" 
          :y="height / 2" 
          text-anchor="middle" 
          font-size="12" 
          fill="#666"
          :transform="`rotate(-90, 15, ${height / 2})`"
        >
          损益
        </text>

        <!-- X轴刻度标签 -->
        <text
          v-for="(value, i) in xTickValues"
          :key="i"
          :x="margin.left + (i * chartWidth / (xTickValues.length - 1))"
          :y="height - margin.bottom + 15"
          text-anchor="middle"
          font-size="10"
          fill="#666"
        >
          {{ value.toFixed(2) }}
        </text>
      </svg>
    </div>
    <p class="chart-info" v-if="strategyType === 'single'">
      行权价: {{ strikePrice.toFixed(2) }} | 权利金: {{ premium.toFixed(3) }}
    </p>
    <p class="chart-info" v-else-if="strategyDescription">
      {{ strategyDescription }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

interface Props {
  title: string
  strikePrice?: number
  premium?: number
  optionType?: 'call' | 'put'
  position?: 'long' | 'short'
  strategyType?: 'single' | 'bull-spread' | 'bear-spread' | 'butterfly' | 'iron-condor' | 'straddle'
  strikePrices?: number[]
  premiums?: number[]
}

const props = withDefaults(defineProps<Props>(), {
  strikePrice: 3.0,
  premium: 0.1,
  optionType: 'call',
  position: 'long',
  strategyType: 'single',
  strikePrices: () => [],
  premiums: () => []
})

// 图表尺寸设置
const width = 400
const height = 250
const margin = { top: 20, right: 20, bottom: 40, left: 50 }
const chartWidth = width - margin.left - margin.right
const chartHeight = height - margin.top - margin.bottom

// 计算损益数据
const chartData = computed(() => {
  const data = []
  let minPrice: number, maxPrice: number

  // 根据策略类型确定价格范围
  if (props.strategyType === 'single') {
    minPrice = props.strikePrice - 1
    maxPrice = props.strikePrice + 1
  } else if (props.strikePrices.length > 0) {
    const min = Math.min(...props.strikePrices)
    const max = Math.max(...props.strikePrices)
    minPrice = min - 0.5
    maxPrice = max + 0.5
  } else {
    minPrice = 2.5
    maxPrice = 3.5
  }

  const step = 0.02

  for (let price = minPrice; price <= maxPrice; price += step) {
    let profitLoss = 0

    switch (props.strategyType) {
      case 'single':
        profitLoss = calculateSingleOptionPL(price)
        break
      case 'bull-spread':
        profitLoss = calculateBullSpreadPL(price)
        break
      case 'bear-spread':
        profitLoss = calculateBearSpreadPL(price)
        break
      case 'butterfly':
        profitLoss = calculateButterflyPL(price)
        break
      case 'iron-condor':
        profitLoss = calculateIronCondorPL(price)
        break
      case 'straddle':
        profitLoss = calculateStraddlePL(price)
        break
    }

    data.push({ x: price, y: profitLoss })
  }
  return data
})

// 单一期权损益计算
const calculateSingleOptionPL = (price: number) => {
  let profitLoss = 0
  
  if (props.optionType === 'call') {
    const intrinsicValue = Math.max(0, price - props.strikePrice)
    if (props.position === 'long') {
      profitLoss = intrinsicValue - props.premium
    } else {
      profitLoss = props.premium - intrinsicValue
    }
  } else { // put
    const intrinsicValue = Math.max(0, props.strikePrice - price)
    if (props.position === 'long') {
      profitLoss = intrinsicValue - props.premium
    } else {
      profitLoss = props.premium - intrinsicValue
    }
  }
  
  return profitLoss
}

// 牛市价差损益计算
const calculateBullSpreadPL = (price: number) => {
  // 认购牛市价差：买入低行权价认购，卖出高行权价认购
  const lowStrike = props.strikePrices[0] || 2.8
  const highStrike = props.strikePrices[1] || 3.2
  const lowPremium = props.premiums[0] || 0.15
  const highPremium = props.premiums[1] || 0.05
  
  const lowCallPL = Math.max(0, price - lowStrike) - lowPremium  // 买入低行权价认购
  const highCallPL = highPremium - Math.max(0, price - highStrike)  // 卖出高行权价认购
  
  return lowCallPL + highCallPL
}

// 熊市价差损益计算
const calculateBearSpreadPL = (price: number) => {
  // 认沽熊市价差：买入高行权价认沽，卖出低行权价认沽
  const lowStrike = props.strikePrices[0] || 2.8
  const highStrike = props.strikePrices[1] || 3.2
  const lowPremium = props.premiums[0] || 0.05
  const highPremium = props.premiums[1] || 0.15
  
  const lowPutPL = lowPremium - Math.max(0, lowStrike - price)  // 卖出低行权价认沽
  const highPutPL = Math.max(0, highStrike - price) - highPremium  // 买入高行权价认沽
  
  return lowPutPL + highPutPL
}

// 蝶式组合损益计算
const calculateButterflyPL = (price: number) => {
  // 认购蝶式：买入低行权价认购，卖出2张中行权价认购，买入高行权价认购
  const lowStrike = props.strikePrices[0] || 2.7
  const midStrike = props.strikePrices[1] || 3.0
  const highStrike = props.strikePrices[2] || 3.3
  const lowPremium = props.premiums[0] || 0.25
  const midPremium = props.premiums[1] || 0.1
  const highPremium = props.premiums[2] || 0.02
  
  const lowCallPL = Math.max(0, price - lowStrike) - lowPremium  // 买入低行权价认购
  const midCallPL = 2 * (midPremium - Math.max(0, price - midStrike))  // 卖出2张中行权价认购
  const highCallPL = Math.max(0, price - highStrike) - highPremium  // 买入高行权价认购
  
  return lowCallPL + midCallPL + highCallPL
}

// 铁鹰组合损益计算
const calculateIronCondorPL = (price: number) => {
  // 铁鹰组合：卖出低行权价认沽，买入更低行权价认沽，卖出高行权价认购，买入更高行权价认购
  const lowPutStrike = props.strikePrices[0] || 2.7
  const lowCallStrike = props.strikePrices[1] || 2.9
  const highCallStrike = props.strikePrices[2] || 3.1
  const highPutStrike = props.strikePrices[3] || 3.3
  
  const lowPutPremium = props.premiums[0] || 0.02
  const lowCallPremium = props.premiums[1] || 0.08
  const highCallPremium = props.premiums[2] || 0.08
  const highPutPremium = props.premiums[3] || 0.02
  
  const lowPutPL = lowPutPremium - Math.max(0, lowPutStrike - price)  // 卖出低行权价认沽
  const veryLowPutPL = Math.max(0, lowPutStrike - 0.2 - price) - 0.01  // 买入更低行权价认沽
  const highCallPL = highCallPremium - Math.max(0, price - highCallStrike)  // 卖出高行权价认购
  const veryHighCallPL = Math.max(0, price - (highPutStrike)) - 0.01  // 买入更高行权价认购
  
  return lowPutPL + veryLowPutPL + highCallPL + veryHighCallPL
}

// 跨式组合损益计算
const calculateStraddlePL = (price: number) => {
  // 长跨式组合：买入认购期权和认沽期权（相同行权价）
  const strike = props.strikePrices[0] || 3.0
  const callPremium = props.premiums[0] || 0.1
  const putPremium = props.premiums[1] || 0.1
  
  const callPL = Math.max(0, price - strike) - callPremium  // 买入认购期权
  const putPL = Math.max(0, strike - price) - putPremium   // 买入认沽期权
  
  return callPL + putPL
}

// 计算比例尺
const xMin = computed(() => Math.min(...chartData.value.map(d => d.x)))
const xMax = computed(() => Math.max(...chartData.value.map(d => d.x)))
const yMin = computed(() => Math.min(...chartData.value.map(d => d.y), -0.2))
const yMax = computed(() => Math.max(...chartData.value.map(d => d.y), 0.2))

const xScale = (x: number) => ((x - xMin.value) / (xMax.value - xMin.value)) * chartWidth
const yScale = (y: number) => chartHeight - ((y - yMin.value) / (yMax.value - yMin.value)) * chartHeight

// 生成路径数据
const pathData = computed(() => {
  return chartData.value.map((d, i) =>
    `${i === 0 ? 'M' : 'L'} ${margin.left + xScale(d.x)} ${margin.top + yScale(d.y)}`
  ).join(' ')
})

// 零轴Y坐标
const breakEvenY = computed(() => yScale(0))

// 计算盈亏平衡点
const breakEvenPoints = computed(() => {
  const points: number[] = []
  
  for (let i = 0; i < chartData.value.length - 1; i++) {
    const current = chartData.value[i]
    const next = chartData.value[i + 1]
    
    // 检查是否跨越零轴
    if ((current.y <= 0 && next.y >= 0) || (current.y >= 0 && next.y <= 0)) {
      // 线性插值计算交点
      const ratio = Math.abs(current.y) / (Math.abs(current.y) + Math.abs(next.y))
      const breakEvenX = current.x + ratio * (next.x - current.x)
      points.push(breakEvenX)
    }
  }
  
  return points
})

// X轴刻度值
const xTickValues = computed(() => {
  const values = []
  const step = (xMax.value - xMin.value) / 4
  for (let i = 0; i <= 4; i++) {
    values.push(xMin.value + i * step)
  }
  return values
})

// 策略描述
const strategyDescription = computed(() => {
  switch (props.strategyType) {
    case 'bull-spread':
      return '牛市价差：买入低行权价认购，卖出高行权价认购'
    case 'bear-spread':
      return '熊市价差：买入高行权价认沽，卖出低行权价认沽'
    case 'butterfly':
      return '蝶式组合：买入外侧期权，卖出2张中间期权'
    case 'iron-condor':
      return '铁鹰组合：在区间外卖出期权，在区间内保护'
    case 'straddle':
      return '跨式组合：买入相同行权价的认购和认沽期权'
    default:
      return ''
  }
})
</script>

<style lang="scss" scoped>
.profit-loss-chart {
  margin-bottom: 24px;
  text-align: center;
  
  .chart-title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 16px;
    color: #303133;
  }
  
  .chart-container {
    display: flex;
    justify-content: center;
    margin-bottom: 8px;
  }
  
  .chart-svg {
    border: 1px solid #ddd;
    border-radius: 4px;
  }
  
  .chart-info {
    font-size: 12px;
    color: #909399;
    margin: 8px 0 0;
  }
}
</style> 