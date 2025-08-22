import { OptionPosition, ProfitLossPoint, InflectionPoint, ProfitLossAnalysis } from '@/types/option';

/**
 * 判断是否为认购期权
 */
export function isCallOption(name: string): boolean {
  return name.includes('购') || name.toUpperCase().includes('C');
}

/**
 * 计算开仓成本
 */
export function calculateOpeningCost(position: OptionPosition): number {
  const { quantity, premium } = position;
  
  // 买入期权：支付权利金（成本为正）
  // 卖出期权：收取权利金（成本为负）
  const buySellCoefficient = quantity > 0 ? 1 : -1;
  const openingCost = premium * Math.abs(quantity) * buySellCoefficient;
  
  return openingCost;
}

/**
 * 计算单个期权在到期时的价值
 */
export function calculateExpiryValue(
  position: OptionPosition,
  underlyingPrice: number
): number {
  const { option, quantity } = position;
  const strikePrice = option.f161 / 1000; // 行权价
  const isCall = isCallOption(option.f14);
  const contractMultiplier = 10000; // 每份合约代表10000份标的物，合约价不需要计算标的物的单位，但计算到期价值时需要根据标的物价格和数量计算
  
  let intrinsicValue = 0;
  
  if (isCall) {
    // 认购期权内在价值：虚值平值为0，实值为标的价格-行权价
    intrinsicValue = Math.max(0, underlyingPrice - strikePrice);
  } else {
    // 认沽期权内在价值：虚值平值为0，实值为行权价-标的价格
    intrinsicValue = Math.max(0, strikePrice - underlyingPrice);
  }
  
  // 买入期权：获得内在价值
  // 卖出期权：支付内在价值
  const buySellCoefficient = quantity > 0 ? 1 : -1;
  const expiryValue = intrinsicValue * Math.abs(quantity) * buySellCoefficient * contractMultiplier;
  
  return expiryValue;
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
    return sum + calculateOpeningCost(position);
  }, 0);
  
  // 计算总到期价值
  const totalExpiryValue = positions.reduce((sum, position) => {
    return sum + calculateExpiryValue(position, underlyingPrice);
  }, 0);
  
  // 损益 = 到期价值 - 开仓成本
  return totalExpiryValue - totalOpeningCost;
}

/**
 * 计算组合在不同标的价格下的损益点
 */
export function calculateCombinationProfitLossPoints(
  positions: OptionPosition[],
  priceRange: { min: number; max: number; step: number }
): ProfitLossPoint[] {
  const points: ProfitLossPoint[] = [];
  
  for (let price = priceRange.min; price <= priceRange.max; price += priceRange.step) {
    const profit = calculateCombinationProfitLoss(positions, price);
    points.push({ price, profit });
  }
  
  return points;
}

/**
 * 寻找拐点（导数为0的点）
 */
export function findInflectionPoints(points: ProfitLossPoint[]): InflectionPoint[] {
  const inflectionPoints: InflectionPoint[] = [];
  
  if (points.length < 3) return inflectionPoints;
  
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const current = points[i];
    const next = points[i + 1];
    
    // 计算左右两侧的斜率
    const leftSlope = (current.profit - prev.profit) / (current.price - prev.price);
    const rightSlope = (next.profit - current.profit) / (next.price - current.price);
    
    // 检查斜率变化（拐点）
    const slopeChange = Math.abs(leftSlope - rightSlope);
    
    if (slopeChange > 0.01) { // 阈值可调整
      let type: 'max' | 'min' | 'breakeven' = 'breakeven';
      
      // 判断拐点类型
      if (leftSlope > 0 && rightSlope < 0) {
        type = 'max'; // 极大值点
      } else if (leftSlope < 0 && rightSlope > 0) {
        type = 'min'; // 极小值点
      } else if (Math.abs(current.profit) < 10) { // 接近0的点视为盈亏平衡点
        type = 'breakeven';
      }
      
      inflectionPoints.push({
        price: current.price,
        profit: current.profit,
        type
      });
    }
  }
  
  return inflectionPoints;
}

/**
 * 寻找盈亏平衡点
 */
export function findBreakevenPoints(points: ProfitLossPoint[]): number[] {
  const breakevenPoints: number[] = [];
  
  for (let i = 0; i < points.length - 1; i++) {
    const current = points[i];
    const next = points[i + 1];
    
    // 检查是否跨越0轴
    if ((current.profit >= 0 && next.profit <= 0) || (current.profit <= 0 && next.profit >= 0)) {
      // 线性插值找到精确的盈亏平衡点
      const ratio = Math.abs(current.profit) / (Math.abs(current.profit) + Math.abs(next.profit));
      const breakevenPrice = current.price + ratio * (next.price - current.price);
      breakevenPoints.push(breakevenPrice);
    }
  }
  
  return breakevenPoints;
}

/**
 * 完整的损益分析
 * X轴为当前可选择合约的行权价格区间，Y轴为组合持有到期后的盈利额
 */
export function analyzeProfitLoss(positions: OptionPosition[]): ProfitLossAnalysis {
  if (positions.length === 0) {
    return {
      points: [],
      inflectionPoints: [],
      maxProfit: 0,
      maxLoss: 0,
      breakevenPoints: [],
      priceRange: { min: 0, max: 0, step: 0.01 }
    };
  }
  
  // 确定价格范围：扩大范围以填满整个图表
  const strikePrices = positions.map(p => p.option.f161 / 1000);
  const minStrike = Math.min(...strikePrices);
  const maxStrike = Math.max(...strikePrices);
  
  const priceRange = {
    min: minStrike - 0.5,
    max: maxStrike + 0.5,
    step: 0.01 // 调整步长以提高性能
  };
  
  // 计算损益曲线
  const points = calculateCombinationProfitLossPoints(positions, priceRange);
  
  // 寻找拐点（导数为零的点）
  const inflectionPoints = findInflectionPoints(points);
  
  // 寻找盈亏平衡点
  const breakevenPoints = findBreakevenPoints(points);
  
  // 计算最大收益和最大损失
  const profits = points.map(p => p.profit);
  const maxProfit = Math.max(...profits);
  const maxLoss = Math.min(...profits);
  
  return {
    points,
    inflectionPoints,
    maxProfit,
    maxLoss,
    breakevenPoints,
    priceRange
  };
} 