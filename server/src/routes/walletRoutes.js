import { Router } from 'express';
import {
  getWalletOverview,
  sandboxTopUpWallet,
  payBookingWithWallet,
  getTransactionReceipt,
} from '../controllers/walletController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/', getWalletOverview);
router.post('/topup', sandboxTopUpWallet);
router.post('/pay', payBookingWithWallet);
router.get('/transactions/:id', getTransactionReceipt);

export default router;
