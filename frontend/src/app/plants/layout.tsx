'use client';
// src/app/plants/layout.tsx - Layout tái dùng cho Plants section
import DashboardLayout from '../dashboard/layout';
export default function PlantsLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
