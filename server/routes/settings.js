import express from 'express';
import {
  getSettings,
  updateSettings,
  getSiteInfo,
  getPricingSettings,
  getPriceListPdf
} from '../controllers/settingsController.js';
import { auth, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/public/info', getSiteInfo);
router.get('/public/pricing', getPricingSettings);
router.get('/public/price-list', getPriceListPdf);
router.get('/public/price-list.pdf', getPriceListPdf);

router.get('/', auth, adminOnly, getSettings);
router.put('/', auth, adminOnly, updateSettings);

export default router;
