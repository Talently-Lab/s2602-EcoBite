import { AccountPage, QueryFeedback } from "@/components/AccountPage";
import { useImpact } from "@/hooks/useAccount";
import { formatNumber } from "@/lib/account-format";

function Impact() {
  const query = useImpact();
  return <><QueryFeedback query={query} />{query.data && !query.isError && <>
    <p>Tu acumulado incluye únicamente pedidos completados. Los pedidos en preparación y cancelados no suman.</p>
    <dl className="grid gap-4 sm:grid-cols-3">
      <div className="rounded-xl border border-[#e8e8e8] p-5"><dt>CO₂ estimado ahorrado</dt><dd className="mt-2 text-2xl font-bold text-[#00733d]">{formatNumber(query.data.totalCo2SavedKg)} kg</dd></div>
      <div className="rounded-xl border border-[#e8e8e8] p-5"><dt>Envases evitados</dt><dd className="mt-2 text-2xl font-bold text-[#00733d]">{formatNumber(query.data.totalContainersAvoided)}</dd></div>
      <div className="rounded-xl border border-[#e8e8e8] p-5"><dt>Pedidos completados</dt><dd className="mt-2 text-2xl font-bold text-[#00733d]">{formatNumber(query.data.totalOrders)}</dd></div>
    </dl>
  </>}</>;
}

export default function MyImpact() {
  return <AccountPage title="Mi impacto ambiental"><Impact /></AccountPage>;
}
