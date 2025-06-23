<template>
  <div class="option-guide">
    <!-- 左侧固定目录 -->
    <div class="guide-sidebar">
      <div class="sidebar-content">
        <h3 class="sidebar-title">目录导航</h3>
        <div class="nav-menu">
          <!-- 第一章 -->
          <div
            class="nav-item main-nav"
            :class="{ active: activeSection === 'basics' }"
            @click="scrollToSection('basics')"
          >
            1. ETF期权基础知识
          </div>
          <div class="sub-nav">
            <div class="nav-item sub-nav-item" @click="scrollToSection('what-is-etf-option')">
              什么是ETF期权
            </div>
            <div class="nav-item sub-nav-item" @click="scrollToSection('account-requirements')">
              开户条件
            </div>
            <div class="nav-item sub-nav-item" @click="scrollToSection('tradable-options')">
              可交易品种
            </div>
            <div class="nav-item sub-nav-item" @click="scrollToSection('trading-time')">
              交易时间与费用
            </div>
          </div>

          <!-- 第二章 -->
          <div
            class="nav-item main-nav"
            :class="{ active: activeSection === 'pricing' }"
            @click="scrollToSection('pricing')"
          >
            2. 期权定价模型与希腊字母
          </div>
          <div class="sub-nav">
            <div class="nav-item sub-nav-item" @click="scrollToSection('black-scholes')">
              Black-Scholes模型
            </div>
            <div class="nav-item sub-nav-item" @click="scrollToSection('binomial-tree')">
              二叉树定价模型
            </div>
            <div class="nav-item sub-nav-item" @click="scrollToSection('volatility-convergence')">
              波动率趋同假设
            </div>
          </div>

          <!-- 第三章 -->
          <div
            class="nav-item main-nav"
            :class="{ active: activeSection === 'strategies' }"
            @click="scrollToSection('strategies')"
          >
            3. 期权组合策略
          </div>
          <div class="sub-nav">
            <div class="nav-item sub-nav-item" @click="scrollToSection('bull-spread')">
              牛市价差
            </div>
            <div class="nav-item sub-nav-item" @click="scrollToSection('bear-spread')">
              熊市价差
            </div>
            <div class="nav-item sub-nav-item" @click="scrollToSection('butterfly')">
              蝶式组合
            </div>
            <div class="nav-item sub-nav-item" @click="scrollToSection('iron-condor')">
              铁鹰组合
            </div>
            <div class="nav-item sub-nav-item" @click="scrollToSection('straddle')">
              跨式组合
            </div>
            <div class="nav-item sub-nav-item" @click="scrollToSection('volatility-strategies')">
              波动率策略
            </div>
            <div class="nav-item sub-nav-item" @click="scrollToSection('arbitrage-strategies')">
              基础套利策略
            </div>
          </div>

          <!-- 第四章 -->
          <div
            class="nav-item main-nav"
            :class="{ active: activeSection === 'risk' }"
            @click="scrollToSection('risk')"
          >
            4. 期权风险管理
          </div>
          <div class="sub-nav">
            <div class="nav-item sub-nav-item" @click="scrollToSection('volatility-risk-management')">
              波动率风险管理
            </div>
            <div class="nav-item sub-nav-item" @click="scrollToSection('sideways-market-strategy')">
              横盘市场应对策略
            </div>
            <div class="nav-item sub-nav-item" @click="scrollToSection('risk-control-points')">
              风险控制要点
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧主要内容 -->
    <div class="guide-content">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">ETF期权交易知识指南</h1>
        <p class="page-subtitle">全面了解ETF期权的交易规则、策略与风险管理</p>
        <p class="page-info">最后更新：2024年12月 | 数据来源：上海证券交易所、深圳证券交易所</p>
      </div>

      <!-- 第一章：ETF期权基础知识 -->
      <section id="basics" class="content-section">
        <h2 class="section-title">1. ETF期权基础知识</h2>

        <!-- 什么是ETF期权 -->
        <div id="what-is-etf-option" class="subsection">
          <h3 class="subsection-title">什么是ETF期权</h3>
          <p class="content-text">
            ETF期权是以交易型开放式指数基金（ETF）为标的物的期权合约。期权是一种金融衍生品，赋予持有者在特定时间内以特定价格买入或卖出标的资产的权利，但不是义务。
          </p>
          
          <h4 class="content-subtitle">期权基本要素：</h4>
          <ul class="content-list">
            <li><strong>标的资产</strong>：ETF基金份额</li>
            <li><strong>行权价格</strong>：期权合约规定的买卖价格</li>
            <li><strong>到期时间</strong>：期权合约的有效期限</li>
            <li><strong>权利金</strong>：购买期权需要支付的费用</li>
            <li><strong>合约单位</strong>：每张期权合约对应的ETF份额数量</li>
          </ul>

          <h4 class="content-subtitle">期权类型：</h4>
          <ul class="content-list">
            <li><strong>认购期权（Call Option）</strong>：赋予持有者买入标的资产的权利</li>
            <li><strong>认沽期权（Put Option）</strong>：赋予持有者卖出标的资产的权利</li>
          </ul>

          <!-- 基础期权损益图 -->
          <div class="charts-container">
            <div class="chart-row">
              <ProfitLossChart
                title="买入认购期权"
                :strike-price="3.0"
                :premium="0.1"
                option-type="call"
                position="long"
              />
              <ProfitLossChart
                title="买入认沽期权"
                :strike-price="3.0"
                :premium="0.1"
                option-type="put"
                position="long"
              />
            </div>
            <div class="chart-row">
              <ProfitLossChart
                title="卖出认购期权"
                :strike-price="3.0"
                :premium="0.1"
                option-type="call"
                position="short"
              />
              <ProfitLossChart
                title="卖出认沽期权"
                :strike-price="3.0"
                :premium="0.1"
                option-type="put"
                position="short"
              />
            </div>
          </div>
        </div>

        <!-- 开户条件 -->
        <div id="account-requirements" class="subsection">
          <h3 class="subsection-title">开户条件</h3>
          <p class="content-text">
            投资者参与ETF期权交易需要满足以下条件：
          </p>

          <el-table :data="accountRequirements" class="content-table">
            <el-table-column prop="item" label="项目" width="150" />
            <el-table-column prop="requirement" label="要求" />
          </el-table>

          <el-alert
            title="风险提示"
            type="warning"
            description="期权交易具有较高风险，投资者应充分了解期权知识，具备相应的风险承受能力。"
            show-icon
            :closable="false"
            class="mt-20"
          />
        </div>

        <!-- 可交易品种 -->
        <div id="tradable-options" class="subsection">
          <h3 class="subsection-title">可交易品种</h3>
          <p class="content-text">
            目前国内市场可交易的ETF期权品种包括：
          </p>

          <el-table :data="etfOptions" class="content-table">
            <el-table-column prop="name" label="期权名称" width="150" />
            <el-table-column prop="code" label="标的代码" width="100" />
            <el-table-column prop="exchange" label="交易所" width="100" />
            <el-table-column prop="underlying" label="标的ETF" />
          </el-table>
        </div>

        <!-- 交易时间与费用 -->
        <div id="trading-time" class="subsection">
          <h3 class="subsection-title">交易时间与费用</h3>
          
          <h4 class="content-subtitle">交易时间：</h4>
          <ul class="content-list">
            <li><strong>交易日</strong>：周一至周五（法定节假日除外）</li>
            <li><strong>上午时段</strong>：9:30-11:30</li>
            <li><strong>下午时段</strong>：13:00-15:00</li>
            <li><strong>集合竞价</strong>：9:15-9:25（开盘）、14:57-15:00（收盘）</li>
          </ul>

          <h4 class="content-subtitle">交易费用：</h4>
          <el-table :data="tradingFees" class="content-table">
            <el-table-column prop="feeType" label="费用类型" width="150" />
            <el-table-column prop="amount" label="费用标准" width="120" />
            <el-table-column prop="description" label="说明" />
          </el-table>
        </div>
      </section>

      <!-- 第二章：期权定价模型与希腊字母 -->
      <section id="pricing" class="content-section">
        <h2 class="section-title">2. 期权定价模型与希腊字母</h2>

        <!-- Black-Scholes模型 -->
        <div id="black-scholes" class="subsection">
          <h3 class="subsection-title">Black-Scholes模型</h3>
          <p class="content-text">
            Black-Scholes模型是期权定价的经典模型，适用于欧式期权的理论定价。该模型基于以下假设：
          </p>
          <ul class="content-list">
            <li>标的资产价格遵循几何布朗运动</li>
            <li>无风险利率和波动率为常数</li>
            <li>标的资产不支付股息</li>
            <li>市场无摩擦（无交易费用）</li>
            <li>可以连续交易</li>
          </ul>

          <h4 class="content-subtitle">希腊字母：</h4>
          <ul class="content-list">
            <li><strong>Delta (Δ)</strong>：期权价格对标的资产价格的敏感性</li>
            <li><strong>Gamma (Γ)</strong>：Delta对标的资产价格变动的敏感性</li>
            <li><strong>Theta (Θ)</strong>：期权价格对时间衰减的敏感性</li>
            <li><strong>Vega (ν)</strong>：期权价格对波动率变动的敏感性</li>
            <li><strong>Rho (ρ)</strong>：期权价格对无风险利率变动的敏感性</li>
          </ul>
        </div>

        <!-- 二叉树定价模型 -->
        <div id="binomial-tree" class="subsection">
          <h3 class="subsection-title">二叉树定价模型</h3>
          <p class="content-text">
            二叉树模型是一种离散时间的期权定价方法，通过构建价格树来计算期权的理论价值。该模型的优势在于：
          </p>
          <ul class="content-list">
            <li>可以处理美式期权的早期行权特征</li>
            <li>容易理解和实现</li>
            <li>可以处理复杂的边界条件</li>
            <li>适用于支付股息的标的资产</li>
          </ul>
        </div>

        <!-- 波动率趋同假设 -->
        <div id="volatility-convergence" class="subsection">
          <h3 class="subsection-title">波动率趋同假设</h3>
          <p class="content-text">
            在期权定价中，隐含波动率是一个关键参数。波动率趋同假设认为：
          </p>
          <ul class="content-list">
            <li>不同行权价的期权隐含波动率会趋向一致</li>
            <li>市场套利机制会消除波动率差异</li>
            <li>实际市场中存在"波动率微笑"现象</li>
            <li>需要动态调整波动率参数</li>
          </ul>
        </div>
      </section>

      <!-- 第三章：期权组合策略 -->
      <section id="strategies" class="content-section">
        <h2 class="section-title">3. 期权组合策略</h2>

        <!-- 牛市价差 -->
        <div id="bull-spread" class="subsection">
          <h3 class="subsection-title">牛市价差策略</h3>
          <p class="content-text">
            牛市价差策略适用于预期标的资产价格温和上涨的市场环境。该策略通过同时买入和卖出不同行权价的期权来构建。
          </p>
          
          <h4 class="content-subtitle">认购牛市价差：</h4>
          <ul class="content-list">
            <li>买入低行权价认购期权</li>
            <li>卖出高行权价认购期权</li>
            <li>净支付权利金</li>
            <li>最大盈利有限，最大亏损有限</li>
          </ul>

          <div class="charts-container">
            <ProfitLossChart
              title="认购牛市价差"
              strategy-type="bull-spread"
              :strike-prices="[2.8, 3.2]"
              :premiums="[0.15, 0.05]"
            />
          </div>
        </div>

        <!-- 熊市价差 -->
        <div id="bear-spread" class="subsection">
          <h3 class="subsection-title">熊市价差策略</h3>
          <p class="content-text">
            熊市价差策略适用于预期标的资产价格温和下跌的市场环境。
          </p>
          
          <h4 class="content-subtitle">认沽熊市价差：</h4>
          <ul class="content-list">
            <li>买入高行权价认沽期权</li>
            <li>卖出低行权价认沽期权</li>
            <li>净支付权利金</li>
            <li>最大盈利有限，最大亏损有限</li>
          </ul>

          <div class="charts-container">
            <ProfitLossChart
              title="认沽熊市价差"
              strategy-type="bear-spread"
              :strike-prices="[2.8, 3.2]"
              :premiums="[0.05, 0.15]"
            />
          </div>
        </div>

        <!-- 蝶式组合 -->
        <div id="butterfly" class="subsection">
          <h3 class="subsection-title">蝶式组合策略</h3>
          <p class="content-text">
            蝶式组合策略适用于预期标的资产价格在到期时接近中间行权价的情况。该策略具有有限的盈利和亏损。
          </p>
          
          <h4 class="content-subtitle">认购蝶式组合：</h4>
          <ul class="content-list">
            <li>买入1张低行权价认购期权</li>
            <li>卖出2张中间行权价认购期权</li>
            <li>买入1张高行权价认购期权</li>
            <li>净支付权利金</li>
          </ul>

          <div class="charts-container">
            <ProfitLossChart
              title="认购蝶式组合"
              strategy-type="butterfly"
              :strike-prices="[2.7, 3.0, 3.3]"
              :premiums="[0.25, 0.1, 0.02]"
            />
          </div>
        </div>

        <!-- 铁鹰组合 -->
        <div id="iron-condor" class="subsection">
          <h3 class="subsection-title">铁鹰组合策略</h3>
          <p class="content-text">
            铁鹰组合策略是一种中性策略，适用于预期标的资产价格在一定区间内波动的市场环境。
          </p>
          
          <h4 class="content-subtitle">铁鹰组合构成：</h4>
          <ul class="content-list">
            <li>卖出低行权价认沽期权</li>
            <li>买入更低行权价认沽期权</li>
            <li>卖出高行权价认购期权</li>
            <li>买入更高行权价认购期权</li>
          </ul>

          <div class="charts-container">
            <ProfitLossChart
              title="铁鹰组合策略"
              strategy-type="iron-condor"
              :strike-prices="[2.7, 2.9, 3.1, 3.3]"
              :premiums="[0.02, 0.08, 0.08, 0.02]"
            />
          </div>
        </div>

        <!-- 跨式组合 -->
        <div id="straddle" class="subsection">
          <h3 class="subsection-title">跨式组合策略</h3>
          <p class="content-text">
            跨式组合策略适用于预期标的资产价格将出现大幅波动，但方向不确定的市场环境。
          </p>
          
          <h4 class="content-subtitle">长跨式组合：</h4>
          <ul class="content-list">
            <li>买入认购期权</li>
            <li>买入相同行权价和到期时间的认沽期权</li>
            <li>净支付权利金</li>
            <li>盈利来自于标的资产价格的大幅波动</li>
          </ul>

          <div class="charts-container">
            <ProfitLossChart
              title="长跨式组合"
              strategy-type="straddle"
              :strike-prices="[3.0]"
              :premiums="[0.1, 0.1]"
            />
          </div>
        </div>

        <!-- 波动率策略 -->
        <div id="volatility-strategies" class="subsection">
          <h3 class="subsection-title">波动率策略</h3>
          <p class="content-text">
            波动率策略主要利用隐含波动率与历史波动率、预期波动率之间的差异来获利。
          </p>
          
          <h4 class="content-subtitle">常见波动率策略：</h4>
          <ul class="content-list">
            <li><strong>买入波动率</strong>：当隐含波动率低估时，买入期权</li>
            <li><strong>卖出波动率</strong>：当隐含波动率高估时，卖出期权</li>
            <li><strong>Delta中性策略</strong>：通过动态对冲保持Delta中性</li>
            <li><strong>Gamma交易</strong>：利用Gamma进行短期交易</li>
          </ul>
        </div>

        <!-- 基础套利策略 -->
        <div id="arbitrage-strategies" class="subsection">
          <h3 class="subsection-title">基础套利策略</h3>
          <p class="content-text">
            套利策略通过利用市场中的价格差异来获得无风险收益。
          </p>
          
          <h4 class="content-subtitle">主要套利机会：</h4>
          <ul class="content-list">
            <li><strong>平价套利</strong>：利用认购认沽平价关系</li>
            <li><strong>转换套利</strong>：合成标的资产进行套利</li>
            <li><strong>反向转换套利</strong>：反向操作获得套利收益</li>
            <li><strong>盒式套利</strong>：利用不同行权价组合套利</li>
          </ul>
        </div>
      </section>

      <!-- 第四章：期权风险管理 -->
      <section id="risk" class="content-section">
        <h2 class="section-title">4. 期权风险管理</h2>

        <!-- 波动率风险管理 -->
        <div id="volatility-risk-management" class="subsection">
          <h3 class="subsection-title">波动率风险管理</h3>
          <p class="content-text">
            波动率是期权价格的核心影响因素，有效管理波动率风险至关重要。
          </p>
          
          <h4 class="content-subtitle">风险管理要点：</h4>
          <ul class="content-list">
            <li>密切关注隐含波动率的变化</li>
            <li>使用Vega来衡量波动率风险敞口</li>
            <li>通过组合策略对冲波动率风险</li>
            <li>定期调整仓位以控制风险</li>
          </ul>
        </div>

        <!-- 横盘市场应对策略 -->
        <div id="sideways-market-strategy" class="subsection">
          <h3 class="subsection-title">横盘市场应对策略</h3>
          <p class="content-text">
            在横盘整理的市场环境中，需要采用特定的策略来应对时间价值衰减。
          </p>
          
          <h4 class="content-subtitle">适用策略：</h4>
          <ul class="content-list">
            <li><strong>卖出跨式组合</strong>：收取时间价值</li>
            <li><strong>铁鹰组合</strong>：在区间内获利</li>
            <li><strong>日历价差</strong>：利用时间价值差异</li>
            <li><strong>比例价差</strong>：降低成本的同时获利</li>
          </ul>
        </div>

        <!-- 风险控制要点 -->
        <div id="risk-control-points" class="subsection">
          <h3 class="subsection-title">风险控制要点</h3>
          <p class="content-text">
            期权交易的风险控制是成功投资的关键，需要建立完善的风险管理体系。
          </p>
          
          <h4 class="content-subtitle">核心风险控制措施：</h4>
          <ul class="content-list">
            <li><strong>仓位管理</strong>：合理控制单一品种和总体仓位</li>
            <li><strong>止损设置</strong>：设定明确的止损点位</li>
            <li><strong>希腊字母监控</strong>：实时监控各项风险指标</li>
            <li><strong>流动性管理</strong>：确保足够的资金流动性</li>
            <li><strong>压力测试</strong>：定期进行极端情况下的风险评估</li>
          </ul>

          <el-alert
            title="重要提醒"
            type="error"
            description="期权交易风险较大，投资者应根据自身风险承受能力谨慎投资，切勿盲目跟风或过度投机。"
            show-icon
            :closable="false"
            class="mt-20"
          />
        </div>
      </section>

      <!-- 股票与期权对比 -->
      <section class="content-section">
        <h2 class="section-title">股票与期权投资对比</h2>
        <el-table :data="comparisonData" class="content-table">
          <el-table-column prop="aspect" label="对比方面" width="120" />
          <el-table-column prop="stock" label="股票投资" />
          <el-table-column prop="option" label="期权投资" />
        </el-table>
      </section>
    </div>

    <!-- 返回顶部按钮 -->
    <el-backtop :right="50" :bottom="50" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import ProfitLossChart from '@/components/charts/ProfitLossChart.vue'

// 当前激活的章节
const activeSection = ref('')

// 滚动到指定章节
const scrollToSection = (sectionId: string) => {
  const element = document.getElementById(sectionId)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' })
    activeSection.value = sectionId
  }
}

// 监听滚动事件，更新当前激活章节
const handleScroll = () => {
  const sections = ['basics', 'pricing', 'strategies', 'risk']
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop

  for (const sectionId of sections) {
    const element = document.getElementById(sectionId)
    if (element) {
      const offsetTop = element.offsetTop - 100
      const offsetBottom = offsetTop + element.offsetHeight
      
      if (scrollTop >= offsetTop && scrollTop < offsetBottom) {
        activeSection.value = sectionId
        break
      }
    }
  }
}

// 生命周期钩子
onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  handleScroll() // 初始化当前章节
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

// 数据定义
const etfOptions = [
  { name: '50ETF期权', code: '510050', exchange: '上交所', underlying: '上证50ETF' },
  { name: '300ETF期权', code: '510300', exchange: '上交所', underlying: '沪深300ETF' },
  { name: '500ETF期权', code: '510500', exchange: '上交所', underlying: '中证500ETF' },
  { name: '科创50ETF期权', code: '588000', exchange: '上交所', underlying: '科创50ETF' },
  { name: '创业板ETF期权', code: '159915', exchange: '深交所', underlying: '创业板ETF' },
  { name: '中证500ETF期权', code: '159922', exchange: '深交所', underlying: '中证500ETF' },
  { name: '深100ETF期权', code: '159901', exchange: '深交所', underlying: '深100ETF' },
]

const accountRequirements = [
  { item: '资产要求', requirement: '申请开户前20个交易日日均托管资产≥50万元' },
  { item: '投资经验', requirement: '具备融资融券业务参与资格或金融期货交易经历' },
  { item: '风险承受能力', requirement: '风险承受能力等级为C4（积极型）及以上' },
  { item: '知识测试', requirement: '通过期权基础知识测试，成绩不低于90分' },
  { item: '模拟交易', requirement: '具有累计10个交易日、20笔以上的期权模拟交易经历' },
  { item: '诚信记录', requirement: '无严重不良诚信记录和法律法规禁止情形' },
]

const tradingFees = [
  { feeType: '开仓手续费', amount: '1.7元/张', description: '买入开仓或卖出开仓' },
  { feeType: '平仓手续费', amount: '1.7元/张', description: '买入平仓或卖出平仓' },
  { feeType: '行权手续费', amount: '1.7元/张', description: '期权到期行权' },
  { feeType: '履约手续费', amount: '0.6元/千股', description: '义务方履约交割' },
]

const comparisonData = [
  { aspect: '投资门槛', stock: '无特殊要求', option: '需要50万资产及相关经验' },
  { aspect: '收益特点', stock: '价格涨跌获得收益', option: '时间价值+内在价值收益' },
  { aspect: '风险程度', stock: '价格波动风险', option: '权利金损失+时间价值风险' },
  { aspect: '投资策略', stock: '买入持有为主', option: '多种组合策略灵活运用' },
  { aspect: '杠杆效应', stock: '无杠杆', option: '具有杠杆放大效应' },
  { aspect: '时间因素', stock: '无时间限制', option: '有到期时间限制' },
]
</script>

<style lang="scss" scoped>
.option-guide {
  display: flex;
  min-height: calc(100vh - 60px);
  
  // 左侧边栏
  .guide-sidebar {
    position: fixed;
    top: 60px;
    left: 0;
    width: 280px;
    height: calc(100vh - 60px);
    background-color: #fafafa;
    border-right: 1px solid #e4e7ed;
    overflow-y: auto;
    z-index: 100;
    
    .sidebar-content {
      padding: 24px;
    }
    
    .sidebar-title {
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 20px;
      color: #303133;
    }
    
    .nav-menu {
      .nav-item {
        padding: 8px 12px;
        cursor: pointer;
        border-radius: 4px;
        transition: all 0.3s;
        
        &:hover {
          background-color: rgba(64, 158, 255, 0.1);
          color: #409eff;
        }
        
        &.active {
          background-color: rgba(64, 158, 255, 0.1);
          color: #409eff;
          font-weight: 600;
        }
      }
      
      .main-nav {
        font-size: 15px;
        font-weight: 600;
        margin-top: 8px;
        margin-bottom: 4px;
      }
      
      .sub-nav {
        margin-left: 16px;
        margin-bottom: 8px;
        
        .sub-nav-item {
          font-size: 13px;
          color: #606266;
          padding: 4px 8px;
        }
      }
    }
  }
  
  // 右侧内容区
  .guide-content {
    flex: 1;
    margin-left: 280px;
    padding: 32px 64px;
    background-color: white;
    
    // 页面标题
    .page-header {
      text-align: center;
      margin-bottom: 40px;
      
      .page-title {
        font-size: 32px;
        font-weight: 700;
        color: #303133;
        margin-bottom: 16px;
      }
      
      .page-subtitle {
        font-size: 18px;
        color: #606266;
        margin-bottom: 8px;
      }
      
      .page-info {
        font-size: 14px;
        color: #909399;
      }
    }
    
    // 内容章节
    .content-section {
      margin-bottom: 48px;
      
      .section-title {
        font-size: 24px;
        font-weight: 600;
        color: #409eff;
        margin-bottom: 24px;
        padding-bottom: 8px;
        border-bottom: 2px solid #409eff;
      }
      
      .subsection {
        margin-bottom: 32px;
        
        .subsection-title {
          font-size: 20px;
          font-weight: 600;
          color: #303133;
          margin-bottom: 16px;
        }
        
        .content-subtitle {
          font-size: 16px;
          font-weight: 600;
          color: #409eff;
          margin: 20px 0 12px;
        }
        
        .content-text {
          font-size: 14px;
          line-height: 1.6;
          color: #606266;
          margin-bottom: 16px;
        }
        
        .content-list {
          padding-left: 20px;
          margin-bottom: 16px;
          
          li {
            font-size: 14px;
            line-height: 1.6;
            color: #606266;
            margin-bottom: 8px;
          }
        }
      }
    }
    
    // 表格样式
    .content-table {
      margin: 20px 0;
      width: 100%;
    }
    
    // 图表容器
    .charts-container {
      margin: 24px 0;
      
      .chart-row {
        display: flex;
        justify-content: space-around;
        margin-bottom: 20px;
        gap: 20px;
      }
    }
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .option-guide {
    .guide-sidebar {
      width: 240px;
    }
    
    .guide-content {
      margin-left: 240px;
      padding: 24px 32px;
    }
  }
}

@media (max-width: 768px) {
  .option-guide {
    flex-direction: column;
    
    .guide-sidebar {
      position: relative;
      width: 100%;
      height: auto;
      top: 0;
    }
    
    .guide-content {
      margin-left: 0;
      padding: 20px;
      
      .charts-container {
        .chart-row {
          flex-direction: column;
          align-items: center;
        }
      }
    }
  }
}
</style> 