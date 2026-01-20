
import { z } from 'zod';
import { UNITS } from '@/lib/constants';

export const productSchema = z.object({
  barcode: z.string().min(1, "Barcode is required"),
  product_name: z.string().min(1, "Product name is required"),
  brand: z.string().optional().default(''),
  category: z.string().optional().default(''),
  mrp: z.coerce.number().min(0, "MRP must be a positive number"),
  selling_price: z.coerce.number().min(0, "Selling price must be a positive number"),
  gst: z.coerce.number().min(0).optional(),
  unit: z.enum(UNITS).optional(),
});

export type Product = z.infer<typeof productSchema>;
