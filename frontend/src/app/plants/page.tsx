'use client';
// src/app/plants/page.tsx - Trang danh sách cây trồng

import { useState } from 'react';
import { usePlants, useDeletePlant } from '@/hooks/usePlants';
import { Plus, Search, Filter, Leaf, Edit3, Trash2, Eye, ImageOff } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Plant } from '@/types';

export default function PlantsPage() {
  const [search, setSearch] = useState('');
  const [family, setFamily] = useState('');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const { data, isLoading } = usePlants({ search, family, page, limit: 12 });
  const { mutate: deletePlant } = useDeletePlant();

  const plants: Plant[] = data?.plants || [];
  const pagination = data?.pagination;

  const handleDelete = (id: number, name: string) => {
    if (confirm(`Xóa cây "${name}"? Hành động này không thể hoàn tác.`)) {
      deletePlant(id);
    }
  };

  return (
    <div className="p-8 animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">🌿 Quản lý Cây Trồng</h1>
          <p className="page-subtitle">
            {pagination?.total ?? 0} cây trong hệ thống
          </p>
        </div>
        <Link href="/plants/create" className="btn-primary">
          <Plus size={18} />
          Thêm cây mới
        </Link>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            id="search-plants"
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input-field pl-10"
            placeholder="Tìm tên cây, tên khoa học..."
          />
        </div>
        <div className="relative sm:w-48">
          <Filter size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={family}
            onChange={(e) => { setFamily(e.target.value); setPage(1); }}
            className="input-field pl-10"
            placeholder="Lọc theo họ..."
          />
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="skeleton rounded-2xl h-72" />
          ))}
        </div>
      )}

      {/* Plants Grid */}
      {!isLoading && (
        <>
          {plants.length === 0 ? (
            <div className="glass-card p-16 text-center">
              <Leaf size={48} className="text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">Không tìm thấy cây trồng nào</p>
              <p className="text-gray-500 text-sm mt-1">Thử thay đổi từ khóa tìm kiếm hoặc thêm cây mới</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {plants.map((plant) => (
                <div key={plant.id} className="glass-card group overflow-hidden">
                  {/* Plant Image */}
                  <div className="relative h-48 overflow-hidden">
                    {plant.imageUrl ? (
                      <Image
                        src={plant.imageUrl}
                        alt={plant.commonName}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"
                        style={{ background: 'rgba(34,197,94,0.08)' }}>
                        <ImageOff size={40} className="text-gray-600" />
                      </div>
                    )}
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="absolute bottom-3 left-3 right-3 flex gap-2">
                        <Link href={`/plants/${plant.id}`}
                          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium text-white bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-colors">
                          <Eye size={14} /> Chi tiết
                        </Link>
                        <Link href={`/plants/${plant.id}/edit`}
                          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium text-white bg-blue-500/40 hover:bg-blue-500/60 backdrop-blur-sm transition-colors">
                          <Edit3 size={14} /> Sửa
                        </Link>
                        <button onClick={() => handleDelete(plant.id, plant.commonName)}
                          className="flex items-center justify-center px-2 py-1.5 rounded-lg text-xs text-white bg-red-500/40 hover:bg-red-500/60 backdrop-blur-sm transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    {/* Pollen count badge */}
                    {plant._count?.pollens > 0 && (
                      <div className="absolute top-3 right-3">
                        <span className="badge-purple text-xs">
                          🌸 {plant._count.pollens}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Plant Info */}
                  <div className="p-4">
                    <h3 className="font-bold text-white truncate">{plant.commonName}</h3>
                    <p className="text-xs text-gray-400 italic mt-0.5 truncate">{plant.scientificName}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      <span className="badge-green">{plant.family}</span>
                      {plant.season && <span className="badge-amber">{plant.season}</span>}
                    </div>
                    {plant.region && (
                      <p className="text-xs text-gray-500 mt-2 truncate">📍 {plant.region}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}
                className="btn-secondary px-4 py-2 text-xs disabled:opacity-40">
                ← Trước
              </button>
              <span className="text-sm text-gray-400 px-4">
                Trang {pagination.page} / {pagination.totalPages}
              </span>
              <button disabled={page >= pagination.totalPages} onClick={() => setPage(page + 1)}
                className="btn-secondary px-4 py-2 text-xs disabled:opacity-40">
                Tiếp →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
