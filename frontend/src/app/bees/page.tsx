'use client';
// src/app/bees/page.tsx - Bản đồ đàn ong với Leaflet

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/lib/axios';
import { BeeColony } from '@/types';
import { Plus, MapPin, Hexagon, Activity } from 'lucide-react';

// Dynamic import vì Leaflet không hỗ trợ SSR
const BeeMap = dynamic(() => import('@/components/map/BeeMap'), { ssr: false });

const HEALTH_BADGE: Record<string, string> = {
  EXCELLENT: 'badge-green',
  GOOD: 'badge-green',
  FAIR: 'badge-amber',
  POOR: 'badge-red',
  CRITICAL: 'badge-red',
};

const HEALTH_LABEL: Record<string, string> = {
  EXCELLENT: '💚 Xuất sắc',
  GOOD: '🟢 Tốt',
  FAIR: '🟡 Trung bình',
  POOR: '🟠 Kém',
  CRITICAL: '🔴 Nguy hiểm',
};

export default function BeesPage() {
  const [selected, setSelected] = useState<BeeColony | null>(null);

  const { data: colonies = [], isLoading } = useQuery({
    queryKey: ['bee-colonies'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/bee-colonies');
      return data.data as BeeColony[];
    },
  });

  const mapColonies = useQuery({
    queryKey: ['bee-colonies-map'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/bee-colonies/map-data');
      return data.data as BeeColony[];
    },
  });

  return (
    <div className="p-8 h-full animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">🐝 Bản đồ Đàn Ong</h1>
          <p className="page-subtitle">{colonies.length} đàn ong đang được theo dõi</p>
        </div>
        <button className="btn-primary">
          <Plus size={18} /> Thêm đàn ong
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-220px)]">
        {/* Map */}
        <div className="lg:col-span-2 glass-card overflow-hidden">
          <BeeMap
            colonies={mapColonies.data || []}
            onSelect={setSelected}
          />
        </div>

        {/* Colony List */}
        <div className="glass-card flex flex-col overflow-hidden">
          <div className="p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-2">
              <Hexagon size={18} className="text-amber-400" />
              <h3 className="font-semibold text-white">Danh sách đàn ong</h3>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {isLoading && [...Array(4)].map((_, i) => (
              <div key={i} className="skeleton rounded-xl h-20" />
            ))}

            {!isLoading && colonies.map((colony) => (
              <div
                key={colony.id}
                onClick={() => setSelected(colony)}
                className="p-4 rounded-xl cursor-pointer transition-all duration-200"
                style={{
                  background: selected?.id === colony.id
                    ? 'rgba(245,158,11,0.12)'
                    : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${selected?.id === colony.id
                    ? 'rgba(245,158,11,0.3)'
                    : 'rgba(255,255,255,0.06)'}`,
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: 'rgba(245,158,11,0.15)' }}>
                      <span className="text-sm">🐝</span>
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">{colony.colonyCode}</p>
                      <p className="text-xs text-gray-400 truncate max-w-[140px]">{colony.beeSpecies}</p>
                    </div>
                  </div>
                  <span className={HEALTH_BADGE[colony.healthStatus] || 'badge'}>
                    {HEALTH_LABEL[colony.healthStatus]}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <MapPin size={11} />
                  <span>{colony.latitude.toFixed(4)}, {colony.longitude.toFixed(4)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Selected Colony Detail */}
          {selected && (
            <div className="p-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)', background: 'rgba(245,158,11,0.06)' }}>
              <p className="text-xs text-gray-400 mb-2 font-semibold uppercase tracking-wider">Chi tiết đã chọn</p>
              <p className="font-bold text-white">{selected.colonyCode}</p>
              <p className="text-sm text-gray-300">{selected.beeSpecies}</p>
              {selected.notes && (
                <p className="text-xs text-gray-400 mt-2 line-clamp-2">{selected.notes}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
