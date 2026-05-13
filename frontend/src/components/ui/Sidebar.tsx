'use client';
// src/components/ui/Sidebar.tsx - Navigation sidebar

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Leaf, FlowerIcon, Bug, BarChart3,
  MessageSquare, FileText, LogOut, Menu, X, ChevronRight,
  Hexagon,
} from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { useLogout } from '@/hooks/useAuth';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/plants', label: 'Cây Trồng', icon: Leaf },
  { href: '/pollens', label: 'Phấn Hoa', icon: FlowerIcon },
  { href: '/bees', label: 'Đàn Ong', icon: Hexagon },
  { href: '/collections', label: 'Thu Hoạch', icon: BarChart3 },
  { href: '/questions', label: 'Hỏi & Đáp', icon: MessageSquare },
  { href: '/ai-analyzer', label: 'AI Phân Tích', icon: FileText },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user } = useAuthStore();
  const logout = useLogout();

  return (
    <aside
      className="flex flex-col h-full transition-all duration-300"
      style={{
        width: collapsed ? '72px' : '260px',
        background: 'rgba(15, 17, 23, 0.95)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)', boxShadow: '0 0 20px rgba(34,197,94,0.3)' }}>
          <span className="text-white text-xl">🌿</span>
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="font-bold text-white text-sm leading-tight">Plant & Bee</p>
            <p className="text-xs text-gray-400">Management System</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-gray-400 hover:text-white transition-colors"
        >
          {collapsed ? <ChevronRight size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative"
              style={{
                background: isActive ? 'rgba(34,197,94,0.15)' : 'transparent',
                color: isActive ? '#22c55e' : '#94a3b8',
                borderLeft: isActive ? '2px solid #22c55e' : '2px solid transparent',
              }}
            >
              <Icon size={20} className="flex-shrink-0" />
              {!collapsed && (
                <span className="text-sm font-medium">{label}</span>
              )}
              {/* Tooltip for collapsed state */}
              {collapsed && (
                <div className="absolute left-16 bg-gray-800 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
                  {label}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Profile + Logout */}
      <div className="px-2 pb-4 space-y-2 border-t pt-4" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        {/* User info */}
        {!collapsed && user && (
          <div className="px-3 py-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
            <p className="text-sm font-semibold text-white truncate">{user.fullName}</p>
            <p className="text-xs text-gray-400">{user.role}</p>
          </div>
        )}

        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut size={20} className="flex-shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Đăng xuất</span>}
        </button>
      </div>
    </aside>
  );
}
