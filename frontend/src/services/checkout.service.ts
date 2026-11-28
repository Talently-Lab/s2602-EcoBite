import { z } from "zod";
import type { CartItem } from "@/types/cart";
import { voucherSchema } from "@/schemas/voucher.schema";
import { accountRequest } from "@/services/account.service";

const zonesSchema = z.array(z.object({ id: z.uuid(), name: z.string(), distanceKm: z.number().finite().nonnegative() }));

export const getDeliveryZones = () => accountRequest("/zones", zonesSchema);

export const createOrder = async (
  input: { destinationZoneId: string; deliveryAddress: string; items: CartItem[] },
  accessToken?: string,
) => {
  if (!accessToken) throw new Error("Iniciá sesión para confirmar tu pedido.");
  const restaurantId = input.items[0]?.restaurantId;
  if (!restaurantId) throw new Error("Agregá productos de un restaurante para confirmar tu pedido.");
  if (input.items.some((item) => item.restaurantId !== restaurantId)) {
    throw new Error("Cada pedido debe ser de un solo restaurante. Revisá los productos de tu carrito.");
  }
  return (await accountRequest("/orders", z.object({ order: voucherSchema }), accessToken, "POST", {
    restaurantId,
    destinationZoneId: input.destinationZoneId,
    deliveryAddress: input.deliveryAddress.trim(),
    transportType: "BICICLETA",
    items: input.items.map(({ productId, quantity }) => ({ productId, quantity })),
  })).order;
};
