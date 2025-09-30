const Joi = require('joi');

// Validation middleware factory
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    next();
  };
};

// Validation schemas
const schemas = {
  signup: Joi.object({
    name: Joi.string().min(2).max(100).required().messages({
      'string.empty': 'Name is required',
      'string.min': 'Name must be at least 2 characters',
      'string.max': 'Name cannot exceed 100 characters'
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Must be a valid email address',
      'string.empty': 'Email is required'
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'Password must be at least 6 characters',
      'string.empty': 'Password is required'
    }),
    company_name: Joi.string().max(200).allow('', null),
    phone: Joi.string().max(20).allow('', null)
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  client: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    company: Joi.string().max(200).allow('', null),
    phone: Joi.string().max(20).allow('', null),
    address: Joi.string().allow('', null),
    city: Joi.string().max(100).allow('', null),
    state: Joi.string().max(100).allow('', null),
    zip_code: Joi.string().max(20).allow('', null),
    country: Joi.string().max(100).default('United States'),
    notes: Joi.string().allow('', null)
  }),

  invoice: Joi.object({
    client_id: Joi.number().integer().positive().required(),
    date: Joi.date().iso().required(),
    due_date: Joi.date().iso().min(Joi.ref('date')).required(),
    items: Joi.array().min(1).items(
      Joi.object({
        description: Joi.string().min(1).max(500).required(),
        quantity: Joi.number().positive().required(),
        rate: Joi.number().min(0).required(),
        unit: Joi.string().max(50).default('hours')
      })
    ).required(),
    tax_rate: Joi.number().min(0).max(100).default(0),
    discount: Joi.number().min(0).default(0),
    notes: Joi.string().allow('', null),
    terms: Joi.string().allow('', null),
    template_id: Joi.number().integer().min(1).default(1),
    currency: Joi.string().length(3).uppercase().default('USD')
  }),

  updateInvoiceStatus: Joi.object({
    status: Joi.string().valid('draft', 'sent', 'paid', 'overdue', 'cancelled').required()
  })
};

module.exports = {
  validate,
  schemas
};
