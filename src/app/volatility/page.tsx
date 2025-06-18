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
  ToggleButtonGroup
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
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
              组合价值: ${formatCurrency(data.value?.[1])}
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
        }]
      };

      console.log('设置图表配置:', option);
      chartInstance.current.setOption(option, true); // 强制重绘
      console.log('图表重绘完成');
    }
  }, [chartData, chartType, presetOptions]);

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
                  value={riskFreeRate * 100}
                  onChange={(e) => setRiskFreeRate(Number(e.target.value) / 100)}
                  size="small"
                  sx={{ flex: 1 }}
                  inputProps={{ step: 0.01, min: 0, max: 20 }}
                />
                <TextField
                  label="隐含波动率 (%)"
                  type="number"
                  value={volatility * 100}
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
          <Typography variant="h6" gutterBottom>
            预设组合 ({presetOptions.length}个合约)
          </Typography>

          {presetOptions.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              暂无预设组合，请添加期权合约
            </Typography>
          ) : (
            <TableContainer component={Paper} sx={{ flex: 1, overflow: 'auto' }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>标的代码</TableCell>
                    <TableCell align="right">行权价</TableCell>
                    <TableCell align="center">期权类型</TableCell>
                    <TableCell align="center">买卖方向</TableCell>
                    <TableCell align="right">数量</TableCell>
                    <TableCell align="right">隐含波动率</TableCell>
                    <TableCell align="right">到期天数</TableCell>
                                          <TableCell align="right">合约价格</TableCell>
                    <TableCell align="right">合约价值</TableCell>
                    <TableCell align="right">Delta</TableCell>
                    <TableCell align="right">Gamma</TableCell>
                    <TableCell align="center">操作</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {presetOptions.map((option) => (
                    <TableRow key={option.id}>
                      <TableCell>{option.underlyingCode}</TableCell>
                      <TableCell align="right">
                        {formatNumber(option.strikePrice, 3)}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={option.optionType === 'call' ? '认购' : '认沽'}
                          color={option.optionType === 'call' ? 'primary' : 'secondary'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={option.direction === 'buy' ? '买入' : '卖出'}
                          color={option.direction === 'buy' ? 'success' : 'error'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="right">{option.quantity}</TableCell>
                      <TableCell align="right">
                        {formatNumber(option.volatility * 100, 1)}%
                      </TableCell>
                      <TableCell align="right">{option.timeToExpiry}天</TableCell>
                      <TableCell align="right">
                        {option.result ? formatNumber(option.result.price, 4) : '-'}
                      </TableCell>
                      <TableCell align="right">
                        {option.result ? formatCurrency(option.result.price * option.quantity * 10000) : '-'}
                      </TableCell>
                      <TableCell align="right">
                        {option.result ? formatNumber(option.result.delta, 4) : '-'}
                      </TableCell>
                      <TableCell align="right">
                        {option.result ? formatNumber(option.result.gamma, 4) : '-'}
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
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </Box>
  );
} 