import { Leaf } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { AccountPage, QueryFeedback } from "@/components/AccountPage";
import { useOrder } from "@/hooks/useAccount";
import { formatNumber, orderStatusLabels } from "@/lib/account-format";

function Confirmation() {
  const { id = "" } = useParams();
  const query = useOrder(id);
  return <>
    <QueryFeedback query={query} />
    {query.data && !query.isError && <div className="mx-auto w-full max-w-105 space-y-6 text-center">
      <img src="/images/Logo_Eb-circle-green.png" alt="EcoBite" width={96} height={96} className="mx-auto size-24 object-contain" />
      <h2 className="text-2xl font-bold">Pedido registrado</h2>
      <p>{orderStatusLabels[query.data.status]}</p>
      <section aria-label="Ahorro estimado de CO₂" className="flex items-center gap-4 rounded-2xl border border-[#E8E8E8] p-5 text-left">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#04E762] text-[#003D29]"><Leaf className="size-6" fill="currentColor" aria-hidden="true" /></span>
        <p>Con este pedido, el ahorro estimado es de <strong>{formatNumber(query.data.impact.co2SavedKg)} kg de CO₂</strong>.</p>
      </section>
      <Link to={`/orders/${query.data.id}`} className="inline-flex min-h-11 items-center rounded-lg bg-[#009951] px-5 font-semibold text-white">Ver detalle del pedido</Link>
      <Link to="/home" className="block font-semibold text-[#00733d] underline">Volver al inicio</Link>
    </div>}
  </>;
}

export default function Voucher() {
  return <AccountPage title="Confirmación del pedido"><Confirmation /></AccountPage>;
}
