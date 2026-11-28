import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AccountPage, QueryFeedback } from "@/components/AccountPage";
import { RestaurantRequestInfo } from "@/components/RestaurantRequestInfo";
import { Button } from "@/components/ui/button";
import { useAdminRequest, useReviewRequest } from "@/hooks/useAccount";

function Detail({ id }: { id: string }) {
  const query = useAdminRequest(id);
  const mutation = useReviewRequest();
  const [action, setAction] = useState<"approve" | "reject" | null>(null);
  const request = mutation.data ?? query.data;
  return <>
    <Link to="/admin" className="inline-flex min-h-11 items-center text-[#00733d] underline">Volver a administración</Link>
    <QueryFeedback query={query} />
    {request && !query.isError && <>
      <RestaurantRequestInfo request={request} />
      <p>Solicitante: {request.applicant.name} · {request.applicant.email}</p>
      {request.reviewedBy && <p>Revisada por: {request.reviewedBy.name}</p>}
      {request.status === "PENDIENTE" && <fieldset disabled={mutation.isPending || query.isFetching} className="space-y-4">
        <div className="flex flex-wrap gap-3"><Button type="button" onClick={() => { mutation.reset(); setAction("approve"); }}>Aprobar</Button><Button type="button" variant="destructive" onClick={() => { mutation.reset(); setAction("reject"); }}>Rechazar</Button></div>
        {action && <div className="space-y-3 rounded-xl border border-[#e8e8e8] p-4">
          <p>{action === "approve" ? "Al aprobar se creará el restaurante, se habilitará al solicitante como administrador del local y se enviará un email de aprobación." : "La solicitud quedará rechazada. El solicitante podrá volver a aplicar con otro email."}</p>
          <div className="flex flex-wrap gap-3"><Button type="button" onClick={() => {
            if (!mutation.isPending) mutation.mutate({ id, action }, { onSuccess: () => setAction(null), onError: () => { void query.refetch(); } });
          }}>{mutation.isPending ? "Guardando…" : action === "approve" ? "Confirmar aprobación" : "Confirmar rechazo"}</Button><Button type="button" variant="outline" onClick={() => setAction(null)}>Cancelar</Button></div>
        </div>}
      </fieldset>}
    </>}
    {mutation.isError && <p role="alert" className="text-destructive">{mutation.error.message}</p>}
    {mutation.isSuccess && <p role="status">Solicitud actualizada.</p>}
  </>;
}

export default function AdminRequestDetail() {
  const { id = "" } = useParams();
  return <AccountPage title="Revisar solicitud" roles={["ADMIN_PLATAFORMA"]}><Detail key={id} id={id} /></AccountPage>;
}
