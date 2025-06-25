<template>
  <div id="app">
    <el-container>
      <!-- 顶部导航栏 -->
      <el-header height="60px">
        <div class="header-container">
          <div class="logo">
            <h2>期权分析系统</h2>
          </div>
          <el-menu
            class="header-menu"
            :default-active="$route.path"
            mode="horizontal"
            router
          >
            <el-menu-item index="/guide">
              <el-icon>
                <Document/>
              </el-icon>
              期权指南
            </el-menu-item>
            <el-menu-item index="/list">
              <el-icon>
                <List/>
              </el-icon>
              期权列表
            </el-menu-item>
            <el-menu-item index="/combination">
              <el-icon>
                <DataAnalysis/>
              </el-icon>
              期权组合
            </el-menu-item>
            <el-menu-item index="/volatility">
              <el-icon>
                <TrendCharts/>
              </el-icon>
              波动率分析
            </el-menu-item>
          </el-menu>
        </div>
      </el-header>

      <!-- 主要内容区 -->
      <el-main>
        <router-view/>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import {Document, List, DataAnalysis, TrendCharts} from '@element-plus/icons-vue'
</script>

<style lang="scss">
#app {
  min-height: 100vh;

  .el-container {
    min-height: 100vh;
  }

  .el-header {
    background-color: #fff;
    border-bottom: 1px solid #e4e7ed;
    padding: 0;

    .header-container {
      display: flex;
      align-items: center;
      height: 100%;
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 20px;

      .logo {
        margin-right: 40px;

        h2 {
          margin: 0;
          color: #409eff;
          font-weight: 600;
        }
      }

      .header-menu {
        flex: 1;
        border-bottom: none;

        .el-menu-item {
          height: 60px;
          line-height: 60px;

          .el-icon {
            margin-right: 8px;
          }
        }
      }
    }
  }

  .el-main {
    padding: 20px;
    background-color: #f5f7fa;
  }
}
</style>