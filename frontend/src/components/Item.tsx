import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/context/cart-store";
import type { RestaurantProduct } from "@/types/restaurant";

type ItemProps = RestaurantProduct & {
  restaurantId: string;
  restaurantName: string;
  description?: string;
  imageSrc?: string;
  imageAlt?: string;
  tag?: string;
  layout?: "vertical" | "horizontal";
  className?: string;
};

const priceFormat = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });

export const Item = ({ ...product }: ItemProps) => {
  const addItem = useCartStore((s) => s.addItem);
  const quantity = useCartStore((s) => s.items.find((item) => item.productId === product.id)?.quantity ?? 0);
  const buttonLabel = product.available ? <>Agregar{quantity > 0 && <span className="sm:hidden"> ({quantity})</span>}</> : "No disponible";

  const handleAddToCart = () => {
    if (!product.available) return;
    addItem({
      productId: product.id,
      restaurantId: product.restaurantId,
      restaurantName: product.restaurantName,
      name: product.name,
      price: product.price,
      image: product.imageSrc ?? "/images/image-dish.webp",
    });
  };

  const cardClassName = cn(
    "gap-0 overflow-hidden rounded-2xl border border-[#e8e8e8]! bg-white! py-0 ring-0 shadow-sm",
    product.className
  );

  if (product.layout === "horizontal") {
    return (
      <Card className={cardClassName}>
        <CardContent className="flex flex-col justify-center gap-3 p-3 sm:min-h-[174px] sm:flex-row sm:items-center sm:gap-4 sm:p-4">
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
            <img
              src={product.imageSrc ?? "/images/image-dish.webp"}
              alt={product.imageAlt ?? `Imagen ilustrativa de ${product.name}`}
              loading="lazy"
              className="size-20 shrink-0 rounded-lg object-cover sm:size-22"
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <CardTitle className="text-base font-bold leading-5 text-[#2c2c2a] sm:text-xl sm:leading-6">
                {product.name}
              </CardTitle>
              {product.description && <p className="mt-1 text-sm text-[#6b6b6b]">{product.description}</p>}
              <span className="mt-3 text-sm font-bold text-[#00733d]">
                {priceFormat.format(product.price)}
              </span>
            </div>
          </div>
          <Button
            type="button"
            onClick={handleAddToCart}
            aria-label={product.available ? `Agregar ${product.name} al carrito` : `${product.name}: no disponible`}
            disabled={!product.available}
            className="h-11 w-full rounded-lg bg-[#009951]! text-sm font-bold text-white! sm:h-10 sm:w-auto sm:shrink-0 sm:px-6"
          >
            {buttonLabel}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cardClassName}>
      <CardContent className="grid flex-1 grid-cols-[80px_minmax(0,1fr)] items-start gap-x-3 gap-y-0 p-3 sm:flex sm:flex-col sm:gap-0 sm:p-4">
        <img
          src={product.imageSrc ?? "/images/image-dish.webp"}
          alt={product.imageAlt ?? `Imagen ilustrativa de ${product.name}`}
          loading="lazy"
          className="col-start-1 row-span-4 row-start-1 h-20 w-full rounded-lg object-cover sm:h-44"
        />
        {product.tag && <span className="col-start-2 row-start-2 mt-2 rounded-full bg-[#ffdbb2] px-2 py-1 text-sm font-bold text-black sm:mt-3">{product.tag}</span>}
        <CardTitle className="col-start-2 row-start-1 text-base font-bold leading-5 text-black sm:mt-3 sm:text-xl sm:leading-6">
          {product.name}
        </CardTitle>
        {product.description && <p className="col-start-2 row-start-3 mt-2 text-sm leading-5 text-[#6b6b6b] sm:mt-3 sm:mb-4">{product.description}</p>}
        <div className="col-start-2 row-start-4 flex w-full flex-wrap items-center justify-between gap-2 pt-3 sm:mt-auto sm:flex-nowrap sm:gap-3 sm:pt-4">
          <span className="text-sm font-bold text-[#00733d]">
            {priceFormat.format(product.price)}
          </span>
          <Button
            type="button"
            onClick={handleAddToCart}
            aria-label={product.available ? `Agregar ${product.name} al carrito` : `${product.name}: no disponible`}
            disabled={!product.available}
            className="h-11 rounded-lg bg-[#009951]! px-4 text-sm font-bold text-white! sm:h-10 sm:px-6"
          >
            {buttonLabel}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
