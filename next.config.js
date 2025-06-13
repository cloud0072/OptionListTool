/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    // 添加别名
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': require('path').resolve(__dirname, './src'),
    };

    return config;
  },
  // 禁用静态生成，使用服务端渲染
  output: 'standalone',
  // 禁用静态优化
  experimental: {
    esmExternals: false
  }
};

module.exports = nextConfig; 