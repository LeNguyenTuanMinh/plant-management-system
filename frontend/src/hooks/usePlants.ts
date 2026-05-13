// src/hooks/usePlants.ts - React Query hooks cho Plants

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/lib/axios';
import { Plant, CreatePlantDto, ApiResponse } from '@/types';
import toast from 'react-hot-toast';

const QUERY_KEY = 'plants';

// ============================================================
// FETCH PLANTS LIST
// ============================================================
export const usePlants = (params?: {
  search?: string;
  family?: string;
  page?: number;
  limit?: number;
}) => {
  return useQuery({
    queryKey: [QUERY_KEY, params],
    queryFn: async () => {
      const { data } = await axiosInstance.get<ApiResponse<any>>('/plants', { params });
      return data.data;
    },
    staleTime: 30 * 1000, // Cache 30 giây
  });
};

// ============================================================
// FETCH SINGLE PLANT
// ============================================================
export const usePlant = (id: number) => {
  return useQuery({
    queryKey: [QUERY_KEY, id],
    queryFn: async () => {
      const { data } = await axiosInstance.get<ApiResponse<Plant>>(`/plants/${id}`);
      return data.data;
    },
    enabled: !!id,
  });
};

// ============================================================
// CREATE PLANT
// ============================================================
export const useCreatePlant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (plantData: CreatePlantDto) => {
      const { data } = await axiosInstance.post<ApiResponse<Plant>>('/plants', plantData);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success('✅ Thêm cây trồng thành công!');
    },
    onError: (error: Error) => {
      toast.error(`❌ ${error.message}`);
    },
  });
};

// ============================================================
// UPDATE PLANT
// ============================================================
export const useUpdatePlant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<CreatePlantDto> }) => {
      const { data: res } = await axiosInstance.patch<ApiResponse<Plant>>(`/plants/${id}`, data);
      return res.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, id] });
      toast.success('✅ Cập nhật thành công!');
    },
    onError: (error: Error) => {
      toast.error(`❌ ${error.message}`);
    },
  });
};

// ============================================================
// DELETE PLANT
// ============================================================
export const useDeletePlant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      await axiosInstance.delete(`/plants/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success('✅ Đã xóa cây trồng!');
    },
    onError: (error: Error) => {
      toast.error(`❌ ${error.message}`);
    },
  });
};

// ============================================================
// UPLOAD PLANT IMAGE
// ============================================================
export const useUploadPlantImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, file }: { id: number; file: File }) => {
      const formData = new FormData();
      formData.append('image', file);
      const { data } = await axiosInstance.post(
        `/plants/${id}/upload-image`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      return data.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, id] });
      toast.success('✅ Upload ảnh thành công!');
    },
    onError: (error: Error) => {
      toast.error(`❌ Upload thất bại: ${error.message}`);
    },
  });
};
