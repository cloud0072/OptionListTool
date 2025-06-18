// 本地存储工具 - 组合收藏功能
import { OptionPosition } from '@/types/option';

// 收藏的组合数据结构
export interface SavedCombination {
  id: string;                    // 收藏ID（时间戳）
  name: string;                  // 收藏名称
  timestamp: number;             // 保存时间
  positions: {
    contractCode: string;        // 合约代码
    direction: 'buy' | 'sell';   // 买卖方向
    quantity: number;            // 合约数量
    premium: number;             // 权利金
  }[];
}

// 波动计算预设组合数据结构
export interface SavedVolatilityCombination {
  id: string;                    // 收藏ID（时间戳）
  name: string;                  // 收藏名称
  timestamp: number;             // 保存时间
  riskFreeRate: number;          // 无风险利率
  underlyingPrice: number;       // 标的价格
  options: {
    underlyingCode: string;      // 标的代码
    strikePrice: number;         // 行权价
    optionType: 'call' | 'put';  // 期权类型
    quantity: number;            // 合约数量
    direction: 'buy' | 'sell';   // 买卖方向
    volatility: number;          // 隐含波动率
    timeToExpiry: number;        // 到期天数
  }[];
}

// 本地存储键名
const STORAGE_KEY = 'option_saved_combinations';
const VOLATILITY_STORAGE_KEY = 'option_saved_volatility_combinations';

/**
 * 保存组合到本地存储
 * @param positions 当前组合持仓
 * @param name 收藏名称
 * @returns 保存的组合ID
 */
export function saveCombination(positions: OptionPosition[], name?: string): string {
  try {
    const timestamp = Date.now();
    const id = timestamp.toString();
    
    // 提取标的代码用于生成名称
    const underlyingCodes = Array.from(new Set(positions.map(pos => pos.option.f331)));
    const underlyingText = underlyingCodes.join('+');
    
    const defaultName = `${underlyingText}_组合策略_${new Date(timestamp).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })}`;

    const savedCombination: SavedCombination = {
      id,
      name: name || defaultName,
      timestamp,
      positions: positions.map(pos => ({
        contractCode: pos.option.f12,
        direction: pos.quantity > 0 ? 'buy' : 'sell',
        quantity: Math.abs(pos.quantity),
        premium: pos.premium
      }))
    };

    // 获取现有收藏
    const existingCombinations = getSavedCombinations();
    
    // 添加新收藏
    const updatedCombinations = [...existingCombinations, savedCombination];
    
    // 保存到localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCombinations));
    
    return id;
  } catch (error) {
    console.error('保存组合失败:', error);
    throw new Error('保存组合失败，请检查浏览器存储权限');
  }
}

/**
 * 获取所有保存的组合
 * @returns 保存的组合列表
 */
export function getSavedCombinations(): SavedCombination[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    
    const combinations = JSON.parse(stored) as SavedCombination[];
    
    // 按时间倒序排列（最新的在前）
    return combinations.sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error('读取保存的组合失败:', error);
    return [];
  }
}

/**
 * 根据ID获取特定的保存组合
 * @param id 组合ID
 * @returns 保存的组合或null
 */
export function getSavedCombinationById(id: string): SavedCombination | null {
  try {
    const combinations = getSavedCombinations();
    return combinations.find(combo => combo.id === id) || null;
  } catch (error) {
    console.error('获取组合失败:', error);
    return null;
  }
}

/**
 * 删除保存的组合
 * @param id 组合ID
 * @returns 是否删除成功
 */
export function deleteSavedCombination(id: string): boolean {
  try {
    const combinations = getSavedCombinations();
    const filteredCombinations = combinations.filter(combo => combo.id !== id);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredCombinations));
    return true;
  } catch (error) {
    console.error('删除组合失败:', error);
    return false;
  }
}

/**
 * 清空所有保存的组合
 * @returns 是否清空成功
 */
export function clearAllSavedCombinations(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('清空组合失败:', error);
    return false;
  }
}

/**
 * 获取保存的组合数量
 * @returns 组合数量
 */
export function getSavedCombinationCount(): number {
  return getSavedCombinations().length;
}

/**
 * 检查是否支持localStorage
 * @returns 是否支持
 */
export function isLocalStorageSupported(): boolean {
  try {
    const testKey = '__localStorage_test__';
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

// ==================== 波动计算组合相关函数 ====================

/**
 * 保存波动计算预设组合到本地存储
 * @param options 当前预设组合
 * @param riskFreeRate 无风险利率
 * @param underlyingPrice 标的价格
 * @param name 收藏名称
 * @returns 保存的组合ID
 */
export function saveVolatilityCombination(options: any[], riskFreeRate: number, underlyingPrice: number, name?: string): string {
  try {
    const timestamp = Date.now();
    const id = timestamp.toString();
    
    // 提取标的代码用于生成名称
    const underlyingCodes = Array.from(new Set(options.map(opt => opt.underlyingCode)));
    const underlyingText = underlyingCodes.join('+');
    
    const defaultName = `${underlyingText}_波动组合_${new Date(timestamp).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })}`;

    const savedCombination: SavedVolatilityCombination = {
      id,
      name: name || defaultName,
      timestamp,
      riskFreeRate,
      underlyingPrice,
      options: options.map(opt => ({
        underlyingCode: opt.underlyingCode,
        strikePrice: opt.strikePrice,
        optionType: opt.optionType,
        quantity: opt.quantity,
        direction: opt.direction,
        volatility: opt.volatility,
        timeToExpiry: opt.timeToExpiry
      }))
    };

    // 获取现有收藏
    const existingCombinations = getSavedVolatilityCombinations();
    
    // 添加新收藏
    const updatedCombinations = [...existingCombinations, savedCombination];
    
    // 保存到localStorage
    localStorage.setItem(VOLATILITY_STORAGE_KEY, JSON.stringify(updatedCombinations));
    
    return id;
  } catch (error) {
    console.error('保存波动计算组合失败:', error);
    throw new Error('保存组合失败，请检查浏览器存储权限');
  }
}

/**
 * 获取所有保存的波动计算组合
 * @returns 保存的组合列表
 */
export function getSavedVolatilityCombinations(): SavedVolatilityCombination[] {
  try {
    const stored = localStorage.getItem(VOLATILITY_STORAGE_KEY);
    if (!stored) return [];
    
    const combinations = JSON.parse(stored) as SavedVolatilityCombination[];
    
    // 按时间倒序排列（最新的在前）
    return combinations.sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error('读取保存的波动计算组合失败:', error);
    return [];
  }
}

/**
 * 根据ID获取特定的保存波动计算组合
 * @param id 组合ID
 * @returns 保存的组合或null
 */
export function getSavedVolatilityCombinationById(id: string): SavedVolatilityCombination | null {
  try {
    const combinations = getSavedVolatilityCombinations();
    return combinations.find(combo => combo.id === id) || null;
  } catch (error) {
    console.error('获取波动计算组合失败:', error);
    return null;
  }
}

/**
 * 删除保存的波动计算组合
 * @param id 组合ID
 * @returns 是否删除成功
 */
export function deleteSavedVolatilityCombination(id: string): boolean {
  try {
    const combinations = getSavedVolatilityCombinations();
    const filteredCombinations = combinations.filter(combo => combo.id !== id);
    
    localStorage.setItem(VOLATILITY_STORAGE_KEY, JSON.stringify(filteredCombinations));
    return true;
  } catch (error) {
    console.error('删除波动计算组合失败:', error);
    return false;
  }
}

/**
 * 获取保存的波动计算组合数量
 * @returns 组合数量
 */
export function getSavedVolatilityCombinationCount(): number {
  return getSavedVolatilityCombinations().length;
} 