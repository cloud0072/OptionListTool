import axios from 'axios';
import { OptionApiResponse, OptionData } from '@/types/option';

// 东方财富期权API基础URL
const BASE_URL = 'https://push2.eastmoney.com/api/qt/clist/get';

// API请求参数 - 添加新字段f303、f325、f326
const DEFAULT_PARAMS = {
  fid: 'f250',
  po: '1',
  pz: '100',
  fields: 'f1,f2,f3,f12,f14,f161,f249,f250,f298,f299,f300,f301,f303,f325,f326,f330,f331,f332,f333,f334,f335,f336,f337',
  // fs: 'm:10',   // ETF期权上证
  // fs: 'm:12',   // ETF期权深证
  // fs: 'm:8',   // 期货
  // fs: 'm:11',   // 股指期货
};

/**
 * 获取期权数据
 * @param page     页码
 * @param pageSize 每页数量
 * @param fs       板块
 * @returns Promise<OptionApiResponse>
 */
export async function fetchOptionData(page: number = 1, pageSize: number = 100, fs: string='m:10'): Promise<OptionApiResponse> {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        ...DEFAULT_PARAMS,
        fs,
        pn: page,
        pz: pageSize,
      },
      timeout: 10000,
      // headers: {
      //   'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      // }
    });

    return response.data;
  } catch (error) {
    console.error('获取期权数据失败:', error);
    throw new Error('获取期权数据失败，请检查网络连接');
  }
}

/**
 * 获取所有期权数据
 * @returns Promise<OptionData[]>
 */
export async function fetchAllOptionData(): Promise<OptionData[]> {
  try {
    // 首先获取第一页数据，确定总数
    let firstPageResponse = await fetchOptionData(1, 100, 'm:10');
    let total = firstPageResponse.data.total;
    const data = Object.values(firstPageResponse.data.diff);
    const allData: OptionData[] = [...data];

    // 如果总数大于100，需要获取剩余页面
    if (total > 100) {
      const totalPages = Math.ceil(total / 100);
      const promises: Promise<OptionApiResponse>[] = [];

      // 创建剩余页面的请求
      for (let page = 2; page <= totalPages; page++) {
        promises.push(fetchOptionData(page, 100, 'm:10'));
      }

      // 并发请求所有页面
      const responses = await Promise.all(promises);

      // 合并所有数据
      responses.forEach(response => {
        const data = Object.values(response.data.diff);
        allData.push(...data);
      });
    }

    // 再获取深证第一页数据，确定总数
    firstPageResponse = await fetchOptionData(1, 100, 'm:12');
    total = firstPageResponse.data.total;
    allData.push(...Object.values(firstPageResponse.data.diff))

    // 如果总数大于100，需要获取剩余页面
    if (total > 100) {
      const totalPages = Math.ceil(total / 100);
      const promises: Promise<OptionApiResponse>[] = [];

      // 创建剩余页面的请求
      for (let page = 2; page <= totalPages; page++) {
        promises.push(fetchOptionData(page, 100, 'm:12'));
      }

      // 并发请求所有页面
      const responses = await Promise.all(promises);

      // 合并所有数据
      responses.forEach(response => {
        const data = Object.values(response.data.diff);
        allData.push(...data);
      });
    }

    console.log('allData', allData);

    return allData;
  } catch (error) {
    console.error('获取所有期权数据失败:', error);
    throw error;
  }
}

/**
 * 格式化期权数据，处理数值转换 - 添加新字段处理
 * @param data 原始期权数据
 * @returns 格式化后的期权数据
 */
export function formatOptionData(data: OptionData[]): OptionData[] {
  return data.map(item => ({
    ...item,
    f2: Number(item.f2) || 0,
    f3: Number(item.f3) || 0,
    f161: Number(item.f161) || 0,
    f249: Number(item.f249) || 0,
    f250: Number(item.f250) || 0,
    f298: Number(item.f298) || 0,
    f299: Number(item.f299) || 0,
    f300: Number(item.f300) || 0,
    f303: Number(item.f303) || 0,
    f325: Number(item.f325) || 0,
    f326: Number(item.f326) || 0,
    f334: Number(item.f334) || 0,
    f335: Number(item.f335) || 0,
    f336: Number(item.f336) || 0,
    f337: Number(item.f337) || 0,
  }));
}