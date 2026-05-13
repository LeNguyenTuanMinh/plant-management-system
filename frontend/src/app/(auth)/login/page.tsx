'use client';
// src/app/(auth)/login/page.tsx - Trang đăng nhập

import { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Leaf, Lock, Mail } from 'lucide-react';
import { useLogin } from '@/hooks/useAuth';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const { mutate: login, isPending } = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(form);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #052e16 0%, #0f1117 50%, #0f1117 100%)' }}>

      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #22c55e, transparent)' }} />
        <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #f59e0b, transparent)' }} />
        {/* Floating particles */}
        {['🌿', '🐝', '🌸', '🍀'].map((emoji, i) => (
          <div key={i} className="absolute text-3xl opacity-10 animate-bounce"
            style={{
              top: `${[20, 70, 40, 80][i]}%`,
              left: `${[15, 80, 60, 30][i]}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${3 + i}s`,
            }}>
            {emoji}
          </div>
        ))}
      </div>

      {/* Login Card */}
      <div className="glass-card w-full max-w-md p-8 animate-slide-up">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{
              background: 'linear-gradient(135deg, #16a34a, #22c55e)',
              boxShadow: '0 0 40px rgba(34, 197, 94, 0.4)',
            }}>
            <Leaf className="text-white" size={28} />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">Chào mừng trở lại!</h1>
          <p className="text-gray-400 text-sm">Plant & Bee Management System</p>
        </div>

        {/* Quick Login Hints */}
        <div className="mb-6 p-3 rounded-xl text-xs text-gray-400"
          style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.15)' }}>
          <p className="font-semibold text-green-400 mb-1">🎯 Demo accounts:</p>
          <p>admin@plantbee.com / password123</p>
          <p>farmer@plantbee.com / password123</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                id="email-input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field pl-10"
                placeholder="admin@plantbee.com"
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Mật khẩu</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                id="password-input"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-field pl-10 pr-10"
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            id="login-button"
            type="submit"
            disabled={isPending}
            className="btn-primary w-full justify-center mt-6"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Đang đăng nhập...
              </span>
            ) : (
              'Đăng nhập'
            )}
          </button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-6">
          Chưa có tài khoản?{' '}
          <Link href="/register" className="text-green-400 hover:text-green-300 font-semibold transition-colors">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
