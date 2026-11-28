import { useState } from "react";
import { Link } from "react-router-dom";
import { AccountPage, PageControls, QueryFeedback } from "@/components/AccountPage";
import { useOrders } from "@/hooks/useAccount";
import { formatDate, formatMoney, orderStatusLabels } from "@/lib/account-format";

function OrderList() {
  const [page, setPage] = useState(1);
  const query = useOrders(page);
  return <>
    <QueryFeedback query={query} />
    {query.data && !query.isError && <>
      {query.data.data.length === 0 ? <p>Todavía no tenés pedidos en esta página.</p> : <ul className="space-y-4">{query.data.data.map((order) => <li key={order.id} className="space-y-2 rounded-xl border border-[#e8e8e8] p-4">
        <h2 className="text-lg font-bold">{order.restaurant.name}</h2>
        <p>{formatDate(order.createdAt)} · {orderStatusLabels[order.status]}</p>
        <p className="font-semibold">{formatMoney(order.total)}</p>
        <Link to={`/orders/${order.id}`} className="inline-flex min-h-11 items-center font-semibold text-[#00733d] underline">Ver pedido</Link>
      </li>)}</ul>}
      <PageControls pagination={query.data.pagination} onPage={setPage} />
    </>}
  </>;
}

export default function Orders() {
  return <AccountPage title="Mis pedidos"><OrderList /></AccountPage>;
}
