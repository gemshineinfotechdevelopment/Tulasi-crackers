import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import streamifier from 'streamifier';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';

// Ensure we load the server/.env file relative to this util file
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Prefer a single CLOUDINARY_URL env var (cloudinary://key:secret@cloud_name)
if (process.env.CLOUDINARY_URL) {
  console.log('Using CLOUDINARY_URL from environment');
  cloudinary.config({ cloudinary_url: process.env.CLOUDINARY_URL });
} else {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
}

export const uploadToCloudinary = (buffer, originalname, folder = 'uploads') => {
  return new Promise((resolve, reject) => {
    try {
      const timestamp = Date.now();
      const filename = `${folder}_${timestamp}_${originalname}`.replace(/[^a-zA-Z0-9.\-_\/]/g, '_');

      const isPdf = originalname.toLowerCase().endsWith('.pdf');
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: folder,
          public_id: isPdf ? filename : filename.replace(/\.[^/.]+$/, ''),
          overwrite: true,
          resource_type: isPdf ? 'raw' : 'auto'
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload error details:', error);
            return reject(error);
          }
          resolve({ url: result.secure_url, public_id: result.public_id, raw: result });
        }
      );

      streamifier.createReadStream(buffer).pipe(uploadStream);
    } catch (err) {
      reject(err);
    }
  });
};

export const parseCloudinaryUrl = (sourceUrl) => {
  if (!sourceUrl || typeof sourceUrl !== 'string' || !sourceUrl.includes('res.cloudinary.com')) {
    return null;
  }
  try {
    const parsed = new URL(sourceUrl);
    const segments = parsed.pathname.split('/').filter(Boolean);
    const deliveryIdx = segments.findIndex(s => s === 'upload' || s === 'authenticated' || s === 'private');
    if (deliveryIdx === -1) return null;

    const deliveryType = segments[deliveryIdx];
    const maybeResource = segments[deliveryIdx - 1];
    const resourceType = ['raw', 'image', 'video'].includes(maybeResource) ? maybeResource : 'raw';
    let rest = segments.slice(deliveryIdx + 1);

    const versionIdx = rest.findIndex(s => /^v\d+$/.test(s));
    if (versionIdx !== -1) {
      rest = rest.slice(versionIdx + 1);
    } else {
      while (rest.length > 1 && (/^(fl_|c_|w_|h_|q_|f_|dpr_|e_|b_|a_|g_|l_|u_|t_|pg_)/i.test(rest[0]) || rest[0].includes(','))) {
        rest.shift();
      }
    }

    const publicId = decodeURIComponent(rest.join('/'));
    if (!publicId) return null;
    return { resourceType, deliveryType, publicId };
  } catch {
    return null;
  }
};

export const getCloudinarySignedDownloadUrl = (urlOrPublicId, options = {}) => {
  const info = typeof urlOrPublicId === 'string' && urlOrPublicId.includes('res.cloudinary.com')
    ? parseCloudinaryUrl(urlOrPublicId)
    : {
        resourceType: options.resourceType || 'raw',
        deliveryType: options.deliveryType || 'upload',
        publicId: urlOrPublicId
      };

  if (!info || !info.publicId) return null;

  if (info.resourceType === 'raw') {
    return cloudinary.utils.private_download_url(info.publicId, '', {
      resource_type: 'raw',
      type: info.deliveryType
    });
  }

  const cleanPublicId = info.publicId.replace(/\.pdf$/i, '');
  return cloudinary.utils.private_download_url(cleanPublicId, 'pdf', {
    resource_type: info.resourceType,
    type: info.deliveryType
  });
};

export const fetchPdfBuffer = async (sourceUrl) => {
  if (!sourceUrl || typeof sourceUrl !== 'string') {
    throw new Error('Invalid PDF source URL');
  }

  const cfg = cloudinary.config();
  const hasCloudinaryAuth = Boolean(cfg.api_key && cfg.api_secret);

  if (sourceUrl.includes('res.cloudinary.com') && hasCloudinaryAuth) {
    const signedUrl = getCloudinarySignedDownloadUrl(sourceUrl);
    if (signedUrl) {
      try {
        const signedRes = await axios.get(signedUrl, {
          responseType: 'arraybuffer',
          timeout: 20000
        });
        const buf = Buffer.from(signedRes.data);
        if (buf.length > 0) {
          return { buffer: buf, contentType: 'application/pdf' };
        }
      } catch (err) {
        console.warn('Signed Cloudinary PDF download failed, falling back to direct URL:', err?.response?.status || err.message);
      }
    }
  }

  const directRes = await axios.get(sourceUrl, {
    responseType: 'arraybuffer',
    timeout: 20000
  });
  const buf = Buffer.from(directRes.data);
  if (!buf.length) {
    throw new Error('Empty PDF response');
  }
  return { buffer: buf, contentType: directRes.headers['content-type'] || 'application/pdf' };
};

export const deleteFromCloudinary = async (imageUrl) => {
  try {
    if (!imageUrl) return;

    // If the input looks like a Cloudinary URL, extract public_id; otherwise treat it as public_id
    let publicId = imageUrl;
    if (imageUrl.includes('res.cloudinary.com') || imageUrl.includes('/upload/')) {
      const parts = imageUrl.split('/');
      const uploadIndex = parts.findIndex(p => p === 'upload');
      if (uploadIndex === -1) return;
      publicId = parts.slice(uploadIndex + 1).join('/');
      // remove version if present
      publicId = publicId.replace(/^v\d+\//, '');
      // strip extension
      publicId = publicId.replace(/\.[a-zA-Z0-9]+(\?.*)?$/, '');
    }

    if (!publicId) return;

    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    console.log('✓ Image deleted from Cloudinary:', publicId);
  } catch (error) {
    console.error('Cloudinary delete error:', error.message || error);
  }
};

export default {
  uploadToCloudinary,
  deleteFromCloudinary,
  parseCloudinaryUrl,
  getCloudinarySignedDownloadUrl,
  fetchPdfBuffer
};
