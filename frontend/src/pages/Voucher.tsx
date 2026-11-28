import { Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/context/cart-store";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { voucherSchema } from "@/schemas/voucher.schema";

export default function Voucher() {
  const navigate = useNavigate();
  const clearCart = useCartStore((s) => s.clear);
  const { state } = useLocation();
  const result = voucherSchema.safeParse(state);

  if (!result.success) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-4 text-center text-[#2C2C2A]">
        <h1 className="text-xl font-bold">No hay datos de confirmación</h1>
        <p>Completá el checkout para ver la confirmación de tu pedido.</p>
        <Link to="/home" className="min-h-11 rounded-sm font-semibold text-[#00733d] underline focus-visible:outline-2 focus-visible:outline-offset-2">Volver al inicio</Link>
      </main>
    );
  }

  const co2SavedKg = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 3 }).format(result.data.co2SavedKg);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-white px-4 py-10 text-[#2C2C2A]">
      <div className="w-full max-w-105 text-center">
        <img src="/images/Logo_Eb-circle-green.png" alt="EcoBite" width={96} height={96} className="mx-auto size-24 object-contain" />
        <h1 className="mt-8 text-2xl font-bold">¡Pedido confirmado!</h1>
        <p className="mt-3 text-base text-[#545454]">Tu pedido está en preparación.</p>
        <section aria-label="Ahorro estimado de CO₂" className="mt-8 flex items-center gap-4 rounded-2xl border border-[#E8E8E8] p-5 text-left">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#04E762] text-[#003D29]">
            <Leaf className="size-6" fill="currentColor" aria-hidden="true" />
          </span>
          <p className="text-base leading-6">Con este pedido ahorraste <strong>{co2SavedKg} kg de CO₂</strong> (estimado)</p>
        </section>
        <Button type="button" onClick={() => { clearCart(); navigate("/home"); }} className="mt-8 bg-[#009951]! text-white!">
          Volver al inicio
        </Button>
      </div>
    </main>
  );
}
