import type { Order, RestaurantOrder } from "@/schemas/account.schema";
import { formatDate, formatMoney, formatNumber, orderStatusLabels } from "@/lib/account-format";

export function OrderInfo({ order }: { order: Order | RestaurantOrder }) {
  return <article className="space-y-3 rounded-xl border border-[#e8e8e8] p-4 sm:p-6">
    <h2 className="break-all text-lg font-bold">Pedido {order.id}</h2>
    <p>{orderStatusLabels[order.status]} · {formatDate(order.createdAt)}</p>
    {"restaurant" in order && <p>Restaurante: {order.restaurant.name}</p>}
    {"customer" in order && <p>Cliente: {order.customer.name}</p>}
    <p>Entrega: {order.deliveryAddress}, {order.destinationZone.name}</p>
    <p>Transporte: {order.transportType === "BICICLETA" ? "Bicicleta" : "Vehículo eléctrico"}</p>
    <ul className="divide-y divide-[#e8e8e8]">{order.items.map((item) => <li key={item.productId} className="flex flex-wrap justify-between gap-3 py-2"><span>{item.quantity} × {item.name} ({formatMoney(item.unitPrice)} c/u)</span><span>{formatMoney(item.subtotal)}</span></li>)}</ul>
    <p className="font-bold">Total: {formatMoney(order.total)}</p>
    {"impact" in order && <dl className="grid gap-3 text-sm sm:grid-cols-2">
      <div><dt>CO₂ estimado ahorrado</dt><dd>{formatNumber(order.impact.co2SavedKg)} kg</dd></div>
      <div><dt>Distancia estimada</dt><dd>{formatNumber(order.impact.distanceKm)} km</dd></div>
      <div><dt>Envases evitados</dt><dd>{order.impact.containersAvoided}</dd></div>
      <div><dt>Plástico evitado</dt><dd>{formatNumber(order.impact.plasticAvoidedG)} g</dd></div>
    </dl>}
  </article>;
}
