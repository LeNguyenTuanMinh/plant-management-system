'use client';
// src/app/(auth)/register/page.tsx

import { useState } from 'react';
import Link from 'next/link';
import { Leaf, User, Mail, Lock, Shield } from 'lucide-react';
import { useRegister } from '@/hooks/useAuth';

const ROLES = [
  { value: 'FARMER', label: '👨‍🌾 Nông dân' },
  { value: 'BEEKEEPER', label: '🐝 Người nuôi ong' },
  { value: 'RESEARCHER', label: '🔬 Nhà nghiên cứu' },
  { value: 'STUDENT', label: '📚 Sinh viên' },
];

export default function RegisterPage() {
  const [form, setForm] = useState({
    email: '', password: '', fullName: '', role: 'FARMER',
  });
  const { mutate: register, isPending } = useRegister();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register(form);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg, #052e16 0%, #0f1117 50%, #0f1117 100%)' }}>

      <div className="glass-card w-full max-w-md p-8 animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'linear-gradient(135deg, #d97706, #f59e0b)', boxShadow: '0 0 40px rgba(245,158,11,0.4)' }}>
            <span className="text-white text-2xl">🐝</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">Tạo tài khoản</h1>
          <p className="text-gray-400 text-sm">Tham gia Plant & Bee Management System</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Họ và tên</label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="input-field pl-10" placeholder="Nguyễn Văn A" required minLength={2} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="email" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field pl-10" placeholder="email@example.com" required />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Mật khẩu</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="password" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-field pl-10" placeholder="Tối thiểu 6 ký tự" required minLength={6} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Vai trò</label>
            <div className="relative">
              <Shield size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <select value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="select-field pl-10">
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" disabled={isPending}
            className="btn-primary w-full justify-center mt-4"
            style={{ background: 'linear-gradient(135deg, #d97706, #f59e0b)', boxShadow: '0 4px 16px rgba(245,158,11,0.3)' }}>
            {isPending ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
          </button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-6">
          Đã có tài khoản?{' '}
          <Link href="/login" className="text-green-400 hover:text-green-300 font-semibold">Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}
