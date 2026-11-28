import { Link, useParams } from "react-router-dom";
import { AccountPage, QueryFeedback } from "@/components/AccountPage";
import { OrderInfo } from "@/components/OrderInfo";
import { useOrder } from "@/hooks/useAccount";

function Detail() {
  const { id = "" } = useParams();
  const query = useOrder(id);
  return <><Link to="/orders" className="inline-flex min-h-11 items-center text-[#00733d] underline">Volver a mis pedidos</Link><QueryFeedback query={query} />{query.data && !query.isError && <OrderInfo order={query.data} />}</>;
}

export default function OrderDetail() {
  return <AccountPage title="Detalle del pedido"><Detail /></AccountPage>;
}
