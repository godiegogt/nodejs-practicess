import { Router } from 'express';
import {
  createInventory,
  getInventories,
  getInventoryById,
  updateInventory,
  deleteInventory,
  getInventoryStats
} from '../controllers/inventoryController';
import { authenticateToken, requireRole, requireOwnership } from '../middleware/auth';

const router = Router();

// Aplicar middleware de autenticación a todas las rutas
router.use(authenticateToken);

// Rutas para inventarios
router.post('/', createInventory);
router.get('/', getInventories);
router.get('/stats', getInventoryStats);
router.get('/:id', getInventoryById);
router.put('/:id', requireOwnership('inventory'), updateInventory);
router.delete('/:id', requireOwnership('inventory'), deleteInventory);

export default router; 