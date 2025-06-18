'use client';

import OptionListPage from '@/components/OptionListPage';

// 禁用静态生成，解决SSR问题
export const dynamic = 'force-dynamic';

export default function ListPage() {
  return <OptionListPage />;
} 