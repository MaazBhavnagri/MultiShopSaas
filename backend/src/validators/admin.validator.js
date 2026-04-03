const { z } = require('zod');

const loginSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const createMenuItemSchema = z.object({
  category_id: z.string().uuid('Invalid category ID'),
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(500).optional().nullable(),
  price: z.number().positive('Price must be positive'),
  image_url: z.string().url().optional().nullable(),
  is_available: z.boolean().default(true),
  variants: z
    .array(
      z.object({
        name: z.string().min(1),
        price_modifier: z.number().default(0),
      })
    )
    .optional()
    .default([]),
  display_order: z.number().int().nonnegative().default(0),
});

const updateMenuItemSchema = createMenuItemSchema.partial();

const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'accepted', 'preparing', 'ready', 'completed', 'cancelled']),
});

const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(80),
  display_order: z.number().int().nonnegative().default(0),
});

module.exports = {
  loginSchema,
  createMenuItemSchema,
  updateMenuItemSchema,
  updateOrderStatusSchema,
  createCategorySchema,
};
