'use client';
// src/app/plants/create/page.tsx - Form tạo cây trồng mới

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useCreatePlant, useUploadPlantImage } from '@/hooks/usePlants';
import { ArrowLeft, Upload, X, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function CreatePlantPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    commonName: '', scientificName: '', family: '', genus: '',
    season: '', region: '', description: '', imageUrl: '',
  });
  const [previewImg, setPreviewImg] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [createdId, setCreatedId] = useState<number | null>(null);

  const { mutate: createPlant, isPending: isCreating } = useCreatePlant();
  const { mutate: uploadImage, isPending: isUploading } = useUploadPlantImage();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setPreviewImg(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createPlant(form, {
      onSuccess: (plant) => {
        if (imageFile && plant.id) {
          uploadImage({ id: plant.id, file: imageFile }, {
            onSuccess: () => router.push('/plants'),
          });
        } else {
          router.push('/plants');
        }
      },
    });
  };

  const isPending = isCreating || isUploading;

  return (
    <div className="p-8 max-w-3xl mx-auto animate-slide-up">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/plants" className="btn-secondary p-2.5">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="page-title">Thêm cây trồng mới</h1>
          <p className="page-subtitle">Điền thông tin để thêm cây vào hệ thống</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload */}
        <div className="glass-card p-6">
          <h2 className="section-title">Ảnh cây trồng</h2>
          <div className="flex items-start gap-4">
            {/* Preview */}
            <div
              className="relative w-40 h-40 rounded-xl overflow-hidden flex-shrink-0 cursor-pointer group"
              style={{ border: '2px dashed rgba(34,197,94,0.3)', background: 'rgba(34,197,94,0.04)' }}
              onClick={() => fileInputRef.current?.click()}
            >
              {previewImg ? (
                <>
                  <Image src={previewImg} alt="Preview" fill className="object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <p className="text-white text-xs font-medium">Đổi ảnh</p>
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-green-500/50">
                  <ImageIcon size={32} />
                  <span className="text-xs">Click để upload</span>
                </div>
              )}
            </div>

            <div>
              <button type="button" onClick={() => fileInputRef.current?.click()}
                className="btn-secondary">
                <Upload size={16} />
                Chọn ảnh
              </button>
              <p className="text-xs text-gray-400 mt-2">JPG, PNG, WebP • Tối đa 10MB</p>
              {imageFile && (
                <p className="text-xs text-green-400 mt-1">✓ {imageFile.name}</p>
              )}
            </div>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
        </div>

        {/* Basic Info */}
        <div className="glass-card p-6">
          <h2 className="section-title">Thông tin cơ bản</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Tên phổ thông <span className="text-red-400">*</span>
              </label>
              <input value={form.commonName}
                onChange={(e) => setForm({ ...form, commonName: e.target.value })}
                className="input-field" placeholder="Hoa hướng dương" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Tên khoa học <span className="text-red-400">*</span>
              </label>
              <input value={form.scientificName}
                onChange={(e) => setForm({ ...form, scientificName: e.target.value })}
                className="input-field" placeholder="Helianthus annuus" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Họ <span className="text-red-400">*</span>
              </label>
              <input value={form.family}
                onChange={(e) => setForm({ ...form, family: e.target.value })}
                className="input-field" placeholder="Asteraceae" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Chi <span className="text-red-400">*</span>
              </label>
              <input value={form.genus}
                onChange={(e) => setForm({ ...form, genus: e.target.value })}
                className="input-field" placeholder="Helianthus" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Mùa vụ</label>
              <input value={form.season}
                onChange={(e) => setForm({ ...form, season: e.target.value })}
                className="input-field" placeholder="Mùa hè" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Khu vực phân bố</label>
              <input value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                className="input-field" placeholder="Đà Lạt, Lâm Đồng" />
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-300 mb-2">Mô tả</label>
            <textarea value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field resize-none h-28" placeholder="Mô tả chi tiết về loài cây..." />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <Link href="/plants" className="btn-secondary">Hủy</Link>
          <button type="submit" disabled={isPending} className="btn-primary">
            {isPending ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {isCreating ? 'Đang tạo...' : 'Đang upload ảnh...'}
              </span>
            ) : '✓ Lưu cây trồng'}
          </button>
        </div>
      </form>
    </div>
  );
}
