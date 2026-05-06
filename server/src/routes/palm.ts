import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { palmService } from '../services/palm.service';
import config from '../config';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(process.cwd(), 'uploads'));
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.upload.maxFileSize },
  fileFilter: (_req, file, cb) => {
    if (config.upload.allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Allowed: ${config.upload.allowedMimeTypes.join(', ')}`));
    }
  },
});

/**
 * POST /api/palm/analyze
 * Upload a palm image and get analysis
 */
router.post('/analyze', upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided. Use field name "image".' });
    }

    // Read file and convert to base64
    const fs = await import('fs/promises');
    const fileBuffer = await fs.readFile(req.file.path);
    const base64Image = fileBuffer.toString('base64');

    // Analyze the palm image
    const result = await palmService.analyzePalmImage(base64Image);

    // Save result
    const id = palmService.saveResult(result);

    // Clean up uploaded file
    await fs.unlink(req.file.path).catch(() => {});

    return res.json({ id, result });
  } catch (error: any) {
    console.error('Palm analysis error:', error);
    return res.status(500).json({
      error: 'Failed to analyze palm image',
      message: error.message,
    });
  }
});

/**
 * POST /api/palm/analyze-base64
 * Analyze a palm image from base64 string
 */
router.post('/analyze-base64', async (req: Request, res: Response) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: 'No image data provided. Send base64 string in "image" field.' });
    }

    const result = await palmService.analyzePalmImage(image);
    const id = palmService.saveResult(result);

    return res.json({ id, result });
  } catch (error: any) {
    console.error('Palm analysis error:', error);
    return res.status(500).json({
      error: 'Failed to analyze palm image',
      message: error.message,
    });
  }
});

/**
 * GET /api/palm/result/:id
 * Get a saved analysis result
 */
router.get('/result/:id', (req: Request, res: Response) => {
  const record = palmService.getResult(req.params.id as string);
  if (!record) {
    return res.status(404).json({ error: 'Analysis result not found' });
  }
  return res.json(record);
});

/**
 * GET /api/health
 */
router.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'palm-reader-api',
  });
});

export default router;
