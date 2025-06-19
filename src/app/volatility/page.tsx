'use client';

// 禁用静态生成，解决SSR问题
export const dynamic = 'force-dynamic';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  ToggleButton,
  ToggleButtonGroup,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Bookmark as BookmarkIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import * as echarts from 'echarts';
import { useAppSelector } from '../../store/hooks';
import {
  OptionType,
  Direction,
  PresetOption,
  OptionResult,
  ChartDataPoint,
  calculateOption,
  generatePriceChangeData,
  generateTimeChangeData
} from '../../utils/optionVolatility';
import { formatNumber, formatCurrency, getUniqueUnderlyings } from '../../utils/formatters';
import { 
  saveVolatilityCombination,
  getSavedVolatilityCombinations,
  deleteSavedVolatilityCombination,
  SavedVolatilityCombination,
  isLocalStorageSupported
} from '../../utils/localStorage';
import toast from 'react-hot-toast';

type ChartType = 'price' | 'time';

/**
 * 波动计算页面
 * 基于Black-Scholes模型的期权定价和波动分析
 */
export default function VolatilityPage() {
  // Redux状态
  const { data: optionData } = useAppSelector((state) => state.optionData);

  // 图表引用
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  // 图表类型
  const [chartType, setChartType] = useState<ChartType>('price');

  // 参数设置状态
  const [riskFreeRate, setRiskFreeRate] = useState<number>(0.02); // 2%
  const [underlyingCode, setUnderlyingCode] = useState<string>('');
  const [strikePrice, setStrikePrice] = useState<number>(4.00);
  const [optionType, setOptionType] = useState<OptionType>('call');
  const [quantity, setQuantity] = useState<number>(1);
  const [direction, setDirection] = useState<Direction>('buy');
  const [volatility, setVolatility] = useState<number>(0.15); // 15%
  const [underlyingPrice, setUnderlyingPrice] = useState<number>(4.00);
  const [timeToExpiry, setTimeToExpiry] = useState<number>(30);

  // 图表目标参数
  const [targetTimeToExpiry, setTargetTimeToExpiry] = useState<number>(30);
  const [targetPrice, setTargetPrice] = useState<number>(4.00);

  // 计算结果
  const [optionResult, setOptionResult] = useState<OptionResult | null>(null);

  // 预设组合
  const [presetOptions, setPresetOptions] = useState<PresetOption[]>([]);

  // 图表数据
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);

  // 收藏相关状态
  const [savedCombinations, setSavedCombinations] = useState<SavedVolatilityCombination[]>([]);
  const [showSavedDialog, setShowSavedDialog] = useState(false);

  // 获取标的代码列表
  const underlyingList = getUniqueUnderlyings(optionData);

  // 获取可用的行权价列表（基于选中的标的代码）
  const availableStrikePrices = useMemo(() => {
    if (!underlyingCode) return [];
    
    const relevantOptions = optionData.filter(option => option.f331 === underlyingCode);
    
    const strikePrices = relevantOptions
      .map(option => option.f161 / 1000) // 转换单位
      .filter(price => {
        // 修改为可以被0.05整除的价格
        const remainder = Math.abs(price % 0.05);
        return remainder < 0.001 || remainder > 0.049;
      })
      .filter((price, index, array) => array.indexOf(price) === index) // 去重
      .sort((a, b) => a - b); // 排序
    
    return strikePrices;
  }, [optionData, underlyingCode]);

  // 当标的代码改变时，重置行权价为第一个可用值
  useEffect(() => {
    if (availableStrikePrices.length > 0 && !availableStrikePrices.includes(strikePrice)) {
      setStrikePrice(availableStrikePrices[0]);
    }
  }, [availableStrikePrices, strikePrice]);

  // 计算期权价格和希腊字母
  useEffect(() => {
    const result = calculateOption({
      underlyingPrice,
      strikePrice,
      timeToExpiry,
      riskFreeRate,
      volatility,
      optionType
    });
    setOptionResult(result);
  }, [underlyingPrice, strikePrice, timeToExpiry, riskFreeRate, volatility, optionType]);

  // 生成图表数据
  useEffect(() => {
    if (presetOptions.length === 0) {
      setChartData([]);
      return;
    }

    let data: ChartDataPoint[];
    if (chartType === 'price') {
      data = generatePriceChangeData(presetOptions, targetTimeToExpiry, riskFreeRate);
    } else {
      data = generateTimeChangeData(presetOptions, targetPrice, riskFreeRate);
    }
    console.log('生成图表数据 data:', data)
    setChartData(data);
  }, [presetOptions, chartType, targetTimeToExpiry, targetPrice, riskFreeRate]);

  // 初始化图表
  useEffect(() => {
    console.log('初始化图表 chartRef.current:', chartRef.current);
    if (chartRef.current && !chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
      console.log('图表初始化完成 chartInstance.current:', chartInstance.current);
    }

    return () => {
      if (chartInstance.current) {
        chartInstance.current.dispose();
        chartInstance.current = null;
      }
    };
  }, []);



  // 添加期权到预设组合
  const handleAddOption = () => {
    if (!underlyingCode || !optionResult) return;

    const newOption: PresetOption = {
      id: Date.now().toString(),
      underlyingCode,
      strikePrice,
      optionType,
      quantity,
      direction,
      volatility,
      timeToExpiry,
      result: optionResult
    };

    console.log('添加新期权:', newOption);
    const updatedOptions = [...presetOptions, newOption];
    console.log('更新后的预设组合:', updatedOptions);
    setPresetOptions(updatedOptions);
  };

  // 删除预设组合中的期权
  const handleRemoveOption = (id: string) => {
    setPresetOptions(presetOptions.filter(option => option.id !== id));
  };

  // 切换图表类型
  const handleChartTypeChange = (event: React.MouseEvent<HTMLElement>, newType: ChartType | null) => {
    if (newType !== null) {
      setChartType(newType);
    }
  };

  // 加载收藏的组合列表
  const loadSavedCombinations = React.useCallback(() => {
    if (isLocalStorageSupported()) {
      const combinations = getSavedVolatilityCombinations();
      setSavedCombinations(combinations);
    }
  }, []);

  // 收藏当前预设组合
  const handleSaveCombination = React.useCallback(() => {
    if (presetOptions.length === 0) {
      toast.error('当前预设组合为空，无法收藏');
      return;
    }

    if (!isLocalStorageSupported()) {
      toast.error('浏览器不支持本地存储功能');
      return;
    }

    try {
      const id = saveVolatilityCombination(presetOptions, riskFreeRate, underlyingPrice);
      loadSavedCombinations();
      toast.success('组合已收藏');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '收藏失败');
    }
  }, [presetOptions, loadSavedCombinations]);

  // 导入收藏的组合
  const handleLoadSavedCombination = React.useCallback((savedCombo: SavedVolatilityCombination) => {
    // 清空当前预设组合
    setPresetOptions([]);

    // 恢复保存的无风险利率和标的价格
    setRiskFreeRate(savedCombo.riskFreeRate);
    setUnderlyingPrice(savedCombo.underlyingPrice);

    // 根据保存的配置重建预设组合
    const newPresetOptions: PresetOption[] = [];

    savedCombo.options.forEach(savedOpt => {
      // 使用保存的无风险利率和标的价格计算期权价格和希腊字母
      const result = calculateOption({
        underlyingPrice: savedCombo.underlyingPrice, // 使用保存的标的价格
        strikePrice: savedOpt.strikePrice,
        timeToExpiry: savedOpt.timeToExpiry,
        riskFreeRate: savedCombo.riskFreeRate, // 使用保存的无风险利率
        volatility: savedOpt.volatility,
        optionType: savedOpt.optionType
      });

      const newOption: PresetOption = {
        id: `${savedOpt.underlyingCode}_${savedOpt.strikePrice}_${Date.now()}_${Math.random()}`,
        underlyingCode: savedOpt.underlyingCode,
        strikePrice: savedOpt.strikePrice,
        optionType: savedOpt.optionType,
        quantity: savedOpt.quantity,
        direction: savedOpt.direction,
        volatility: savedOpt.volatility,
        timeToExpiry: savedOpt.timeToExpiry,
        result: result
      };
      newPresetOptions.push(newOption);
    });

    // 设置重建的预设组合
    setPresetOptions(newPresetOptions);
    
    toast.success(`已恢复组合"${savedCombo.name}"，共${newPresetOptions.length}个合约`);
    setShowSavedDialog(false);
  }, []);

  // 删除收藏的组合
  const handleDeleteSavedCombination = React.useCallback((id: string) => {
    if (deleteSavedVolatilityCombination(id)) {
      loadSavedCombinations();
      toast.success('已删除收藏的组合');
    } else {
      toast.error('删除失败');
    }
  }, [loadSavedCombinations]);

  // 组件挂载时加载收藏列表
  React.useEffect(() => {
    loadSavedCombinations();
  }, [loadSavedCombinations]);

  // 计算预设组合的合计值
  const combinationSummary = React.useMemo(() => {
    if (presetOptions.length === 0) {
      return {
        totalValue: 0,
        totalDelta: 0,
        totalGamma: 0
      };
    }

    return presetOptions.reduce((summary, option) => {
      if (!option.result) return summary;

      // 计算合约价值：合约价格 × 数量 × 合约单位(10000) × 买卖系数
      const positionMultiplier = option.direction === 'buy' ? 1 : -1;
      const contractValue = option.result.price * option.quantity * 10000 * positionMultiplier;
      
      // 计算Delta和Gamma：考虑数量和买卖方向
      const positionDelta = option.result.delta * option.quantity * positionMultiplier;
      const positionGamma = option.result.gamma * option.quantity * positionMultiplier;

      return {
        totalValue: summary.totalValue + contractValue,
        totalDelta: summary.totalDelta + positionDelta,
        totalGamma: summary.totalGamma + positionGamma
      };
    }, { totalValue: 0, totalDelta: 0, totalGamma: 0 });
  }, [presetOptions]);

  // 更新图表
  useEffect(() => {
    console.log('更新图表 presetOptions:', presetOptions)
    console.log('更新图表 chartInstance:', chartInstance.current)
    console.log('更新图表 chartData:', chartData)
    console.log('更新图表 chartType:', chartType)
    
    if (chartInstance.current) {
      if (chartData.length === 0) {
        console.log('图表数据为空，清空图表');
        // 清空图表
        chartInstance.current.clear();
        return;
      }

      // 计算X轴范围
      let xMin, xMax;
      if (chartType === 'price' && presetOptions.length > 0) {
        const strikePrices = presetOptions.map(opt => opt.strikePrice);
        xMin = Math.min(...strikePrices) - 0.5;
        xMax = Math.max(...strikePrices) + 0.5;
      } else {
        xMin = Math.min(...chartData.map(point => point.x));
        xMax = Math.max(...chartData.map(point => point.x));
      }
      
      console.log('图表X轴范围:', { xMin, xMax });

      const option = {
        title: {
          text: chartType === 'price' ? '合约价值变化图 - 价格变化' : '合约价值变化图 - 天数变化',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          formatter: (params: any) => {
            const data = params[0];
            if (!data) return '';
            const xLabel = chartType === 'price' ? '标的价格' : '到期天数';
            return `
              ${xLabel}: ${formatNumber(data.axisValue, 2)}<br/>
              组合价值: ${formatCurrency(data.value[1])}<br/>
              盈亏变动: ${formatCurrency(data.value[1] - combinationSummary.totalValue)}
            `;
          }
        },
        grid: {
          left: '10%',
          right: '10%',
          bottom: '10%',
          top: '10%'
        },
        xAxis: {
          type: 'value',
          name: chartType === 'price' ? '标的价格' : '到期天数',
          nameLocation: 'middle',
          nameGap: 25,
          min: xMin,
          max: xMax
        },
        yAxis: {
          type: 'value',
          name: '组合价值',
          nameLocation: 'middle',
          nameGap: 40
        },
        series: [{
          name: '组合价值',
          type: 'line',
          smooth: true,
          data: chartData.map(point => [point.x, point.y]),
          lineStyle: {
            width: 2,
            color: '#1976d2'
          }
        }, 
        // 成本价线（当有预设组合时显示）
        ...(presetOptions.length > 0 ? [{
          name: '成本价',
          type: 'line',
          data: [[xMin, combinationSummary.totalValue], [xMax, combinationSummary.totalValue]],
          lineStyle: {
            width: 2,
            color: '#ff4444',
            type: 'dashed'
          },
          symbol: 'none',
          label: {
            show: true,
            position: 'end',
            formatter: `成本价: ${formatCurrency(combinationSummary.totalValue)}`,
            backgroundColor: 'rgba(255, 68, 68, 0.8)',
            color: '#fff',
            padding: [4, 8],
            borderRadius: 4,
            fontSize: 12
          }
        }] : [])]
      };

      console.log('设置图表配置:', option);
      chartInstance.current.setOption(option, true); // 强制重绘
      console.log('图表重绘完成');
    }
  }, [chartData, chartType, presetOptions, combinationSummary]);

  return (
    <Box sx={{ p: 2, height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* 上半部分：图表和参数设定 */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2, height: '60%' }}>
        {/* 左侧：合约价值变化图 */}
        <Box sx={{ flex: '1 1 70%' }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  合约价值变化图
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  <ToggleButtonGroup
                    value={chartType}
                    exclusive
                    onChange={handleChartTypeChange}
                    size="small"
                  >
                    <ToggleButton value="price">价格变化</ToggleButton>
                    <ToggleButton value="time">天数变化</ToggleButton>
                  </ToggleButtonGroup>
                  
                  {/* 目标参数设置 - 移至标题栏右侧 */}
                  {chartType === 'price' ? (
                    <TextField
                      label="目标到期天数"
                      type="number"
                      value={targetTimeToExpiry}
                      onChange={(e) => setTargetTimeToExpiry(Number(e.target.value))}
                      size="small"
                      sx={{ width: 150 }}
                      inputProps={{ step: 1, min: 0, max: 365 }}
                    />
                  ) : (
                    <TextField
                      label="目标标的价格"
                      type="number"
                      value={targetPrice}
                      onChange={(e) => setTargetPrice(Number(e.target.value))}
                      size="small"
                      sx={{ width: 150 }}
                      inputProps={{ step: 0.01, min: 0 }}
                    />
                  )}
                </Box>
              </Box>

              <div 
                ref={chartRef} 
                style={{ 
                  width: '100%', 
                  height: 'calc(100% - 80px)' 
                }}
              />
            </CardContent>
          </Card>
        </Box>

        {/* 右侧：参数设置 */}
        <Box sx={{ flex: '1 1 30%' }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                参数设置
              </Typography>

              {/* 第一行：标的代码 + 期权类型 */}
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <FormControl size="small" sx={{ flex: 1 }}>
                  <InputLabel>标的代码</InputLabel>
                  <Select
                    value={underlyingCode}
                    onChange={(e) => setUnderlyingCode(e.target.value)}
                    label="标的代码"
                  >
                    {underlyingList.map((underlying) => (
                      <MenuItem key={underlying.code} value={underlying.code}>
                        {underlying.code} - {underlying.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ flex: 1 }}>
                  <InputLabel>期权类型</InputLabel>
                  <Select
                    value={optionType}
                    onChange={(e) => setOptionType(e.target.value as OptionType)}
                    label="期权类型"
                  >
                    <MenuItem value="call">认购期权</MenuItem>
                    <MenuItem value="put">认沽期权</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              {/* 第二行：行权价 + 标的价格 */}
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <FormControl size="small" sx={{ flex: 1 }}>
                  <InputLabel>行权价</InputLabel>
                  <Select
                    value={strikePrice}
                    onChange={(e) => setStrikePrice(Number(e.target.value))}
                    label="行权价"
                  >
                    {availableStrikePrices.map((price: number) => (
                      <MenuItem key={price} value={price}>
                        {formatNumber(price, 2)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  label="标的价格"
                  type="number"
                  value={underlyingPrice}
                  onChange={(e) => setUnderlyingPrice(Number(e.target.value))}
                  size="small"
                  sx={{ flex: 1 }}
                  inputProps={{ step: 0.01, min: 0 }}
                />
              </Box>

              {/* 第三行：到期天数 + 买卖方向 */}
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  label="到期天数"
                  type="number"
                  value={timeToExpiry}
                  onChange={(e) => setTimeToExpiry(Number(e.target.value))}
                  size="small"
                  sx={{ flex: 1 }}
                  inputProps={{ step: 1, min: 0, max: 365 }}
                />
                <FormControl size="small" sx={{ flex: 1 }}>
                  <InputLabel>买卖方向</InputLabel>
                  <Select
                    value={direction}
                    onChange={(e) => setDirection(e.target.value as Direction)}
                    label="买卖方向"
                  >
                    <MenuItem value="buy">买入</MenuItem>
                    <MenuItem value="sell">卖出</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              {/* 第四行：无风险利率 + 隐含波动率 */}
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  label="无风险利率 (%)"
                  type="number"
                  value={formatNumber(riskFreeRate * 100, 2)}
                  onChange={(e) => setRiskFreeRate(Number(e.target.value) / 100)}
                  size="small"
                  sx={{ flex: 1 }}
                  inputProps={{ step: 0.01, min: 0, max: 20 }}
                />
                <TextField
                  label="隐含波动率 (%)"
                  type="number"
                  value={formatNumber(volatility * 100, 2)}
                  onChange={(e) => setVolatility(Number(e.target.value) / 100)}
                  size="small"
                  sx={{ flex: 1 }}
                  inputProps={{ step: 0.01, min: 1, max: 200 }}
                />
              </Box>

              {/* 第五行：合约数量 + 合约价格（只读）*/}
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  label="合约数量"
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  size="small"
                  sx={{ flex: 1 }}
                  inputProps={{ step: 1, min: 1 }}
                />
                <TextField
                  label="合约价格"
                  value={optionResult ? formatNumber(optionResult.price, 4) : '-'}
                  size="small"
                  sx={{ flex: 1 }}
                  InputProps={{ readOnly: true }}
                />
              </Box>

              {/* 希腊字母显示 */}
              {optionResult && (
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField
                    label="Delta"
                    value={formatNumber(optionResult.delta, 4)}
                    size="small"
                    sx={{ flex: 1 }}
                    InputProps={{ readOnly: true }}
                  />
                  <TextField
                    label="Gamma"
                    value={formatNumber(optionResult.gamma, 4)}
                    size="small"
                    sx={{ flex: 1 }}
                    InputProps={{ readOnly: true }}
                  />
                </Box>
              )}

              <Button
                fullWidth
                variant="contained"
                onClick={handleAddOption}
                disabled={!underlyingCode || !optionResult}
              >
                添加
              </Button>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* 下半部分：预设组合列表 */}
      <Card sx={{ height: '40%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              预设组合 ({presetOptions.length}个合约)
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size="small"
                variant="outlined"
                startIcon={<BookmarkIcon />}
                onClick={handleSaveCombination}
                disabled={presetOptions.length === 0}
              >
                收藏
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<VisibilityIcon />}
                onClick={() => setShowSavedDialog(true)}
              >
                导入
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="error"
                onClick={() => setPresetOptions([])}
                disabled={presetOptions.length === 0}
              >
                清空组合
              </Button>
            </Box>
          </Box>

          <TableContainer component={Paper} sx={{ 
            flex: 1, 
            overflow: 'auto',
            maxHeight: 'calc(40vh - 120px)' // 确保在预设组合区域内可以滚动
          }}>
            <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>标的代码</TableCell>
                    <TableCell align="center">期权类型</TableCell>
                    <TableCell align="right">行权价</TableCell>
                    <TableCell align="right">标的价格</TableCell>
                    <TableCell align="right">合约价格</TableCell>
                    <TableCell align="right">隐含波动率</TableCell>
                    <TableCell align="right">到期天数</TableCell>
                    <TableCell align="right">Delta</TableCell>
                    <TableCell align="right">Gamma</TableCell>
                    <TableCell align="center">买卖方向</TableCell>
                    <TableCell align="right">数量</TableCell>
                    <TableCell align="right">合约价值</TableCell>
                    <TableCell align="center">操作</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {presetOptions.map((option) => {
                    // 计算当前合约的实际价值（考虑买卖方向）
                    const positionMultiplier = option.direction === 'buy' ? 1 : -1;
                    const contractValue = option.result ? option.result.price * option.quantity * 10000 * positionMultiplier : 0;
                    
                    return (
                      <TableRow key={option.id}>
                        <TableCell>{option.underlyingCode}</TableCell>
                        <TableCell align="center">
                          <Chip
                            label={option.optionType === 'call' ? '认购' : '认沽'}
                            color={option.optionType === 'call' ? 'primary' : 'secondary'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          {formatNumber(option.strikePrice, 3)}
                        </TableCell>
                        <TableCell align="right">
                          {formatNumber(underlyingPrice, 3)}
                        </TableCell>
                        <TableCell align="right">
                          {option.result ? formatNumber(option.result.price, 4) : '-'}
                        </TableCell>
                        <TableCell align="right">
                          {formatNumber(option.volatility * 100, 1)}%
                        </TableCell>
                        <TableCell align="right">{option.timeToExpiry}天</TableCell>
                        <TableCell align="right">
                          {option.result ? formatNumber(option.result.delta * option.quantity * positionMultiplier, 4) : '-'}
                        </TableCell>
                        <TableCell align="right">
                          {option.result ? formatNumber(option.result.gamma * option.quantity * positionMultiplier, 4) : '-'}
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={option.direction === 'buy' ? '买入' : '卖出'}
                            color={option.direction === 'buy' ? 'success' : 'error'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">{option.quantity}</TableCell>
                        <TableCell align="right" sx={{ 
                          color: contractValue >= 0 ? 'success.main' : 'error.main',
                          fontWeight: 'medium'
                        }}>
                          {option.result ? formatCurrency(contractValue) : '-'}
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            onClick={() => handleRemoveOption(option.id)}
                            color="error"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  
                  {/* 合计行 */}
                  {presetOptions.length > 0 && (
                    <TableRow sx={{ 
                      backgroundColor: 'action.hover',
                      '& .MuiTableCell-root': { 
                        fontWeight: 'bold',
                        borderTop: 2,
                        borderColor: 'divider'
                      }
                    }}>
                      <TableCell>合计</TableCell>
                      <TableCell align="center">-</TableCell>
                      <TableCell align="right">-</TableCell>
                      <TableCell align="right">-</TableCell>
                      <TableCell align="right">-</TableCell>
                      <TableCell align="right">-</TableCell>
                      <TableCell align="right">-</TableCell>
                      <TableCell align="right" sx={{ 
                        color: combinationSummary.totalDelta >= 0 ? 'success.main' : 'error.main'
                      }}>
                        {formatNumber(combinationSummary.totalDelta, 4)}
                      </TableCell>
                      <TableCell align="right" sx={{ 
                        color: combinationSummary.totalGamma >= 0 ? 'success.main' : 'error.main'
                      }}>
                        {formatNumber(combinationSummary.totalGamma, 4)}
                      </TableCell>
                      <TableCell align="center">-</TableCell>
                      <TableCell align="right">{presetOptions.reduce((sum, opt) => sum + opt.quantity, 0)}</TableCell>
                      <TableCell align="right" sx={{ 
                        color: combinationSummary.totalValue >= 0 ? 'success.main' : 'error.main',
                        fontWeight: 'bold'
                      }}>
                        {formatCurrency(combinationSummary.totalValue)}
                      </TableCell>
                      <TableCell align="center">-</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            
            {presetOptions.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                暂无预设组合，请添加期权合约
              </Typography>
            )}
        </CardContent>
      </Card>

      {/* 收藏组合对话框 */}
      <Dialog
        open={showSavedDialog}
        onClose={() => setShowSavedDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          收藏的组合 ({savedCombinations.length}个)
        </DialogTitle>
        <DialogContent>
          {savedCombinations.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              暂无收藏的组合
            </Typography>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>组合名称</TableCell>
                    <TableCell align="center">合约数量</TableCell>
                    <TableCell align="center">保存时间</TableCell>
                    <TableCell align="center">操作</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {savedCombinations.map((combo) => (
                    <TableRow key={combo.id}>
                      <TableCell>{combo.name}</TableCell>
                      <TableCell align="center">{combo.options.length}</TableCell>
                      <TableCell align="center">
                        {new Date(combo.timestamp).toLocaleString('zh-CN')}
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleLoadSavedCombination(combo)}
                          >
                            恢复
                          </Button>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteSavedCombination(combo.id)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSavedDialog(false)}>
            关闭
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
} 