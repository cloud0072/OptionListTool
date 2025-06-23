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
          :x="margin.left + (i * chartWidth / 2)"
          :y="height - margin.bottom + 15"
          text-anchor="middle"
          font-size="10"
          fill="#666"
        >
          {{ value.toFixed(2) }}
        </text>
      </svg>
    </div>
    <p class="chart-info">
      行权价: {{ strikePrice.toFixed(2) }} | 权利金: {{ premium.toFixed(3) }}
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
}

const props = withDefaults(defineProps<Props>(), {
  strikePrice: 3.0,
  premium: 0.1,
  optionType: 'call',
  position: 'long'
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
  const minPrice = props.strikePrice - 1
  const maxPrice = props.strikePrice + 1
  const step = 0.05

  for (let price = minPrice; price <= maxPrice; price += step) {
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

    data.push({ x: price, y: profitLoss })
  }
  return data
})

// 计算比例尺
const xMin = computed(() => Math.min(...chartData.value.map(d => d.x)))
const xMax = computed(() => Math.max(...chartData.value.map(d => d.x)))
const yMin = computed(() => Math.min(...chartData.value.map(d => d.y)))
const yMax = computed(() => Math.max(...chartData.value.map(d => d.y)))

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

// X轴刻度值
const xTickValues = computed(() => [
  xMin.value, 
  (xMin.value + xMax.value) / 2, 
  xMax.value
])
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