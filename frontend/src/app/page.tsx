'use client';
// src/app/page.tsx - Landing page redirect

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/dashboard');
    } else {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen flex items-center justify-center"
      style={{ background: '#0f1117' }}>
      <div className="flex items-center gap-3 text-white">
        <div className="w-6 h-6 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin" />
        <span className="text-gray-400">Đang tải...</span>
      </div>
    </div>
  );
}
