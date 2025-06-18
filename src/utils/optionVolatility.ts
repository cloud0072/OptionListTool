/**
 * 期权波动计算工具
 * 基于Black-Scholes模型的期权定价和希腊字母计算
 */

// 期权类型
export type OptionType = 'call' | 'put';

// 买卖方向
export type Direction = 'buy' | 'sell';

// 期权参数接口
export interface OptionParams {
  underlyingPrice: number;    // 标的价格
  strikePrice: number;        // 行权价
  timeToExpiry: number;       // 到期天数
  riskFreeRate: number;       // 无风险利率
  volatility: number;         // 隐含波动率
  optionType: OptionType;     // 期权类型
}

// 期权计算结果
export interface OptionResult {
  price: number;              // 期权价格
  delta: number;              // Delta
  gamma: number;              // Gamma
  vega: number;               // Vega
  theta: number;              // Theta
  rho: number;                // Rho
}

// 预设组合中的期权
export interface PresetOption {
  id: string;
  underlyingCode: string;     // 标的代码
  strikePrice: number;        // 行权价
  optionType: OptionType;     // 期权类型
  quantity: number;           // 合约数量
  direction: Direction;       // 买卖方向
  volatility: number;         // 隐含波动率
  timeToExpiry: number;       // 到期天数
  result?: OptionResult;      // 计算结果
}

// 图表数据点
export interface ChartDataPoint {
  x: number;                  // X轴值（价格或天数）
  y: number;                  // Y轴值（组合价值）
}

/**
 * 标准正态分布累积分布函数
 */
function normalCDF(x: number): number {
  const a1 =  0.254829592;
  const a2 = -0.284496736;
  const a3 =  1.421413741;
  const a4 = -1.453152027;
  const a5 =  1.061405429;
  const p  =  0.3275911;

  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x) / Math.sqrt(2.0);

  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

  return 0.5 * (1.0 + sign * y);
}

/**
 * 标准正态分布概率密度函数
 */
function normalPDF(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

/**
 * 计算期权价格和希腊字母
 */
export function calculateOption(params: OptionParams): OptionResult {
  const { underlyingPrice, strikePrice, timeToExpiry, riskFreeRate, volatility, optionType } = params;
  
  // 将天数转换为年
  const T = timeToExpiry / 365;
  
  if (T <= 0) {
    // 到期时的内在价值
    const intrinsicValue = optionType === 'call' 
      ? Math.max(0, underlyingPrice - strikePrice)
      : Math.max(0, strikePrice - underlyingPrice);
    
    return {
      price: intrinsicValue,
      delta: optionType === 'call' ? (underlyingPrice > strikePrice ? 1 : 0) : (underlyingPrice < strikePrice ? -1 : 0),
      gamma: 0,
      vega: 0,
      theta: 0,
      rho: 0
    };
  }

  // Black-Scholes计算
  const d1 = (Math.log(underlyingPrice / strikePrice) + (riskFreeRate + 0.5 * volatility * volatility) * T) / (volatility * Math.sqrt(T));
  const d2 = d1 - volatility * Math.sqrt(T);

  let price: number;
  let delta: number;
  let rho: number;

  if (optionType === 'call') {
    price = underlyingPrice * normalCDF(d1) - strikePrice * Math.exp(-riskFreeRate * T) * normalCDF(d2);
    delta = normalCDF(d1);
    rho = strikePrice * T * Math.exp(-riskFreeRate * T) * normalCDF(d2) / 100; // 除以100转换为百分点
  } else {
    price = strikePrice * Math.exp(-riskFreeRate * T) * normalCDF(-d2) - underlyingPrice * normalCDF(-d1);
    delta = normalCDF(d1) - 1;
    rho = -strikePrice * T * Math.exp(-riskFreeRate * T) * normalCDF(-d2) / 100; // 除以100转换为百分点
  }

  // 希腊字母计算
  const gamma = normalPDF(d1) / (underlyingPrice * volatility * Math.sqrt(T));
  const vega = underlyingPrice * normalPDF(d1) * Math.sqrt(T) / 100; // 除以100转换为百分点
  const theta = optionType === 'call'
    ? (-underlyingPrice * normalPDF(d1) * volatility / (2 * Math.sqrt(T)) - riskFreeRate * strikePrice * Math.exp(-riskFreeRate * T) * normalCDF(d2)) / 365
    : (-underlyingPrice * normalPDF(d1) * volatility / (2 * Math.sqrt(T)) + riskFreeRate * strikePrice * Math.exp(-riskFreeRate * T) * normalCDF(-d2)) / 365;

  return {
    price: Math.max(0, price),
    delta,
    gamma,
    vega,
    theta,
    rho
  };
}

/**
 * 计算组合价值
 */
export function calculateCombinationValue(
  options: PresetOption[],
  underlyingPrice: number,
  timeToExpiry: number,
  riskFreeRate: number
): number {
  return options.reduce((total, option) => {
    const params: OptionParams = {
      underlyingPrice,
      strikePrice: option.strikePrice,
      timeToExpiry,
      riskFreeRate,
      volatility: option.volatility,
      optionType: option.optionType
    };
    
    const result = calculateOption(params);
    // 合约价值 = 期权价格 × 合约数量 × 合约单位(10000) × 买卖系数
    const positionValue = result.price * option.quantity * 10000 * (option.direction === 'buy' ? 1 : -1);
    
    return total + positionValue;
  }, 0);
}

/**
 * 生成价格变化图表数据
 */
export function generatePriceChangeData(
  options: PresetOption[],
  targetTimeToExpiry: number,
  riskFreeRate: number
): ChartDataPoint[] {
  console.log('生成价格变化数据 - options:', options);
  console.log('生成价格变化数据 - targetTimeToExpiry:', targetTimeToExpiry);
  console.log('生成价格变化数据 - riskFreeRate:', riskFreeRate);
  
  if (options.length === 0) {
    console.log('价格变化数据：期权列表为空');
    return [];
  }

  // 计算价格范围
  const strikePrices = options.map(opt => opt.strikePrice);
  const minStrike = Math.min(...strikePrices);
  const maxStrike = Math.max(...strikePrices);
  const minPrice = minStrike - 0.5;
  const maxPrice = maxStrike + 0.5;
  
  console.log('价格变化数据 - 价格范围:', { minPrice, maxPrice, strikePrices });
  
  const dataPoints: ChartDataPoint[] = [];
  const step = 0.01; // X轴最小变动值为0.01

  for (let price = minPrice; price <= maxPrice; price += step) {
    // 使用四舍五入避免浮点数精度问题
    price = Math.round(price * 100) / 100;
    const value = calculateCombinationValue(options, price, targetTimeToExpiry, riskFreeRate);
    dataPoints.push({ x: price, y: value });
  }

  console.log('价格变化数据 - 生成数据点数量:', dataPoints.length);
  console.log('价格变化数据 - 前5个数据点:', dataPoints.slice(0, 5));
  return dataPoints;
}

/**
 * 生成天数变化图表数据
 */
export function generateTimeChangeData(
  options: PresetOption[],
  targetPrice: number,
  riskFreeRate: number
): ChartDataPoint[] {
  console.log('生成天数变化数据 - options:', options);
  console.log('生成天数变化数据 - targetPrice:', targetPrice);
  console.log('生成天数变化数据 - riskFreeRate:', riskFreeRate);
  
  if (options.length === 0) {
    console.log('天数变化数据：期权列表为空');
    return [];
  }

  // 获取最大到期天数
  const maxTimeToExpiry = Math.max(...options.map(opt => opt.timeToExpiry));
  
  console.log('天数变化数据 - 最大到期天数:', maxTimeToExpiry);
  
  const dataPoints: ChartDataPoint[] = [];
  const step = Math.max(1, maxTimeToExpiry / 100); // 100个数据点

  for (let time = maxTimeToExpiry; time >= 0; time -= step) {
    const value = calculateCombinationValue(options, targetPrice, time, riskFreeRate);
    dataPoints.push({ x: time, y: value });
  }

  console.log('天数变化数据 - 生成数据点数量:', dataPoints.length);
  console.log('天数变化数据 - 前5个数据点:', dataPoints.slice(0, 5));
  return dataPoints;
} 