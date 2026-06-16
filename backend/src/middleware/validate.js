const { z } = require('zod');

// ── Schemas ───────────────────────────────────────────────────
const registerSchema = z.object({
  name:     z.string().min(2).max(100).trim(),
  email:    z.string().email().toLowerCase(),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
});

const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1, 'Password required'),
});

const createTodoSchema = z.object({
  title:       z.string().min(1).max(255).trim(),
  description: z.string().max(2000).optional(),
  priority:    z.enum(['low', 'medium', 'high']).default('medium'),
  due_date:    z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
});

const updateTodoSchema = z.object({
  title:       z.string().min(1).max(255).trim().optional(),
  description: z.string().max(2000).optional().nullable(),
  completed:   z.boolean().optional(),
  priority:    z.enum(['low', 'medium', 'high']).optional(),
  due_date:    z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
});

// ── Middleware factory ────────────────────────────────────────
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.errors.map((e) => ({
      field:   e.path.join('.'),
      message: e.message,
    }));
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }
  req.body = result.data;
  next();
};

module.exports = { validate, registerSchema, loginSchema, createTodoSchema, updateTodoSchema };
