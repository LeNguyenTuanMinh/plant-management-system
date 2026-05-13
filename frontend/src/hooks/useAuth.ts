// src/hooks/useAuth.ts

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import axiosInstance from '@/lib/axios';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

export const useLogin = () => {
  const setAuth = useAuthStore((s) => s.setAuth);
  const router = useRouter();

  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const { data } = await axiosInstance.post('/auth/login', credentials);
      return data.data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.access_token);
      toast.success(`👋 Chào mừng, ${data.user.fullName}!`);
      router.push('/dashboard');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useRegister = () => {
  const setAuth = useAuthStore((s) => s.setAuth);
  const router = useRouter();

  return useMutation({
    mutationFn: async (userData: {
      email: string;
      password: string;
      fullName: string;
      role?: string;
    }) => {
      const { data } = await axiosInstance.post('/auth/register', userData);
      return data.data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.access_token);
      toast.success('✅ Đăng ký thành công!');
      router.push('/dashboard');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useLogout = () => {
  const logout = useAuthStore((s) => s.logout);
  const router = useRouter();

  return () => {
    logout();
    toast.success('Đã đăng xuất thành công');
    router.push('/login');
  };
};
