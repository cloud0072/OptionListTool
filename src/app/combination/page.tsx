'use client';

import OptionCombinationPage from '@/components/OptionCombinationPage';

// 禁用静态生成，解决SSR问题
export const dynamic = 'force-dynamic';

export default function CombinationPage() {
  return <OptionCombinationPage />;
} 