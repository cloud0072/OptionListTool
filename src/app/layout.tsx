'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  Menu,
  MenuItem,
  ThemeProvider,
  createTheme,
  CssBaseline,
} from '@mui/material';
import { TrendingUp, List, AccountBalance, ShowChart, Menu as MenuIcon, School } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from '@/store';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchOptionData } from '@/store/slices/optionDataSlice';
import './globals.css';

interface LayoutContentProps {
  children: React.ReactNode;
}

// 创建MUI主题
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    h6: {
      fontWeight: 600,
    },
  },
});

function LayoutContent({ children }: LayoutContentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { data: optionData } = useAppSelector(state => state.optionData);
  
  const menuItems = [
    {
      path: '/list',
      label: '市场行情',
      icon: <List sx={{ mr: 1 }} />,
    },
    {
      path: '/combination',
      label: '组合策略',
      icon: <AccountBalance sx={{ mr: 1 }} />,
    },
    {
      path: '/volatility',
      label: '收益分析',
      icon: <ShowChart sx={{ mr: 1 }} />,
    },
    {
      path: '/guide',
      label: '交易指南',
      icon: <School sx={{ mr: 1 }} />,
    },
  ];

  const handleNavigation = (path: string) => {
    router.push(path);
  };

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

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        {/* 顶部导航栏 */}
        <AppBar position="fixed" elevation={2} sx={{ zIndex: 1100 }}>
          <Toolbar>
            <TrendingUp sx={{ mr: 1 }} />
            <Typography variant="h6" component="div" sx={{ mr: 2 }}>
              期权分析系统
            </Typography>
            
            {/* 导航菜单 */}
            <Box sx={{ flexGrow: 1, display: 'flex' }}>
              {menuItems.map((item) => (
                <Button
                  key={item.path}
                  color="inherit"
                  onClick={() => handleNavigation(item.path)}
                  startIcon={item.icon}
                  sx={{
                    textTransform: 'none',
                    fontSize: '0.95rem',
                    opacity: pathname === item.path ? 1 : 0.7,
                    fontWeight: pathname === item.path ? 'bold' : 'normal',
                    '&:hover': {
                      opacity: 1,
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>

            <Typography variant="body2" sx={{ opacity: 0.8, ml: 2 }}>
              v3.1.0
            </Typography>
          </Toolbar>
        </AppBar>

        {/* 主要内容区域 */}
        <Box 
          component="main" 
          sx={{ 
            flexGrow: 1, 
            bgcolor: 'background.default',
            height: 'calc(100vh - 64px)', // 固定高度为屏幕高度减去AppBar
            marginTop: '64px', // 为固定的AppBar留出空间
            overflow: 'auto', // 支持滚动
            position: 'relative',
          }}
        >
          {children}
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <Provider store={store}>
          <LayoutContent>
            {children}
          </LayoutContent>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#4ade80',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </Provider>
      </body>
    </html>
  );
} 