import { useState } from "react";
import { Link } from "react-router-dom";
import { AccountPage, AccountSelect, PageControls, QueryFeedback } from "@/components/AccountPage";
import { useStats, useAdminRequests } from "@/hooks/useAccount";
import { requestFilterSchema } from "@/schemas/account.schema";
import type { z } from "zod";
import { formatDate, formatMoney, formatNumber, requestStatusLabels } from "@/lib/account-format";

function Stats() {
  const query = useStats();
  return <section className="space-y-4" aria-labelledby="admin-stats"><h2 id="admin-stats" className="text-xl font-bold">Estadísticas</h2><p className="text-sm">Se contabilizan únicamente los pedidos completados.</p><QueryFeedback query={query} />{query.data && !query.isError && <dl className="grid gap-4 sm:grid-cols-3">
    <div className="rounded-xl border border-[#e8e8e8] p-4"><dt>Pedidos completados</dt><dd className="mt-2 text-xl font-bold">{formatNumber(query.data.totalOrders)}</dd></div>
    <div className="rounded-xl border border-[#e8e8e8] p-4"><dt>Ingresos totales</dt><dd className="mt-2 text-xl font-bold">{formatMoney(query.data.totalRevenue)}</dd></div>
    <div className="rounded-xl border border-[#e8e8e8] p-4"><dt>CO₂ estimado ahorrado</dt><dd className="mt-2 text-xl font-bold">{formatNumber(query.data.totalCo2Saved)} kg</dd></div>
  </dl>}</section>;
}

function Requests() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<z.infer<typeof requestFilterSchema>>("PENDIENTE");
  const query = useAdminRequests(page, status);
  return <section className="space-y-4" aria-labelledby="admin-requests"><h2 id="admin-requests" className="text-xl font-bold">Solicitudes de restaurantes</h2>
    <div className="max-w-xs"><AccountSelect label="Estado de las solicitudes" value={status} onChange={(value) => {
      const parsed = requestFilterSchema.safeParse(value);
      if (parsed.success) { setStatus(parsed.data); setPage(1); }
    }} options={requestFilterSchema.options.map((value) => ({ value, label: value === "TODAS" ? "Todas" : requestStatusLabels[value] }))} /></div>
    <QueryFeedback query={query} />
    {query.data && !query.isError && <>
      {query.data.data.length === 0 ? <p>No hay solicitudes para este filtro en esta página.</p> : <ul className="space-y-3">{query.data.data.map((request) => <li key={request.id} className="space-y-2 rounded-xl border border-[#e8e8e8] p-4">
        <h3 className="text-lg font-bold">{request.restaurant.name}</h3><p>{requestStatusLabels[request.status]} · {formatDate(request.submittedAt)}</p><p>Solicitante: {request.applicant.name}</p>
        <Link to={`/admin/restaurant-requests/${request.id}`} className="inline-flex min-h-11 items-center font-semibold text-[#00733d] underline">Revisar solicitud</Link>
      </li>)}</ul>}
      <PageControls pagination={query.data.pagination} onPage={setPage} />
    </>}
  </section>;
}

export default function Admin() {
  return <AccountPage title="Administración" roles={["ADMIN_PLATAFORMA"]}><Stats /><Requests /></AccountPage>;
}
