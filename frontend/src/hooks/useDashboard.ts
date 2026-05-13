// src/hooks/useDashboard.ts
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/lib/axios';
import { DashboardStats, ApiResponse } from '@/types';

export const useDashboard = () => {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const { data } = await axiosInstance.get<ApiResponse<DashboardStats>>('/dashboard/stats');
      return data.data;
    },
    staleTime: 60 * 1000, // Cache 1 phút
    refetchInterval: 5 * 60 * 1000, // Auto-refetch mỗi 5 phút
  });
};
