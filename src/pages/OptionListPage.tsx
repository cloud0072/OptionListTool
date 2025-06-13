'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { toast } from 'react-hot-toast';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  Container,
  TableSortLabel,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  TrendingUp,
  TrendingDown,
  FilterList as FilterListIcon,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchOptionData, clearError } from '@/store/slices/optionDataSlice';
import { formatNumber, formatPercent, formatPriceChange, getPriceChangeClass, isCallOption, isPutOption, extractExpiryMonth, getUniqueExpiryMonths, getUniqueUnderlyings } from '@/utils/formatters';
import type { OptionData, FilterOptions, SortConfig } from '@/types/option';

export default function OptionListPage() {
  const dispatch = useAppDispatch();
  const { data: optionData, loading, error, lastUpdateTime } = useAppSelector(state => state.optionData);
  
  // 排序状态
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: 'f12',
    direction: 'asc'
  });
  
  // 过滤条件
  const [filters, setFilters] = useState<FilterOptions>({
    optionType: 'all',
    minVolatility: undefined,
    maxVolatility: undefined,
    underlying: '',
    expiryMonth: ''
  });

  // 加载期权数据
  const loadOptionData = useCallback(() => {
    console.log('🎯 OptionListPage: 开始加载期权数据');
    dispatch(fetchOptionData()).then((result) => {
      if (fetchOptionData.fulfilled.match(result)) {
        toast.success(`成功加载 ${result.payload.length} 条期权数据！`);
      } else if (fetchOptionData.rejected.match(result)) {
        toast.error(result.error.message || '数据加载失败');
      }
    });
  }, [dispatch]);

  // 排序函数
  const handleSort = useCallback((key: keyof OptionData) => {
    setSortConfig(prevConfig => {
      if (prevConfig.key === key) {
        if (prevConfig.direction === null) {
          return { key, direction: 'asc' };
        } else if (prevConfig.direction === 'asc') {
          return { key, direction: 'desc' };
        } else {
          return { key: null, direction: null };
        }
      } else {
        return { key, direction: 'asc' };
      }
    });
  }, []);

  // 过滤和排序数据
  const processedData = useMemo(() => {
    let filtered = [...optionData];

    // 期权类型过滤
    if (filters.optionType && filters.optionType !== 'all') {
      filtered = filtered.filter(item => {
        if (filters.optionType === 'call') {
          return isCallOption(item.f14);
        } else if (filters.optionType === 'put') {
          return isPutOption(item.f14);
        }
        return true;
      });
    }

    // 标的代码过滤
    if (filters.underlying) {
      filtered = filtered.filter(item => 
        item.f331 === filters.underlying
      );
    }

    // 到期月份过滤
    if (filters.expiryMonth) {
      filtered = filtered.filter(item => 
        extractExpiryMonth(item.f301 + '') === filters.expiryMonth
      );
    }

    // 波动率范围过滤
    if (filters.minVolatility !== undefined) {
      filtered = filtered.filter(item => item.f249 >= filters.minVolatility!);
    }
    if (filters.maxVolatility !== undefined) {
      filtered = filtered.filter(item => item.f249 <= filters.maxVolatility!);
    }

    // 排序
    if (sortConfig.key && sortConfig.direction) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key!];
        const bValue = b[sortConfig.key!];
        
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }
        
        const aStr = String(aValue).toLowerCase();
        const bStr = String(bValue).toLowerCase();
        
        if (sortConfig.direction === 'asc') {
          return aStr.localeCompare(bStr);
        } else {
          return bStr.localeCompare(aStr);
        }
      });
    }

    return filtered;
  }, [optionData, filters, sortConfig]);

  // 获取唯一的到期月份
  const expiryMonths = useMemo(() => {
    return getUniqueExpiryMonths(optionData);
  }, [optionData]);

  // 获取唯一的标的代码
  const underlyings = useMemo(() => {
    return getUniqueUnderlyings(optionData);
  }, [optionData]);

  // 重置过滤条件
  const resetFilters = useCallback(() => {
    setFilters({
      optionType: 'all',
      minVolatility: undefined,
      maxVolatility: undefined,
      underlying: '',
      expiryMonth: ''
    });
    toast.success('过滤条件已重置');
  }, []);

  // 组件挂载时加载数据 - 使用ref避免严格模式下重复执行
  const hasInitialized = useRef(false);
  
  useEffect(() => {
    if (!hasInitialized.current && optionData.length === 0) {
      hasInitialized.current = true;
      console.log('🎯 OptionListPage: 组件挂载，数据为空，开始加载');
      loadOptionData();
    } else if (optionData.length > 0) {
      console.log('🎯 OptionListPage: 组件挂载，数据已存在，跳过加载');
    }
  }, [loadOptionData, optionData.length]);

  // 清理错误状态
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  // 获取价格变化样式
  const getPriceChangeColor = useCallback((value: number) => {
    const changeClass = getPriceChangeClass(value);
    if (changeClass === 'rise') return 'error.main';
    if (changeClass === 'fall') return 'success.main';
    return 'text.primary';
  }, []);

  // 表头列定义
  const columns = [
    { key: 'f12' as keyof OptionData, label: '合约代码', align: 'left' as const, width: 100 },
    { key: 'f14' as keyof OptionData, label: '合约名称', align: 'left' as const, width: 140 },
    { key: 'f161' as keyof OptionData, label: '行权价', align: 'right' as const, width: 80 },
    { key: 'f2' as keyof OptionData, label: '最新价', align: 'right' as const, width: 80 },
    { key: 'f3' as keyof OptionData, label: '涨跌幅', align: 'right' as const, width: 80 },
    { key: 'f299' as keyof OptionData, label: '内在价值', align: 'right' as const, width: 90 },
    { key: 'f298' as keyof OptionData, label: '时间价值', align: 'right' as const, width: 90 },
    { key: 'f303' as keyof OptionData, label: '杠杆比率', align: 'right' as const, width: 90 },
    { key: 'f325' as keyof OptionData, label: 'Delta', align: 'right' as const, width: 80 },
    { key: 'f326' as keyof OptionData, label: 'Gamma', align: 'right' as const, width: 80 },
    { key: 'f249' as keyof OptionData, label: '隐含波动率', align: 'right' as const, width: 100 },
    { key: 'f250' as keyof OptionData, label: '折溢价率', align: 'right' as const, width: 90 },
    { key: 'f334' as keyof OptionData, label: '标的价格', align: 'right' as const, width: 90 },
    { key: 'f301' as keyof OptionData, label: '到期时间', align: 'right' as const, width: 100 },
  ];

  return (
    <Container maxWidth={false} sx={{ py: 3, height: '100%' }}>
      {/* 头部信息和操作区域 */}
      <Paper elevation={1} sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h6" component="h1">
              期权数据表格
            </Typography>
            <Chip 
              label={`共 ${processedData.length} 条数据`} 
              size="small" 
              color="primary" 
              variant="outlined"
            />
            {lastUpdateTime && (
              <Typography variant="body2" color="text.secondary">
                更新: {lastUpdateTime}
              </Typography>
            )}
          </Box>
          <Button
            variant="contained"
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <RefreshIcon />}
            onClick={loadOptionData}
            disabled={loading}
          >
            {loading ? '加载中...' : '刷新数据'}
          </Button>
        </Box>

        {/* 过滤器区域 - 调整宽度 */}
        <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 1 }}>
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: { 
              xs: '1fr', 
              sm: 'repeat(2, 1fr)', 
              md: 'repeat(5, 1fr)' 
            }, 
            gap: 3 
          }}>
            <FormControl fullWidth size="small">
              <InputLabel>期权类型</InputLabel>
              <Select
                value={filters.optionType}
                label="期权类型"
                onChange={(e) => setFilters(prev => ({ ...prev, optionType: e.target.value as any }))}
              >
                <MenuItem value="all">全部</MenuItem>
                <MenuItem value="call">认购期权</MenuItem>
                <MenuItem value="put">认沽期权</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth size="small">
              <InputLabel>标的代码</InputLabel>
              <Select
                value={filters.underlying}
                label="标的代码"
                onChange={(e) => setFilters(prev => ({ ...prev, underlying: e.target.value }))}
              >
                <MenuItem value="">全部标的</MenuItem>
                {underlyings.map(underlying => (
                  <MenuItem key={underlying.code} value={underlying.code}>
                    {underlying.code} - {underlying.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth size="small">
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
            <TextField
              fullWidth
              size="small"
              label="最小波动率"
              type="number"
              value={filters.minVolatility || ''}
              onChange={(e) => setFilters(prev => ({ ...prev, minVolatility: e.target.value ? Number(e.target.value) : undefined }))}
              inputProps={{ step: 0.01 }}
            />
            <Button
              fullWidth
              variant="outlined"
              color="inherit"
              onClick={resetFilters}
              sx={{ height: 40 }}
            >
              重置过滤
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* 数据表格区域 */}
      <Paper elevation={1} sx={{ height: 'calc(100vh - 280px)', display: 'flex', flexDirection: 'column' }}>
        {/* 首次加载状态 */}
        {loading && optionData.length === 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 2 }}>
            <CircularProgress size={40} />
            <Typography color="text.secondary">正在加载期权数据，请稍候...</Typography>
          </Box>
        )}

        {/* 错误状态 */}
        {error && (
          <Box sx={{ p: 3 }}>
            <Alert severity="error">
              <Typography variant="subtitle2">数据加载失败</Typography>
              <Typography variant="body2">{error}</Typography>
            </Alert>
          </Box>
        )}

        {/* 数据表格 */}
        {(!loading || optionData.length > 0) && !error && processedData.length > 0 && (
          <TableContainer sx={{ flexGrow: 1 }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  {columns.map(column => (
                    <TableCell
                      key={column.key}
                      align={column.align}
                      sx={{ 
                        width: column.width,
                        minWidth: column.width,
                        fontWeight: 600,
                        bgcolor: 'grey.50',
                        cursor: 'pointer',
                        '&:hover': { bgcolor: 'grey.100' }
                      }}
                      onClick={() => handleSort(column.key)}
                    >
                      <TableSortLabel
                        active={sortConfig.key === column.key}
                        direction={sortConfig.key === column.key && sortConfig.direction ? sortConfig.direction : 'asc'}
                        hideSortIcon={sortConfig.key !== column.key}
                      >
                        {column.label}
                      </TableSortLabel>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {processedData.map((option, index) => (
                  <TableRow 
                    key={option.f12} 
                    hover
                    sx={{ 
                      '&:nth-of-type(odd)': { bgcolor: 'action.hover' },
                      '&:hover': { 
                        bgcolor: 'grey.100',
                        '& .MuiTableCell-root': { 
                          color: 'text.primary'
                        }
                      }
                    }}
                  >
                    <TableCell sx={{ fontWeight: 500 }}>{option.f12}</TableCell>
                    <TableCell sx={{ maxWidth: 140 }}>{option.f14}</TableCell>
                    <TableCell align="right">{formatNumber(option.f161 / 1000, 3)}</TableCell>
                    <TableCell align="right" sx={{ color: getPriceChangeColor(option.f3), fontWeight: 500 }}>
                      {formatNumber(option.f2, 0)}
                    </TableCell>
                    <TableCell align="right" sx={{ color: getPriceChangeColor(option.f3), fontWeight: 500 }}>
                      {formatPriceChange(option.f3 / 100)}
                    </TableCell>
                    <TableCell align="right">{formatNumber(option.f299, 0)}</TableCell>
                    <TableCell align="right">{formatNumber(option.f298, 0)}</TableCell>
                    <TableCell align="right">{formatNumber(option.f303 / 100, 2)}</TableCell>
                    <TableCell align="right">{formatNumber(option.f325 / 10000, 4)}</TableCell>
                    <TableCell align="right">{formatNumber(option.f326 / 10000, 4)}</TableCell>
                    <TableCell align="right">{formatPercent(option.f249 / 100, 2)}</TableCell>
                    <TableCell align="right" sx={{ color: getPriceChangeColor(option.f250), fontWeight: 500 }}>
                      {formatPercent(option.f250 / 100, 2)}
                    </TableCell>
                    <TableCell align="right" sx={{ color: getPriceChangeColor(option.f335), fontWeight: 500 }}>
                      {formatNumber(option.f334 / 1000, 3)}
                    </TableCell>
                    <TableCell align="right">{option.f301}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* 无数据状态 */}
        {(!loading || optionData.length > 0) && !error && processedData.length === 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <Typography color="text.secondary">
              {optionData.length === 0 ? '暂无期权数据' : '没有符合过滤条件的数据'}
            </Typography>
          </Box>
        )}
      </Paper>
    </Container>
  );
} 