// 本地存储工具类
// 用于保存和管理期权组合数据

import type {PresetOption} from './optionVolatility'

export interface SavedCombination {
  id: string
  name: string
  positions: Array<{
    contractCode: string
    quantity: number
    premium: number
  }>
  createdAt: string
}

// 波动率分析组合存储接口
export interface SavedVolatilityCombination {
  id: string
  name: string
  options: Array<{
    underlyingCode: string
    strikePrice: number
    optionType: 'call' | 'put'
    quantity: number
    direction: 'buy' | 'sell'
    volatility: number
    timeToExpiry: number
  }>
  riskFreeRate: number
  underlyingPrice: number
  timestamp: string
}

const STORAGE_KEY = 'optionCombinations'
const VOLATILITY_STORAGE_KEY = 'volatilityCombinations'

// 期权组合相关函数
export function saveCombination(combination: SavedCombination): void {
  try {
    const saved = getSavedCombinations()
    saved.push(combination)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
  } catch (error) {
    console.error('保存组合失败:', error)
    throw new Error('保存组合失败')
  }
}

export function getSavedCombinations(): SavedCombination[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch (error) {
    console.error('获取保存的组合失败:', error)
    return []
  }
}

export function deleteCombination(id: string): boolean {
  try {
    const saved = getSavedCombinations()
    const filtered = saved.filter(combo => combo.id !== id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
    return true
  } catch (error) {
    console.error('删除组合失败:', error)
    return false
  }
}

// 波动率分析组合相关函数
export function isLocalStorageSupported(): boolean {
  try {
    const test = 'test'
    localStorage.setItem(test, test)
    localStorage.removeItem(test)
    return true
  } catch (error) {
    return false
  }
}

export function saveVolatilityCombination(
  presetOptions: PresetOption[],
  riskFreeRate: number,
  underlyingPrice: number
): string {
  if (!isLocalStorageSupported()) {
    throw new Error('浏览器不支持本地存储功能')
  }

  if (presetOptions.length === 0) {
    throw new Error('预设组合为空，无法保存')
  }

  const id = `volatility_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  const name = `波动率组合_${new Date().toLocaleString()}`

  const combination: SavedVolatilityCombination = {
    id,
    name,
    options: presetOptions.map(opt => ({
      underlyingCode: opt.underlyingCode,
      strikePrice: opt.strikePrice,
      optionType: opt.optionType,
      quantity: opt.quantity,
      direction: opt.direction,
      volatility: opt.volatility,
      timeToExpiry: opt.timeToExpiry
    })),
    riskFreeRate,
    underlyingPrice,
    timestamp: new Date().toISOString()
  }

  try {
    const saved = getSavedVolatilityCombinations()
    saved.push(combination)
    localStorage.setItem(VOLATILITY_STORAGE_KEY, JSON.stringify(saved))
    return id
  } catch (error) {
    throw new Error('保存失败，请检查存储空间')
  }
}

export function getSavedVolatilityCombinations(): SavedVolatilityCombination[] {
  if (!isLocalStorageSupported()) {
    return []
  }

  try {
    const saved = localStorage.getItem(VOLATILITY_STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch (error) {
    console.error('读取收藏的组合失败:', error)
    return []
  }
}

export function deleteSavedVolatilityCombination(id: string): boolean {
  if (!isLocalStorageSupported()) {
    return false
  }

  try {
    const saved = getSavedVolatilityCombinations()
    const filtered = saved.filter(combo => combo.id !== id)
    localStorage.setItem(VOLATILITY_STORAGE_KEY, JSON.stringify(filtered))
    return true
  } catch (error) {
    console.error('删除组合失败:', error)
    return false
  }
}