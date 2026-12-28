import Settings from '../models/Settings.js';
import { AppError } from '../middleware/errorHandler.js';
import { fetchPdfBuffer } from '../utils/cloudinary.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne();

    if (!settings) {
      settings = await Settings.create({});
    }

    res.json(settings);
  } catch (error) {
    next(error);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    if (Array.isArray(updateData.heroBanners)) {
      updateData.heroBanners = updateData.heroBanners
        .filter((url) => typeof url === 'string' && url.trim().length > 0)
        .slice(0, 4);
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings(updateData);
      await settings.save();
    } else {
      Object.assign(settings, updateData);
      await settings.save();
    }

    res.json({
      message: 'Settings updated successfully',
      settings
    });
  } catch (error) {
    next(error);
  }
};

export const getSiteInfo = async (req, res, next) => {
  try {
    let settings = await Settings.findOne();

    if (!settings) {
      settings = new Settings();
    }

    const info = {
      siteName: settings.siteName,
      siteDescription: settings.siteDescription || '',
      logo: settings.logo || '',
      favicon: settings.favicon || '',
      contact: settings.contact || {},
      socialLinks: settings.socialLinks || {},
      currency: settings.currency,
      discountPercent: settings.discountPercent,
      minimumPurchaseAmount: settings.minimumPurchaseAmount,
      minPurchaseOutsideTN: settings.minPurchaseOutsideTN,
      freeDeliveryThreshold: settings.freeDeliveryThreshold,
      deliveryCharge: settings.deliveryCharge,
      maintenanceMode: settings.maintenanceMode,
      maintenanceMessage: settings.maintenanceMessage || '',
      news: settings.news || '',
      billing: settings.billing || {},
      enablePackingCharge: settings.enablePackingCharge !== undefined ? settings.enablePackingCharge : true,
      youtubeVideos: settings.youtubeVideos || [],
      priceListPdf: settings.priceListPdf || '',
      heroBanners: settings.heroBanners || [],
      noticeBanners: settings.noticeBanners || []
    };

    res.json(info);
  } catch (error) {
    next(error);
  }
};

export const getPricingSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne();

    if (!settings) {
      settings = new Settings();
    }

    const pricing = {
      discountPercent: settings.discountPercent,
      minimumPurchaseAmount: settings.minimumPurchaseAmount,
      minPurchaseOutsideTN: settings.minPurchaseOutsideTN,
      freeDeliveryThreshold: settings.freeDeliveryThreshold,
      deliveryCharge: settings.deliveryCharge
    };

    res.json(pricing);
  } catch (error) {
    next(error);
  }
};

export const getPriceListPdf = async (req, res, next) => {
  try {
    const settings = await Settings.findOne();
    const pdfUrl = settings?.priceListPdf;

    if (!pdfUrl) {
      return next(new AppError('Price list PDF has not been uploaded yet', 404));
    }

    let buffer;
    if (pdfUrl.startsWith('/uploads/')) {
      const localPath = path.join(__dirname, '..', 'public', pdfUrl.replace(/^\/+/, '').split('?')[0]);
      buffer = await fs.promises.readFile(localPath);
    } else {
      const result = await fetchPdfBuffer(pdfUrl);
      buffer = result.buffer;
    }

    const isDownload = req.query.download === '1' || req.query.download === 'true';
    const disposition = isDownload ? 'attachment' : 'inline';

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `${disposition}; filename="Thulasi Crackers Pricelist.pdf"`);
    res.setHeader('Content-Length', buffer.length);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.status(200).send(buffer);
  } catch (error) {
    console.error('Error serving price list PDF:', error?.message || error);
    next(new AppError('Failed to load price list PDF', 502));
  }
};
