const { z } = require('zod');

const createOrderSchema = z.object({
  shop_id: z.string().uuid('Invalid shop ID'),
  customer_name: z.string().min(1, 'Name is required').max(80).trim(),
  customer_phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  payment_method: z.enum(['online', 'counter'], {
    errorMap: () => ({ message: 'Payment method must be "online" or "counter"' }),
  }),
  items: z
    .array(
      z.object({
        menu_item_id: z.string().uuid('Invalid menu item ID'),
        quantity: z.number().int().positive('Quantity must be at least 1'),
        variant: z.string().optional().nullable(),
        unit_price: z.number().positive('Price must be positive'),
      })
    )
    .min(1, 'Order must have at least one item'),
  total_amount: z.number().positive('Total must be positive'),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'accepted', 'preparing', 'ready', 'completed', 'cancelled']),
});

module.exports = { createOrderSchema, updateOrderStatusSchema };
