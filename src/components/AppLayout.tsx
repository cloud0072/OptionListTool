'use client';

import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  Container,
  Menu,
  ThemeProvider,
  createTheme,
  CssBaseline,
} from '@mui/material';
import { TrendingUp, List, AccountBalance } from '@mui/icons-material';

interface AppLayoutProps {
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

export default function AppLayout({ children }: AppLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      path: '/',
      label: '合约列表',
      icon: <List sx={{ mr: 1 }} />,
    },
    {
      path: '/combination',
      label: '合约组合',
      icon: <AccountBalance sx={{ mr: 1 }} />,
    },
  ];

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        {/* 顶部导航栏 */}
        <AppBar position="static" elevation={2}>
          <Toolbar>
            <TrendingUp sx={{ mr: 1 }} />
            <Typography variant="h6" component="div" sx={{ mr: 2 }}>
              期权分析系统
            </Typography>
            
            {/* 导航菜单 */}
            <Box sx={{ display: 'flex', gap: 1, flexGrow: 1 }}>
              {menuItems.map((item) => (
                <Button
                  key={item.path}
                  color="inherit"
                  onClick={() => handleNavigation(item.path)}
                  startIcon={item.icon}
                  sx={{
                    backgroundColor: location.pathname === item.path ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    },
                    textTransform: 'none',
                    fontSize: '0.95rem',
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>

            <Typography variant="body2" sx={{ opacity: 0.8, ml: 2 }}>
              v2.1.0
            </Typography>
          </Toolbar>
        </AppBar>

        {/* 主要内容区域 */}
        <Box 
          component="main" 
          sx={{ 
            flexGrow: 1, 
            bgcolor: 'background.default',
            minHeight: 'calc(100vh - 64px)', // 减去AppBar的高度
          }}
        >
          {children}
        </Box>
      </Box>
    </ThemeProvider>
  );
} 