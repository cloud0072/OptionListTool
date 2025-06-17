import { 
  saveCombination, 
  getSavedCombinations, 
  getSavedCombinationById,
  deleteSavedCombination,
  clearAllSavedCombinations,
  getSavedCombinationCount,
  isLocalStorageSupported 
} from '@/utils/localStorage';
import { OptionPosition } from '@/types/option';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

// 模拟期权数据
const mockOptionData = {
  f1: '',
  f2: 0.5,
  f3: 5.0,
  f12: 'TEST001',
  f14: '测试期权001',
  f161: 3000,
  f249: 25.5,
  f250: 10.2,
  f298: 0.3,
  f299: 0.2,
  f300: 0.5,
  f301: '20241231',
  f303: 5.5,
  f325: 0.6,
  f326: 0.1,
  f331: 'TEST',
  f333: '测试标的',
  f334: 30.0,
  f335: 2.5,
  f336: 20.0,
  f337: 30.5
};

const mockPositions: OptionPosition[] = [
  {
    id: 'pos1',
    option: mockOptionData,
    quantity: 2,
    premium: 0.5
  },
  {
    id: 'pos2',
    option: { ...mockOptionData, f12: 'TEST002', f14: '测试期权002' },
    quantity: -1,
    premium: 0.3
  }
];

describe('localStorage工具函数测试', () => {
  beforeEach(() => {
    // 清空localStorage
    localStorageMock.clear();
  });

  test('isLocalStorageSupported - 检查localStorage支持', () => {
    expect(isLocalStorageSupported()).toBe(true);
  });

  test('saveCombination - 保存组合', () => {
    const id = saveCombination(mockPositions, '测试组合');
    
    expect(id).toBeDefined();
    expect(typeof id).toBe('string');
    
    const savedCombinations = getSavedCombinations();
    expect(savedCombinations).toHaveLength(1);
    expect(savedCombinations[0].name).toBe('测试组合');
    expect(savedCombinations[0].positions).toHaveLength(2);
  });

  test('saveCombination - 使用默认名称保存组合', () => {
    const id = saveCombination(mockPositions);
    
    const savedCombinations = getSavedCombinations();
    expect(savedCombinations[0].name).toMatch(/组合策略_/);
  });

  test('getSavedCombinations - 获取所有保存的组合', async () => {
    // 保存两个组合
    saveCombination(mockPositions, '组合1');
    // 添加小延迟确保时间戳不同
    await new Promise(resolve => setTimeout(resolve, 1));
    saveCombination(mockPositions, '组合2');
    
    const combinations = getSavedCombinations();
    expect(combinations).toHaveLength(2);
    
    // 检查是否按时间倒序排列
    expect(combinations[0].name).toBe('组合2');
    expect(combinations[1].name).toBe('组合1');
  });

  test('getSavedCombinationById - 根据ID获取组合', () => {
    const id = saveCombination(mockPositions, '测试组合');
    
    const combination = getSavedCombinationById(id);
    expect(combination).not.toBeNull();
    expect(combination?.name).toBe('测试组合');
    
    const nonExistent = getSavedCombinationById('non-existent');
    expect(nonExistent).toBeNull();
  });

  test('deleteSavedCombination - 删除保存的组合', async () => {
    const id1 = saveCombination(mockPositions, '组合1');
    // 添加更长延迟确保时间戳不同
    await new Promise(resolve => setTimeout(resolve, 10));
    const id2 = saveCombination(mockPositions, '组合2');
    
    expect(getSavedCombinations()).toHaveLength(2);
    
    const result = deleteSavedCombination(id1);
    expect(result).toBe(true);
    
    const remaining = getSavedCombinations();
    expect(remaining).toHaveLength(1);
    expect(remaining[0].name).toBe('组合2');
  });

  test('clearAllSavedCombinations - 清空所有组合', () => {
    saveCombination(mockPositions, '组合1');
    saveCombination(mockPositions, '组合2');
    
    expect(getSavedCombinations()).toHaveLength(2);
    
    const result = clearAllSavedCombinations();
    expect(result).toBe(true);
    expect(getSavedCombinations()).toHaveLength(0);
  });

  test('getSavedCombinationCount - 获取组合数量', () => {
    expect(getSavedCombinationCount()).toBe(0);
    
    saveCombination(mockPositions, '组合1');
    expect(getSavedCombinationCount()).toBe(1);
    
    saveCombination(mockPositions, '组合2');
    expect(getSavedCombinationCount()).toBe(2);
  });

  test('保存的组合数据结构正确', () => {
    const id = saveCombination(mockPositions, '测试组合');
    const combination = getSavedCombinationById(id);
    
    expect(combination).toMatchObject({
      id: expect.any(String),
      name: '测试组合',
      timestamp: expect.any(Number),
      positions: [
        {
          contractCode: 'TEST001',
          direction: 'buy',
          quantity: 2,
          premium: 0.5
        },
        {
          contractCode: 'TEST002',
          direction: 'sell',
          quantity: 1,
          premium: 0.3
        }
      ]
    });
  });
}); 