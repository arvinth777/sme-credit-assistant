const Joi = require('joi');

/**
 * Validate uploaded file
 */
const validateFile = (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    // Check file size
    const maxSize = 20 * 1024 * 1024; // 20MB
    if (req.file.size > maxSize) {
      return res.status(400).json({
        success: false,
        error: `File size exceeds maximum limit of ${maxSize / 1024 / 1024}MB`
      });
    }

    // Check file type
    if (req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({
        success: false,
        error: 'Only PDF files are allowed'
      });
    }

    // Check filename
    if (!req.file.originalname || req.file.originalname.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid filename'
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Validate bank data structure
 */
const validateBankData = (req, res, next) => {
  try {
    const schema = Joi.object({
      data: Joi.array().items(
        Joi.object({
          month: Joi.string().pattern(/^\d{4}-\d{2}$/).required(),
          inflows: Joi.number().min(0).required(),
          outflows: Joi.number().min(0).required(),
          closing_balance: Joi.number().required()
        })
      ).min(1).required()
    });

    const { error } = schema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: `Validation error: ${error.details[0].message}`
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Validate API request body
 */
const validateRequestBody = (schema) => {
  return (req, res, next) => {
    try {
      const { error } = schema.validate(req.body);
      
      if (error) {
        return res.status(400).json({
          success: false,
          error: `Validation error: ${error.details[0].message}`
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  validateFile,
  validateBankData,
  validateRequestBody
};
