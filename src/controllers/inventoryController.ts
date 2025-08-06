import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { CreateInventoryRequest, UpdateInventoryRequest, InventoryFilters, InventoryStats } from '../types';

const prisma = new PrismaClient();

// Crear inventario
export const createInventory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, description, location, status = 'ACTIVE' }: CreateInventoryRequest = req.body;
    const userId = (req as any).user.id;

    // Validar campos requeridos
    if (!name || !location) {
      res.status(400).json({
        success: false,
        message: 'Nombre y ubicación son requeridos',
        error: 'MISSING_FIELDS'
      });
      return;
    }

    // Crear inventario
    const inventory = await prisma.inventory.create({
      data: {
        name,
        description,
        location,
        status,
        userId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        _count: {
          select: {
            articles: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Inventario creado exitosamente',
      data: inventory
    });
  } catch (error) {
    console.error('Error al crear inventario:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'INTERNAL_ERROR'
    });
  }
};

// Obtener todos los inventarios
export const getInventories = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, status, search }: InventoryFilters = req.query;
    const userId = (req as any).user.id;
    const userRole = (req as any).user.role;

    const skip = (Number(page) - 1) * Number(limit);

    // Construir filtros
    const where: any = {};

    // Si no es admin, solo mostrar inventarios del usuario
    if (userRole !== 'ADMIN') {
      where.userId = userId;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Obtener inventarios con paginación
    const [inventories, total] = await Promise.all([
      prisma.inventory.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          },
          _count: {
            select: {
              articles: true
            }
          }
        },
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.inventory.count({ where })
    ]);

    const totalPages = Math.ceil(total / Number(limit));

    res.status(200).json({
      success: true,
      message: 'Inventarios obtenidos exitosamente',
      data: {
        inventories,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener inventarios:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'INTERNAL_ERROR'
    });
  }
};

// Obtener inventario por ID
export const getInventoryById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const inventory = await prisma.inventory.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        articles: {
          orderBy: { createdAt: 'desc' }
        },
        _count: {
          select: {
            articles: true
          }
        }
      }
    });

    if (!inventory) {
      res.status(404).json({
        success: false,
        message: 'Inventario no encontrado',
        error: 'INVENTORY_NOT_FOUND'
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Inventario obtenido exitosamente',
      data: inventory
    });
  } catch (error) {
    console.error('Error al obtener inventario:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'INTERNAL_ERROR'
    });
  }
};

// Actualizar inventario
export const updateInventory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, description, location, status }: UpdateInventoryRequest = req.body;

    // Verificar que el inventario existe
    const existingInventory = await prisma.inventory.findUnique({
      where: { id }
    });

    if (!existingInventory) {
      res.status(404).json({
        success: false,
        message: 'Inventario no encontrado',
        error: 'INVENTORY_NOT_FOUND'
      });
      return;
    }

    // Actualizar inventario
    const updatedInventory = await prisma.inventory.update({
      where: { id },
      data: {
        name,
        description,
        location,
        status
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        _count: {
          select: {
            articles: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Inventario actualizado exitosamente',
      data: updatedInventory
    });
  } catch (error) {
    console.error('Error al actualizar inventario:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'INTERNAL_ERROR'
    });
  }
};

// Eliminar inventario
export const deleteInventory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Verificar que el inventario existe
    const existingInventory = await prisma.inventory.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            articles: true
          }
        }
      }
    });

    if (!existingInventory) {
      res.status(404).json({
        success: false,
        message: 'Inventario no encontrado',
        error: 'INVENTORY_NOT_FOUND'
      });
      return;
    }

    // Verificar si tiene artículos
    if (existingInventory._count.articles > 0) {
      res.status(400).json({
        success: false,
        message: 'No se puede eliminar un inventario que contiene artículos',
        error: 'INVENTORY_HAS_ARTICLES'
      });
      return;
    }

    // Eliminar inventario
    await prisma.inventory.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Inventario eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar inventario:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'INTERNAL_ERROR'
    });
  }
};

// Obtener estadísticas de inventarios
export const getInventoryStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const userRole = (req as any).user.role;

    const where: any = {};
    if (userRole !== 'ADMIN') {
      where.userId = userId;
    }

    const [totalInventories, activeInventories, totalArticles, lowStockArticles, totalValue] = await Promise.all([
      prisma.inventory.count({ where }),
      prisma.inventory.count({ where: { ...where, status: 'ACTIVE' } }),
      prisma.article.count({
        where: {
          inventory: where
        }
      }),
      prisma.article.count({
        where: {
          inventory: where,
          stock: {
            lte: { minStock: true }
          }
        }
      }),
      prisma.article.aggregate({
        where: {
          inventory: where
        },
        _sum: {
          price: true
        }
      })
    ]);

    const stats: InventoryStats = {
      totalInventories,
      activeInventories,
      totalArticles,
      lowStockArticles,
      totalValue: totalValue._sum.price?.toNumber() || 0
    };

    res.status(200).json({
      success: true,
      message: 'Estadísticas obtenidas exitosamente',
      data: stats
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'INTERNAL_ERROR'
    });
  }
}; 