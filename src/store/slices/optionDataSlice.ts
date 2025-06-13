import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { fetchAllOptionData, formatOptionData } from '@/services/optionApi';
import type { OptionData } from '@/types/option';

// 异步thunk用于获取期权数据
export const fetchOptionData = createAsyncThunk(
  'optionData/fetchOptionData',
  async () => {
    console.log('🚀 Redux: 开始获取期权数据...');
    const rawData = await fetchAllOptionData();
    console.log(`✅ Redux: 获取到 ${rawData.length} 条原始数据`);
    const formattedData = formatOptionData(rawData);
    console.log(`✅ Redux: 格式化完成，处理了 ${formattedData.length} 条数据`);
    
    // 按合约代码排序
    const sortedData = formattedData.sort((a, b) => {
      return a.f12.localeCompare(b.f12);
    });
    console.log(`✅ Redux: 按合约代码排序完成`);
    
    return sortedData;
  }
);

interface OptionDataState {
  data: OptionData[];
  loading: boolean;
  error: string | null;
  lastUpdateTime: string;
}

const initialState: OptionDataState = {
  data: [],
  loading: false,
  error: null,
  lastUpdateTime: '',
};

const optionDataSlice = createSlice({
  name: 'optionData',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOptionData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOptionData.fulfilled, (state, action: PayloadAction<OptionData[]>) => {
        state.loading = false;
        state.data = action.payload;
        state.lastUpdateTime = new Date().toLocaleString('zh-CN');
        state.error = null;
      })
      .addCase(fetchOptionData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || '数据加载失败';
      });
  },
});

export const { clearError } = optionDataSlice.actions;
export default optionDataSlice.reducer; 