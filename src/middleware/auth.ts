import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest } from '../types';

const prisma = new PrismaClient();

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

// Middleware para verificar el token JWT
export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token de acceso requerido',
        error: 'MISSING_TOKEN'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
    
    // Verificar que el usuario existe en la base de datos
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado',
        error: 'USER_NOT_FOUND'
      });
    }

    // Agregar el usuario al request
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        success: false,
        message: 'Token inválido',
        error: 'INVALID_TOKEN'
      });
    }
    
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        success: false,
        message: 'Token expirado',
        error: 'TOKEN_EXPIRED'
      });
    }

    console.error('Error en autenticación:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'INTERNAL_ERROR'
    });
  }
};

// Middleware para verificar roles específicos
export const requireRole = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado',
        error: 'NOT_AUTHENTICATED'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado. Rol insuficiente',
        error: 'INSUFFICIENT_PERMISSIONS'
      });
    }

    next();
  };
};

// Middleware para verificar que el usuario es propietario del recurso
export const requireOwnership = (resourceType: 'inventory' | 'article') => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Usuario no autenticado',
          error: 'NOT_AUTHENTICATED'
        });
      }

      const resourceId = req.params.id;
      
      if (resourceType === 'inventory') {
        const inventory = await prisma.inventory.findUnique({
          where: { id: resourceId }
        });

        if (!inventory) {
          return res.status(404).json({
            success: false,
            message: 'Inventario no encontrado',
            error: 'INVENTORY_NOT_FOUND'
          });
        }

        if (inventory.userId !== req.user.id && req.user.role !== 'ADMIN') {
          return res.status(403).json({
            success: false,
            message: 'Acceso denegado. No eres propietario de este inventario',
            error: 'NOT_OWNER'
          });
        }
      } else if (resourceType === 'article') {
        const article = await prisma.article.findUnique({
          where: { id: resourceId },
          include: { inventory: true }
        });

        if (!article) {
          return res.status(404).json({
            success: false,
            message: 'Artículo no encontrado',
            error: 'ARTICLE_NOT_FOUND'
          });
        }

        if (article.inventory.userId !== req.user.id && req.user.role !== 'ADMIN') {
          return res.status(403).json({
            success: false,
            message: 'Acceso denegado. No eres propietario de este artículo',
            error: 'NOT_OWNER'
          });
        }
      }

      next();
    } catch (error) {
      console.error('Error en verificación de propiedad:', error);
      return res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: 'INTERNAL_ERROR'
      });
    }
  };
}; 