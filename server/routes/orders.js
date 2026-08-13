import { Router } from 'express';
import { protect, requireRole } from '../middleware/auth.js';
import {
  createOrder,
  getMyOrders,
  getFarmerOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';

const router = Router();

router.post('/', protect, requireRole('consumer'), createOrder);
router.get('/mine', protect, requireRole('consumer'), getMyOrders);
router.get('/farmer', protect, requireRole('farmer'), getFarmerOrders);
router.put('/:id/status', protect, updateOrderStatus);

export default router;
