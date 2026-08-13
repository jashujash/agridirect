import { Router } from 'express';
import { protect, requireRole } from '../middleware/auth.js';
import upload from '../middleware/upload.js';
import {
  listProducts,
  listMyProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';

const router = Router();

router.get('/', listProducts);
router.get('/mine', protect, requireRole('farmer'), listMyProducts);
router.get('/:id', getProduct);
router.post('/', protect, requireRole('farmer'), upload.single('image'), createProduct);
router.put('/:id', protect, requireRole('farmer'), upload.single('image'), updateProduct);
router.delete('/:id', protect, requireRole('farmer'), deleteProduct);

export default router;
