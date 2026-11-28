import type { RestaurantRequest } from "@/schemas/account.schema";
import { formatDate, requestStatusLabels } from "@/lib/account-format";

export function RestaurantRequestInfo({ request }: { request: RestaurantRequest }) {
  return <article className="space-y-2 rounded-xl border border-[#e8e8e8] p-5">
    <h2 className="text-xl font-bold">{request.restaurant.name}</h2>
    <p>Estado: {requestStatusLabels[request.status]}</p>
    <p>{request.restaurant.category} · {request.restaurant.email}</p>
    <p>{request.restaurant.address}, {request.zone.name}</p>
    {request.restaurant.description && <p className="whitespace-pre-wrap">{request.restaurant.description}</p>}
    <p className="text-sm">Enviada: {formatDate(request.submittedAt)}</p>
    <p className="text-sm">Compromiso aceptado: {formatDate(request.commitmentAcceptedAt)}</p>
    {request.reviewedAt && <p className="text-sm">Revisada: {formatDate(request.reviewedAt)}</p>}
  </article>;
}
