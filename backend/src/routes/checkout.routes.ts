import { Router } from 'express';

import { createCheckout } from '../controllers/checkout.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.post('/', createCheckout);

export default router;