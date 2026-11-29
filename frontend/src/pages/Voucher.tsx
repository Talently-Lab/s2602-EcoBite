import { Leaf } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { voucherSchema } from "@/schemas/voucher.schema";
import { formatDate, formatNumber, orderStatusLabels } from "@/lib/account-format";

export default function Voucher() {
  const { id } = useParams();
  const { state } = useLocation();
  const result = voucherSchema.safeParse(state);

  if (!result.success || result.data.id !== id) {
    return <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-white px-4 text-center text-[#2c2c2a]">
      <h1 className="text-xl font-bold">No hay datos de confirmación</h1>
      <p>La confirmación se muestra después de registrar un pedido.</p>
      <Link to="/home" className="inline-flex min-h-11 items-center font-semibold text-[#00733d] underline">Volver al inicio</Link>
    </main>;
  }

  const order = result.data;
  return <main className="flex min-h-dvh items-center justify-center bg-white px-4 py-10 text-[#2c2c2a]">
    <div className="w-full max-w-105 space-y-6 text-center">
      <img src="/images/Logo_Eb-circle-green.png" alt="EcoBite" width={96} height={96} className="mx-auto size-24 object-contain" />
      <h1 className="text-2xl font-bold">Pedido registrado</h1>
      <div className="space-y-2">
        <p>{orderStatusLabels[order.status]}</p>
        <p className="text-sm">Fecha y hora del pedido: <time dateTime={order.createdAt}>{formatDate(order.createdAt)}</time></p>
      </div>
      <section aria-label="Ahorro estimado de CO₂" className="flex items-center gap-4 rounded-2xl border border-[#E8E8E8] p-5 text-left">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#04E762] text-[#003D29]"><Leaf className="size-6" fill="currentColor" aria-hidden="true" /></span>
        <p>Con este pedido, el ahorro estimado es de <strong>{formatNumber(order.impact.co2SavedKg)} kg de CO₂</strong>.</p>
      </section>
      <Link to="/home" className="inline-flex min-h-11 items-center rounded-lg bg-[#009951] px-5 font-semibold text-white">Volver al inicio</Link>
    </div>
  </main>;
}
