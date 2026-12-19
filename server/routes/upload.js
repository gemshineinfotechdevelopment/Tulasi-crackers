import express from 'express';
import upload from '../middleware/upload.js';
import { uploadToCloudinary, parseCloudinaryUrl, fetchPdfBuffer } from '../utils/cloudinary.js';
import { auth, adminOnly } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// GET /api/upload/price-list-preview - Safely stream a price_lists PDF from Cloudinary
router.get('/price-list-preview', async (req, res, next) => {
  try {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    if (!rawUrl || !rawUrl.includes('res.cloudinary.com')) {
      return next(new AppError('Valid Cloudinary price list URL is required', 400));
    }

    const configuredCloud = process.env.CLOUDINARY_CLOUD_NAME;
    if (configuredCloud && !rawUrl.includes(`/${configuredCloud}/`)) {
      return next(new AppError('Unauthorized Cloudinary host', 403));
    }

    const info = parseCloudinaryUrl(rawUrl);
    if (!info || !/^price_lists\/[a-zA-Z0-9._-]+\.pdf$/i.test(info.publicId)) {
      return next(new AppError('Only price_lists PDF files are accessible via preview', 403));
    }

    const { buffer } = await fetchPdfBuffer(rawUrl);
    const isDownload = req.query.download === '1' || req.query.download === 'true';
    const disposition = isDownload ? 'attachment' : 'inline';

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `${disposition}; filename="Thulasi Crackers Pricelist.pdf"`);
    res.setHeader('Content-Length', buffer.length);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.status(200).send(buffer);
  } catch (error) {
    console.error('Price list preview error:', error?.message || error);
    next(new AppError('Failed to preview price list PDF', 502));
  }
});

// POST /api/upload - Upload single file to Cloudinary
router.post('/', auth, adminOnly, upload.single('image'), async (req, res, next) => {
  try {
    const folder = req.query.folder || req.body.folder || 'admin_uploads';

    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, req.file.originalname, folder);
      return res.json({
        success: true,
        url: result.url,
        public_id: result.public_id
      });
    }

    if (req.body.base64 || req.body.image) {
      const imageStr = req.body.base64 || req.body.image;
      if (typeof imageStr === 'string' && imageStr.startsWith('data:image')) {
        const matches = imageStr.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
        if (matches) {
          const ext = matches[1] || 'png';
          const base64Data = matches[2];
          const buffer = Buffer.from(base64Data, 'base64');
          const filename = `image_${Date.now()}.${ext}`;
          
          const result = await uploadToCloudinary(buffer, filename, folder);
          return res.json({
            success: true,
            url: result.url,
            public_id: result.public_id
          });
        }
      } else if (typeof imageStr === 'string' && (imageStr.startsWith('http://') || imageStr.startsWith('https://'))) {
        return res.json({
          success: true,
          url: imageStr,
          public_id: null
        });
      }
    }

    return next(new AppError('No image file or base64 data provided', 400));
  } catch (error) {
    console.error('Upload route error:', error);
    next(new AppError(`Cloudinary upload failed: ${error.message || error}`, 500));
  }
});

export default router;
