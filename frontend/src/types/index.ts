// src/types/index.ts - TypeScript interfaces cho toàn bộ ứng dụng

// ============================================================
// AUTH TYPES
// ============================================================

export type Role = 'ADMIN' | 'RESEARCHER' | 'BEEKEEPER' | 'FARMER' | 'STUDENT';

export interface User {
  id: number;
  email: string;
  fullName: string;
  role: Role;
  avatar?: string;
  createdAt?: string;
}

export interface AuthState {
  user: User | null;
  access_token: string | null;
  isAuthenticated: boolean;
}

// ============================================================
// PLANT TYPES
// ============================================================

export interface Plant {
  id: number;
  commonName: string;
  scientificName: string;
  family: string;
  genus: string;
  season?: string;
  region?: string;
  description?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
  _count?: { pollens: number };
  pollens?: Pollen[];
}

export interface CreatePlantDto {
  commonName: string;
  scientificName: string;
  family: string;
  genus: string;
  season?: string;
  region?: string;
  description?: string;
  imageUrl?: string;
}

// ============================================================
// POLLEN TYPES
// ============================================================

export interface Pollen {
  id: number;
  plantId: number;
  plant?: Pick<Plant, 'commonName' | 'scientificName'>;
  morphology?: string;
  size?: string;
  color?: string;
  microscopeImgUrl?: string;
  aiAnalysisResult?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// BEE COLONY TYPES
// ============================================================

export type HealthStatus = 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'CRITICAL';

export interface BeeColony {
  id: number;
  colonyCode: string;
  latitude: number;
  longitude: number;
  healthStatus: HealthStatus;
  beeSpecies: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  _count?: { collections: number };
}

// ============================================================
// COLLECTION TYPES
// ============================================================

export interface PollenCollection {
  id: number;
  beeColonyId: number;
  pollenId: number;
  yieldGrams: number;
  collectedDate: string;
  notes?: string;
  createdAt: string;
  beeColony?: Pick<BeeColony, 'colonyCode' | 'beeSpecies'>;
  pollen?: Pollen & { plant?: Pick<Plant, 'commonName'> };
}

// ============================================================
// Q&A TYPES
// ============================================================

export interface Question {
  id: number;
  userId: number;
  title: string;
  content: string;
  imageUrl?: string;
  tags?: string;
  views: number;
  createdAt: string;
  user?: Pick<User, 'fullName' | 'role' | 'avatar'>;
  answers?: Answer[];
  _count?: { answers: number };
}

export interface Answer {
  id: number;
  questionId: number;
  userId: number;
  content: string;
  isAccepted: boolean;
  createdAt: string;
  user?: Pick<User, 'fullName' | 'role' | 'avatar'>;
}

// ============================================================
// API RESPONSE TYPES
// ============================================================

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// ============================================================
// DASHBOARD TYPES
// ============================================================

export interface DashboardStats {
  overview: {
    totalPlants: number;
    totalPollens: number;
    totalBeeColonies: number;
    totalCollections: number;
    totalYieldGrams: number;
  };
  recentCollections: PollenCollection[];
  topPollens: { pollenId: number; plantName: string; totalYield: number }[];
  monthlyYield: { month: string; totalYield: number; collections: number }[];
  healthStats: { healthStatus: HealthStatus; _count: { id: number } }[];
}
