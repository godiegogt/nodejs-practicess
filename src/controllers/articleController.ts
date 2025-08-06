import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { CreateArticleRequest, UpdateArticleRequest, ArticleFilters, ArticleStats } from '../types';

const prisma = new PrismaClient();

// Crear artículo
export const createArticle = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      description,
      sku,
      barcode,
      category,
      brand,
      model,
      unit = 'PIEZA',
      price,
      cost,
      stock = 0,
      minStock = 0,
      maxStock,
      weight,
      dimensions,
      color,
      material,
      supplier,
      supplierCode,
      notes,
      status = 'ACTIVE',
      inventoryId
    }: CreateArticleRequest = req.body;

    // Validar campos requeridos
    if (!name || !sku || !category || !price || !cost || !inventoryId) {
      res.status(400).json({
        success: false,
        message: 'Nombre, SKU, categoría, precio, costo e inventario son requeridos',
        error: 'MISSING_FIELDS'
      });
      return;
    }

    // Verificar que el inventario existe
    const inventory = await prisma.inventory.findUnique({
      where: { id: inventoryId }
    });

    if (!inventory) {
      res.status(404).json({
        success: false,
        message: 'Inventario no encontrado',
        error: 'INVENTORY_NOT_FOUND'
      });
      return;
    }

    // Verificar que el SKU es único
    const existingSku = await prisma.article.findUnique({
      where: { sku }
    });

    if (existingSku) {
      res.status(409).json({
        success: false,
        message: 'El SKU ya existe',
        error: 'SKU_EXISTS'
      });
      return;
    }

    // Verificar que el código de barras es único (si se proporciona)
    if (barcode) {
      const existingBarcode = await prisma.article.findUnique({
        where: { barcode }
      });

      if (existingBarcode) {
        res.status(409).json({
          success: false,
          message: 'El código de barras ya existe',
          error: 'BARCODE_EXISTS'
        });
        return;
      }
    }

    // Crear artículo
    const article = await prisma.article.create({
      data: {
        name,
        description,
        sku,
        barcode,
        category,
        brand,
        model,
        unit,
        price,
        cost,
        stock,
        minStock,
        maxStock,
        weight,
        dimensions,
        color,
        material,
        supplier,
        supplierCode,
        notes,
        status,
        inventoryId
      },
      include: {
        inventory: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true
              }
            }
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Artículo creado exitosamente',
      data: article
    });
  } catch (error) {
    console.error('Error al crear artículo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'INTERNAL_ERROR'
    });
  }
};

// Obtener todos los artículos
export const getArticles = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      brand,
      status,
      inventoryId,
      search,
      minPrice,
      maxPrice,
      inStock
    }: ArticleFilters = req.query;

    const userId = (req as any).user.id;
    const userRole = (req as any).user.role;

    const skip = (Number(page) - 1) * Number(limit);

    // Construir filtros
    const where: any = {};

    // Filtro por inventario (si no es admin, solo artículos de inventarios del usuario)
    if (inventoryId) {
      where.inventoryId = inventoryId;
    } else if (userRole !== 'ADMIN') {
      where.inventory = {
        userId
      };
    }

    if (category) {
      where.category = category;
    }

    if (brand) {
      where.brand = brand;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (minPrice !== undefined) {
      where.price = { gte: Number(minPrice) };
    }

    if (maxPrice !== undefined) {
      where.price = { ...where.price, lte: Number(maxPrice) };
    }

    if (inStock === 'true') {
      where.stock = { gt: 0 };
    }

    // Obtener artículos con paginación
    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        include: {
          inventory: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  role: true
                }
              }
            }
          }
        },
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.article.count({ where })
    ]);

    const totalPages = Math.ceil(total / Number(limit));

    res.status(200).json({
      success: true,
      message: 'Artículos obtenidos exitosamente',
      data: {
        articles,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener artículos:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'INTERNAL_ERROR'
    });
  }
};

// Obtener artículo por ID
export const getArticleById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const article = await prisma.article.findUnique({
      where: { id },
      include: {
        inventory: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true
              }
            }
          }
        }
      }
    });

    if (!article) {
      res.status(404).json({
        success: false,
        message: 'Artículo no encontrado',
        error: 'ARTICLE_NOT_FOUND'
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Artículo obtenido exitosamente',
      data: article
    });
  } catch (error) {
    console.error('Error al obtener artículo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'INTERNAL_ERROR'
    });
  }
};

// Actualizar artículo
export const updateArticle = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData: UpdateArticleRequest = req.body;

    // Verificar que el artículo existe
    const existingArticle = await prisma.article.findUnique({
      where: { id }
    });

    if (!existingArticle) {
      res.status(404).json({
        success: false,
        message: 'Artículo no encontrado',
        error: 'ARTICLE_NOT_FOUND'
      });
      return;
    }

    // Verificar que el código de barras es único (si se está actualizando)
    if (updateData.barcode && updateData.barcode !== existingArticle.barcode) {
      const existingBarcode = await prisma.article.findUnique({
        where: { barcode: updateData.barcode }
      });

      if (existingBarcode) {
        res.status(409).json({
          success: false,
          message: 'El código de barras ya existe',
          error: 'BARCODE_EXISTS'
        });
        return;
      }
    }

    // Actualizar artículo
    const updatedArticle = await prisma.article.update({
      where: { id },
      data: updateData,
      include: {
        inventory: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true
              }
            }
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Artículo actualizado exitosamente',
      data: updatedArticle
    });
  } catch (error) {
    console.error('Error al actualizar artículo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'INTERNAL_ERROR'
    });
  }
};

// Eliminar artículo
export const deleteArticle = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Verificar que el artículo existe
    const existingArticle = await prisma.article.findUnique({
      where: { id }
    });

    if (!existingArticle) {
      res.status(404).json({
        success: false,
        message: 'Artículo no encontrado',
        error: 'ARTICLE_NOT_FOUND'
      });
      return;
    }

    // Eliminar artículo
    await prisma.article.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Artículo eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar artículo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'INTERNAL_ERROR'
    });
  }
};

// Actualizar stock de artículo
export const updateStock = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { quantity, operation } = req.body; // operation: 'add' | 'subtract' | 'set'

    if (!quantity || !operation) {
      res.status(400).json({
        success: false,
        message: 'Cantidad y operación son requeridas',
        error: 'MISSING_FIELDS'
      });
      return;
    }

    // Verificar que el artículo existe
    const existingArticle = await prisma.article.findUnique({
      where: { id }
    });

    if (!existingArticle) {
      res.status(404).json({
        success: false,
        message: 'Artículo no encontrado',
        error: 'ARTICLE_NOT_FOUND'
      });
      return;
    }

    let newStock: number;

    switch (operation) {
      case 'add':
        newStock = existingArticle.stock + Number(quantity);
        break;
      case 'subtract':
        newStock = existingArticle.stock - Number(quantity);
        if (newStock < 0) {
          res.status(400).json({
            success: false,
            message: 'Stock insuficiente',
            error: 'INSUFFICIENT_STOCK'
          });
          return;
        }
        break;
      case 'set':
        newStock = Number(quantity);
        break;
      default:
        res.status(400).json({
          success: false,
          message: 'Operación inválida. Use: add, subtract, o set',
          error: 'INVALID_OPERATION'
        });
        return;
    }

    // Actualizar stock
    const updatedArticle = await prisma.article.update({
      where: { id },
      data: { stock: newStock },
      include: {
        inventory: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true
              }
            }
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Stock actualizado exitosamente',
      data: updatedArticle
    });
  } catch (error) {
    console.error('Error al actualizar stock:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'INTERNAL_ERROR'
    });
  }
};

// Obtener estadísticas de artículos
export const getArticleStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const userRole = (req as any).user.role;

    const where: any = {};
    if (userRole !== 'ADMIN') {
      where.inventory = {
        userId
      };
    }

    const [
      totalArticles,
      activeArticles,
      outOfStockArticles,
      lowStockArticles,
      totalValue,
      averagePrice
    ] = await Promise.all([
      prisma.article.count({ where }),
      prisma.article.count({ where: { ...where, status: 'ACTIVE' } }),
      prisma.article.count({ where: { ...where, stock: 0 } }),
      prisma.article.count({
        where: {
          ...where,
          stock: {
            lte: { minStock: true }
          }
        }
      }),
      prisma.article.aggregate({
        where,
        _sum: {
          price: true
        }
      }),
      prisma.article.aggregate({
        where,
        _avg: {
          price: true
        }
      })
    ]);

    const stats: ArticleStats = {
      totalArticles,
      activeArticles,
      outOfStockArticles,
      lowStockArticles,
      totalValue: totalValue._sum.price?.toNumber() || 0,
      averagePrice: averagePrice._avg.price?.toNumber() || 0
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