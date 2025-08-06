import { Request } from 'express';
import { User, Role, InventoryStatus, ArticleStatus } from '@prisma/client';

// Tipos extendidos para Request con usuario autenticado
export interface AuthenticatedRequest extends Request {
  user?: User;
}

// Tipos para respuestas de API
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// Tipos para autenticación
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role?: Role;
}

export interface AuthResponse {
  user: Omit<User, 'password'>;
  token: string;
}

// Tipos para inventario
export interface CreateInventoryRequest {
  name: string;
  description?: string;
  location: string;
  status?: InventoryStatus;
}

export interface UpdateInventoryRequest {
  name?: string;
  description?: string;
  location?: string;
  status?: InventoryStatus;
}

// Tipos para artículos
export interface CreateArticleRequest {
  name: string;
  description?: string;
  sku: string;
  barcode?: string;
  category: string;
  brand?: string;
  model?: string;
  unit?: string;
  price: number;
  cost: number;
  stock?: number;
  minStock?: number;
  maxStock?: number;
  weight?: number;
  dimensions?: string;
  color?: string;
  material?: string;
  supplier?: string;
  supplierCode?: string;
  notes?: string;
  status?: ArticleStatus;
  inventoryId: string;
}

export interface UpdateArticleRequest {
  name?: string;
  description?: string;
  barcode?: string;
  category?: string;
  brand?: string;
  model?: string;
  unit?: string;
  price?: number;
  cost?: number;
  stock?: number;
  minStock?: number;
  maxStock?: number;
  weight?: number;
  dimensions?: string;
  color?: string;
  material?: string;
  supplier?: string;
  supplierCode?: string;
  notes?: string;
  status?: ArticleStatus;
}

// Tipos para filtros y paginación
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface InventoryFilters extends PaginationParams {
  status?: InventoryStatus;
  userId?: string;
  search?: string;
}

export interface ArticleFilters extends PaginationParams {
  category?: string;
  brand?: string;
  status?: ArticleStatus;
  inventoryId?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}

// Tipos para estadísticas
export interface InventoryStats {
  totalInventories: number;
  activeInventories: number;
  totalArticles: number;
  lowStockArticles: number;
  totalValue: number;
}

export interface ArticleStats {
  totalArticles: number;
  activeArticles: number;
  outOfStockArticles: number;
  lowStockArticles: number;
  totalValue: number;
  averagePrice: number;
} 