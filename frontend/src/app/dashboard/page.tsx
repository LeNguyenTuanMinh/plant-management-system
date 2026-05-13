'use client';
// src/app/dashboard/page.tsx - Dashboard với biểu đồ Chart.js

import { useEffect, useRef } from 'react';
import { useDashboard } from '@/hooks/useDashboard';
import {
  Leaf, FlowerIcon, Hexagon, TrendingUp,
  BarChart2, Activity, Clock,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, ArcElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, ArcElement,
  Title, Tooltip, Legend, Filler,
);

const HEALTH_COLORS: Record<string, string> = {
  EXCELLENT: '#22c55e',
  GOOD: '#84cc16',
  FAIR: '#f59e0b',
  POOR: '#f97316',
  CRITICAL: '#ef4444',
};

function StatCard({ icon: Icon, label, value, color, unit = '' }: any) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ background: `${color}20` }}>
          <Icon size={22} style={{ color }} />
        </div>
        <span className="text-xs font-medium px-2 py-1 rounded-full"
          style={{ background: `${color}15`, color }}>
          Live
        </span>
      </div>
      <p className="text-3xl font-bold text-white mb-1">
        {typeof value === 'number' ? value.toLocaleString('vi-VN') : value}
        {unit && <span className="text-base font-normal text-gray-400 ml-1">{unit}</span>}
      </p>
      <p className="text-sm text-gray-400">{label}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { data: stats, isLoading } = useDashboard();

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-36" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="skeleton h-72 rounded-2xl" />
          <div className="skeleton h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  const overview = stats?.overview;
  const monthlyYield = stats?.monthlyYield || [];
  const topPollens = stats?.topPollens || [];
  const healthStats = stats?.healthStats || [];

  // Chart data - Sản lượng theo tháng
  const yieldChartData = {
    labels: monthlyYield.map((m: any) => m.month),
    datasets: [{
      label: 'Sản lượng (g)',
      data: monthlyYield.map((m: any) => Number(m.totalYield)),
      fill: true,
      borderColor: '#22c55e',
      backgroundColor: 'rgba(34,197,94,0.08)',
      tension: 0.4,
      pointBackgroundColor: '#22c55e',
      pointRadius: 4,
    }],
  };

  // Chart data - Phấn hoa phổ biến
  const pollenChartData = {
    labels: topPollens.map((p: any) => p.plantName),
    datasets: [{
      data: topPollens.map((p: any) => p.totalYield),
      backgroundColor: ['#22c55e', '#84cc16', '#f59e0b', '#f97316', '#8b5cf6'],
      borderWidth: 0,
    }],
  };

  // Chart data - Sức khỏe đàn ong
  const healthChartData = {
    labels: healthStats.map((h: any) => h.healthStatus),
    datasets: [{
      data: healthStats.map((h: any) => h._count.id),
      backgroundColor: healthStats.map((h: any) => HEALTH_COLORS[h.healthStatus] || '#94a3b8'),
      borderWidth: 0,
    }],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: { color: '#94a3b8', font: { family: 'Inter' } },
      },
    },
    scales: {
      x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
      y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
    },
  };

  return (
    <div className="p-8 animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Tổng quan hệ thống Plant & Bee Management</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400 glass-card px-4 py-2">
          <Clock size={14} />
          {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard icon={Leaf} label="Tổng số cây" value={overview?.totalPlants ?? 0} color="#22c55e" />
        <StatCard icon={FlowerIcon} label="Loại phấn hoa" value={overview?.totalPollens ?? 0} color="#a855f7" />
        <StatCard icon={Hexagon} label="Đàn ong" value={overview?.totalBeeColonies ?? 0} color="#f59e0b" />
        <StatCard icon={BarChart2} label="Lần thu hoạch" value={overview?.totalCollections ?? 0} color="#3b82f6" />
        <StatCard icon={TrendingUp} label="Tổng sản lượng" value={Math.round(overview?.totalYieldGrams ?? 0)} unit="g" color="#ec4899" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Yield Chart */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity size={18} className="text-green-400" />
            <h3 className="font-semibold text-white">Sản lượng phấn hoa theo tháng</h3>
          </div>
          {monthlyYield.length > 0 ? (
            <Line data={yieldChartData} options={chartOptions as any} />
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-500 text-sm">
              Chưa có dữ liệu thu hoạch
            </div>
          )}
        </div>

        {/* Top Pollens */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <FlowerIcon size={18} className="text-purple-400" />
            <h3 className="font-semibold text-white">Top phấn hoa theo sản lượng</h3>
          </div>
          {topPollens.length > 0 ? (
            <Doughnut data={pollenChartData} options={{ ...chartOptions, scales: undefined } as any} />
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-500 text-sm">
              Chưa có dữ liệu
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Stats */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Hexagon size={18} className="text-amber-400" />
            <h3 className="font-semibold text-white">Sức khỏe đàn ong</h3>
          </div>
          {healthStats.length > 0 ? (
            <Doughnut data={healthChartData} options={{ ...chartOptions, scales: undefined } as any} />
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-500 text-sm">
              Chưa có dữ liệu
            </div>
          )}
        </div>

        {/* Recent Collections */}
        <div className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={18} className="text-blue-400" />
            <h3 className="font-semibold text-white">Thu hoạch gần đây</h3>
          </div>
          <div className="space-y-3">
            {stats?.recentCollections?.map((col: any) => (
              <div key={col.id} className="flex items-center justify-between py-2"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div>
                  <p className="text-sm font-medium text-white">
                    {col.pollen?.plant?.commonName || 'N/A'}
                  </p>
                  <p className="text-xs text-gray-400">
                    Đàn {col.beeColony?.colonyCode} •{' '}
                    {new Date(col.collectedDate).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                <span className="badge-green">{col.yieldGrams}g</span>
              </div>
            ))}
            {!stats?.recentCollections?.length && (
              <p className="text-gray-500 text-sm text-center py-8">Chưa có dữ liệu thu hoạch</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
