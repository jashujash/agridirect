import { Router } from 'express';
import { protect, requireRole } from '../middleware/auth.js';
import {
  getStats,
  listUsers,
  blockUser,
  deleteUser,
  listProducts,
  updateProductStatus,
  deleteProduct,
  updateUserRole,
  listOrders,
} from '../controllers/adminController.js';

const router = Router();

router.use(protect, requireRole('admin'));

router.get('/stats', getStats);
router.get('/users', listUsers);
router.put('/users/:id/block', blockUser);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.get('/products', listProducts);
router.put('/products/:id/status', updateProductStatus);
router.delete('/products/:id', deleteProduct);
router.get('/orders', listOrders);

export default router;
