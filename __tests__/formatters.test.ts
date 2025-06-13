import {
  formatNumber,
  formatPercent,
  formatPriceChange,
  getPriceChangeClass,
  isCallOption,
  isPutOption,
  formatDate,
  extractExpiryMonth,
  getUniqueExpiryMonths,
  getUniqueUnderlyings
} from '../src/utils/formatters';

describe('格式化工具函数测试', () => {
  describe('formatNumber', () => {
    it('应该正确格式化数字', () => {
      expect(formatNumber(123.456, 2)).toBe('123.46');
      expect(formatNumber(123.456, 0)).toBe('123');
      expect(formatNumber(0, 2)).toBe('0.00');
    });

    it('应该处理无效值', () => {
      expect(formatNumber(NaN, 2)).toBe('--');
      expect(formatNumber(null as any, 2)).toBe('--');
      expect(formatNumber(undefined as any, 2)).toBe('--');
    });
  });

  describe('formatPercent', () => {
    it('应该正确格式化百分比', () => {
      expect(formatPercent(12.345, 2)).toBe('12.35%');
      expect(formatPercent(0, 2)).toBe('0.00%');
      expect(formatPercent(-5.67, 1)).toBe('-5.7%');
    });

    it('应该处理无效值', () => {
      expect(formatPercent(NaN, 2)).toBe('--');
      expect(formatPercent(null as any, 2)).toBe('--');
      expect(formatPercent(undefined as any, 2)).toBe('--');
    });
  });

  describe('formatPriceChange', () => {
    it('应该正确格式化涨跌幅', () => {
      expect(formatPriceChange(5.67)).toBe('+5.67%');
      expect(formatPriceChange(-3.45)).toBe('-3.45%');
      expect(formatPriceChange(0)).toBe('0.00%');
    });

    it('应该处理无效值', () => {
      expect(formatPriceChange(NaN)).toBe('--');
      expect(formatPriceChange(null as any)).toBe('--');
      expect(formatPriceChange(undefined as any)).toBe('--');
    });
  });

  describe('getPriceChangeClass', () => {
    it('应该返回正确的CSS类名', () => {
      expect(getPriceChangeClass(5.5)).toBe('rise');
      expect(getPriceChangeClass(-3.2)).toBe('fall');
      expect(getPriceChangeClass(0)).toBe('');
      expect(getPriceChangeClass(NaN)).toBe('');
    });
  });

  describe('isCallOption', () => {
    it('应该正确识别认购期权', () => {
      expect(isCallOption('50ETF购12月2800')).toBe(true);
      expect(isCallOption('CALL Option')).toBe(true);
      expect(isCallOption('50ETF沽12月2800')).toBe(false);
      expect(isCallOption('PUT Option')).toBe(false);
    });
  });

  describe('isPutOption', () => {
    it('应该正确识别认沽期权', () => {
      expect(isPutOption('50ETF沽12月2800')).toBe(true);
      expect(isPutOption('PUT Option')).toBe(true);
      expect(isPutOption('50ETF购12月2800')).toBe(false);
      expect(isPutOption('CALL Option')).toBe(false);
    });
  });

  describe('formatDate', () => {
    it('应该正确格式化有效日期', () => {
      const result = formatDate('2024-12-31');
      expect(result).toMatch(/\d{4}\/\d{1,2}\/\d{1,2}/);
    });

    it('应该处理无效日期', () => {
      expect(formatDate('invalid-date')).toBe('invalid-date');
      expect(formatDate('')).toBe('--');
      expect(formatDate('2024-13-45')).toBe('2024-13-45');
    });
  });

  describe('extractExpiryMonth', () => {
    it('应该正确提取到期月份', () => {
      expect(extractExpiryMonth('20241231')).toBe('202412');
      expect(extractExpiryMonth('20250115')).toBe('202501');
      expect(extractExpiryMonth('20240630')).toBe('202406');
    });

    it('应该处理无效日期格式', () => {
      expect(extractExpiryMonth('invalid-date')).toBe('');
      expect(extractExpiryMonth('')).toBe('');
      expect(extractExpiryMonth('12-31-2024')).toBe('');
    });
  });

  describe('getUniqueExpiryMonths', () => {
    it('应该返回排序后的唯一到期月份', () => {
      const mockData = [
        { f301: '20241231' },
        { f301: '20241130' },
        { f301: '20241215' }, // 重复月份
        { f301: '20250131' },
        { f301: 'invalid-date' }, // 无效日期
        { f301: '' } // 空日期
      ];

      const result = getUniqueExpiryMonths(mockData);
      expect(result).toEqual(['202411', '202412', '202501']);
    });

    it('应该处理空数组', () => {
      expect(getUniqueExpiryMonths([])).toEqual([]);
    });
  });

  describe('getUniqueUnderlyings', () => {
    it('应该返回排序后的唯一标的代码', () => {
      const mockData = [
        { f331: '510050', f333: '50ETF' },
        { f331: '510300', f333: '300ETF' },
        { f331: '510050', f333: '50ETF' }, // 重复标的
        { f331: '159919', f333: '300ETF' },
        { f331: '', f333: '' }, // 空值
        { f331: '510500', f333: '500ETF' }
      ];

      const result = getUniqueUnderlyings(mockData);
      expect(result).toEqual([
        { code: '159919', name: '300ETF' },
        { code: '510050', name: '50ETF' },
        { code: '510300', name: '300ETF' },
        { code: '510500', name: '500ETF' }
      ]);
    });

    it('应该处理空数组', () => {
      expect(getUniqueUnderlyings([])).toEqual([]);
    });

    it('应该过滤掉无效数据', () => {
      const mockData = [
        { f331: '510050', f333: '50ETF' },
        { f331: '', f333: 'Invalid' },
        { f331: '510300', f333: '' },
        { f331: null, f333: null }
      ];

      const result = getUniqueUnderlyings(mockData);
      expect(result).toEqual([
        { code: '510050', name: '50ETF' }
      ]);
    });
  });
}); 