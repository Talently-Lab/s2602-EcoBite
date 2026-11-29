import { z } from "zod";

export const voucherSchema = z.object({
  id: z.uuid(),
  createdAt: z.iso.datetime(),
  status: z.enum(["PENDIENTE", "EN_PREPARACION", "COMPLETADO", "CANCELADO"]),
  impact: z.object({ co2SavedKg: z.number().finite().nonnegative() }),
});

export type VoucherData = z.infer<typeof voucherSchema>;
