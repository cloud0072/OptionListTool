'use client';

import React, {useEffect, useState} from 'react';
import {
  Alert,
  Box,
  Chip,
  Divider,
  Fab,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

// 简单的损益图组件
const ProfitLossChart = ({
                           title,
                           strikePrice = 3.0,
                           premium = 0.1,
                           optionType = 'call',
                           position = 'long'
                         }: {
  title: string;
  strikePrice?: number;
  premium?: number;
  optionType?: 'call' | 'put';
  position?: 'long' | 'short';
}) => {
  const [chartData, setChartData] = useState<{ x: number, y: number }[]>([]);

  useEffect(() => {
    const data = [];
    const minPrice = strikePrice - 1;
    const maxPrice = strikePrice + 1;
    const step = 0.05;

    for (let price = minPrice; price <= maxPrice; price += step) {
      let profitLoss = 0;

      if (optionType === 'call') {
        const intrinsicValue = Math.max(0, price - strikePrice);
        if (position === 'long') {
          profitLoss = intrinsicValue - premium;
        } else {
          profitLoss = premium - intrinsicValue;
        }
      } else { // put
        const intrinsicValue = Math.max(0, strikePrice - price);
        if (position === 'long') {
          profitLoss = intrinsicValue - premium;
        } else {
          profitLoss = premium - intrinsicValue;
        }
      }

      data.push({x: price, y: profitLoss});
    }
    setChartData(data);
  }, [strikePrice, premium, optionType, position]);

  // SVG 图表渲染
  const width = 400;
  const height = 250;
  const margin = {top: 20, right: 20, bottom: 40, left: 50};
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;

  if (chartData.length === 0) return null;

  const xMin = Math.min(...chartData.map(d => d.x));
  const xMax = Math.max(...chartData.map(d => d.x));
  const yMin = Math.min(...chartData.map(d => d.y));
  const yMax = Math.max(...chartData.map(d => d.y));

  const xScale = (x: number) => ((x - xMin) / (xMax - xMin)) * chartWidth;
  const yScale = (y: number) => chartHeight - ((y - yMin) / (yMax - yMin)) * chartHeight;

  const pathData = chartData.map((d, i) =>
    `${i === 0 ? 'M' : 'L'} ${margin.left + xScale(d.x)} ${margin.top + yScale(d.y)}`
  ).join(' ');

  const breakEvenY = yScale(0);

  return (
    <Box sx={{mb: 3, textAlign: 'center'}}>
      <Typography variant="h6" gutterBottom sx={{fontSize: '1rem', fontWeight: 'bold'}}>
        {title}
      </Typography>
      <svg width={width} height={height} style={{border: '1px solid #ddd', borderRadius: '4px'}}>
        {/* 背景 */}
        <rect width={width} height={height} fill="white"/>

        {/* 网格线 */}
        {[0, 0.25, 0.5, 0.75, 1].map(ratio => (
          <g key={ratio}>
            <line
              x1={margin.left + ratio * chartWidth}
              y1={margin.top}
              x2={margin.left + ratio * chartWidth}
              y2={height - margin.bottom}
              stroke="#f0f0f0"
              strokeWidth="1"
            />
            <line
              x1={margin.left}
              y1={margin.top + ratio * chartHeight}
              x2={width - margin.right}
              y2={margin.top + ratio * chartHeight}
              stroke="#f0f0f0"
              strokeWidth="1"
            />
          </g>
        ))}

        {/* 零轴线 */}
        <line
          x1={margin.left}
          y1={margin.top + breakEvenY}
          x2={width - margin.right}
          y2={margin.top + breakEvenY}
          stroke="#666"
          strokeWidth="2"
          strokeDasharray="5,5"
        />

        {/* 损益曲线 */}
        <path
          d={pathData}
          fill="none"
          stroke="#1976d2"
          strokeWidth="3"
        />

        {/* X轴 */}
        <line
          x1={margin.left}
          y1={height - margin.bottom}
          x2={width - margin.right}
          y2={height - margin.bottom}
          stroke="#333"
          strokeWidth="1"
        />

        {/* Y轴 */}
        <line
          x1={margin.left}
          y1={margin.top}
          x2={margin.left}
          y2={height - margin.bottom}
          stroke="#333"
          strokeWidth="1"
        />

        {/* X轴标签 */}
        <text x={width / 2} y={height - 5} textAnchor="middle" fontSize="12" fill="#666">
          标的价格
        </text>

        {/* Y轴标签 */}
        <text x={15} y={height / 2} textAnchor="middle" fontSize="12" fill="#666"
              transform={`rotate(-90, 15, ${height / 2})`}>
          损益
        </text>

        {/* 刻度标签 */}
        {[xMin, (xMin + xMax) / 2, xMax].map((value, i) => (
          <text
            key={i}
            x={margin.left + (i * chartWidth / 2)}
            y={height - margin.bottom + 15}
            textAnchor="middle"
            fontSize="10"
            fill="#666"
          >
            {value.toFixed(2)}
          </text>
        ))}
      </svg>
      <Typography variant="caption" sx={{display: 'block', mt: 1, fontSize: '12px', color: 'text.secondary'}}>
        行权价: {strikePrice.toFixed(2)} | 权利金: {premium.toFixed(3)}
      </Typography>
    </Box>
  );
};

export default function EtfOptionsGuidePage() {
  const [activeSection, setActiveSection] = useState('');
  const [showBackToTop, setShowBackToTop] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({behavior: 'smooth'});
      setActiveSection(sectionId);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  // 监听滚动事件，显示/隐藏返回顶部按钮
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ETF期权基础数据
  const etfOptions = [
    {name: '50ETF期权', code: '510050', exchange: '上交所', underlying: '上证50ETF'},
    {name: '300ETF期权', code: '510300', exchange: '上交所', underlying: '沪深300ETF'},
    {name: '500ETF期权', code: '510500', exchange: '上交所', underlying: '中证500ETF'},
    {name: '科创50ETF期权', code: '588000', exchange: '上交所', underlying: '科创50ETF'},
    {name: '创业板ETF期权', code: '159915', exchange: '深交所', underlying: '创业板ETF'},
    {name: '中证500ETF期权', code: '159922', exchange: '深交所', underlying: '中证500ETF'},
    {name: '深100ETF期权', code: '159901', exchange: '深交所', underlying: '深100ETF'},
  ];

  const accountRequirements = [
    {item: '资产要求', requirement: '申请开户前20个交易日日均托管资产≥50万元'},
    {item: '投资经验', requirement: '具备融资融券业务参与资格或金融期货交易经历'},
    {item: '风险承受能力', requirement: '风险承受能力等级为C4（积极型）及以上'},
    {item: '知识测试', requirement: '通过期权基础知识测试，成绩不低于90分'},
    {item: '模拟交易', requirement: '具有累计10个交易日、20笔以上的期权模拟交易经历'},
    {item: '诚信记录', requirement: '无严重不良诚信记录和法律法规禁止情形'},
  ];

  const tradingFees = [
    {feeType: '开仓手续费', amount: '1.7元/张', description: '买入开仓或卖出开仓'},
    {feeType: '平仓手续费', amount: '1.7元/张', description: '买入平仓或卖出平仓'},
    {feeType: '行权手续费', amount: '1.7元/张', description: '期权到期行权'},
    {feeType: '履约手续费', amount: '0.6元/千股', description: '义务方履约交割'},
  ];

  const comparisonData = [
    {aspect: '投资门槛', stock: '无门槛限制', option: '50万资产门槛'},
    {aspect: '杠杆效应', stock: '无杠杆', option: '天然杠杆，以小博大'},
    {aspect: '交易方向', stock: '只能做多', option: '可做多做空'},
    {aspect: '风险控制', stock: '风险较大', option: '买方风险有限'},
    {aspect: '时间价值', stock: '无时间衰减', option: '存在时间价值衰减'},
    {aspect: '复杂程度', stock: '简单易懂', option: '相对复杂'},
    {aspect: '流动性', stock: '流动性好', option: '部分合约流动性一般'},
    {aspect: '收益特征', stock: '线性收益', option: '非线性收益'},
  ];

  return (
    <Box sx={{minHeight: '100vh', bgcolor: 'white'}}>
      {/* 主要内容区域 */}
      <Grid container spacing={0} sx={{minHeight: '100vh', pt: '64px'}}>
        {/* 左侧固定目录 */}
        <Grid item xs={12} md={3} sx={{
          borderRight: 1,
          borderColor: 'divider',
          bgcolor: '#fafafa',
          position: 'fixed',
          top: '64px',
          height: 'calc(100vh - 64px)',
          overflowY: 'auto',
          width: '20%',
          zIndex: 1000
        }}>
          <Box sx={{p: 3}}>
            <Typography variant="h6" gutterBottom sx={{fontSize: '1.1rem', fontWeight: 'bold', mb: 2}}>
              目录导航
            </Typography>
            <Box>
              <Typography
                variant="body1"
                sx={{
                  cursor: 'pointer',
                  py: 1,
                  px: 1,
                  fontSize: '15px',
                  fontWeight: 'bold',
                  color: activeSection === 'basics' ? 'primary.main' : 'text.primary',
                  bgcolor: activeSection === 'basics' ? 'rgba(25, 118, 210, 0.1)' : 'transparent',
                  borderRadius: 1,
                  '&:hover': {bgcolor: 'rgba(25, 118, 210, 0.1)', color: 'primary.main'}
                }}
                onClick={() => scrollToSection('basics')}
              >
                1. ETF期权基础知识
              </Typography>
              <Box sx={{ml: 2, mb: 1}}>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('what-is-etf-option')}>
                  什么是ETF期权
                </Typography>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('account-requirements')}>
                  开户条件
                </Typography>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('tradable-options')}>
                  可交易品种
                </Typography>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('trading-time')}>
                  交易时间与费用
                </Typography>
              </Box>

              <Typography
                variant="body1"
                sx={{
                  cursor: 'pointer',
                  py: 1,
                  px: 1,
                  mt: 1,
                  fontSize: '15px',
                  fontWeight: 'bold',
                  color: activeSection === 'pricing' ? 'primary.main' : 'text.primary',
                  bgcolor: activeSection === 'pricing' ? 'rgba(25, 118, 210, 0.1)' : 'transparent',
                  borderRadius: 1,
                  '&:hover': {bgcolor: 'rgba(25, 118, 210, 0.1)', color: 'primary.main'}
                }}
                onClick={() => scrollToSection('pricing')}
              >
                2. 期权定价模型与希腊字母
              </Typography>
              <Box sx={{ml: 2, mb: 1}}>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('black-scholes')}>
                  Black-Scholes模型
                </Typography>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('binomial-tree')}>
                  二叉树定价模型
                </Typography>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('volatility-convergence')}>
                  波动率趋同假设
                </Typography>
              </Box>

              <Typography
                variant="body1"
                sx={{
                  cursor: 'pointer',
                  py: 1,
                  px: 1,
                  mt: 1,
                  fontSize: '15px',
                  fontWeight: 'bold',
                  color: activeSection === 'strategies' ? 'primary.main' : 'text.primary',
                  bgcolor: activeSection === 'strategies' ? 'rgba(25, 118, 210, 0.1)' : 'transparent',
                  borderRadius: 1,
                  '&:hover': {bgcolor: 'rgba(25, 118, 210, 0.1)', color: 'primary.main'}
                }}
                onClick={() => scrollToSection('strategies')}
              >
                3. 期权组合策略
              </Typography>
              <Box sx={{ml: 2, mb: 1}}>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('bull-spread')}>
                  牛市价差
                </Typography>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('bear-spread')}>
                  熊市价差
                </Typography>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('butterfly')}>
                  蝶式组合
                </Typography>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('iron-condor')}>
                  铁鹰组合
                </Typography>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('straddle')}>
                  跨式组合
                </Typography>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('volatility-strategies')}>
                  波动率策略
                </Typography>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('arbitrage-strategies')}>
                  基础套利策略
                </Typography>
              </Box>

              <Typography
                variant="body1"
                sx={{
                  cursor: 'pointer',
                  py: 1,
                  px: 1,
                  mt: 1,
                  fontSize: '15px',
                  fontWeight: 'bold',
                  color: activeSection === 'risk' ? 'primary.main' : 'text.primary',
                  bgcolor: activeSection === 'risk' ? 'rgba(25, 118, 210, 0.1)' : 'transparent',
                  borderRadius: 1,
                  '&:hover': {bgcolor: 'rgba(25, 118, 210, 0.1)', color: 'primary.main'}
                }}
                onClick={() => scrollToSection('risk')}
              >
                4. 期权风险管理
              </Typography>
              <Box sx={{ml: 2, mb: 1}}>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('volatility-risk-management')}>
                  波动率风险管理
                </Typography>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('sideways-market-strategy')}>
                  横盘市场应对策略
                </Typography>
                <Typography variant="body2" sx={{
                  display: 'block',
                  py: 0.5,
                  px: 1,
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'text.secondary',
                  '&:hover': {color: 'primary.main'}
                }} onClick={() => scrollToSection('risk-control-points')}>
                  风险控制要点
                </Typography>
              </Box>
            </Box>
          </Box>
        </Grid>

        {/* 右侧正文内容 */}
        <Grid item xs={12} md={9} sx={{
          bgcolor: 'white',
          marginLeft: '20%',
          width: '80%'
        }}>
          <Box sx={{p: 8}}>
            {/* 页面标题 */}
            <Box sx={{mb: 4, textAlign: 'center'}}>
              <Typography variant="h3" component="h1" gutterBottom
                          sx={{fontWeight: 'bold', fontSize: '2rem'}}>
                ETF期权交易知识指南
              </Typography>
              <Typography variant="h6" color="text.secondary" gutterBottom sx={{fontSize: '1.1rem'}}>
                全面了解ETF期权的交易规则、策略与风险管理
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{fontSize: '14px'}}>
                最后更新：2025年6月 | 数据来源：上海证券交易所、深圳证券交易所
              </Typography>
            </Box>

            {/* 第一章：ETF期权基础知识 */}
            <Box id="basics" sx={{mb: 4}}>
              <Typography variant="h4" gutterBottom
                          sx={{color: 'primary.main', mb: 3, fontSize: '1.5rem', fontWeight: 'bold'}}>
                1. ETF期权基础知识
              </Typography>

              {/* 什么是ETF期权 */}
              <Box id="what-is-etf-option" sx={{mb: 4}}>
                <Typography variant="h5" gutterBottom
                            sx={{fontSize: '1.25rem', fontWeight: 'bold', mb: 2}}>
                  什么是ETF期权
                </Typography>

                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                  ETF期权是以交易型开放式指数基金（ETF）为标的物的期权合约。期权是一种金融衍生品，赋予持有者在特定时间内以特定价格买入或卖出标的资产的权利，但不是义务。
                </Typography>

                <Typography variant="h6" gutterBottom
                            sx={{mt: 3, fontSize: '1.1rem', fontWeight: 'bold'}}>
                  期权基本要素：
                </Typography>
                <Box sx={{pl: 3, mb: 3}}>
                  <Typography variant="body1"
                              sx={{mb: 1, fontSize: '14px'}}>• <strong>标的资产</strong>：ETF基金份额</Typography>
                  <Typography variant="body1"
                              sx={{mb: 1, fontSize: '14px'}}>• <strong>行权价格</strong>：期权合约规定的买卖价格</Typography>
                  <Typography variant="body1"
                              sx={{mb: 1, fontSize: '14px'}}>• <strong>到期时间</strong>：期权合约的有效期限</Typography>
                  <Typography variant="body1"
                              sx={{mb: 1, fontSize: '14px'}}>• <strong>权利金</strong>：购买期权需要支付的费用</Typography>
                  <Typography variant="body1" sx={{mb: 1, fontSize: '14px'}}>• <strong>合约单位</strong>：每张期权合约对应10000份ETF基金份额</Typography>
                </Box>

                <Typography variant="h6" gutterBottom
                            sx={{mt: 3, fontSize: '1.1rem', fontWeight: 'bold'}}>
                  与股票投资相比的优势：
                </Typography>
                <Box sx={{pl: 3, mb: 3}}>
                  <Typography variant="body1" sx={{
                    mb: 1,
                    color: 'success.main',
                    fontSize: '14px',
                    fontWeight: 'bold'
                  }}>
                    1. 杠杆效应 - 以小博大
                  </Typography>
                  <Typography variant="body1" sx={{mb: 2, pl: 3, fontSize: '14px', lineHeight: 1.6}}>
                    期权具有天然杠杆特性，投资者只需支付少量权利金就能获得较大的收益敞口。
                    例如：50ETF价格为3.00元，认购期权权利金0.10元，如果ETF涨到3.20元，
                    股票收益率为6.67%，而期权收益率可达100%。
                  </Typography>

                  <Typography variant="body1" sx={{
                    mb: 1,
                    color: 'success.main',
                    fontSize: '14px',
                    fontWeight: 'bold'
                  }}>
                    2. 双向交易 - 涨跌都能盈利
                  </Typography>
                  <Typography variant="body1" sx={{mb: 2, pl: 3, fontSize: '14px', lineHeight: 1.6}}>
                    可以买入认购期权做多，也可以买入认沽期权做空，在市场上涨或下跌时都有盈利机会。
                  </Typography>

                  <Typography variant="body1" sx={{
                    mb: 1,
                    color: 'success.main',
                    fontSize: '14px',
                    fontWeight: 'bold'
                  }}>
                    3. 风险可控 - 买方损失有限
                  </Typography>
                  <Typography variant="body1" sx={{mb: 2, pl: 3, fontSize: '14px', lineHeight: 1.6}}>
                    期权买方的最大损失仅为支付的权利金，风险有限而收益无限。
                  </Typography>

                  <Typography variant="body1" sx={{
                    mb: 1,
                    color: 'success.main',
                    fontSize: '14px',
                    fontWeight: 'bold'
                  }}>
                    4. 对冲保险 - 风险管理工具
                  </Typography>
                  <Typography variant="body1" sx={{mb: 2, pl: 3, fontSize: '14px', lineHeight: 1.6}}>
                    可以为持有的股票或ETF提供保险，通过买入认沽期权对冲下跌风险。
                  </Typography>
                </Box>

                <Typography variant="h6" gutterBottom
                            sx={{mt: 3, fontSize: '1.1rem', fontWeight: 'bold'}}>
                  与股票投资相比的劣势：
                </Typography>
                <Box sx={{pl: 3, mb: 3}}>
                  <Typography variant="body1"
                              sx={{mb: 1, color: 'error.main', fontSize: '14px', fontWeight: 'bold'}}>
                    1. 时间衰减 - Theta风险
                  </Typography>
                  <Typography variant="body1" sx={{mb: 2, pl: 3, fontSize: '14px', lineHeight: 1.6}}>
                    期权具有时间价值，随着到期日临近，时间价值会逐渐衰减，即使标的价格不变，期权价值也会下降。
                  </Typography>

                  <Typography variant="body1"
                              sx={{mb: 1, color: 'error.main', fontSize: '14px', fontWeight: 'bold'}}>
                    2. 复杂性高 - 学习成本大
                  </Typography>
                  <Typography variant="body1" sx={{mb: 2, pl: 3, fontSize: '14px', lineHeight: 1.6}}>
                    需要理解期权定价、希腊字母、波动率等复杂概念，学习门槛较高。
                  </Typography>

                  <Typography variant="body1"
                              sx={{mb: 1, color: 'error.main', fontSize: '14px', fontWeight: 'bold'}}>
                    3. 流动性风险 - 交易成本高
                  </Typography>
                  <Typography variant="body1" sx={{mb: 2, pl: 3, fontSize: '14px', lineHeight: 1.6}}>
                    部分期权合约流动性不佳，买卖价差较大，增加交易成本。
                  </Typography>

                  <Typography variant="body1"
                              sx={{mb: 1, color: 'error.main', fontSize: '14px', fontWeight: 'bold'}}>
                    4. 卖方风险 - 无限损失可能
                  </Typography>
                  <Typography variant="body1" sx={{mb: 2, pl: 3, fontSize: '14px', lineHeight: 1.6}}>
                    期权卖方面临的损失可能是无限的，需要缴纳保证金并承担履约义务。
                  </Typography>
                </Box>

                <TableContainer component={Paper} elevation={0}
                                sx={{mt: 3, border: 1, borderColor: 'divider'}}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{fontSize: '14px', fontWeight: 'bold'}}>对比维度</TableCell>
                        <TableCell sx={{fontSize: '14px', fontWeight: 'bold'}}>股票投资</TableCell>
                        <TableCell sx={{fontSize: '14px', fontWeight: 'bold'}}>期权投资</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {comparisonData.map((row, index) => (
                        <TableRow key={index}>
                          <TableCell sx={{fontSize: '14px'}}>{row.aspect}</TableCell>
                          <TableCell sx={{fontSize: '14px'}}>{row.stock}</TableCell>
                          <TableCell sx={{fontSize: '14px'}}>{row.option}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              <Divider sx={{my: 2}}/>

              {/* 开户条件 */}
              <Box id="account-requirements" sx={{mb: 4}}>
                <Typography variant="h5" gutterBottom
                            sx={{fontSize: '1.25rem', fontWeight: 'bold', mb: 2}}>
                  开户条件与要求
                </Typography>

                <Alert severity="info" sx={{mb: 3, fontSize: '14px'}}>
                  ETF期权交易需要满足较高的准入门槛，投资者需要具备相应的资金实力、投资经验和风险承受能力。
                </Alert>

                <TableContainer component={Paper} elevation={0}
                                sx={{border: 1, borderColor: 'divider'}}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell
                          sx={{fontSize: '0.85rem', fontWeight: 'bold'}}>条件类型</TableCell>
                        <TableCell
                          sx={{fontSize: '0.85rem', fontWeight: 'bold'}}>具体要求</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {accountRequirements.map((requirement, index) => (
                        <TableRow key={index}>
                          <TableCell sx={{fontSize: '0.8rem'}}>{requirement.item}</TableCell>
                          <TableCell
                            sx={{fontSize: '0.8rem'}}>{requirement.requirement}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              <Divider sx={{my: 2}}/>

              {/* 可交易的ETF期权品种 */}
              <Box id="tradable-options" sx={{mb: 3}}>
                <Typography variant="h6" gutterBottom sx={{fontSize: '1.1rem', fontWeight: 'bold'}}>
                  可交易的ETF期权品种
                </Typography>

                <Typography variant="body2" paragraph sx={{lineHeight: 1.5, fontSize: '0.9rem'}}>
                  目前国内市场上可交易的ETF期权品种涵盖了主要的宽基指数，为投资者提供了丰富的投资选择。
                </Typography>

                <TableContainer component={Paper} elevation={0}
                                sx={{border: 1, borderColor: 'divider'}}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell
                          sx={{fontSize: '0.85rem', fontWeight: 'bold'}}>期权品种</TableCell>
                        <TableCell
                          sx={{fontSize: '0.85rem', fontWeight: 'bold'}}>标的代码</TableCell>
                        <TableCell
                          sx={{fontSize: '0.85rem', fontWeight: 'bold'}}>交易所</TableCell>
                        <TableCell
                          sx={{fontSize: '0.85rem', fontWeight: 'bold'}}>标的基金</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {etfOptions.map((option, index) => (
                        <TableRow key={index}>
                          <TableCell sx={{fontSize: '0.8rem'}}>{option.name}</TableCell>
                          <TableCell sx={{fontSize: '0.8rem'}}>{option.code}</TableCell>
                          <TableCell>
                            <Chip
                              label={option.exchange}
                              size="small"
                              color={option.exchange === '上交所' ? 'primary' : 'secondary'}
                              sx={{fontSize: '0.7rem', height: '20px'}}
                            />
                          </TableCell>
                          <TableCell sx={{fontSize: '0.8rem'}}>{option.underlying}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              <Divider sx={{my: 2}}/>

              {/* 交易时间与费用 */}
              <Box id="trading-time" sx={{mb: 3}}>
                <Typography variant="h6" gutterBottom sx={{fontSize: '1.1rem', fontWeight: 'bold'}}>
                  交易时间与费用结构
                </Typography>

                <Typography variant="subtitle2" gutterBottom
                            sx={{mt: 2, fontSize: '0.95rem', fontWeight: 'bold'}}>
                  交易时间：
                </Typography>
                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body2"
                              sx={{mb: 0.5, fontSize: '0.85rem'}}>• <strong>交易日</strong>：周一至周五（法定节假日除外）</Typography>
                  <Typography variant="body2"
                              sx={{
                                mb: 0.5,
                                fontSize: '0.85rem'
                              }}>• <strong>交易时间</strong>：上午9:30-11:30，下午13:00-15:00</Typography>
                  <Typography variant="body2"
                              sx={{
                                mb: 0.5,
                                fontSize: '0.85rem'
                              }}>• <strong>到期日</strong>：合约到期月份的第四个星期三（遇法定节假日顺延）</Typography>
                  <Typography variant="body2" sx={{
                    mb: 0.5,
                    fontSize: '0.85rem'
                  }}>• <strong>最后交易日</strong>：到期日前一交易日</Typography>
                </Box>

                <Typography variant="subtitle2" gutterBottom
                            sx={{mt: 2, fontSize: '0.95rem', fontWeight: 'bold'}}>
                  费用结构：
                </Typography>

                <TableContainer component={Paper} elevation={0}
                                sx={{border: 1, borderColor: 'divider'}}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell
                          sx={{fontSize: '0.85rem', fontWeight: 'bold'}}>费用类型</TableCell>
                        <TableCell
                          sx={{fontSize: '0.85rem', fontWeight: 'bold'}}>收费标准</TableCell>
                        <TableCell sx={{fontSize: '0.85rem', fontWeight: 'bold'}}>说明</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {tradingFees.map((fee, index) => (
                        <TableRow key={index}>
                          <TableCell sx={{fontSize: '0.8rem'}}>{fee.feeType}</TableCell>
                          <TableCell sx={{
                            fontSize: '0.8rem',
                            color: 'primary.main',
                            fontWeight: 'bold'
                          }}>
                            {fee.amount}
                          </TableCell>
                          <TableCell sx={{fontSize: '0.8rem'}}>{fee.description}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </Box>

            {/* 第二章：期权定价模型与希腊字母 */}
            <Box id="pricing" sx={{mb: 4}}>
              <Typography variant="h4" gutterBottom
                          sx={{color: 'primary.main', mb: 3, fontSize: '1.5rem', fontWeight: 'bold'}}>
                2. 期权定价模型与希腊字母
              </Typography>

              <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                期权定价是期权交易的核心，理解定价模型和希腊字母对于期权投资至关重要。
              </Typography>

              {/* Black-Scholes期权定价模型 */}
              <Box id="black-scholes" sx={{mb: 4}}>
                <Typography variant="h5" gutterBottom sx={{fontSize: '1.25rem', fontWeight: 'bold'}}>
                  Black-Scholes期权定价模型
                </Typography>

                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                  Black-Scholes模型是最著名的期权定价模型，由Fischer Black、Myron Scholes和Robert Merton在1973年提出。
                  该模型基于以下假设：
                </Typography>

                <Box sx={{pl: 2, mb: 3}}>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>•
                    标的资产价格遵循几何布朗运动</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>•
                    无风险利率和波动率为常数</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>•
                    不考虑交易费用和税收</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>•
                    标的资产不支付股息</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>•
                    期权为欧式期权（只能在到期日行权）</Typography>
                </Box>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1.1rem', fontWeight: 'bold', mt: 3}}>
                  Black-Scholes公式
                </Typography>

                <Box sx={{bgcolor: '#f5f5f5', p: 3, borderRadius: 1, mb: 3}}>
                  <Typography variant="body1" sx={{fontSize: '14px', fontFamily: 'monospace'}}>
                    认购期权价格：C = S₀ × N(d₁) - K × e^(-rT) × N(d₂)
                  </Typography>
                  <Typography variant="body1" sx={{fontSize: '14px', fontFamily: 'monospace', mt: 1}}>
                    认沽期权价格：P = K × e^(-rT) × N(-d₂) - S₀ × N(-d₁)
                  </Typography>
                  <Typography variant="body1" sx={{fontSize: '14px', fontFamily: 'monospace', mt: 2}}>
                    其中：d₁ = [ln(S₀/K) + (r + σ²/2)T] / (σ√T)
                  </Typography>
                  <Typography variant="body1" sx={{fontSize: '14px', fontFamily: 'monospace', mt: 1}}>
                    d₂ = d₁ - σ√T
                  </Typography>
                  <Typography variant="body1" sx={{fontSize: '12px', mt: 2, color: 'text.secondary'}}>
                    S₀: 当前标的价格 | K: 行权价 | r: 无风险利率 | T: 到期时间 | σ: 波动率 | N(): 标准正态分布累积函数
                  </Typography>
                </Box>
              </Box>

              {/* 二叉树估值法 */}
              <Box id="binomial-tree" sx={{mb: 4}}>
                <Typography variant="h5" gutterBottom sx={{fontSize: '1.25rem', fontWeight: 'bold'}}>
                  二叉树期权定价模型
                </Typography>

                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                  二叉树模型是另一种重要的期权定价方法，特别适用于美式期权的定价。该模型将期权存续期分为若干个时间段，
                  假设在每个时间段内，标的资产价格只能向上或向下移动。
                </Typography>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1.1rem', fontWeight: 'bold'}}>
                  单期二叉树模型推导
                </Typography>

                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                  假设当前标的价格为S，期权到期时间为T，在此期间标的价格可能：
                </Typography>

                <Box sx={{pl: 2, mb: 3}}>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• 上涨到
                    S×u（上涨倍数u &gt; 1）</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• 下跌到
                    S×d（下跌倍数d &lt; 1）</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>•
                    上涨概率为p，下跌概率为(1-p)</Typography>
                </Box>

                <Box sx={{bgcolor: '#f5f5f5', p: 3, borderRadius: 1, mb: 3}}>
                  <Typography variant="subtitle2" gutterBottom
                              sx={{fontSize: '1rem', fontWeight: 'bold'}}>
                    关键参数计算：
                  </Typography>
                  <Typography variant="body1" sx={{fontSize: '14px', fontFamily: 'monospace'}}>
                    u = e^(σ√Δt) （上涨倍数）
                  </Typography>
                  <Typography variant="body1" sx={{fontSize: '14px', fontFamily: 'monospace', mt: 1}}>
                    d = e^(-σ√Δt) = 1/u （下跌倍数）
                  </Typography>
                  <Typography variant="body1" sx={{fontSize: '14px', fontFamily: 'monospace', mt: 1}}>
                    p = (e^(rΔt) - d) / (u - d) （风险中性概率）
                  </Typography>
                  <Typography variant="body1" sx={{fontSize: '12px', mt: 2, color: 'text.secondary'}}>
                    σ: 波动率 | Δt: 时间步长 | r: 无风险利率
                  </Typography>
                </Box>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1.1rem', fontWeight: 'bold'}}>
                  期权价值计算
                </Typography>

                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                  使用风险中性定价原理，期权的当前价值等于其未来期望收益的现值：
                </Typography>

                <Box sx={{bgcolor: '#f5f5f5', p: 3, borderRadius: 1, mb: 3}}>
                  <Typography variant="body1" sx={{fontSize: '14px', fontFamily: 'monospace'}}>
                    C = e^(-rΔt) × [p × C_u + (1-p) × C_d]
                  </Typography>
                  <Typography variant="body1" sx={{fontSize: '12px', mt: 1, color: 'text.secondary'}}>
                    C_u: 价格上涨时的期权价值 | C_d: 价格下跌时的期权价值
                  </Typography>
                </Box>
              </Box>

              {/* 波动率趋同假设 */}
              <Box id="volatility-convergence" sx={{mb: 4}}>
                <Typography variant="h5" gutterBottom sx={{fontSize: '1.25rem', fontWeight: 'bold'}}>
                  远近月波动率趋同假设
                </Typography>

                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                  在期权定价实践中，一个重要的市场现象是远月期权和近月期权的隐含波动率存在差异，
                  但随着时间推移，这种差异会逐渐收敛。
                </Typography>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1.1rem', fontWeight: 'bold'}}>
                  波动率期限结构
                </Typography>

                <Box sx={{pl: 2, mb: 3}}>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>近月期权</strong>：隐含波动率通常较高，对市场情绪敏感</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>远月期权</strong>：隐含波动率相对稳定，更接近历史波动率</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>趋同原理</strong>：随着到期时间缩短，远月期权波动率向近月期权靠近</Typography>
                </Box>

                <Alert severity="info" sx={{mb: 3, fontSize: '14px'}}>
                  <strong>实际应用</strong>：投资者可以利用波动率趋同特性，通过日历价差策略获取时间价值收益。
                  当远月期权隐含波动率明显高于近月期权时，可以考虑卖出远月买入近月的日历价差组合。
                </Alert>
              </Box>

              <Typography variant="h6" gutterBottom sx={{fontSize: '1.1rem', fontWeight: 'bold', mt: 3}}>
                希腊字母详解
              </Typography>

              <Box sx={{pl: 2}}>
                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1.1rem', fontWeight: 'bold'}}>
                  Delta (Δ) - 价格敏感度
                </Typography>
                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, pl: 1, fontSize: '14px'}}>
                  衡量标的资产价格变化1单位时期权价格的变化量。认购期权Delta为正值（0到1），
                  认沽期权Delta为负值（-1到0）。Delta也可以理解为期权到期时处于实值状态的概率。
                </Typography>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1.1rem', fontWeight: 'bold'}}>
                  Gamma (Γ) - Delta的变化率
                </Typography>
                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, pl: 1, fontSize: '14px'}}>
                  衡量标的资产价格变化时Delta的变化率。Gamma值越大，Delta变化越快，
                  期权价格对标的价格变化越敏感。平值期权的Gamma值最大。
                </Typography>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1.1rem', fontWeight: 'bold'}}>
                  Theta (Θ) - 时间衰减
                </Typography>
                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, pl: 1, fontSize: '14px'}}>
                  衡量时间流逝对期权价格的影响。Theta通常为负值，表示随着时间推移，
                  期权价值会减少。临近到期时，Theta衰减加速。
                </Typography>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1.1rem', fontWeight: 'bold'}}>
                  Vega (ν) - 波动率敏感度
                </Typography>
                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, pl: 1, fontSize: '14px'}}>
                  衡量隐含波动率变化1%时期权价格的变化量。Vega值为正，表示波动率上升时期权价格上涨。
                  平值期权和距离到期较远的期权Vega值较大。
                </Typography>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1.1rem', fontWeight: 'bold'}}>
                  Rho (ρ) - 利率敏感度
                </Typography>
                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, pl: 1, fontSize: '14px'}}>
                  衡量无风险利率变化1%时期权价格的变化量。认购期权Rho为正值，认沽期权Rho为负值。
                  一般来说，Rho的影响相对较小。
                </Typography>
              </Box>
            </Box>

            {/* 第三章：期权组合交易策略 */}
            <Box id="strategies" sx={{mb: 4}}>
              <Typography variant="h4" gutterBottom
                          sx={{color: 'primary.main', mb: 3, fontSize: '1.5rem', fontWeight: 'bold'}}>
                3. 期权组合策略
              </Typography>

              <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                期权组合策略通过买入和卖出不同的期权合约，构建适合不同市场预期的投资组合。
              </Typography>

              <Typography id="bull-spread" variant="h6" gutterBottom
                          sx={{fontSize: '1.1rem', fontWeight: 'bold'}}>
                牛市价差策略（Bull Spread）
              </Typography>

              <Box sx={{pl: 2, mb: 3}}>
                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                  买入低行权价认购期权，同时卖出高行权价认购期权。适用于温和看涨的市场预期。
                </Typography>

                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>市场预期</strong>：温和看涨</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>最大收益</strong>：两个行权价差值
                    - 净权利金支出</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>最大损失</strong>：净权利金支出</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>盈亏平衡点</strong>：低行权价 + 净权利金支出</Typography>
                </Box>


                {/* 牛市价差策略损益图 */}
                <Box sx={{display: 'flex', justifyContent: 'center', my: 3}}>
                  <Box sx={{textAlign: 'center'}}>
                    <Typography variant="h6" gutterBottom
                                sx={{fontSize: '1rem', fontWeight: 'bold'}}>
                      牛市价差策略损益图
                    </Typography>
                    <svg width={400} height={250}
                         style={{border: '1px solid #ddd', borderRadius: '4px'}}>
                      {/* 背景 */}
                      <rect width={400} height={250} fill="white"/>

                      {/* 网格线 */}
                      {[0, 0.25, 0.5, 0.75, 1].map(ratio => (
                        <g key={ratio}>
                          <line x1={50 + ratio * 330} y1={20} x2={50 + ratio * 330} y2={210}
                                stroke="#f0f0f0" strokeWidth="1"/>
                          <line x1={50} y1={20 + ratio * 190} x2={380} y2={20 + ratio * 190}
                                stroke="#f0f0f0" strokeWidth="1"/>
                        </g>
                      ))}

                      {/* 零轴线 */}
                      <line x1={50} y1={125} x2={380} y2={125} stroke="#666" strokeWidth="2"
                            strokeDasharray="5,5"/>

                      {/* 行权价竖虚线 */}
                      <line x1={150} y1={20} x2={150} y2={210} stroke="#ff9800" strokeWidth="2"
                            strokeDasharray="3,3"/>
                      <line x1={250} y1={20} x2={250} y2={210} stroke="#ff9800" strokeWidth="2"
                            strokeDasharray="3,3"/>

                      {/* 牛市价差损益曲线 - 简化绘制 */}
                      <path d="M 50 175 L 150 175 L 250 75 L 380 75" fill="none" stroke="#1976d2"
                            strokeWidth="3"/>

                      {/* 坐标轴 */}
                      <line x1={50} y1={20} x2={50} y2={210} stroke="#333" strokeWidth="1"/>
                      <line x1={50} y1={210} x2={380} y2={210} stroke="#333" strokeWidth="1"/>

                      {/* 轴标签 */}
                      <text x={215} y={240} textAnchor="middle" fontSize="12" fill="#666">标的价格
                      </text>
                      <text x={15} y={125} textAnchor="middle" fontSize="12" fill="#666"
                            transform="rotate(-90, 15, 125)">损益
                      </text>

                      {/* 行权价标签 */}
                      <text x={150} y={235} textAnchor="middle" fontSize="11" fill="#ff9800"
                            fontWeight="bold">2.8
                      </text>
                      <text x={250} y={235} textAnchor="middle" fontSize="11" fill="#ff9800"
                            fontWeight="bold">3.2
                      </text>

                      {/* 刻度标签 */}
                      <text x={50} y={225} textAnchor="middle" fontSize="10" fill="#666">2.5
                      </text>
                      <text x={215} y={225} textAnchor="middle" fontSize="10" fill="#666">3.0
                      </text>
                      <text x={380} y={225} textAnchor="middle" fontSize="10" fill="#666">3.5
                      </text>
                    </svg>
                    <Typography variant="caption" sx={{
                      display: 'block',
                      mt: 1,
                      fontSize: '12px',
                      color: 'text.secondary'
                    }}>
                      买入2.8认购 + 卖出3.2认购 | 净权利金支出: 0.05
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Typography id="bear-spread" variant="h6" gutterBottom
                          sx={{fontSize: '1.1rem', fontWeight: 'bold', mt: 3}}>
                熊市价差策略（Bear Spread）
              </Typography>

              <Box sx={{pl: 2, mb: 3}}>
                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                  买入高行权价认沽期权，同时卖出低行权价认沽期权。适用于温和看跌的市场预期。
                </Typography>

                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>市场预期</strong>：温和看跌</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>最大收益</strong>：两个行权价差值
                    - 净权利金支出</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>最大损失</strong>：净权利金支出</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>盈亏平衡点</strong>：高行权价 - 净权利金支出</Typography>
                </Box>


                {/* 熊市价差策略损益图 */}
                <Box sx={{display: 'flex', justifyContent: 'center', my: 3}}>
                  <Box sx={{textAlign: 'center'}}>
                    <Typography variant="h6" gutterBottom
                                sx={{fontSize: '1rem', fontWeight: 'bold'}}>
                      熊市价差策略损益图
                    </Typography>
                    <svg width={400} height={250}
                         style={{border: '1px solid #ddd', borderRadius: '4px'}}>
                      {/* 背景 */}
                      <rect width={400} height={250} fill="white"/>

                      {/* 网格线 */}
                      {[0, 0.25, 0.5, 0.75, 1].map(ratio => (
                        <g key={ratio}>
                          <line x1={50 + ratio * 330} y1={20} x2={50 + ratio * 330} y2={210}
                                stroke="#f0f0f0" strokeWidth="1"/>
                          <line x1={50} y1={20 + ratio * 190} x2={380} y2={20 + ratio * 190}
                                stroke="#f0f0f0" strokeWidth="1"/>
                        </g>
                      ))}

                      {/* 零轴线 */}
                      <line x1={50} y1={125} x2={380} y2={125} stroke="#666" strokeWidth="2"
                            strokeDasharray="5,5"/>

                      {/* 行权价竖虚线 */}
                      <line x1={150} y1={20} x2={150} y2={210} stroke="#ff9800" strokeWidth="2"
                            strokeDasharray="3,3"/>
                      <line x1={250} y1={20} x2={250} y2={210} stroke="#ff9800" strokeWidth="2"
                            strokeDasharray="3,3"/>

                      {/* 熊市价差损益曲线 - 简化绘制 */}
                      <path d="M 50 75 L 150 75 L 250 175 L 380 175" fill="none" stroke="#d32f2f"
                            strokeWidth="3"/>

                      {/* 坐标轴 */}
                      <line x1={50} y1={20} x2={50} y2={210} stroke="#333" strokeWidth="1"/>
                      <line x1={50} y1={210} x2={380} y2={210} stroke="#333" strokeWidth="1"/>

                      {/* 轴标签 */}
                      <text x={215} y={240} textAnchor="middle" fontSize="12" fill="#666">标的价格
                      </text>
                      <text x={15} y={125} textAnchor="middle" fontSize="12" fill="#666"
                            transform="rotate(-90, 15, 125)">损益
                      </text>

                      {/* 行权价标签 */}
                      <text x={150} y={235} textAnchor="middle" fontSize="11" fill="#ff9800"
                            fontWeight="bold">2.8
                      </text>
                      <text x={250} y={235} textAnchor="middle" fontSize="11" fill="#ff9800"
                            fontWeight="bold">3.2
                      </text>

                      {/* 刻度标签 */}
                      <text x={50} y={225} textAnchor="middle" fontSize="10" fill="#666">2.5
                      </text>
                      <text x={215} y={225} textAnchor="middle" fontSize="10" fill="#666">3.0
                      </text>
                      <text x={380} y={225} textAnchor="middle" fontSize="10" fill="#666">3.5
                      </text>
                    </svg>
                    <Typography variant="caption" sx={{
                      display: 'block',
                      mt: 1,
                      fontSize: '12px',
                      color: 'text.secondary'
                    }}>
                      买入3.2认沽 + 卖出2.8认沽 | 净权利金支出: 0.05
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Typography id="butterfly" variant="h6" gutterBottom
                          sx={{fontSize: '1.1rem', fontWeight: 'bold', mt: 3}}>
                蝶式组合（Butterfly Spread）
              </Typography>

              <Box sx={{pl: 2, mb: 3}}>
                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                  买入1个低行权价认购期权，卖出2个中间行权价认购期权，买入1个高行权价认购期权。
                  适用于预期标的价格在到期时接近中间行权价的情况。
                </Typography>

                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>市场预期</strong>：低波动率，价格围绕中间行权价</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>最大收益</strong>：在中间行权价时达到最大</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>最大损失</strong>：净权利金支出</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>盈亏平衡点</strong>：两个，分别在低、高行权价附近</Typography>
                </Box>


                {/* 蝶式组合损益图 */}
                <Box sx={{display: 'flex', justifyContent: 'center', my: 3}}>
                  <Box sx={{textAlign: 'center'}}>
                    <Typography variant="h6" gutterBottom
                                sx={{fontSize: '1rem', fontWeight: 'bold'}}>
                      蝶式组合损益图
                    </Typography>
                    <svg width={500} height={300}
                         style={{border: '1px solid #ddd', borderRadius: '4px'}}>
                      {/* 背景 */}
                      <rect width={500} height={300} fill="white"/>

                      {/* 网格线 */}
                      {[0, 0.2, 0.4, 0.6, 0.8, 1].map(ratio => (
                        <g key={ratio}>
                          <line x1={60 + ratio * 380} y1={30} x2={60 + ratio * 380} y2={240}
                                stroke="#f0f0f0" strokeWidth="1"/>
                          <line x1={60} y1={30 + ratio * 210} x2={440} y2={30 + ratio * 210}
                                stroke="#f0f0f0" strokeWidth="1"/>
                        </g>
                      ))}

                      {/* 零轴线 */}
                      <line x1={60} y1={180} x2={440} y2={180} stroke="#666" strokeWidth="2"
                            strokeDasharray="5,5"/>

                      {/* 行权价竖虚线 */}
                      <line x1={136} y1={30} x2={136} y2={240} stroke="#ff9800" strokeWidth="2"
                            strokeDasharray="3,3"/>
                      <line x1={250} y1={30} x2={250} y2={240} stroke="#ff9800" strokeWidth="2"
                            strokeDasharray="3,3"/>
                      <line x1={364} y1={30} x2={364} y2={240} stroke="#ff9800" strokeWidth="2"
                            strokeDasharray="3,3"/>

                      {/* 蝶式组合损益曲线 - 修正：两端为直线，不会继续亏损 */}
                      <path d="M 60 200 L 136 200 L 250 120 L 364 200 L 440 200" fill="none"
                            stroke="#9c27b0" strokeWidth="3"/>

                      {/* 坐标轴 */}
                      <line x1={60} y1={30} x2={60} y2={240} stroke="#333" strokeWidth="2"/>
                      <line x1={60} y1={240} x2={440} y2={240} stroke="#333" strokeWidth="2"/>

                      {/* 轴标签 */}
                      <text x={250} y={275} textAnchor="middle" fontSize="14" fill="#666">标的价格
                      </text>
                      <text x={20} y={140} textAnchor="middle" fontSize="14" fill="#666"
                            transform="rotate(-90, 20, 140)">损益
                      </text>

                      {/* 行权价标签 */}
                      <text x={136} y={255} textAnchor="middle" fontSize="11" fill="#ff9800"
                            fontWeight="bold">2.8
                      </text>
                      <text x={250} y={255} textAnchor="middle" fontSize="11" fill="#ff9800"
                            fontWeight="bold">3.0
                      </text>
                      <text x={364} y={255} textAnchor="middle" fontSize="11" fill="#ff9800"
                            fontWeight="bold">3.2
                      </text>

                      {/* 刻度标签 */}
                      <text x={60} y={255} textAnchor="middle" fontSize="10" fill="#666">2.6
                      </text>
                      <text x={250} y={255} textAnchor="middle" fontSize="10" fill="#666">3.0
                      </text>
                      <text x={440} y={255} textAnchor="middle" fontSize="10" fill="#666">3.4
                      </text>

                      {/* 损益标签 */}
                      <text x={45} y={125} textAnchor="end" fontSize="10" fill="#666">+0.18</text>
                      <text x={45} y={180} textAnchor="end" fontSize="10" fill="#666">0</text>
                      <text x={45} y={205} textAnchor="end" fontSize="10" fill="#666">-0.02</text>
                    </svg>
                    <Typography variant="caption" sx={{
                      display: 'block',
                      mt: 1,
                      fontSize: '12px',
                      color: 'text.secondary'
                    }}>
                      买入2.8认购 + 卖出2个3.0认购 + 买入3.2认购 | 净权利金支出: 0.02 | 最大收益: 0.18 | 最大亏损: 0.02
                    </Typography>
                  </Box>
                </Box>


                <Typography id="iron-condor" variant="h6" gutterBottom
                            sx={{fontSize: '1.1rem', fontWeight: 'bold', mt: 3}}>
                  铁鹰策略（Iron Condor）
                </Typography>

                <Box sx={{pl: 2, mb: 3}}>
                  <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                    卖出1个较低行权价的认沽期权，买入1个更低行权价的认沽期权，
                    卖出1个较高行权价的认购期权，买入1个更高行权价的认购期权。
                    适用于预期标的价格在一定区间内波动的情况。
                  </Typography>

                  <Box sx={{pl: 2, mb: 2}}>
                    <Typography variant="body1"
                                sx={{mb: 0.5, fontSize: '14px'}}>• <strong>市场预期</strong>：低波动率，价格在区间内</Typography>
                    <Typography variant="body1" sx={{
                      mb: 0.5,
                      fontSize: '14px'
                    }}>• <strong>最大收益</strong>：净权利金收入</Typography>
                    <Typography variant="body1"
                                sx={{mb: 0.5, fontSize: '14px'}}>• <strong>最大损失</strong>：行权价差值 -
                      净权利金收入</Typography>
                    <Typography variant="body1"
                                sx={{mb: 0.5, fontSize: '14px'}}>• <strong>盈亏平衡点</strong>：四个行权价附近各有一个</Typography>
                  </Box>


                  {/* 铁鹰策略损益图 */}
                  <Box sx={{display: 'flex', justifyContent: 'center', my: 3}}>
                    <Box sx={{textAlign: 'center'}}>
                      <Typography variant="h6" gutterBottom
                                  sx={{fontSize: '1rem', fontWeight: 'bold'}}>
                        铁鹰策略损益图
                      </Typography>
                      <svg width={500} height={300}
                           style={{border: '1px solid #ddd', borderRadius: '4px'}}>
                        {/* 背景 */}
                        <rect width={500} height={300} fill="white"/>

                        {/* 网格线 */}
                        {[0, 0.2, 0.4, 0.6, 0.8, 1].map(ratio => (
                          <g key={ratio}>
                            <line x1={60 + ratio * 380} y1={30} x2={60 + ratio * 380}
                                  y2={240} stroke="#f0f0f0" strokeWidth="1"/>
                            <line x1={60} y1={30 + ratio * 210} x2={440}
                                  y2={30 + ratio * 210} stroke="#f0f0f0" strokeWidth="1"/>
                          </g>
                        ))}

                        {/* 零轴线 */}
                        <line x1={60} y1={180} x2={440} y2={180} stroke="#666" strokeWidth="2"
                              strokeDasharray="5,5"/>

                        {/* 行权价竖虚线 */}
                        <line x1={120} y1={30} x2={120} y2={240} stroke="#ff9800"
                              strokeWidth="2" strokeDasharray="3,3"/>
                        <line x1={196} y1={30} x2={196} y2={240} stroke="#ff9800"
                              strokeWidth="2" strokeDasharray="3,3"/>
                        <line x1={304} y1={30} x2={304} y2={240} stroke="#ff9800"
                              strokeWidth="2" strokeDasharray="3,3"/>
                        <line x1={380} y1={30} x2={380} y2={240} stroke="#ff9800"
                              strokeWidth="2" strokeDasharray="3,3"/>

                        {/* 铁鹰策略损益曲线 - 修正：最大亏损时为水平线 */}
                        <path d="M 60 220 L 120 220 L 196 140 L 304 140 L 380 220 L 440 220"
                              fill="none" stroke="#4caf50" strokeWidth="3"/>

                        {/* 坐标轴 */}
                        <line x1={60} y1={30} x2={60} y2={240} stroke="#333" strokeWidth="2"/>
                        <line x1={60} y1={240} x2={440} y2={240} stroke="#333" strokeWidth="2"/>

                        {/* 轴标签 */}
                        <text x={250} y={275} textAnchor="middle" fontSize="14"
                              fill="#666">标的价格
                        </text>
                        <text x={20} y={140} textAnchor="middle" fontSize="14" fill="#666"
                              transform="rotate(-90, 20, 140)">损益
                        </text>

                        {/* 行权价标签 */}
                        <text x={120} y={255} textAnchor="middle" fontSize="11" fill="#ff9800"
                              fontWeight="bold">2.7
                        </text>
                        <text x={196} y={255} textAnchor="middle" fontSize="11" fill="#ff9800"
                              fontWeight="bold">2.9
                        </text>
                        <text x={304} y={255} textAnchor="middle" fontSize="11" fill="#ff9800"
                              fontWeight="bold">3.1
                        </text>
                        <text x={380} y={255} textAnchor="middle" fontSize="11" fill="#ff9800"
                              fontWeight="bold">3.3
                        </text>

                        {/* 刻度标签 */}
                        <text x={60} y={255} textAnchor="middle" fontSize="10" fill="#666">2.5
                        </text>
                        <text x={250} y={255} textAnchor="middle" fontSize="10"
                              fill="#666">3.0
                        </text>
                        <text x={440} y={255} textAnchor="middle" fontSize="10"
                              fill="#666">3.5
                        </text>

                        {/* 损益标签 */}
                        <text x={45} y={145} textAnchor="end" fontSize="10" fill="#666">+0.16
                        </text>
                        <text x={45} y={180} textAnchor="end" fontSize="10" fill="#666">0</text>
                        <text x={45} y={225} textAnchor="end" fontSize="10" fill="#666">-0.04
                        </text>
                      </svg>
                      <Typography variant="caption" sx={{
                        display: 'block',
                        mt: 1,
                        fontSize: '12px',
                        color: 'text.secondary'
                      }}>
                        买入2.7认沽 + 卖出2.9认沽 + 卖出3.1认购 + 买入3.3认购 | 净权利金收入: 0.16 | 最大收益: 0.16 |
                        最大亏损: 0.04
                      </Typography>
                    </Box>
                  </Box>

                </Box>
              </Box>

              <Typography id="straddle" variant="h6" gutterBottom
                          sx={{fontSize: '1.1rem', fontWeight: 'bold', mt: 3}}>
                跨式策略（Straddle）
              </Typography>

              <Box sx={{pl: 2, mb: 3}}>
                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                  同时买入或卖出相同行权价的认购和认沽期权。买入跨式适用于预期大幅波动，
                  卖出跨式适用于预期低波动。这里展示卖出跨式策略。
                </Typography>

                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>市场预期</strong>：低波动率</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>最大收益</strong>：双倍权利金收入</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>最大损失</strong>：无限</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>盈亏平衡点</strong>：行权价 ±
                    双倍权利金</Typography>
                </Box>


                {/* 卖出跨式策略损益图 */}
                <Box sx={{display: 'flex', justifyContent: 'center', my: 3}}>
                  <Box sx={{textAlign: 'center'}}>
                    <Typography variant="h6" gutterBottom
                                sx={{fontSize: '1rem', fontWeight: 'bold'}}>
                      卖出跨式策略损益图
                    </Typography>
                    <svg width={500} height={300}
                         style={{border: '1px solid #ddd', borderRadius: '4px'}}>
                      {/* 背景 */}
                      <rect width={500} height={300} fill="white"/>

                      {/* 网格线 */}
                      {[0, 0.2, 0.4, 0.6, 0.8, 1].map(ratio => (
                        <g key={ratio}>
                          <line x1={60 + ratio * 380} y1={30} x2={60 + ratio * 380} y2={240}
                                stroke="#f0f0f0" strokeWidth="1"/>
                          <line x1={60} y1={30 + ratio * 210} x2={440} y2={30 + ratio * 210}
                                stroke="#f0f0f0" strokeWidth="1"/>
                        </g>
                      ))}

                      {/* 零轴线 */}
                      <line x1={60} y1={180} x2={440} y2={180} stroke="#666" strokeWidth="2"
                            strokeDasharray="5,5"/>

                      {/* 行权价竖虚线 */}
                      <line x1={250} y1={30} x2={250} y2={240} stroke="#ff9800" strokeWidth="2"
                            strokeDasharray="3,3"/>

                      {/* 卖出跨式损益曲线 - 倒V形 */}
                      <path d="M 60 220 L 250 120 L 440 220" fill="none" stroke="#ff5722"
                            strokeWidth="3"/>

                      {/* 坐标轴 */}
                      <line x1={60} y1={30} x2={60} y2={240} stroke="#333" strokeWidth="2"/>
                      <line x1={60} y1={240} x2={440} y2={240} stroke="#333" strokeWidth="2"/>

                      {/* 轴标签 */}
                      <text x={250} y={275} textAnchor="middle" fontSize="14" fill="#666">标的价格
                      </text>
                      <text x={20} y={140} textAnchor="middle" fontSize="14" fill="#666"
                            transform="rotate(-90, 20, 140)">损益
                      </text>

                      {/* 行权价标签 */}
                      <text x={250} y={255} textAnchor="middle" fontSize="11" fill="#ff9800"
                            fontWeight="bold">3.0
                      </text>

                      {/* 刻度标签 */}
                      <text x={60} y={255} textAnchor="middle" fontSize="10" fill="#666">2.5
                      </text>
                      <text x={250} y={255} textAnchor="middle" fontSize="10" fill="#666">3.0
                      </text>
                      <text x={440} y={255} textAnchor="middle" fontSize="10" fill="#666">3.5
                      </text>

                      {/* 损益标签 */}
                      <text x={45} y={125} textAnchor="end" fontSize="10" fill="#666">+0.18</text>
                      <text x={45} y={180} textAnchor="end" fontSize="10" fill="#666">0</text>
                      <text x={45} y={225} textAnchor="end" fontSize="10" fill="#666">-∞</text>
                    </svg>
                    <Typography variant="caption" sx={{
                      display: 'block',
                      mt: 1,
                      fontSize: '12px',
                      color: 'text.secondary'
                    }}>
                      卖出3.0认购 + 卖出3.0认沽 | 净权利金收入: 0.18 | 最大收益: 0.18 | 最大亏损: 无限
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Typography id="volatility-strategies" variant="h6" gutterBottom
                          sx={{fontSize: '1.1rem', fontWeight: 'bold', mt: 3}}>
                波动率策略
              </Typography>

              <Box sx={{pl: 2, mb: 3}}>
                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                  波动率策略专门用于从市场波动率的变化中获利，而非依赖标的价格的方向性变动。
                  这类策略特别适合于预期市场将出现大幅波动或保持低波动的情况。
                </Typography>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1rem', fontWeight: 'bold', mt: 2}}>
                  买入跨式策略（Long Straddle）
                </Typography>
                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>构成</strong>：同时买入相同行权价和到期日的认购期权和认沽期权</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>市场预期</strong>：高波动率，价格大幅变动</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>最大收益</strong>：理论上无限（向上）或行权价减权利金（向下）</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>最大损失</strong>：支付的总权利金</Typography>
                  <Typography variant="body1" sx={{
                    mb: 0.5,
                    fontSize: '14px'
                  }}>• <strong>盈亏平衡点</strong>：行权价±总权利金</Typography>
                </Box>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1rem', fontWeight: 'bold', mt: 2}}>
                  宽跨式策略（Strangle）
                </Typography>
                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>构成</strong>：买入不同行权价的认购期权和认沽期权</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>优势</strong>：成本较跨式策略低，但需要更大的价格变动才能盈利</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>应用场景</strong>：预期重大事件将引发市场波动，但方向不确定</Typography>
                </Box>
              </Box>

              <Typography id="arbitrage-strategies" variant="h6" gutterBottom
                          sx={{fontSize: '1.1rem', fontWeight: 'bold', mt: 3}}>
                基础套利策略
              </Typography>

              <Box sx={{pl: 2, mb: 3}}>
                <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                  套利策略通过同时买入和卖出相关期权合约来锁定无风险或低风险利润，
                  这类策略依赖于市场定价的不一致性或期权平价关系的偏离。
                </Typography>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1rem', fontWeight: 'bold', mt: 2}}>
                  转换套利（Conversion）
                </Typography>
                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>构成</strong>：买入标的股票
                    + 买入认沽期权 + 卖出认购期权</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>原理</strong>：当期权定价高于理论价值时执行</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>收益</strong>：锁定期权权利金与理论价值的差额</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>风险</strong>：几乎无风险，但需要大量资本</Typography>
                </Box>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1rem', fontWeight: 'bold', mt: 2}}>
                  反向转换套利（Reversal）
                </Typography>
                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>构成</strong>：卖空标的股票
                    + 买入认购期权 + 卖出认沽期权</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>应用条件</strong>：当期权定价低于理论价值时</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>执行要求</strong>：需要融券能力和充足保证金</Typography>
                </Box>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1rem', fontWeight: 'bold', mt: 2}}>
                  箱式套利（Box Spread）
                </Typography>
                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>构成</strong>：牛市价差
                    + 熊市价差的组合</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>特点</strong>：收益固定，不受标的价格变动影响</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>收益来源</strong>：利率差异和定价偏差</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>实际应用</strong>：多用于大型机构的资金管理</Typography>
                </Box>

                <Typography variant="subtitle2" gutterBottom
                            sx={{fontSize: '1rem', fontWeight: 'bold', mt: 2}}>
                  套利策略的实际考虑
                </Typography>
                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>执行难度</strong>：套利机会稍纵即逝，需要快速执行</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>成本因素</strong>：交易费用可能侵蚀套利利润</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>资本要求</strong>：通常需要大量资金才能获得有意义的收益</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>市场流动性</strong>：低流动性市场中套利风险增加</Typography>
                </Box>
              </Box>
            </Box>

            {/* 第四章：期权风险管理 */}
            <Box id="risk" sx={{mb: 4}}>
              <Typography variant="h4" gutterBottom
                          sx={{color: 'primary.main', mb: 3, fontSize: '1.5rem', fontWeight: 'bold'}}>
                4. 期权风险管理
              </Typography>

              <Alert severity="warning" sx={{mb: 3, fontSize: '14px'}}>
                期权交易具有高风险特征，投资者必须建立完善的风险管理体系，严格控制仓位和风险敞口。
              </Alert>

              <Typography id="volatility-risk-management" variant="h6" gutterBottom sx={{fontSize: '1.1rem', fontWeight: 'bold'}}>
                波动率风险管理
              </Typography>

              <Box sx={{pl: 2, mb: 3}}>
                <Typography variant="subtitle2" gutterBottom sx={{fontSize: '1rem', fontWeight: 'bold'}}>
                  波动率大幅上涨的应对策略：
                </Typography>
                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>做多波动率</strong>：买入跨式或宽跨式组合</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• <strong>调整仓位</strong>：减少卖出期权的仓位，避免Vega风险</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>对冲操作</strong>：使用标的资产进行Delta对冲</Typography>
                </Box>

                <Typography variant="subtitle2" gutterBottom sx={{fontSize: '1rem', fontWeight: 'bold'}}>
                  波动率大幅下跌的应对策略：
                </Typography>
                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>做空波动率</strong>：卖出跨式或铁鹰组合</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>时间价值收割</strong>：利用Theta衰减获利</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>谨慎操作</strong>：注意反转风险，设置止损点</Typography>
                </Box>
              </Box>

              <Typography id="sideways-market-strategy" variant="h6" gutterBottom sx={{fontSize: '1.1rem', fontWeight: 'bold', mt: 3}}>
                横盘市场应对策略
              </Typography>

              <Typography variant="body1" paragraph sx={{lineHeight: 1.6, fontSize: '14px'}}>
                当标的价格长期在一定区间内波动时，可以采用以下策略：
              </Typography>

              <Box sx={{pl: 2, mb: 3}}>
                <Typography variant="subtitle2" gutterBottom sx={{fontSize: '1rem', fontWeight: 'bold'}}>
                  适合横盘市场的策略：
                </Typography>
                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>卖出跨式</strong>：收取时间价值，但需控制风险</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>铁鹰策略</strong>：在预期价格区间内构建铁鹰组合</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>日历价差</strong>：利用不同到期日的时间价值差异</Typography>
                  <Typography variant="body1"
                              sx={{mb: 0.5, fontSize: '14px'}}>• <strong>比率价差</strong>：构建不对称的价差组合</Typography>
                </Box>
              </Box>

              <Typography id="risk-control-points" variant="h6" gutterBottom sx={{fontSize: '1.1rem', fontWeight: 'bold', mt: 3}}>
                风险控制要点
              </Typography>

              <Box sx={{pl: 2}}>
                <Typography variant="subtitle2" gutterBottom sx={{fontSize: '1rem', fontWeight: 'bold'}}>
                  仓位管理：
                </Typography>
                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>•
                    单个期权合约仓位不超过总资金的5%</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>•
                    期权总仓位不超过总资金的20%</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>•
                    避免过度集中在单一标的或策略</Typography>
                </Box>

                <Typography variant="subtitle2" gutterBottom sx={{fontSize: '1rem', fontWeight: 'bold'}}>
                  风险监控：
                </Typography>
                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>•
                    实时监控组合的希腊字母风险敞口</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>•
                    设置止损点，严格执行风险控制纪律</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• 定期评估和调整投资组合</Typography>
                </Box>

                <Typography variant="subtitle2" gutterBottom sx={{fontSize: '1rem', fontWeight: 'bold'}}>
                  心理管理：
                </Typography>
                <Box sx={{pl: 2, mb: 2}}>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>• 保持理性，避免情绪化交易</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>•
                    制定交易计划，严格按计划执行</Typography>
                  <Typography variant="body1" sx={{mb: 0.5, fontSize: '14px'}}>•
                    持续学习，提高专业知识水平</Typography>
                </Box>
              </Box>

              <Alert severity="error" sx={{mt: 3, fontSize: '14px'}}>
                <Typography variant="body1">
                  <strong>重要提示：</strong>期权交易风险较高，可能导致全部投资损失。
                  投资者应充分了解期权产品特性和风险，理性投资，量力而行。
                  建议在专业人士指导下进行期权交易。
                </Typography>
              </Alert>
            </Box>

          </Box>
        </Grid>
      </Grid>

      {/* 页脚信息 */}
      <Box sx={{pt: 2, pb: 2, borderTop: 1, borderColor: 'divider', textAlign: 'center'}}>
        <Typography variant="body1" color="text.secondary" sx={{fontSize: '14px'}}>
          本指南仅供教育学习使用，不构成投资建议。期权交易存在风险，投资者应根据自身情况谨慎决策。
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{mt: 1, fontSize: '14px'}}>
          数据来源：上海证券交易所、中信证券期权业务规则等公开资料
        </Typography>
      </Box>

      {/* 返回顶部按钮 */}
      {showBackToTop && (
        <Fab
          color="primary"
          size="medium"
          onClick={scrollToTop}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 1000,
            boxShadow: 3,
            '&:hover': {
              boxShadow: 6,
            },
          }}
        >
          <KeyboardArrowUpIcon/>
        </Fab>
      )}
    </Box>
  );
}
