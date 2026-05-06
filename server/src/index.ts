import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import config from './config';
import palmRouter from './routes/palm';

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Routes
app.use('/api/palm', palmRouter);

// Root endpoint
app.get('/', (_req, res) => {
  res.json({
    name: 'Palm Reader API',
    version: '1.0.0',
    description: 'AI-powered palm reading service using Qwen-VL',
    endpoints: {
      analyze: 'POST /api/palm/analyze (multipart file upload)',
      analyzeBase64: 'POST /api/palm/analyze-base64 (JSON body)',
      result: 'GET /api/palm/result/:id',
      health: 'GET /api/health',
    },
  });
});

// Error handling middleware
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File too large. Maximum size is 10MB.' });
  }

  if (err.message?.includes('Invalid file type')) {
    return res.status(400).json({ error: err.message });
  }

  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`🔮 Palm Reader API running on http://localhost:${PORT}`);
  console.log(`📖 API docs: http://localhost:${PORT}/`);
  if (!config.dashscope.apiKey) {
    console.warn('⚠️  DASHSCOPE_API_KEY is not set. Analysis will fail without it.');
  }
});

export default app;
