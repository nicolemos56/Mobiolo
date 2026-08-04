import { Router } from 'express';
import { getActiveProduct, buyProduct } from '../controllers/productController.js';

const router = Router();

router.get('/product/active', getActiveProduct);
router.post('/product/:id/buy', buyProduct);

export default router;