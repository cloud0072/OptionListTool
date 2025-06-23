import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { fetchAllOptionData, formatOptionData } from '@/services/optionApi'
import type { OptionData, FilterOptions, SortConfig } from '@/types/option'

export const useOptionStore = defineStore('option', () => {
  // 状态
  const data = ref<OptionData[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const lastUpdateTime = ref<string>('')

  // 筛选和排序状态
  const filters = ref<FilterOptions>({
    optionType: 'all',
    minVolatility: undefined,
    maxVolatility: undefined,
    underlying: '',
    expiryMonth: ''
  })

  const sortConfig = ref<SortConfig>({
    key: 'f12',
    direction: 'asc'
  })

  // 计算属性
  const filteredData = computed(() => {
    let filtered = [...data.value]

    // 期权类型过滤
    if (filters.value.optionType && filters.value.optionType !== 'all') {
      filtered = filtered.filter(item => {
        if (filters.value.optionType === 'call') {
          return item.f14.includes('购') || item.f14.includes('CALL')
        } else if (filters.value.optionType === 'put') {
          return item.f14.includes('沽') || item.f14.includes('PUT')
        }
        return true
      })
    }

    // 标的代码过滤
    if (filters.value.underlying) {
      filtered = filtered.filter(item => item.f331 === filters.value.underlying)
    }

    // 到期月份过滤
    if (filters.value.expiryMonth) {
      filtered = filtered.filter(item => {
        const month = (item.f301 + '').substring(0, 6)
        return month === filters.value.expiryMonth
      })
    }

    // 波动率范围过滤
    if (filters.value.minVolatility !== undefined) {
      filtered = filtered.filter(item => item.f249 >= filters.value.minVolatility!)
    }
    if (filters.value.maxVolatility !== undefined) {
      filtered = filtered.filter(item => item.f249 <= filters.value.maxVolatility!)
    }

    // 排序
    if (sortConfig.value.key && sortConfig.value.direction) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.value.key!]
        const bValue = b[sortConfig.value.key!]
        
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortConfig.value.direction === 'asc' ? aValue - bValue : bValue - aValue
        }
        
        const aStr = String(aValue).toLowerCase()
        const bStr = String(bValue).toLowerCase()
        
        if (sortConfig.value.direction === 'asc') {
          return aStr.localeCompare(bStr)
        } else {
          return bStr.localeCompare(aStr)
        }
      })
    }

    return filtered
  })

  const uniqueUnderlyings = computed(() => {
    const underlyings = new Map<string, string>()
    
    data.value.forEach(option => {
      if (option.f331 && option.f333) {
        underlyings.set(option.f331, option.f333)
      }
    })
    
    return Array.from(underlyings.entries())
      .map(([code, name]) => ({ code, name }))
      .sort((a, b) => a.code.localeCompare(b.code))
  })

  const uniqueExpiryMonths = computed(() => {
    const months = new Set<string>()
    
    data.value.forEach(option => {
      const month = (option.f301 + '').substring(0, 6)
      if (month && month.length === 6) {
        months.add(month)
      }
    })
    
    return Array.from(months).sort()
  })

  // 动作
  async function fetchOptionData() {
    console.log('🚀 Pinia Store: 开始获取期权数据...')
    loading.value = true
    error.value = null

    try {
      const rawData = await fetchAllOptionData()
      console.log(`✅ Pinia Store: 获取到 ${rawData.length} 条原始数据`)
      
      const formattedData = formatOptionData(rawData)
      console.log(`✅ Pinia Store: 格式化完成，处理了 ${formattedData.length} 条数据`)
      
      // 按合约代码排序
      const sortedData = formattedData.sort((a, b) => {
        return a.f12.localeCompare(b.f12)
      })
      console.log(`✅ Pinia Store: 按合约代码排序完成`)
      
      data.value = sortedData
      lastUpdateTime.value = new Date().toLocaleString('zh-CN')
      
      return sortedData
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '数据加载失败'
      error.value = errorMessage
      throw err
    } finally {
      loading.value = false
    }
  }

  function clearError() {
    error.value = null
  }

  function updateFilters(newFilters: Partial<FilterOptions>) {
    filters.value = { ...filters.value, ...newFilters }
  }

  function updateSort(newSortConfig: SortConfig) {
    sortConfig.value = newSortConfig
  }

  function resetFilters() {
    filters.value = {
      optionType: 'all',
      minVolatility: undefined,
      maxVolatility: undefined,
      underlying: '',
      expiryMonth: ''
    }
  }

  return {
    // 状态
    data,
    loading,
    error,
    lastUpdateTime,
    filters,
    sortConfig,
    // 计算属性
    filteredData,
    uniqueUnderlyings,
    uniqueExpiryMonths,
    // 动作
    fetchOptionData,
    clearError,
    updateFilters,
    updateSort,
    resetFilters
  }
}) 