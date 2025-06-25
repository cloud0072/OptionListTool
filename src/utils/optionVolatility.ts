// 期权波动率分析工具函数
// 基于Black-Scholes模型的期权定价和波动分析

export type OptionType = 'call' | 'put'
export type Direction = 'buy' | 'sell'

// 预设期权配置
export interface PresetOption {
  id: string
  underlyingCode: string
  strikePrice: number
  optionType: OptionType
  quantity: number
  direction: Direction
  volatility: number
  timeToExpiry: number
  result: OptionResult
}

// 期权计算结果
export interface OptionResult {
  price: number
  delta: number
  gamma: number
  theta: number
  vega: number
}

// 图表数据点
export interface ChartDataPoint {
  x: number
  y: number
}

// 期权计算参数
export interface OptionParams {
  underlyingPrice: number
  strikePrice: number
  timeToExpiry: number
  riskFreeRate: number
  volatility: number
  optionType: OptionType
}

/**
 * 标准正态分布累积分布函数
 */
function normalCDF(x: number): number {
  // 使用近似公式计算标准正态分布的累积分布函数
  const sign = x >= 0 ? 1 : -1
  x = Math.abs(x) / Math.sqrt(2)

  // Abramowitz and Stegun approximation
  const a1 = 0.254829592
  const a2 = -0.284496736
  const a3 = 1.421413741
  const a4 = -1.453152027
  const a5 = 1.061405429
  const p = 0.3275911

  const t = 1.0 / (1.0 + p * x)
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x)

  return 0.5 * (1.0 + sign * y)
}

/**
 * 标准正态分布概率密度函数
 */
function normalPDF(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI)
}

/**
 * 计算期权价格和希腊字母 (Black-Scholes模型)
 */
export function calculateOption(params: OptionParams): OptionResult {
  const {underlyingPrice, strikePrice, timeToExpiry, riskFreeRate, volatility, optionType} = params

  // 将天数转换为年
  const T = timeToExpiry / 365

  if (T <= 0) {
    // 到期时的内在价值
    const intrinsicValue = optionType === 'call'
      ? Math.max(0, underlyingPrice - strikePrice)
      : Math.max(0, strikePrice - underlyingPrice)

    return {
      price: intrinsicValue,
      delta: optionType === 'call' ? (underlyingPrice > strikePrice ? 1 : 0) : (underlyingPrice < strikePrice ? -1 : 0),
      gamma: 0,
      theta: 0,
      vega: 0
    }
  }

  // Black-Scholes公式参数
  const d1 = (Math.log(underlyingPrice / strikePrice) + (riskFreeRate + 0.5 * volatility * volatility) * T) / (volatility * Math.sqrt(T))
  const d2 = d1 - volatility * Math.sqrt(T)

  const Nd1 = normalCDF(d1)
  const Nd2 = normalCDF(d2)
  const nd1 = normalPDF(d1)

  let price: number
  let delta: number

  if (optionType === 'call') {
    // 认购期权
    price = underlyingPrice * Nd1 - strikePrice * Math.exp(-riskFreeRate * T) * Nd2
    delta = Nd1
  } else {
    // 认沽期权
    price = strikePrice * Math.exp(-riskFreeRate * T) * normalCDF(-d2) - underlyingPrice * normalCDF(-d1)
    delta = Nd1 - 1
  }

  // 希腊字母计算
  const gamma = nd1 / (underlyingPrice * volatility * Math.sqrt(T))
  const theta = optionType === 'call'
    ? (-underlyingPrice * nd1 * volatility / (2 * Math.sqrt(T)) - riskFreeRate * strikePrice * Math.exp(-riskFreeRate * T) * Nd2) / 365
    : (-underlyingPrice * nd1 * volatility / (2 * Math.sqrt(T)) + riskFreeRate * strikePrice * Math.exp(-riskFreeRate * T) * normalCDF(-d2)) / 365
  const vega = underlyingPrice * nd1 * Math.sqrt(T) / 100 // 除以100转换为百分比变化

  return {
    price: Math.max(0, price),
    delta,
    gamma,
    theta,
    vega
  }
}

/**
 * 生成价格变化的图表数据
 */
export function generatePriceChangeData(
  presetOptions: PresetOption[],
  targetTimeToExpiry: number,
  riskFreeRate: number
): ChartDataPoint[] {
  if (presetOptions.length === 0) return []

  // 计算价格范围
  const strikePrices = presetOptions.map(opt => opt.strikePrice)
  const minStrike = Math.min(...strikePrices)
  const maxStrike = Math.max(...strikePrices)
  const priceMin = Math.max(0, minStrike - 0.5)
  const priceMax = maxStrike + 0.5

  const points: ChartDataPoint[] = []
  const step = (priceMax - priceMin) / 100

  for (let price = priceMin; price <= priceMax; price += step) {
    let totalValue = 0

    presetOptions.forEach(option => {
      const result = calculateOption({
        underlyingPrice: price,
        strikePrice: option.strikePrice,
        timeToExpiry: targetTimeToExpiry,
        riskFreeRate,
        volatility: option.volatility,
        optionType: option.optionType
      })

      const positionMultiplier = option.direction === 'buy' ? 1 : -1
      const contractValue = result.price * option.quantity * 10000 * positionMultiplier
      totalValue += contractValue
    })

    points.push({x: price, y: totalValue})
  }

  return points
}

/**
 * 生成时间变化的图表数据
 */
export function generateTimeChangeData(
  presetOptions: PresetOption[],
  targetPrice: number,
  riskFreeRate: number
): ChartDataPoint[] {
  if (presetOptions.length === 0) return []

  const points: ChartDataPoint[] = []
  const maxTime = Math.max(...presetOptions.map(opt => opt.timeToExpiry))

  for (let days = 0; days <= maxTime; days += 1) {
    let totalValue = 0

    presetOptions.forEach(option => {
      const result = calculateOption({
        underlyingPrice: targetPrice,
        strikePrice: option.strikePrice,
        timeToExpiry: days,
        riskFreeRate,
        volatility: option.volatility,
        optionType: option.optionType
      })

      const positionMultiplier = option.direction === 'buy' ? 1 : -1
      const contractValue = result.price * option.quantity * 10000 * positionMultiplier
      totalValue += contractValue
    })

    points.push({x: days, y: totalValue})
  }

  return points
}