import { OptionData, OptionPosition, ProfitLossPoint, InflectionPoint, ProfitLossAnalysis } from '@/types/option'

/**
 * 判断是否为认购期权
 */
export function isCallOption(name: string): boolean {
  return name.includes('购') || name.toUpperCase().includes('C')
}

/**
 * 计算开仓成本
 */
export function calculateOpeningCost(position: OptionPosition): number {
  const { quantity, premium } = position
  
  // 买入期权：支付权利金（成本为正）
  // 卖出期权：收取权利金（成本为负）
  const buySellCoefficient = quantity > 0 ? 1 : -1
  // premium已经是万分之一元单位，quantity是手数
  // 每手对应10000份标的，所以实际成本 = premium * quantity * 10000 / 10000 = premium * quantity
  const openingCost = premium * Math.abs(quantity) * buySellCoefficient
  
  return openingCost
}

/**
 * 计算单个期权在到期时的价值
 */
export function calculateExpiryValue(
  position: OptionPosition,
  underlyingPrice: number
): number {
  const { option, quantity } = position
  const strikePrice = option.f161 / 1000 // 行权价转换为元
  const isCall = isCallOption(option.f14)
  
  let intrinsicValue = 0
  
  if (isCall) {
    // 认购期权内在价值：虚值平值为0，实值为标的价格-行权价
    intrinsicValue = Math.max(0, underlyingPrice - strikePrice)
  } else {
    // 认沽期权内在价值：虚值平值为0，实值为行权价-标的价格
    intrinsicValue = Math.max(0, strikePrice - underlyingPrice)
  }
  
  // 买入期权：获得内在价值
  // 卖出期权：支付内在价值
  const buySellCoefficient = quantity > 0 ? 1 : -1
  // intrinsicValue是元单位，需要转换为万分之一元单位与premium保持一致
  // 每手10000份，所以总价值 = intrinsicValue * quantity * 10000，转为万分之一元单位
  const expiryValue = intrinsicValue * Math.abs(quantity) * buySellCoefficient * 10000
  
  return expiryValue
}

/**
 * 计算组合的总损益
 */
export function calculateCombinationProfitLoss(
  positions: OptionPosition[],
  underlyingPrice: number
): number {
  // 计算总开仓成本
  const totalOpeningCost = positions.reduce((sum, position) => {
    return sum + calculateOpeningCost(position)
  }, 0)
  
  // 计算总到期价值
  const totalExpiryValue = positions.reduce((sum, position) => {
    return sum + calculateExpiryValue(position, underlyingPrice)
  }, 0)
  
  // 损益 = 到期价值 - 开仓成本
  return totalExpiryValue - totalOpeningCost
}

/**
 * 计算组合在不同标的价格下的损益点
 */
export function calculateCombinationProfitLossPoints(
  positions: OptionPosition[],
  priceRange: { min: number; max: number; step: number }
): ProfitLossPoint[] {
  const points: ProfitLossPoint[] = []
  
  for (let price = priceRange.min; price <= priceRange.max; price += priceRange.step) {
    const profit = calculateCombinationProfitLoss(positions, price)
    points.push({ price, profit })
  }
  
  return points
}

/**
 * 寻找拐点（损益曲线斜率变化的点）
 */
export function findInflectionPoints(points: ProfitLossPoint[]): InflectionPoint[] {
  const inflectionPoints: InflectionPoint[] = []
  
  if (points.length < 3) return inflectionPoints
  
  for (let i = 1; i < points.length - 1; i++) {
    const prevSlope = points[i].profit - points[i - 1].profit
    const nextSlope = points[i + 1].profit - points[i].profit
    
         // 如果斜率发生显著变化，认为是拐点
     if (Math.abs(prevSlope - nextSlope) > 0.1) {
       let type: 'max' | 'min' | 'breakeven' = 'breakeven'
       
       // 判断拐点类型
       if (prevSlope > 0 && nextSlope < 0) {
         type = 'max' // 极大值点
       } else if (prevSlope < 0 && nextSlope > 0) {
         type = 'min' // 极小值点
       } else if (Math.abs(points[i].profit) < 10) {
         type = 'breakeven' // 接近0的点视为盈亏平衡点
       }
       
       inflectionPoints.push({
         price: points[i].price,
         profit: points[i].profit,
         type
       })
     }
  }
  
  return inflectionPoints
}

/**
 * 寻找盈亏平衡点（损益为0的点）
 */
export function findBreakevenPoints(points: ProfitLossPoint[]): number[] {
  const breakevenPoints: number[] = []
  
  for (let i = 0; i < points.length - 1; i++) {
    const current = points[i]
    const next = points[i + 1]
    
    // 如果当前点和下一点的损益符号不同，说明有盈亏平衡点
    if (current.profit * next.profit < 0) {
      // 线性插值计算精确的盈亏平衡点
      const ratio = Math.abs(current.profit) / (Math.abs(current.profit) + Math.abs(next.profit))
      const breakevenPrice = current.price + ratio * (next.price - current.price)
      breakevenPoints.push(breakevenPrice)
    }
  }
  
  return breakevenPoints
}

/**
 * 完整的损益分析
 */
export function analyzeProfitLoss(positions: OptionPosition[]): ProfitLossAnalysis {
  if (positions.length === 0) {
    return {
      points: [],
      inflectionPoints: [],
      maxProfit: 0,
      maxLoss: 0,
      breakevenPoints: [],
      priceRange: { min: 0, max: 0 }
    }
  }
  
  // 确定价格范围：只根据当前组合的行权价范围
  const strikePrices = positions.map(p => p.option.f161 / 1000)
  const minStrike = Math.min(...strikePrices)
  const maxStrike = Math.max(...strikePrices)
  
  const priceRange = {
    min: Math.max(0, minStrike - 0.5), // 最小行权价-0.5，确保价格不为负
    max: maxStrike + 0.5, // 最大行权价+0.5
    step: 0.01
  }
  
  // 计算损益曲线
  const points = calculateCombinationProfitLossPoints(positions, priceRange)
  
  // 寻找拐点（导数为零的点）
  const inflectionPoints = findInflectionPoints(points)
  
  // 寻找盈亏平衡点
  const breakevenPoints = findBreakevenPoints(points)
  
  // 计算最大收益和最大损失
  const profits = points.map(p => p.profit)
  const maxProfit = Math.max(...profits)
  const maxLoss = Math.min(...profits)
  
  return {
    points,
    inflectionPoints,
    maxProfit,
    maxLoss,
    breakevenPoints,
    priceRange: { min: priceRange.min, max: priceRange.max }
  }
}

/**
 * 计算到期天数
 */
export function calculateDaysToExpiry(expiryDate: string | number): number {
  if (!expiryDate) return 0
  
  // 将数字或字符串转换为字符串
  const dateStr = expiryDate.toString()
  
  // 确保日期字符串长度为8位 (YYYYMMDD)
  if (dateStr.length !== 8) return 0
  
  try {
    const expiry = new Date(
      parseInt(dateStr.substring(0, 4)),
      parseInt(dateStr.substring(4, 6)) - 1,
      parseInt(dateStr.substring(6, 8))
    )
    
    // 检查日期是否有效
    if (isNaN(expiry.getTime())) return 0
    
    const today = new Date()
    const diffTime = expiry.getTime() - today.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  } catch (error) {
    console.error('计算到期天数失败:', error)
    return 0
  }
} 