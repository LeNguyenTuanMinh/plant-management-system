'use client';
// src/app/ai-analyzer/page.tsx - AI PDF Analyzer

import { useState, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import axiosInstance from '@/lib/axios';
import { FileText, Upload, Loader, CheckCircle, XCircle, Leaf, Search } from 'lucide-react';
import toast from 'react-hot-toast';

interface AnalysisResult {
  pdfImport: any;
  analysis: {
    plants: string[];
    pollenCharacteristics: string;
    botanicalInfo: string;
    keywords: string[];
    summary: string;
  };
}

export default function AiAnalyzerPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const { mutate: analyzePdf, isPending } = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('pdf', file);
      const { data } = await axiosInstance.post<{ data: AnalysisResult }>('/ai/analyze-pdf', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.data;
    },
    onSuccess: (data) => {
      setResult(data);
      toast.success('✅ AI đã phân tích xong tài liệu!');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setResult(null);
    }
  };

  const handleAnalyze = () => {
    if (!selectedFile) {
      toast.error('Vui lòng chọn file PDF');
      return;
    }
    analyzePdf(selectedFile);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">🤖 AI PDF Analyzer</h1>
          <p className="page-subtitle">Upload tài liệu nghiên cứu thực vật học - AI sẽ trích xuất thông tin tự động</p>
        </div>
      </div>

      {/* Upload Card */}
      <div className="glass-card p-8 mb-6 text-center">
        {/* Drop Zone */}
        <div
          className="border-2 border-dashed rounded-2xl p-10 mb-6 transition-all duration-200 cursor-pointer group"
          style={{
            borderColor: selectedFile ? 'rgba(34,197,94,0.5)' : 'rgba(255,255,255,0.1)',
            background: selectedFile ? 'rgba(34,197,94,0.04)' : 'transparent',
          }}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files[0];
            if (file?.type === 'application/pdf') {
              setSelectedFile(file);
              setResult(null);
            } else {
              toast.error('Chỉ chấp nhận file PDF');
            }
          }}
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 group-hover:scale-110 transition-transform"
            style={{ background: selectedFile ? 'rgba(34,197,94,0.15)' : 'rgba(255,255,255,0.05)' }}>
            <FileText size={28} className={selectedFile ? 'text-green-400' : 'text-gray-400'} />
          </div>

          {selectedFile ? (
            <div>
              <p className="text-green-400 font-semibold text-lg">✓ {selectedFile.name}</p>
              <p className="text-gray-400 text-sm mt-1">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • PDF
              </p>
            </div>
          ) : (
            <div>
              <p className="text-white font-semibold text-lg">Kéo thả hoặc click để chọn PDF</p>
              <p className="text-gray-400 text-sm mt-1">Hỗ trợ file PDF nghiên cứu thực vật học</p>
            </div>
          )}
        </div>

        <input ref={fileInputRef} type="file" accept=".pdf" className="hidden" onChange={handleFileChange} />

        <div className="flex items-center justify-center gap-4">
          <button onClick={() => fileInputRef.current?.click()} className="btn-secondary">
            <Upload size={16} />
            Chọn file PDF
          </button>
          <button
            id="analyze-button"
            onClick={handleAnalyze}
            disabled={!selectedFile || isPending}
            className="btn-primary"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <Loader size={16} className="animate-spin" />
                Đang phân tích...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Search size={16} />
                Phân tích với AI
              </span>
            )}
          </button>
        </div>

        {/* AI Processing Animation */}
        {isPending && (
          <div className="mt-6 p-4 rounded-xl animate-pulse"
            style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
            <div className="flex items-center justify-center gap-3 text-green-400">
              <Loader size={18} className="animate-spin" />
              <p className="text-sm font-medium">
                AI đang phân tích tài liệu... Quá trình có thể mất 30-60 giây
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Analysis Result */}
      {result && (
        <div className="space-y-4 animate-slide-up">
          {/* Summary */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle size={20} className="text-green-400" />
              <h3 className="font-bold text-white text-lg">Kết quả phân tích AI</h3>
            </div>
            <p className="text-gray-300 leading-relaxed">{result.analysis.summary}</p>
          </div>

          {/* Plants Found */}
          {result.analysis.plants?.length > 0 && (
            <div className="glass-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <Leaf size={18} className="text-green-400" />
                <h3 className="font-semibold text-white">Cây trồng được đề cập ({result.analysis.plants.length})</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.analysis.plants.map((plant, i) => (
                  <span key={i} className="badge-green text-sm px-3 py-1.5">{plant}</span>
                ))}
              </div>
            </div>
          )}

          {/* 2 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-card p-6">
              <h3 className="section-title">🌸 Đặc điểm phấn hoa</h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                {result.analysis.pollenCharacteristics || 'Không tìm thấy thông tin'}
              </p>
            </div>
            <div className="glass-card p-6">
              <h3 className="section-title">🔬 Thông tin thực vật học</h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                {result.analysis.botanicalInfo || 'Không tìm thấy thông tin'}
              </p>
            </div>
          </div>

          {/* Keywords */}
          {result.analysis.keywords?.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="section-title">🔑 Từ khóa chính</h3>
              <div className="flex flex-wrap gap-2">
                {result.analysis.keywords.map((kw, i) => (
                  <span key={i} className="badge-blue">{kw}</span>
                ))}
              </div>
            </div>
          )}

          {/* Save info */}
          <div className="glass-card p-4 text-center"
            style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.15)' }}>
            <p className="text-green-400 text-sm font-medium">
              ✅ Kết quả đã được lưu vào database (ID: {result.pdfImport?.id})
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
