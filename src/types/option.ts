// 期权数据接口
export interface OptionData {
  f1: string;          // -
  f2: number;          // 最新价
  f3: number;          // 涨跌幅
  f12: string;         // 合约代码
  f14: string;         // 合约名称
  f161: number;        // 行权价
  f249: number;        // 隐含波动率
  f250: number;        // 期权折溢价率
  f298: number;        // 时间价值
  f299: number;        // 内在价值
  f300: number;        // 理论价格
  f301: string | number;        // 到期时间
  f303: number;        // 杠杆比率
  f325: number;        // Delta
  f326: number;        // Gamma
  f331: string;        // 标的代码
  f333: string;        // 标的名称
  f334: number;        // 标的最新价
  f335: number;        // 标的涨跌幅
  f336: number;        // 标的历史波动率
  f337: number;        // 盈亏平衡价
}

// API响应接口
export interface OptionApiResponse {
  rc: number;
  rt: number;
  svr: number;
  lt: number;
  full: number;
  data: {
    total: number;
    diff: OptionData[];
  };
}

// 排序方向
export type SortDirection = 'asc' | 'desc' | null;

// 排序配置
export interface SortConfig {
  key: keyof OptionData | null;
  direction: SortDirection;
}

// 过滤条件接口 - 移除价格范围过滤
export interface FilterOptions {
  optionType?: 'call' | 'put' | 'all';  // 期权类型
  minVolatility?: number;                // 最小波动率
  maxVolatility?: number;                // 最大波动率
  underlying?: string;                   // 标的代码
  expiryMonth?: string;                  // 到期月份 (YYYY-MM格式)
}

// 合约组合相关类型
export interface OptionPosition {
  id: string;
  option: OptionData;
  quantity: number; // 正数为买入，负数为卖出
  premium: number; // 权利金
}

export interface OptionCombination {
  id: string;
  name: string;
  positions: OptionPosition[];
  createdAt: Date;
}

// 损益计算点
export interface ProfitLossPoint {
  price: number;
  profit: number;
}

// 拐点信息
export interface InflectionPoint {
  price: number;
  profit: number;
  type: 'max' | 'min' | 'breakeven';
}

// 损益分析结果
export interface ProfitLossAnalysis {
  points: ProfitLossPoint[];
  inflectionPoints: InflectionPoint[];
  maxProfit: number;
  maxLoss: number;
  breakevenPoints: number[];
  priceRange?: { min: number; max: number; step: number };
} 