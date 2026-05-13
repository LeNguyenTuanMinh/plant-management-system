'use client';
// src/components/map/BeeMap.tsx - Leaflet map component

import { useEffect, useRef } from 'react';
import { BeeColony } from '@/types';
import 'leaflet/dist/leaflet.css';

interface BeeMapProps {
  colonies: BeeColony[];
  onSelect?: (colony: BeeColony) => void;
}

const HEALTH_COLORS: Record<string, string> = {
  EXCELLENT: '#22c55e',
  GOOD: '#84cc16',
  FAIR: '#f59e0b',
  POOR: '#f97316',
  CRITICAL: '#ef4444',
};

export default function BeeMap({ colonies, onSelect }: BeeMapProps) {
  const mapRef = useRef<any>(null);
  const mapDivRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Chỉ khởi tạo map trên client
    if (typeof window === 'undefined') return;
    if (mapRef.current) return; // Tránh khởi tạo lại

    const L = require('leaflet');

    // Fix Leaflet icon bị lỗi với webpack
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    });

    // Khởi tạo map centered ở Việt Nam
    const map = L.map(mapDivRef.current, {
      center: [16.0, 106.0],
      zoom: 6,
      zoomControl: true,
    });

    // OpenStreetMap tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Thêm markers khi colonies thay đổi
  useEffect(() => {
    if (!mapRef.current || !colonies.length) return;
    const L = require('leaflet');

    // Xóa markers cũ
    mapRef.current.eachLayer((layer: any) => {
      if (layer instanceof L.Marker || layer instanceof L.CircleMarker) {
        mapRef.current.removeLayer(layer);
      }
    });

    // Thêm marker mới cho từng đàn ong
    colonies.forEach((colony) => {
      const color = HEALTH_COLORS[colony.healthStatus] || '#94a3b8';

      // Custom icon với màu theo trạng thái sức khỏe
      const icon = L.divIcon({
        html: `
          <div style="
            width: 36px; height: 36px;
            background: ${color};
            border: 3px solid white;
            border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            font-size: 16px;
            box-shadow: 0 0 12px ${color}80;
            cursor: pointer;
          ">🐝</div>
        `,
        className: '',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -20],
      });

      const marker = L.marker([colony.latitude, colony.longitude], { icon }).addTo(mapRef.current);

      // Popup thông tin chi tiết
      const popupContent = `
        <div style="min-width: 200px; font-family: Inter, sans-serif;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <span style="font-size: 24px">🐝</span>
            <div>
              <div style="font-weight: 700; font-size: 14px; color: white">${colony.colonyCode}</div>
              <div style="font-size: 11px; color: #94a3b8">${colony.beeSpecies}</div>
            </div>
          </div>
          <div style="
            display: inline-block;
            background: ${color}20;
            color: ${color};
            padding: 2px 10px;
            border-radius: 9999px;
            font-size: 11px;
            font-weight: 600;
            margin-bottom: 8px;
          ">${colony.healthStatus}</div>
          ${colony.notes ? `<p style="font-size: 11px; color: #94a3b8; margin: 0;">${colony.notes}</p>` : ''}
          <div style="font-size: 10px; color: #64748b; margin-top: 6px;">
            📍 ${colony.latitude.toFixed(5)}, ${colony.longitude.toFixed(5)}
          </div>
        </div>
      `;

      marker.bindPopup(popupContent, {
        maxWidth: 240,
        className: 'custom-popup',
      });

      marker.on('click', () => {
        onSelect?.(colony);
      });
    });

    // Fit map bounds để show tất cả markers
    if (colonies.length > 0) {
      const group = L.featureGroup(
        colonies.map((c) => L.circleMarker([c.latitude, c.longitude]))
      );
      mapRef.current.fitBounds(group.getBounds().pad(0.3));
    }
  }, [colonies, onSelect]);

  return (
    <div
      ref={mapDivRef}
      className="w-full h-full"
      style={{ minHeight: '400px' }}
    />
  );
}
