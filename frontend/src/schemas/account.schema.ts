import { z } from "zod";
import { voucherSchema } from "./voucher.schema";

export const roleSchema = z.enum(["CLIENTE", "RESTAURANTE_ADMIN", "ADMIN_PLATAFORMA"]);
const zoneSchema = z.object({ id: z.uuid(), name: z.string() });
const amount = z.number().finite().nonnegative();
export const profileSchema = z.object({
  id: z.uuid(), name: z.string(), email: z.string(), role: roleSchema,
  phone: z.string().nullable(), address: z.string().nullable(), habitualZone: zoneSchema.nullable(),
});
export const profileFormSchema = z.object({
  phone: z.string().trim().max(30), address: z.string().trim().max(200),
  zoneId: z.union([z.uuid(), z.literal("")]),
});
export const paginationSchema = z.object({
  page: z.number().int().positive(), limit: z.number().int().positive(),
  total: z.number().int().nonnegative(), totalPages: z.number().int().nonnegative(),
});
const orderItemSchema = z.object({
  productId: z.uuid(), name: z.string(), quantity: z.number().int().positive(),
  unitPrice: amount, subtotal: amount,
});
const orderBaseSchema = z.object({
  id: z.uuid(), status: voucherSchema.shape.status, createdAt: z.iso.datetime(),
  deliveryAddress: z.string(), destinationZone: zoneSchema,
  transportType: z.enum(["BICICLETA", "VEHICULO_ELECTRICO"]),
  total: amount, items: z.array(orderItemSchema),
});
export const orderSchema = orderBaseSchema.extend({
  restaurant: zoneSchema,
  impact: z.object({ distanceKm: amount, co2SavedKg: amount, containersAvoided: amount, plasticAvoidedG: amount }),
});
export const restaurantOrderSchema = orderBaseSchema.extend({ customer: z.object({ name: z.string() }) });
export const impactSchema = z.object({ totalCo2SavedKg: amount, totalContainersAvoided: amount, totalOrders: amount });
export const statsSchema = z.object({ totalOrders: amount, totalRevenue: amount, totalCo2Saved: amount });
export const categorySchema = z.object({
  key: z.enum(["COMIDA_SALUDABLE", "COMIDA_DE_ESTACION", "COMIDA_VEGANA", "COMIDA_CASERA"]), label: z.string(),
});
export const requestFormSchema = z.object({
  name: z.string().trim().min(1, "Ingresá el nombre.").max(120),
  category: categorySchema.shape.key, zoneId: z.uuid("Elegí un barrio."),
  address: z.string().trim().min(1, "Ingresá la dirección.").max(200),
  description: z.string().trim().max(500), email: z.email("Ingresá un email válido.").max(254),
  commitmentAccepted: z.boolean().refine(Boolean, "Debés aceptar el compromiso de buenas prácticas."),
});
export const requestSchema = z.object({
  id: z.uuid(), status: z.enum(["PENDIENTE", "APROBADA", "RECHAZADA"]),
  restaurant: z.object({ name: z.string(), address: z.string(), description: z.string().nullable(), email: z.string(), category: z.string() }),
  zone: zoneSchema, commitmentAcceptedAt: z.iso.datetime(), submittedAt: z.iso.datetime(), reviewedAt: z.iso.datetime().nullable(),
});
export const adminRequestSchema = requestSchema.extend({
  applicant: z.object({ id: z.uuid(), name: z.string(), email: z.string() }),
  reviewedBy: z.object({ id: z.uuid(), name: z.string() }).nullable(),
});
export const requestFilterSchema = z.enum(["PENDIENTE", "APROBADA", "RECHAZADA", "TODAS"]);
export const packagingSchema = z.object({
  id: z.uuid(), name: z.string(), traditionalMaterial: z.string(), ecoMaterial: z.string(),
  gramsPlasticAvoided: amount, usualUse: z.string().nullable(),
});
export const productFormSchema = z.object({
  name: z.string().trim().min(1, "Ingresá el nombre.").max(120),
  foodCategory: z.string().trim().min(1, "Ingresá la categoría.").max(100),
  price: z.number().positive().max(99999999.99).refine((value) => /^\d+(\.\d{1,2})?$/.test(String(value)), "Usá como máximo dos decimales."),
  available: z.boolean(),
  packagings: z.array(z.object({ packagingId: z.uuid(), unitsPerPackage: z.number().int().min(1).max(2147483647) }))
    .min(1, "Seleccioná al menos un envase.")
    .refine((items) => new Set(items.map((item) => item.packagingId)).size === items.length, "No repitas envases."),
});
export const productSchema = z.object({
  id: z.uuid(), name: z.string(), category: z.string(), price: amount, available: z.boolean(),
  packagings: z.array(z.object({ id: z.uuid(), name: z.string(), unitsPerPackage: z.number().int().positive() })),
});
export const ownRestaurantSchema = z.object({
  id: z.uuid(), name: z.string(), address: z.string(), email: z.string(), category: z.string(),
  description: z.string().nullable(), active: z.boolean(), isEco: z.boolean(), zone: zoneSchema,
});

export type Profile = z.infer<typeof profileSchema>;
export type Order = z.infer<typeof orderSchema>;
export type RestaurantOrder = z.infer<typeof restaurantOrderSchema>;
export type RestaurantRequest = z.infer<typeof requestSchema>;
export type AdminRequest = z.infer<typeof adminRequestSchema>;
export type Pagination = z.infer<typeof paginationSchema>;
