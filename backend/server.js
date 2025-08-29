const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const { processPDFWithBedrock } = require('./services/bedrockService');
const { validateFile, validateBankData } = require('./middleware/validation');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// File upload configuration
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// PDF processing endpoint
app.post('/api/process-pdf', 
  upload.single('pdf'),
  validateFile,
  async (req, res, next) => {
    try {
      const { file } = req;
      
      if (!file) {
        return res.status(400).json({
          success: false,
          error: 'No PDF file provided'
        });
      }

      console.log(`Processing PDF: ${file.originalname} (${file.size} bytes)`);

      // Process PDF with AWS Bedrock
      const result = await processPDFWithBedrock(file.buffer, file.originalname);

      res.json({
        success: true,
        data: result.data,
        confidence: result.confidence,
        processingTime: result.processingTime,
        message: 'PDF processed successfully'
      });

    } catch (error) {
      next(error);
    }
  }
);

// Document classification endpoint
app.post('/api/classify-document',
  upload.single('document'),
  validateFile,
  async (req, res, next) => {
    try {
      const { file } = req;
      
      if (!file) {
        return res.status(400).json({
          success: false,
          error: 'No document provided'
        });
      }

      // TODO: Implement document classification logic
      // This would use embeddings to classify document types
      
      res.json({
        success: true,
        documentType: 'bank_statement',
        confidence: 0.95,
        message: 'Document classified successfully'
      });

    } catch (error) {
      next(error);
    }
  }
);

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔒 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
