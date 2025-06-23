/**
 * 格式化数字，保留指定小数位
 * @param value 数值
 * @param decimals 小数位数
 * @returns 格式化后的字符串
 */
export function formatNumber(value: number, decimals: number = 2): string {
  if (isNaN(value) || value === null || value === undefined) {
    return '--';
  }
  return value.toFixed(decimals);
}

/**
 * 格式化百分比
 * @param value 数值
 * @param decimals 小数位数
 * @returns 格式化后的百分比字符串
 */
export function formatPercent(value: number, decimals: number = 2): string {
  if (isNaN(value) || value === null || value === undefined) {
    return '--';
  }
  return `${value.toFixed(decimals)}%`;
}

/**
 * 格式化货币
 * @param value 数值
 * @param decimals 小数位数
 * @returns 格式化后的货币字符串
 */
export function formatCurrency(value: number, decimals: number = 2): string {
  if (isNaN(value) || value === null || value === undefined) {
    return '--';
  }
  return `¥${value.toFixed(decimals)}`;
}

/**
 * 获取涨跌颜色类名
 * @param value 涨跌幅值
 * @returns CSS类名
 */
export function getPriceChangeClass(value: number): string {
  if (isNaN(value) || value === 0) {
    return '';
  }
  return value > 0 ? 'price-rise' : 'price-fall';
}

/**
 * 格式化涨跌幅显示
 * @param value 涨跌幅值
 * @returns 格式化后的涨跌幅字符串
 */
export function formatPriceChange(value: number): string {
  if (isNaN(value) || value === null || value === undefined) {
    return '--';
  }
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

/**
 * 判断是否为认购期权
 * @param contractName 合约名称
 * @returns 是否为认购期权
 */
export function isCallOption(contractName: string): boolean {
  return contractName.includes('购') || contractName.includes('CALL');
}

/**
 * 判断是否为认沽期权
 * @param contractName 合约名称
 * @returns 是否为认沽期权
 */
export function isPutOption(contractName: string): boolean {
  return contractName.includes('沽') || contractName.includes('PUT');
}

/**
 * 格式化日期
 * @param dateStr 日期字符串
 * @returns 格式化后的日期
 */
export function formatDate(dateStr: string): string {
  if (!dateStr) return '--';
  
  try {
    const date = new Date(dateStr);
    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      return dateStr;
    }
    return date.toLocaleDateString('zh-CN');
  } catch {
    return dateStr;
  }
}

/**
 * 提取到期月份
 * @param dateStr 日期字符串 (YYYYMMDD格式)
 * @returns 到期月份 (YYYYMM格式)
 */
export function extractExpiryMonth(dateStr: string): string {
  if (!dateStr) return '';
  
  try {
    // 提取YYYY-MM部分
    const match = dateStr.match(/^(20\d{4})/);
    return match ? match[1] : '';
  } catch {
    return '';
  }
}

/**
 * 获取唯一的到期月份列表
 * @param optionData 期权数据数组
 * @returns 排序后的到期月份数组
 */
export function getUniqueExpiryMonths(optionData: any[]): string[] {
  const months = new Set<string>();
  
  optionData.forEach(option => {
    const month = extractExpiryMonth(option.f301 + '');
    if (month) {
      months.add(month);
    }
  });
  
  return Array.from(months).sort();
}

/**
 * 获取唯一的标的代码列表
 * @param optionData 期权数据数组
 * @returns 排序后的标的代码数组，包含代码和名称
 */
export function getUniqueUnderlyings(optionData: any[]): Array<{code: string, name: string}> {
  const underlyings = new Map<string, string>();
  
  optionData.forEach(option => {
    if (option.f331 && option.f333) {
      underlyings.set(option.f331, option.f333);
    }
  });
  
  return Array.from(underlyings.entries())
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.code.localeCompare(b.code));
} 