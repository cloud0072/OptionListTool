# 期权分析系统 - 完整项目文档

[![Node.js Version](https://img.shields.io/badge/Node.js-22.x-green.svg)](https://nodejs.org/)
[![Next.js Version](https://img.shields.io/badge/Next.js-14.0-blue.svg)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![Material-UI](https://img.shields.io/badge/Material--UI-7.1-blue.svg)](https://mui.com/)
[![Redux Toolkit](https://img.shields.io/badge/Redux%20Toolkit-2.8-purple.svg)](https://redux-toolkit.js.org/)
[![ECharts](https://img.shields.io/badge/ECharts-5.6-red.svg)](https://echarts.apache.org/)

---

## 📋 目录
1. [项目概述](#项目概述)
2. [技术架构](#技术架构)
3. [开发环境](#开发环境)
4. [核心功能](#核心功能)
5. [业务规则](#业务规则)
6. [API接口规范](#api接口规范)
7. [项目结构](#项目结构)
8. [使用指南](#使用指南)
9. [开发规范](#开发规范)
10. [部署运维](#部署运维)
11. [更新日志](#更新日志)

---

## 项目概述

### 1.1 项目简介
期权分析系统是一个基于Next.js 14 App Router和现代化前端技术栈开发的专业期权数据分析应用，专注于提供实时期权数据展示、分析和组合策略构建功能。

### 1.2 核心特性
- **🔄 实时期权数据展示**：集成东方财富API，提供实时期权行情数据
- **📊 期权组合分析**：支持多种期权组合策略的构建和损益分析
- **📈 损益图表可视化**：基于ECharts的专业期权损益图表，支持拐点识别
- **🧮 希腊字母分析**：Delta、Gamma等风险指标计算与展示
- **🔍 数据筛选与排序**：支持多维度数据筛选和自定义排序
- **🎨 现代化界面**：基于Material-UI的专业级UI设计
- **🚀 高性能架构**：Next.js App Router + Redux Toolkit状态管理

### 1.3 版本信息
- **当前版本**：v3.0.0
- **架构**：Next.js 14 App Router + Redux Toolkit + Material-UI + ECharts
- **状态**：生产就绪 ✅
- **最后更新**：2024年12月

---

## 技术架构

### 2.1 技术栈
- **运行环境**：Node.js 22.x
- **前端框架**：Next.js 14.0 (React 18.2) + App Router
- **状态管理**：Redux Toolkit 2.8.2
- **UI组件库**：Material-UI 7.1 + MUI Icons
- **图表库**：ECharts 5.6.0 (原生集成)
- **样式方案**：Emotion (CSS-in-JS)
- **开发语言**：TypeScript 5.0
- **包管理工具**：Yarn 1.22+
- **HTTP客户端**：Axios 1.6
- **通知组件**：react-hot-toast 2.4
- **测试框架**：Jest 29.7 + Testing Library

### 2.2 架构设计

#### 2.2.1 整体架构
```
期权分析系统 v3.0
├── 前端展示层 (Next.js 14 App Router)
│   ├── 页面路由管理 (/list, /combination)
│   ├── 服务端渲染 (SSR)
│   └── 静态资源优化
├── 状态管理层 (Redux Toolkit)
│   ├── 期权数据状态 (optionDataSlice)
│   ├── 异步数据获取 (createAsyncThunk)
│   └── 错误状态管理
├── UI组件层 (Material-UI)
│   ├── 应用布局组件 (AppLayout)
│   ├── 期权列表页面 (OptionListPage)
│   ├── 期权组合页面 (OptionCombinationPage)
│   └── 导航系统 (AppBar + Navigation)
├── 业务逻辑层 (TypeScript)
│   ├── 期权组合计算 (optionCombination.ts)
│   ├── 数据格式化工具 (formatters.ts)
│   └── 损益分析算法
├── 数据服务层 (Axios)
│   ├── API接口封装 (optionApi.ts)
│   ├── 数据缓存管理
│   └── 错误处理机制
└── 类型定义层 (TypeScript)
    ├── 期权数据类型 (OptionData)
    ├── 组合策略类型 (OptionPosition)
    ├── API响应类型
    └── 组件属性类型
```

#### 2.2.2 Redux状态结构
```typescript
interface RootState {
  optionData: {
    data: OptionData[];           // 期权数据列表
    loading: boolean;             // 加载状态
    error: string | null;         // 错误信息
    lastUpdateTime: string;       // 最后更新时间
  };
}
```

#### 2.2.3 Next.js App Router结构
```typescript
src/app/
├── layout.tsx                   // 根布局
├── page.tsx                     // 首页 (重定向到/list)
├── list/
│   └── page.tsx                 // 期权列表页面
├── combination/
│   └── page.tsx                 // 期权组合页面
└── globals.css                  // 全局样式
```

---

## 开发环境

### 3.1 环境要求
- **目标平台**：Windows 10/11 (64位) PowerShell环境
- **Node.js版本**：22.x (当前使用 v22.14.0)
- **包管理工具**：Yarn 1.22+ (当前使用 v1.22.19)
- **开发工具**：推荐使用VS Code + Cursor
- **终端环境**：Windows PowerShell 5.1+

### 3.2 快速开始
```powershell
# 克隆项目
git clone <repository-url>
cd OptionCursor

# 验证环境
node --version  # 应显示 v22.x.x
yarn --version  # 应显示 1.22.x

# 安装依赖
yarn install

# 启动开发服务器
yarn dev

# 运行测试
yarn test

# 构建生产版本
yarn build
```

### 3.3 开发工具配置
- **VS Code扩展推荐**：
  - TypeScript Vue Plugin (Volar)
  - ES7+ React/Redux/React-Native snippets
  - Material-UI Snippets
  - Prettier - Code formatter
  - ESLint

---

## 核心功能

### 4.1 期权数据展示 (`/list`)
- **14列完整数据**：合约代码、名称、行权价、最新价、涨跌幅、内在价值、时间价值、杠杆比率、Delta、Gamma、隐含波动率、折溢价率、标的价格、到期时间
- **实时数据更新**：集成东方财富API，支持手动刷新
- **智能数据格式化**：自动格式化数字、百分比、价格等数据
- **三状态排序**：支持所有列的排序（无排序→升序→降序→无排序）
- **多维度筛选**：期权类型、标的代码、到期月份、波动率筛选

### 4.2 期权组合分析 (`/combination`)
- **组合构建**：支持多个期权合约的组合构建
- **买卖方向**：明确的买入开仓和卖出开仓选择
- **权利金设置**：可自定义权利金或使用当前市价
- **损益计算**：基于到期标的价格和行权价的精确计算
- **合约乘数**：每份合约代表10000份标的物的价值
- **价格精度**：0.01元步长，平衡性能和精度
- **组合收藏**：支持保存和恢复期权组合配置，便于策略管理
- **详细信息展示**：显示合约价格、合约价值、标的价格、到期天数、时间价值、Delta、Gamma等关键指标
- **合计统计**：自动计算合约价值、时间价值、Delta、Gamma的合计值，支持正负值统计

### 4.3 损益图表可视化
- **ECharts专业图表**：原生ECharts集成，高性能渲染
- **拐点标注**：自动识别并标注损益曲线的拐点（导数为0的点）
- **盈亏平衡点**：精确计算并显示盈亏平衡价格
- **最大收益/损失**：在图表左上角显示关键指标
- **交互式图表**：支持鼠标悬停查看详细数据
- **动态价格区间**：自动扩展X轴范围，确保曲线填满图表
- **网格线显示**：浅灰色网格线，便于读取数值

### 4.4 组合收藏功能
- **收藏当前组合**：一键保存当前所有合约的合约代码和买卖数量
- **对话框展示**：点击"查看"按钮弹出对话框展示所有收藏的组合
- **组合恢复**：清空当前组合内容，根据保存的配置重新构建组合
- **自动重建**：根据收藏的合约代码自动匹配当前市价，重新计算损益
- **策略管理**：支持多个组合策略的保存、查看和删除
- **数据持久化**：收藏数据保存在浏览器本地存储中

### 4.5 数据筛选功能
- **期权类型筛选**：全部、认购期权、认沽期权
- **标的代码筛选**：下拉选择，显示"代码-名称"格式
- **到期月份筛选**：动态生成月份选项，支持YYYY-MM格式筛选
- **波动率筛选**：最小波动率数值筛选
- **一键重置**：快速清除所有筛选条件

---

## 业务规则

### 5.1 期权组合分析规则

#### 5.1.1 合约筛选规则
- **合约显示规则**：下拉菜单展示合约名称而非合约代码，同时显示合约价格和行权价
- **到期月份筛选**：支持YYYY-MM格式，从现有数据中动态提取月份选项
- **标的代码筛选**：显示"代码-名称"格式，便于用户识别

#### 5.1.2 组合收藏规则
- **收藏数据结构**：保存合约代码、买卖方向、合约数量等关键信息
- **数据存储方式**：使用浏览器localStorage进行本地持久化存储
- **重建逻辑**：根据收藏的合约代码匹配当前期权数据，使用最新市价重建组合
- **异常处理**：如果收藏的合约代码在当前数据中不存在，给出友好提示
- **数据格式**：
```typescript
interface SavedCombination {
  id: string;                    // 收藏ID（时间戳）
  name: string;                  // 收藏名称
  timestamp: number;             // 保存时间
  positions: {
    contractCode: string;        // 合约代码
    direction: 'buy' | 'sell';   // 买卖方向
    quantity: number;            // 合约数量
  }[];
}
```

#### 5.1.3 买入卖出类型规则
- **买入开仓**：支付权利金，获得期权权利，数量为正数
- **卖出开仓**：收取权利金，承担期权义务，数量为负数
- **权利金处理**：买入时成本为正，卖出时成本为负

#### 5.1.4 损益计算规则

**开仓成本计算**：
```typescript
开仓成本 = 合约价格 × 合约数量 × 买卖系数
// 买入期权：买卖系数 = +1（支付权利金，成本为正）
// 卖出期权：买卖系数 = -1（收取权利金，成本为负）
```

**内在价值**：
```typescript
认购期权内在价值 = max(0, 标的价格 - 行权价) × 合约单位(10000)
认沽期权内在价值 = max(0, 行权价 - 标的价格) × 合约单位(10000)
```

**到期价值计算**：
```typescript
到期价值 = 内在价值 × 合约数量 × 买卖系数
```


**最终损益计算**：
```typescript
损益 = 到期价值 - 开仓成本
```

#### 5.1.5 页面布局规则
- **顶部区域（60%高度）**：损益图表（70%宽度）+ 筛选和添加区域（30%宽度）
- **底部区域（40%高度）**：当前组合列表横穿整个底部，展示详细信息
- **组合信息列**：合约、数量、标的价格、合约价格、合约价值、到期天数、时间价值、Delta、Gamma、操作
- **合计统计行**：自动计算合约价值、时间价值、Delta、Gamma的合计值，合约价值显示正负值颜色
- **收藏对话框**：点击"查看"按钮弹出模态对话框展示收藏的组合

#### 5.1.6 组合信息展示规则
- **合约价格列**：显示期权合约的当前市价，即权利金价格
- **合约价值列**：根据合约价格和数量计算总值，买入为正值（绿色），卖出为负值（红色）
- **标的价格列**：显示期权标的资产的当前价格，API返回单位为0.001元，显示时除以1000并保留3位小数
- **Delta和Gamma单位转换**：原始数据单位为0.0001，展示时需要除以10000进行转换
- **合计统计规则**：
  - 合约价值合计：考虑买卖方向的正负值合计
  - 时间价值合计：所有合约时间价值的绝对值合计
  - Delta合计：考虑买卖方向和数量的加权合计（转换单位后）
  - Gamma合计：所有合约Gamma的绝对值合计（转换单位后）

#### 5.1.7 到期损益图规则
- **X轴**：动态扩展范围，确保损益曲线填满整个图表（至少扩展30%或1元）
- **Y轴**：组合持有到期后的盈利额（以0为原点）
- **计算精度**：0.01元步长，平衡性能和精度
- **拐点标记**：使用竖虚线标记所有导数为零的点
- **标记标签**：虚线上方显示标的价格和损益值（黑色加粗字体）
- **零轴线**：加粗显示Y=0的水平线
- **网格线**：显示浅灰色网格线，便于读取数值

---

## API接口规范

### 6.1 东方财富期权API
- **接口地址**：`GET https://push2.eastmoney.com/api/qt/clist/get`
- **请求方式**：HTTP GET
- **数据格式**：JSON
- **更新频率**：建议每10秒请求一次

### 6.2 请求参数
```typescript
interface ApiRequestParams {
  fid: 'f250';     // 排序字段ID（按期权折溢价率排序）
  po: '1';         // 排序方向（1=升序，0=降序）
  pz: '100';       // 每页数量（建议100条）
  pn: string;      // 页码（从1开始）
  fields: string;  // 返回字段列表
  fs: 'm:10';      // 过滤条件（市场代码10表示期权市场）
}
```

### 6.3 返回字段映射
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
  f301: string; // 到期时间（YYYYMMDD）
  f303: number; // 杠杆比率
  f325: number; // 期权Delta（单位：0.0001）
  f326: number; // 期权Gamma（单位：0.0001）
  f331: string; // 标的代码
  f333: string; // 标的名称
  f334: number; // 标的最新价（单位：0.001元，显示时需除以1000并保留3位小数）
  f335: number; // 标的涨跌幅（%）
  f336: number; // 标的历史波动率（%）
  f337: number; // 盈亏平衡价（元）
}
```

### 6.4 数据加载策略
1. **分页加载**：根据API返回的`total`字段，计算总页数
2. **批量获取**：循环请求所有页面，一次性获取全部数据
3. **前端处理**：在浏览器端进行数据筛选、排序和分页显示
4. **自动排序**：按合约代码自动排序，保证数据一致性
5. **错误处理**：网络异常时显示友好提示，并支持手动重试

---

## 项目结构

### 7.1 目录结构
```
OptionCursor/
├── src/                          # 源代码目录
│   ├── app/                      # Next.js App Router
│   │   ├── layout.tsx           # 根布局组件
│   │   ├── page.tsx             # 首页（重定向）
│   │   ├── list/                # 期权列表页面
│   │   │   └── page.tsx
│   │   ├── combination/         # 期权组合页面
│   │   │   └── page.tsx
│   │   └── globals.css          # 全局样式
│   ├── components/               # 共享组件目录
│   │   └── AppLayout.tsx        # 应用布局组件
│   ├── pages/                    # 页面组件目录
│   │   ├── OptionListPage.tsx   # 期权列表页面组件
│   │   └── OptionCombinationPage.tsx # 合约组合页面组件
│   ├── store/                    # Redux状态管理
│   │   ├── index.ts             # Store配置
│   │   ├── hooks.ts             # 类型安全的hooks
│   │   └── slices/              # Redux切片
│   │       └── optionDataSlice.ts # 期权数据切片
│   ├── services/                 # 数据服务层
│   │   └── optionApi.ts         # 期权API接口封装
│   ├── utils/                    # 工具函数库
│   │   ├── formatters.ts        # 数据格式化工具
│   │   └── optionCombination.ts # 期权组合计算工具
│   └── types/                    # TypeScript类型定义
│       └── option.ts            # 期权相关类型定义
├── __tests__/                    # 测试文件目录
│   └── formatters.test.ts       # 格式化工具测试
├── next.config.js               # Next.js配置文件
├── tsconfig.json                # TypeScript配置
├── jest.config.js               # Jest测试配置
├── package.json                 # 项目依赖配置
└── .gitignore                   # Git忽略文件配置
```

### 7.2 核心文件说明

#### 7.2.1 页面组件
- **OptionListPage.tsx**：期权数据列表页面，包含数据表格、筛选器、排序功能
- **OptionCombinationPage.tsx**：期权组合分析页面，包含损益图表、合约选择、组合管理

#### 7.2.2 状态管理
- **optionDataSlice.ts**：期权数据的Redux切片，管理数据加载、错误处理
- **store/index.ts**：Redux store配置，集成所有切片

#### 7.2.3 工具函数
- **formatters.ts**：数据格式化工具，包含数字、百分比、价格格式化
- **optionCombination.ts**：期权组合计算工具，包含损益分析、拐点计算
- **localStorage.ts**：本地存储工具，包含组合收藏的保存和读取功能

---

## 使用指南

### 8.1 访问应用
- **开发服务器**：http://localhost:3000
- **首页**：http://localhost:3000/ (自动重定向到期权列表)
- **期权列表**：http://localhost:3000/list
- **期权组合**：http://localhost:3000/combination

### 8.2 功能使用

#### 8.2.1 期权数据查看
1. 访问首页自动加载期权数据
2. 使用筛选器按条件筛选数据
3. 点击表头进行排序操作
4. 点击"刷新数据"按钮更新数据

#### 8.2.2 期权组合分析
1. 切换到"期权组合"页面
2. 使用筛选器选择目标期权
3. 设置买卖方向和数量
4. 添加到组合中查看损益图
5. 查看组合详细信息：到期天数、时间价值、Delta、Gamma等
6. 查看合计统计信息，了解整体风险敞口
7. 使用"收藏"按钮保存当前组合配置
8. 使用"查看"按钮打开对话框查看所有收藏的组合
9. 在对话框中选择组合进行恢复或删除操作

### 8.3 开发调试

#### 8.3.1 测试运行
```powershell
# 运行所有测试
yarn test

# 运行测试并查看覆盖率
yarn test --coverage

# 监听模式运行测试
yarn test:watch
```

#### 8.3.2 构建部署
```powershell
# 构建生产版本
yarn build

# 启动生产服务器
yarn start

# 代码检查
yarn lint
```

---

## 开发规范

### 9.1 编码规范
- **注释语言**：统一使用中文注释，提高代码可读性
- **错误信息**：用户界面错误信息使用中文显示
- **文件编码**：统一使用UTF-8编码，确保中文字符正常显示
- **命名规范**：
  - 文件名：使用PascalCase（组件）或camelCase（工具函数）
  - 变量名：使用camelCase
  - 常量名：使用UPPER_SNAKE_CASE
  - 类型名：使用PascalCase

### 9.2 代码质量
- **ESLint配置**：使用Next.js推荐配置 + 自定义规则
- **TypeScript严格模式**：启用strict模式确保类型安全
- **代码格式化**：使用Prettier统一代码风格
- **测试覆盖**：核心功能保持测试覆盖（当前18个测试用例全部通过）

### 9.3 Git规范
```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建工具或辅助工具的变动
```

### 9.4 Windows PowerShell开发规范
- 使用 `py` 指令代替 `python`
- 使用PowerShell的管道符和连接符
- 不使用Linux指令，统一使用PowerShell命令
- 如无特殊要求，不创建测试文件和测试过程

---

## 部署运维

### 10.1 构建命令
```powershell
# 开发环境启动
yarn dev

# 生产环境构建
yarn build

# 生产环境启动
yarn start

# 代码检查
yarn lint

# 测试运行
yarn test
```

### 10.2 环境变量配置
```env
# API配置
NEXT_PUBLIC_API_BASE_URL=https://push2.eastmoney.com
NEXT_PUBLIC_API_TIMEOUT=10000

# 应用配置
NEXT_PUBLIC_APP_NAME=期权分析系统
NEXT_PUBLIC_APP_VERSION=3.0.0
```

### 10.3 性能监控
- **构建大小**：监控bundle大小，优化加载性能
- **API响应**：监控API响应时间和成功率
- **用户体验**：监控页面加载时间和交互响应

### 10.4 部署建议
- **静态部署**：推荐使用Vercel或Netlify进行静态部署
- **服务器部署**：支持Node.js服务器部署
- **CDN加速**：建议使用CDN加速静态资源访问

---

## 更新日志

### v3.0.0 (2024-12-XX) - 当前版本
- ✅ **重大架构升级**：迁移到Next.js 14 App Router
- ✅ **状态管理优化**：集成Redux Toolkit全局状态管理
- ✅ **ECharts原生集成**：使用原生ECharts替代echarts-for-react
- ✅ **期权组合功能**：完整的期权组合损益分析功能
- ✅ **拐点识别算法**：自动识别并标注损益曲线拐点
- ✅ **数据自动排序**：按合约代码自动排序，保证数据一致性
- ✅ **组合收藏功能**：支持保存和恢复期权组合配置，便于策略管理
- ✅ **页面布局优化**：减小损益图高度，组合列表横穿底部，展示更多信息
- ✅ **详细信息展示**：新增标的价格、合约价格、合约价值、到期天数、时间价值、Delta、Gamma列
- ✅ **合计统计功能**：自动计算合约价值、时间价值、Delta、Gamma的合计值，支持正负值统计
- ✅ **收藏对话框**：使用模态对话框展示收藏的组合列表
- ✅ **数值修正**：修正合约价格显示，新增合约价值计算，Delta和Gamma单位转换（除以10000），标的价格单位转换（除以1000）
- ✅ **文档整合**：合并所有项目文档，统一维护

### v2.1.0 (2024-12-XX)
- ✅ **UI框架迁移**：从Tailwind CSS迁移到Material-UI
- ✅ **导航系统**：实现顶部导航栏和页面路由
- ✅ **组合页面框架**：创建期权组合分析页面基础结构

### v2.0.0 (2024-12-XX)
- ✅ **架构重构**：从Vue 3 + Element Plus迁移到纯React架构
- ✅ **新增字段**：杠杆比率(f303)、Delta(f325)、Gamma(f326)
- ✅ **功能优化**：表格排序、数据筛选、全屏布局
- ✅ **测试完善**：18个测试用例全部通过

### v1.0.0 (2024-12-XX)
- ✅ **初始版本**：Vue 3 + Element Plus混合架构
- ✅ **基础功能**：期权数据展示和基础筛选

---

## 📊 项目统计

| 指标 | 数值 |
|------|------|
| 代码行数 | ~4500+ |
| 组件数量 | 20+ |
| 测试用例 | 18个 |
| 测试通过率 | 100% |
| TypeScript覆盖率 | 100% |
| 支持的期权字段 | 14个 |
| 筛选条件 | 4个 |
| 页面数量 | 2个 |
| Redux切片 | 1个 |

---

## 🔗 相关链接

- **开发服务器**：http://localhost:3000
- **期权列表页**：http://localhost:3000/list
- **期权组合页**：http://localhost:3000/combination
- **技术文档**：本文档
- **API文档**：东方财富期权API
- **UI组件库**：[Material-UI官方文档](https://mui.com/)
- **图表库**：[ECharts官方文档](https://echarts.apache.org/)
- **状态管理**：[Redux Toolkit官方文档](https://redux-toolkit.js.org/)

---

## 🚀 快速命令

```powershell
# 开发相关
yarn dev          # 启动开发服务器
yarn build        # 构建生产版本
yarn start        # 启动生产服务器
yarn lint         # 代码检查
yarn test         # 运行测试
yarn test:watch   # 监听模式测试

# 环境检查
node --version    # 检查Node.js版本
yarn --version    # 检查Yarn版本
```

---

*文档版本：v3.0.0*  
*最后更新：2024年12月*  
*维护者：AI Assistant*  
*项目状态：生产就绪 ✅* 