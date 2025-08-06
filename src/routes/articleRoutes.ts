import { Router } from 'express';
import {
  createArticle,
  getArticles,
  getArticleById,
  updateArticle,
  deleteArticle,
  updateStock,
  getArticleStats
} from '../controllers/articleController';
import { authenticateToken, requireOwnership } from '../middleware/auth';

const router = Router();

// Aplicar middleware de autenticación a todas las rutas
router.use(authenticateToken);

// Rutas para artículos
router.post('/', createArticle);
router.get('/', getArticles);
router.get('/stats', getArticleStats);
router.get('/:id', getArticleById);
router.put('/:id', requireOwnership('article'), updateArticle);
router.delete('/:id', requireOwnership('article'), deleteArticle);
router.patch('/:id/stock', requireOwnership('article'), updateStock);

export default router; 