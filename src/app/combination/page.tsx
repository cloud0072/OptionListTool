'use client';

import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Container,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Alert,
  Card,
  CardContent,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  AccountBalance,
  TrendingUp,
  TrendingDown,
  Bookmark as BookmarkIcon,
  BookmarkBorder as BookmarkBorderIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import * as echarts from 'echarts';
import { toast } from 'react-hot-toast';
import { useAppSelector } from '@/store/hooks';
import { OptionData, OptionPosition } from '@/types/option';
import { analyzeProfitLoss, isCallOption } from '@/utils/optionCombination';
import { formatNumber, formatPercent } from '@/utils/formatters';
import { 
  saveCombination, 
  getSavedCombinations, 
  getSavedCombinationById,
  deleteSavedCombination,
  SavedCombination,
  isLocalStorageSupported 
} from '@/utils/localStorage';

// 禁用静态生成，解决SSR问题
export const dynamic = 'force-dynamic';

// 自定义图表组件
interface EChartsComponentProps {
  option: any;
  style?: React.CSSProperties;
}

const EChartsComponent: React.FC<EChartsComponentProps> = ({ option, style }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstanceRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (chartRef.current) {
      // 初始化图表
      if (!chartInstanceRef.current) {
        chartInstanceRef.current = echarts.init(chartRef.current);
      }
      
      // 设置配置
      chartInstanceRef.current.setOption(option, true);
    }

    // 清理函数
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.dispose();
        chartInstanceRef.current = null;
      }
    };
  }, [option]);

  // 处理窗口大小变化
  useEffect(() => {
    const handleResize = () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.resize();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return <div ref={chartRef} style={style} />;
};

// 计算到期天数
const calculateDaysToExpiry = (expiryDate: string | number): number => {
  if (!expiryDate) return 0;
  
  // 将数字或字符串转换为字符串
  const dateStr = expiryDate.toString();
  
  // 确保日期字符串长度为8位 (YYYYMMDD)
  if (dateStr.length !== 8) return 0;
  
  try {
    const expiry = new Date(
      parseInt(dateStr.substring(0, 4)),
      parseInt(dateStr.substring(4, 6)) - 1,
      parseInt(dateStr.substring(6, 8))
    );
    
    // 检查日期是否有效
    if (isNaN(expiry.getTime())) return 0;
    
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  } catch (error) {
    console.error('计算到期天数失败:', error);
    return 0;
  }
};

export default function CombinationPage() {
  const { data: optionData } = useAppSelector(state => state.optionData);
  
  // 当前组合持仓
  const [positions, setPositions] = useState<OptionPosition[]>([]);
  
  // 筛选条件
  const [filters, setFilters] = useState({
    underlying: '',
    optionType: 'all', // all, call, put
    expiryMonth: '',
  });
  
  // 添加持仓的表单
  const [addForm, setAddForm] = useState({
    selectedOption: '',
    quantity: 1,
    premium: 0,
    direction: 'buy', // buy, sell
  });

  // 收藏相关状态
  const [savedCombinations, setSavedCombinations] = useState<SavedCombination[]>([]);
  const [showSavedDialog, setShowSavedDialog] = useState(false);

  // 筛选后的期权数据
  const filteredOptions = useMemo(() => {
    let filtered = [...optionData];
    
    if (filters.underlying) {
      filtered = filtered.filter(option => option.f331 === filters.underlying);
    }
    
    if (filters.optionType !== 'all') {
      filtered = filtered.filter(option => {
        const isCall = isCallOption(option.f14);
        return filters.optionType === 'call' ? isCall : !isCall;
      });
    }
    
    if (filters.expiryMonth) {
      filtered = filtered.filter(option => {
        const expiryMonth = option.f301 ? option.f301.toString().substring(0, 6) : '';
        return expiryMonth === filters.expiryMonth;
      });
    }
    
    return filtered.slice(0, 50); // 限制显示数量
  }, [optionData, filters]);

  // 获取唯一标的
  const underlyings = useMemo(() => {
    const uniqueUnderlyings = Array.from(
      new Set(optionData.map(option => option.f331))
    ).map(code => {
      const option = optionData.find(o => o.f331 === code);
      return {
        code,
        name: option?.f333 || code
      };
    });
    return uniqueUnderlyings.sort((a, b) => a.code.localeCompare(b.code));
  }, [optionData]);

  // 获取唯一的到期月份
  const expiryMonths = useMemo(() => {
    const months = Array.from(
      new Set(
        optionData
          .map(option => option.f301 ? option.f301.toString().substring(0, 6) : '')
          .filter(month => month)
      )
    );
    return months.sort();
  }, [optionData]);

  // 损益分析
  const profitLossAnalysis = useMemo(() => {
    return analyzeProfitLoss(positions);
  }, [positions]);

  // ECharts配置
  const chartOption = useMemo(() => {
    const { points, inflectionPoints, maxProfit, maxLoss, priceRange } = profitLossAnalysis;
    
    if (points.length === 0) {
      return {
        title: {
          text: '请添加期权合约构建组合',
          left: 'center',
          top: 'middle',
          textStyle: {
            color: '#999',
            fontSize: 16
          }
        },
        xAxis: { show: false },
        yAxis: { show: false },
        series: []
      };
    }

    // 损益曲线数据
    const lineData = points.map(p => [p.price, p.profit]);
    
    // 导数为零的点的竖虚线标记
    const inflectionLines = inflectionPoints.map(point => ({
      xAxis: point.price,
      lineStyle: {
        color: '#666',
        type: 'dashed',
        width: 2
      },
      label: {
        show: true,
        position: 'end',
        formatter: `价格: ${point.price.toFixed(3)}\n损益: ${point.profit.toFixed(2)}`,
        fontSize: 12,
        fontWeight: 'bold',
        color: '#000',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
      }
    }));

    // 计算总成本
    const totalCost = positions.reduce((sum, pos) => sum + (pos.premium * pos.quantity), 0);

    return {
      title: {
        text: `最大收益: ${formatNumber(maxProfit, 2)}  最大损失: ${formatNumber(maxLoss, 2)}`,
        left: 10,
        top: 10,
        textStyle: {
          fontSize: 14,
          fontWeight: 'bold'
        }
      },
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          const point = params[0];
          return `标的价格: ${point.data[0].toFixed(3)}<br/>损益: ${point.data[1].toFixed(2)}`;
        }
      },
      grid: {
        left: 60,
        right: 60,
        top: 60,
        bottom: 60
      },
      xAxis: {
        type: 'value',
        name: '标的价格(元)',
        nameLocation: 'middle',
        nameGap: 40,
        min: priceRange?.min,
        max: priceRange?.max,
        axisLine: { 
          show: true,
          lineStyle: {
            color: '#666'
          }
        },
        axisTick: { 
          show: true,
          lineStyle: {
            color: '#666'
          }
        },
        axisLabel: {
          formatter: '{value}'
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: '#f0f0f0',
            type: 'solid',
            width: 1
          }
        }
      },
      yAxis: {
        type: 'value',
        name: '损益(元)',
        nameLocation: 'middle',
        nameGap: 40,
        axisLine: { 
          show: true,
          lineStyle: {
            color: '#666'
          }
        },
        axisTick: { 
          show: true,
          lineStyle: {
            color: '#666'
          }
        },
        axisLabel: {
          formatter: '{value}'
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: '#f0f0f0',
            type: 'solid',
            width: 1
          }
        }
      },
      series: [
        {
          name: '损益曲线',
          type: 'line',
          data: lineData,
          smooth: false,
          lineStyle: {
            width: 3,
            color: '#1976d2'
          },
          itemStyle: {
            color: '#1976d2'
          },
          symbol: 'none',
          markLine: {
            symbol: ['none', 'none'],
            data: [
              // 成本线
              {
                yAxis: -totalCost,
                lineStyle: {
                  color: '#f44336',
                  type: 'solid',
                  width: 2
                },
                label: {
                  show: true,
                  position: 'end',
                  formatter: `成本: ${formatNumber(-totalCost, 2)}`,
                  fontSize: 12,
                  fontWeight: 'bold',
                  color: '#f44336',
                  backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  padding: [4, 8],
                  borderRadius: 4
                }
              },
              // 导数为零的点的竖虚线
              ...inflectionLines
            ]
          }
        }
      ]
    };
  }, [profitLossAnalysis, positions]);

  // 计算组合合计数据
  const combinationSummary = useMemo(() => {
    if (positions.length === 0) return null;

    const totalContractValue = positions.reduce((sum, pos) => sum + (pos.premium * pos.quantity), 0);
    const totalTimeValue = positions.reduce((sum, pos) => sum + (pos.option.f298 * Math.abs(pos.quantity)), 0);
    const totalDelta = positions.reduce((sum, pos) => sum + (pos.option.f325 * pos.quantity / 10000), 0);
    const totalGamma = positions.reduce((sum, pos) => sum + (pos.option.f326 * Math.abs(pos.quantity) / 10000), 0);

    return {
      totalContractValue,
      totalTimeValue,
      totalDelta,
      totalGamma
    };
  }, [positions]);

  // 添加持仓
  const handleAddPosition = useCallback(() => {
    if (!addForm.selectedOption) {
      toast.error('请选择期权合约');
      return;
    }
    
    const option = filteredOptions.find(o => o.f12 === addForm.selectedOption);
    if (!option) {
      toast.error('未找到选中的期权合约');
      return;
    }
    
    const newPosition: OptionPosition = {
      id: `${option.f12}_${Date.now()}`,
      option,
      quantity: addForm.direction === 'buy' ? Math.abs(addForm.quantity) : -Math.abs(addForm.quantity),
      premium: addForm.premium || option.f2 // 使用输入的权利金或当前价格
    };
    
    setPositions(prev => [...prev, newPosition]);
    setAddForm({ selectedOption: '', quantity: 1, premium: 0, direction: 'buy' });
    toast.success('已添加到组合');
  }, [addForm, filteredOptions]);

  // 删除持仓
  const handleRemovePosition = useCallback((id: string) => {
    setPositions(prev => prev.filter(p => p.id !== id));
    toast.success('已从组合中移除');
  }, []);

  // 清空组合
  const handleClearPositions = useCallback(() => {
    setPositions([]);
    toast.success('已清空组合');
  }, []);

  // 加载保存的组合列表
  const loadSavedCombinations = useCallback(() => {
    if (isLocalStorageSupported()) {
      const combinations = getSavedCombinations();
      setSavedCombinations(combinations);
    }
  }, []);

  // 收藏当前组合
  const handleSaveCombination = useCallback(() => {
    if (positions.length === 0) {
      toast.error('当前组合为空，无法收藏');
      return;
    }

    if (!isLocalStorageSupported()) {
      toast.error('浏览器不支持本地存储功能');
      return;
    }

    try {
      const id = saveCombination(positions);
      loadSavedCombinations();
      toast.success('组合已收藏');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '收藏失败');
    }
  }, [positions, loadSavedCombinations]);

  // 查看收藏的组合
  const handleLoadSavedCombination = useCallback((savedCombo: SavedCombination) => {
    // 清空当前组合
    setPositions([]);

    // 根据保存的合约代码重建组合
    const newPositions: OptionPosition[] = [];
    let missingContracts: string[] = [];

    savedCombo.positions.forEach(savedPos => {
      const option = optionData.find(opt => opt.f12 === savedPos.contractCode);
      if (option) {
        const newPosition: OptionPosition = {
          id: `${option.f12}_${Date.now()}_${Math.random()}`,
          option,
          quantity: savedPos.direction === 'buy' ? savedPos.quantity : -savedPos.quantity,
          premium: option.f2 // 使用当前市价而不是保存的权利金
        };
        newPositions.push(newPosition);
      } else {
        missingContracts.push(savedPos.contractCode);
      }
    });

    // 设置重建的组合
    setPositions(newPositions);

    // 提示信息
    if (missingContracts.length > 0) {
      toast.error(`以下合约在当前数据中未找到：${missingContracts.join(', ')}`);
    }
    
    if (newPositions.length > 0) {
      toast.success(`已恢复组合"${savedCombo.name}"，共${newPositions.length}个合约`);
    } else {
      toast.error('无法恢复组合，所有合约都未找到');
    }

    setShowSavedDialog(false);
  }, [optionData]);

  // 删除收藏的组合
  const handleDeleteSavedCombination = useCallback((id: string) => {
    if (deleteSavedCombination(id)) {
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

  if (optionData.length === 0) {
    return (
      <Container maxWidth={false} sx={{ py: 3 }}>
        <Alert severity="info">
          <Typography variant="subtitle2">提示</Typography>
          <Typography variant="body2">
            合约组合功能需要期权数据支持，请先访问"合约价格列表"页面加载数据。
          </Typography>
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth={false} sx={{ py: 2, height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: '100%', minHeight: 0 }}>
        {/* 顶部区域：损益图表和合约操作区 */}
        <Box sx={{ display: 'flex', gap: 2, height: '60%', minHeight: '400px' }}>
          {/* 左侧：损益图表区域 (70%) */}
          <Paper elevation={2} sx={{ flex: '0 0 70%', p: 2, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <AccountBalance color="primary" />
              <Typography variant="h5" component="h1" fontWeight={600}>
                合约组合分析
              </Typography>
              <Chip 
                label={`可用数据: ${optionData.length} 条`} 
                color="success" 
                size="small" 
                variant="outlined"
              />
            </Box>
            <Box sx={{ flex: 1, minHeight: 0 }}>
              <EChartsComponent
                option={chartOption}
                style={{ height: '100%', width: '100%' }}
              />
            </Box>
          </Paper>

          {/* 右侧：合约筛选与添加区域 (30%) */}
          <Paper elevation={2} sx={{ flex: '0 0 30%', p: 1.5, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <Typography variant="h6" gutterBottom sx={{ mb: 1.5, fontSize: '1.1rem' }}>
              合约筛选与添加
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minHeight: 0 }}>
              {/* 筛选条件区域 - PC优化布局 */}
              <Box sx={{ 
                display: 'grid', 
                gap: 1.5,
                '& .MuiFormControl-root': { minWidth: 0 }
              }}>
                <FormControl size="small">
                  <InputLabel>标的代码</InputLabel>
                  <Select
                    value={filters.underlying}
                    label="标的代码"
                    onChange={(e) => setFilters(prev => ({ ...prev, underlying: e.target.value }))}
                  >
                    <MenuItem value="">全部标的</MenuItem>
                    {underlyings.map(underlying => (
                      <MenuItem key={underlying.code} value={underlying.code}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                            {underlying.code}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {underlying.name}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, alignItems: 'center' }}>
                  <FormControl size="small">
                    <InputLabel>期权类型</InputLabel>
                    <Select
                      value={filters.optionType}
                      label="期权类型"
                      onChange={(e) => setFilters(prev => ({ ...prev, optionType: e.target.value }))}
                    >
                      <MenuItem value="all">全部类型</MenuItem>
                      <MenuItem value="call">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <TrendingUp sx={{ fontSize: 16, color: 'error.main' }} />
                          认购期权
                        </Box>
                      </MenuItem>
                      <MenuItem value="put">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <TrendingDown sx={{ fontSize: 16, color: 'success.main' }} />
                          认沽期权
                        </Box>
                      </MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl size="small">
                    <InputLabel>到期月份</InputLabel>
                    <Select
                      value={filters.expiryMonth}
                      label="到期月份"
                      onChange={(e) => setFilters(prev => ({ ...prev, expiryMonth: e.target.value }))}
                    >
                      <MenuItem value="">全部月份</MenuItem>
                      {expiryMonths.map(month => (
                        <MenuItem key={month} value={month}>{month}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              {/* 分隔线 */}
              <Box sx={{ 
                height: '1px', 
                backgroundColor: 'divider', 
                my: 1 
              }} />

              {/* 添加合约区域 - PC优化布局 */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1, minHeight: 0 }}>
                <FormControl size="small">
                  <InputLabel>选择合约</InputLabel>
                  <Select
                    value={addForm.selectedOption}
                    label="选择合约"
                    onChange={(e) => setAddForm(prev => ({ ...prev, selectedOption: e.target.value }))}
                    MenuProps={{
                      PaperProps: {
                        style: {
                          maxHeight: 300,
                        },
                      },
                    }}
                  >
                    {filteredOptions.map(option => (
                      <MenuItem key={option.f12} value={option.f12} sx={{ py: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                          {isCallOption(option.f14) ? (
                            <TrendingUp sx={{ fontSize: 18, color: 'error.main' }} />
                          ) : (
                            <TrendingDown sx={{ fontSize: 18, color: 'success.main' }} />
                          )}
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body2" noWrap sx={{ fontWeight: 'bold' }}>
                              {option.f14}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                              价格: {formatNumber(option.f2, 0)} | 行权价: {formatNumber(option.f161 / 1000, 3)}
                            </Typography>
                          </Box>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 80px 1fr', gap: 1.5, alignItems: 'end' }}>
                  <FormControl size="small">
                    <InputLabel>买入/卖出</InputLabel>
                    <Select
                      value={addForm.direction}
                      label="买入/卖出"
                      onChange={(e) => setAddForm(prev => ({ ...prev, direction: e.target.value }))}
                    >
                      <MenuItem value="buy">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          买入开仓
                        </Box>
                      </MenuItem>
                      <MenuItem value="sell">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          卖出开仓
                        </Box>
                      </MenuItem>
                    </Select>
                  </FormControl>
                  
                  <TextField
                    size="small"
                    label="数量"
                    type="number"
                    value={addForm.quantity}
                    onChange={(e) => setAddForm(prev => ({ ...prev, quantity: parseInt(e.target.value) || 1 }))}
                    inputProps={{ min: 1, max: 999 }}
                  />
                  
                  <TextField
                    size="small"
                    label="自定义权利金"
                    type="number"
                    value={addForm.premium}
                    onChange={(e) => setAddForm(prev => ({ ...prev, premium: parseFloat(e.target.value) || 0 }))}
                    placeholder="留空使用当前价"
                  />
                </Box>
                
                <Button
                  fullWidth
                  variant="contained"
                  size="medium"
                  startIcon={<AddIcon />}
                  onClick={handleAddPosition}
                  disabled={!addForm.selectedOption}
                  sx={{ 
                    mt: 1,
                    py: 1,
                    fontWeight: 'bold'
                  }}
                >
                  添加到组合
                </Button>
              </Box>
            </Box>
          </Paper>
        </Box>

        {/* 底部区域：当前组合列表 (横穿整个底部) */}
        <Paper elevation={2} sx={{ 
          flex: 1, 
          p: 2, 
          display: 'flex', 
          flexDirection: 'column', 
          minHeight: '300px',
          maxHeight: '40%',
          overflow: 'hidden'
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexShrink: 0 }}>
            <Typography variant="h6">
              当前组合 ({positions.length})
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {/* 收藏按钮 */}
              <Button
                size="small"
                variant="outlined"
                startIcon={<BookmarkBorderIcon />}
                onClick={handleSaveCombination}
                disabled={positions.length === 0}
              >
                收藏
              </Button>
              {/* 查看收藏按钮 */}
              <Button
                size="small"
                variant="outlined"
                startIcon={<VisibilityIcon />}
                onClick={() => setShowSavedDialog(true)}
                color="inherit"
              >
                查看 ({savedCombinations.length})
              </Button>
              {/* 清空按钮 */}
              {positions.length > 0 && (
                <Button
                  size="small"
                  color="error"
                  onClick={handleClearPositions}
                >
                  清空
                </Button>
              )}
            </Box>
          </Box>
          
          {positions.length === 0 ? (
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              flex: 1,
              minHeight: '200px'
            }}>
              <Typography variant="body2" color="text.secondary">
                暂无合约，请添加期权合约构建组合
              </Typography>
            </Box>
          ) : (
            <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
              <TableContainer sx={{ height: '100%', overflow: 'auto' }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell>合约</TableCell>
                      <TableCell align="right">数量</TableCell>
                      <TableCell align="right">标的价格</TableCell>
                      <TableCell align="right">合约价格</TableCell>
                      <TableCell align="right">合约价值</TableCell>
                      <TableCell align="right">到期天数</TableCell>
                      <TableCell align="right">时间价值</TableCell>
                      <TableCell align="right">Delta</TableCell>
                      <TableCell align="right">Gamma</TableCell>
                      <TableCell align="center">操作</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {positions.map((position) => (
                      <TableRow key={position.id}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {isCallOption(position.option.f14) ? (
                              <TrendingUp sx={{ fontSize: 14, color: 'error.main' }} />
                            ) : (
                              <TrendingDown sx={{ fontSize: 14, color: 'success.main' }} />
                            )}
                            <Box>
                              <Typography variant="body2" noWrap>
                                {position.option.f12}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {formatNumber(position.option.f161 / 1000, 3)}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={`${position.quantity > 0 ? '买入' : '卖出'} ${Math.abs(position.quantity)}`}
                            size="small"
                            color={position.quantity > 0 ? 'success' : 'error'}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell align="right">
                          {formatNumber(position.option.f334 / 1000, 3)}
                        </TableCell>
                        <TableCell align="right">
                          {formatNumber(position.premium, 4)}
                        </TableCell>
                        <TableCell align="right">
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              fontWeight: 'bold',
                              color: (position.premium * position.quantity) >= 0 ? '#4caf50' : '#f44336'
                            }}
                          >
                            {formatNumber(position.premium * position.quantity, 2)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {calculateDaysToExpiry(position.option.f301)}
                        </TableCell>
                        <TableCell align="right">
                          {formatNumber(position.option.f298, 4)}
                        </TableCell>
                        <TableCell align="right">
                          {formatNumber(position.option.f325 / 10000, 4)}
                        </TableCell>
                        <TableCell align="right">
                          {formatNumber(position.option.f326 / 10000, 4)}
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleRemovePosition(position.id)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                    {/* 合计行 */}
                    {combinationSummary && (
                      <TableRow sx={{ backgroundColor: '#f5f5f5', fontWeight: 'bold' }}>
                        <TableCell sx={{ fontWeight: 'bold' }}>合计</TableCell>
                        <TableCell align="right">-</TableCell>
                        <TableCell align="right">-</TableCell>
                        <TableCell align="right">-</TableCell>
                        <TableCell align="right" sx={{ 
                          fontWeight: 'bold',
                          color: combinationSummary.totalContractValue >= 0 ? '#4caf50' : '#f44336'
                        }}>
                          {formatNumber(combinationSummary.totalContractValue, 2)}
                        </TableCell>
                        <TableCell align="right">-</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                          {formatNumber(combinationSummary.totalTimeValue, 2)}
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                          {formatNumber(combinationSummary.totalDelta, 4)}
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                          {formatNumber(combinationSummary.totalGamma, 4)}
                        </TableCell>
                        <TableCell align="center">-</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </Paper>
      </Box>

      {/* 收藏组合对话框 */}
      <Dialog 
        open={showSavedDialog} 
        onClose={() => setShowSavedDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          收藏的组合 ({savedCombinations.length})
        </DialogTitle>
        <DialogContent>
          {savedCombinations.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              暂无收藏的组合
            </Typography>
          ) : (
            <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
              {savedCombinations.map((savedCombo) => (
                <Card key={savedCombo.id} variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" gutterBottom>
                          {savedCombo.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          保存时间: {new Date(savedCombo.timestamp).toLocaleString('zh-CN')}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          合约数量: {savedCombo.positions.length} 个
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => handleLoadSavedCombination(savedCombo)}
                        >
                          恢复组合
                        </Button>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteSavedCombination(savedCombo.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </Box>
                    {/* 显示组合详情 */}
                    <Box>
                      <Typography variant="subtitle2" gutterBottom>
                        组合详情:
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {savedCombo.positions.map((pos, index) => (
                          <Chip
                            key={index}
                            label={`${pos.contractCode} ${pos.direction === 'buy' ? '买入' : '卖出'} ${pos.quantity}`}
                            size="small"
                            variant="outlined"
                            color={pos.direction === 'buy' ? 'success' : 'error'}
                          />
                        ))}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSavedDialog(false)}>
            关闭
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}