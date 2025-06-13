# 期权分析系统开发规范文档

---

## 1. 项目概述

### 1.1 项目简介
期权分析系统是一个基于Next.js 14和Material-UI (MUI)开发的现代化期权数据分析应用，专注于提供实时期权数据展示、分析和计算功能。

### 1.2 核心特性
- **实时期权数据展示**：集成东方财富API，提供实时期权行情数据
- **期权定价计算**：基于Black-Scholes模型的期权理论价格计算
- **希腊字母分析**：Delta、Gamma等风险指标计算与展示
- **数据筛选与排序**：支持多维度数据筛选和自定义排序
- **现代化界面**：基于Material-UI的专业级UI设计
- **多页面导航**：支持合约列表和合约组合两个功能模块

### 1.3 技术栈
- **运行环境**：Node.js 22.x
- **前端框架**：Next.js 14.0 (React 18.2)
- **UI组件库**：Material-UI (MUI) 7.1
- **图标库**：MUI Icons Material
- **状态管理**：React Hooks (useState, useEffect, useMemo)
- **开发语言**：TypeScript 5.0
- **包管理工具**：Yarn 1.22+
- **测试框架**：Jest 29.7 + Testing Library
- **HTTP客户端**：Axios 1.6
- **通知组件**：React Hot Toast

### 1.4 项目架构

#### 1.4.1 整体架构设计
项目采用**现代化React架构模式**，结合Next.js的SSR能力和Material-UI的组件化优势：

```
期权分析系统 (MUI版本)
├── 前端展示层 (Next.js + React)
│   ├── 页面路由管理
│   ├── 服务端渲染 (SSR)
│   └── 静态资源优化
├── UI组件层 (Material-UI)
│   ├── 布局组件 (Layout)
│   ├── 数据表格组件 (OptionTable)
│   ├── 合约组合组件 (OptionCombination)
│   └── 导航系统 (AppBar + Tabs)
├── 业务逻辑层 (TypeScript)
│   ├── 期权定价算法
│   ├── 数据格式化工具
│   └── 业务计算逻辑
├── 数据服务层 (Axios)
│   ├── API接口封装
│   ├── 数据缓存管理
│   └── 错误处理机制
└── 类型定义层 (TypeScript)
    ├── 期权数据类型
    ├── API响应类型
    └── 组件属性类型
```

#### 1.4.2 目录结构说明
```
OptionCursor/
├── src/                          # 源代码目录
│   ├── app/                      # Next.js App Router
│   │   ├── layout.tsx           # 全局布局组件
│   │   ├── page.tsx             # 主页面组件
│   │   └── globals.css          # 全局样式
│   ├── components/               # React组件目录
│   │   ├── Layout.tsx           # 主布局组件 (MUI)
│   │   ├── OptionTable.tsx      # 期权数据表格组件 (MUI)
│   │   └── OptionCombination.tsx # 合约组合页面组件 (MUI)
│   ├── services/                 # 数据服务层
│   │   └── optionApi.ts         # 期权API接口封装
│   ├── utils/                    # 工具函数库
│   │   └── formatters.ts        # 数据格式化工具
│   └── types/                    # TypeScript类型定义
│       └── option.ts            # 期权相关类型定义
├── __tests__/                    # 测试文件目录
│   └── formatters.test.ts       # 格式化工具测试
├── next.config.js               # Next.js配置文件
├── tsconfig.json                # TypeScript配置
├── jest.config.js               # Jest测试配置
└── package.json                 # 项目依赖配置
```

#### 1.4.3 技术架构特点
- **纯React架构**：使用React + Material-UI构建现代化用户界面
- **组件化设计**：基于MUI组件系统，确保界面一致性和可维护性
- **类型安全保障**：全面使用TypeScript确保代码质量
- **模块化设计**：按功能职责划分目录，便于维护和扩展
- **现代化工具链**：使用最新版本的开发工具和框架
- **响应式布局**：基于MUI的响应式设计系统

#### 1.4.4 页面导航架构
```
主页面 (HomePage)
├── 布局组件 (Layout)
│   ├── 顶部导航栏 (AppBar)
│   │   ├── 系统标题
│   │   ├── 系统图标
│   │   └── 版本信息
│   ├── 标签页导航 (Tabs)
│   │   ├── 合约列表
│   │   └── 合约组合
│   └── 内容区域 (TabPanel)
├── 合约列表页 (OptionTable)
│   ├── 数据加载与刷新
│   ├── 筛选器组件
│   ├── 数据表格 (MUI Table)
│   └── 排序功能
└── 合约组合页 (OptionCombination)
    ├── 功能介绍卡片
    ├── 策略构建模块
    ├── 损益分析模块
    └── 风险管理模块
```

---

## 2. 开发环境与规范

### 2.1 Windows开发环境要求
- **目标平台**：Windows 10/11 (64位) PowerShell环境
- **Node.js版本**：22.x (当前使用 v22.14.0)
- **包管理工具**：Yarn 1.22+ (当前使用 v1.22.19)
- **开发工具**：推荐使用VS Code + Cursor
- **终端环境**：Windows PowerShell 5.1+

### 2.2 环境配置验证
```powershell
# 验证Node.js版本
node --version  # 应显示 v22.x.x

# 验证Yarn版本
yarn --version  # 应显示 1.22.x

# 安装项目依赖
yarn install

# 运行开发服务器
yarn dev
```

### 2.3 开发工具配置
- **VS Code扩展推荐**：
  - TypeScript Vue Plugin (Volar)
  - ES7+ React/Redux/React-Native snippets
  - Material-UI Snippets
  - Prettier - Code formatter

### 2.4 编码规范
- **注释语言**：统一使用中文注释，提高代码可读性
- **错误信息**：用户界面错误信息使用中文显示
- **文件编码**：统一使用UTF-8编码，确保中文字符正常显示
- **命名规范**：
  - 文件名：使用PascalCase（组件）或camelCase（工具函数）
  - 变量名：使用camelCase
  - 常量名：使用UPPER_SNAKE_CASE
  - 类型名：使用PascalCase

### 2.5 代码质量保障
- **ESLint配置**：使用Next.js推荐配置 + 自定义规则
- **TypeScript严格模式**：启用strict模式确保类型安全
- **单元测试**：使用Jest进行工具函数测试
- **代码格式化**：使用Prettier统一代码风格

### 2.6 东方财富期权API接口规范

#### 2.6.1 API基础信息
- **接口地址**：`GET https://push2.eastmoney.com/api/qt/clist/get`
- **请求方式**：HTTP GET
- **数据格式**：JSON
- **更新频率**：建议每10秒请求一次

#### 2.6.2 请求参数详解
```typescript
interface ApiRequestParams {
  fid: string;    // 'f250' - 排序字段ID（按期权折溢价率排序）
  po: string;     // '1' - 排序方向（1=升序，0=降序）
  pz: string;     // '100' - 每页数量（建议100条）
  pn: string;     // '1' - 页码（从1开始）
  fields: string; // 返回字段列表（见下方字段说明）
  fs: string;     // 'm:10' - 过滤条件（市场代码10表示期权市场）
}
```

#### 2.6.3 返回字段映射表
```typescript
interface ApiResponseFields {
  f1: string;   // 预留字段
  f2: number;   // 最新价（元）
  f3: number;   // 涨跌幅（%）
  f12: string;  // 合约代码
  f14: string;  // 合约名称
  f161: number; // 行权价（元）
  f249: number; // 隐含波动率（%）
  f250: number; // 期权折溢价率（%）
  f298: number; // 时间价值（元）
  f299: number; // 内在价值（元）
  f300: number; // 理论价格（元）
  f301: string; // 到期时间（YYYYMMDD）
  f303: number; // 杠杆比率
  f325: number; // Delta
  f326: number; // Gamma
  f331: string; // 标的代码
  f333: string; // 标的名称
  f334: number; // 标的最新价（元）
  f335: number; // 标的涨跌幅（%）
  f336: number; // 标的历史波动率（%）
  f337: number; // 盈亏平衡价（元）
}
```

#### 2.6.4 数据加载策略
1. **分页加载**：根据API返回的`total`字段，计算总页数
2. **批量获取**：循环请求所有页面，一次性获取全部数据
3. **前端处理**：在浏览器端进行数据筛选、排序和分页显示
4. **定时更新**：每10秒重新请求数据，保持筛选条件不变
5. **错误处理**：网络异常时显示友好提示，并支持手动重试

---

## 3. UI组件设计规范

### 3.1 Material-UI主题配置
```typescript
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',        // 主色调：蓝色
    },
    secondary: {
      main: '#dc004e',        // 辅助色：红色
    },
    background: {
      default: '#f5f5f5',     // 背景色：浅灰
    },
  },
  typography: {
    h6: {
      fontWeight: 600,        // 标题字重
    },
  },
});
```

### 3.2 布局组件规范
- **顶部导航栏**：使用AppBar组件，包含系统标题、图标和版本信息
- **标签页导航**：使用Tabs组件，支持多页面切换
- **内容区域**：使用Container组件，支持响应式布局
- **卡片布局**：使用Paper和Card组件，提供层次感

### 3.3 表格组件规范
- **表格容器**：使用TableContainer + Paper，支持滚动
- **表头固定**：使用stickyHeader属性，保持表头可见
- **排序功能**：使用TableSortLabel，支持三种状态切换
- **响应式设计**：支持横向和纵向滚动，适配不同屏幕尺寸

### 3.4 表格列结构
| 列名 | 字段 | 对齐方式 | 宽度 | 数据格式 |
|------|------|----------|------|----------|
| 合约代码 | f12 | 左对齐 | 120px | 字符串 |
| 合约名称 | f14 | 左对齐 | 120px | 字符串 + 图标 |
| 行权价 | f161 | 右对齐 | 80px | 数字/1000，3位小数 |
| 最新价 | f2 | 右对齐 | 80px | 整数，带颜色 |
| 涨跌幅 | f3 | 右对齐 | 80px | 百分比/100，带颜色 |
| 内在价值 | f299 | 右对齐 | 90px | 整数 |
| 时间价值 | f298 | 右对齐 | 90px | 整数 |
| 杠杆比率 | f303 | 右对齐 | 90px | 2位小数 |
| Delta | f325 | 右对齐 | 80px | 2位小数 |
| Gamma | f326 | 右对齐 | 80px | 2位小数 |
| 隐含波动率 | f249 | 右对齐 | 100px | 百分比/100 |
| 折溢价率 | f250 | 右对齐 | 90px | 百分比/100，带颜色 |
| 标的价格 | f334 | 右对齐 | 90px | 数字/1000，3位小数，带颜色 |
| 到期时间 | f301 | 右对齐 | 100px | YYYYMMDD格式 |

### 3.5 筛选器组件规范
- **期权类型**：Select组件，选项：全部/认购期权/认沽期权
- **标的代码**：Select组件，动态生成选项，显示"代码-名称"格式
- **到期月份**：Select组件，从数据中提取唯一月份
- **最小波动率**：TextField组件，数字输入，步长0.01
- **重置按钮**：Button组件，outlined样式，浅色主题

---

## 4. 核心算法实现

### 4.1 期权定价算法

#### 4.1.1 Black-Scholes模型实现
**适用范围**：欧式期权理论价格计算

**核心公式**：
```typescript
// 认购期权价格计算
function callOptionPrice(S0: number, K: number, r: number, T: number, sigma: number): number {
  const d1 = (Math.log(S0 / K) + (r + sigma * sigma / 2) * T) / (sigma * Math.sqrt(T));
  const d2 = d1 - sigma * Math.sqrt(T);
  return S0 * normalCDF(d1) - K * Math.exp(-r * T) * normalCDF(d2);
}

// 认沽期权价格计算
function putOptionPrice(S0: number, K: number, r: number, T: number, sigma: number): number {
  const d1 = (Math.log(S0 / K) + (r + sigma * sigma / 2) * T) / (sigma * Math.sqrt(T));
  const d2 = d1 - sigma * Math.sqrt(T);
  return K * Math.exp(-r * T) * normalCDF(-d2) - S0 * normalCDF(-d1);
}
```

**参数说明**：
- `S0`: 标的资产当前价格（元）
- `K`: 行权价格（元）
- `r`: 无风险利率（年化，小数形式）
- `T`: 到期时间（年，小数形式）
- `sigma`: 隐含波动率（年化，小数形式）

#### 4.1.2 希腊字母计算
```typescript
// Delta计算（价格敏感性）
function calculateDelta(S0: number, K: number, r: number, T: number, sigma: number, isCall: boolean): number {
  const d1 = (Math.log(S0 / K) + (r + sigma * sigma / 2) * T) / (sigma * Math.sqrt(T));
  return isCall ? normalCDF(d1) : normalCDF(d1) - 1;
}

// Gamma计算（Delta敏感性）
function calculateGamma(S0: number, K: number, r: number, T: number, sigma: number): number {
  const d1 = (Math.log(S0 / K) + (r + sigma * sigma / 2) * T) / (sigma * Math.sqrt(T));
  return normalPDF(d1) / (S0 * sigma * Math.sqrt(T));
}
```

---

## 5. 部署与运维

### 5.1 构建命令
```powershell
# 开发环境启动
yarn dev

# 生产环境构建
yarn build

# 生产环境启动
yarn start

# 代码检查
yarn lint

# 运行测试
yarn test
```

### 5.2 环境变量配置
```env
# API配置
NEXT_PUBLIC_API_BASE_URL=https://push2.eastmoney.com
NEXT_PUBLIC_API_TIMEOUT=10000

# 应用配置
NEXT_PUBLIC_APP_NAME=期权分析系统
NEXT_PUBLIC_APP_VERSION=2.1.0
```

---

## 6. 版本控制规范

### 6.1 Git提交规范
```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建工具或辅助工具的变动
```

### 6.2 分支管理策略
- `main`: 主分支，用于生产环境
- `develop`: 开发分支，用于功能集成
- `feature/*`: 功能分支，用于新功能开发
- `hotfix/*`: 热修复分支，用于紧急修复

---

## 7. 更新日志

### v2.1.0 (2024年12月)
- **重大重构**：从Tailwind CSS迁移到Material-UI
- **新增功能**：
  - 顶部导航栏设计
  - 标签页导航系统
  - 合约组合页面框架
  - 现代化UI组件
- **技术改进**：
  - 移除Vue.js依赖，纯React架构
  - 使用MUI组件系统
  - 优化响应式布局
  - 改进用户体验

### v2.0.0 (2024年12月)
- **架构重构**：从Vue 3 + Element Plus迁移到纯React架构
- **新增字段**：杠杆比率(f303)、Delta(f325)、Gamma(f326)
- **功能优化**：表格排序、数据筛选、全屏布局
- **测试完善**：18个测试用例全部通过

---

*文档版本：v2.1.0*  
*最后更新：2024年12月* 