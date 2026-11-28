import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ChevronRight, ShoppingCart } from "lucide-react";
import { MainLayout } from "@/pages/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Item } from "@/components/Item";
import { useRestaurantById } from "@/hooks/useRestaurants";
import { useCartStore } from "@/context/cart-store";
import { menuCategoryLabel, visibleMenuCategories } from "@/lib/menu-categories";

const categoryDescriptions: Record<string, string> = {
  "Bowls y ensaladas": "Color, frescura y buenos ingredientes en cada bocado.",
  "Platos principales": "Recetas para disfrutar sin apuro.",
  "Para acompañar": "Un extra para completar tu plato.",
  Postres: "Un final dulce, hecho simple.",
  Bebidas: "Frescas para acompañar lo que elijas.",
};
const categoryOrder = Object.keys(categoryDescriptions);

const RestaurantDetail = () => {
  const { id } = useParams();
  const { restaurant, loading, error, refetch } = useRestaurantById(id ?? "");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const items = useCartStore((s) => s.items);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );
  const categories = Array.from(new Set(restaurant?.products.map((product) => product.category))).sort(
    (a, b) => (categoryOrder.indexOf(a) < 0 ? 99 : categoryOrder.indexOf(a)) - (categoryOrder.indexOf(b) < 0 ? 99 : categoryOrder.indexOf(b)),
  );
  const selectedCategory = categories.includes(activeCategory ?? "") ? activeCategory : null;

  if (loading) return <MainLayout spacious><p role="status" className="py-16 text-[#545454]">Cargando restaurante…</p></MainLayout>;
  if (error || !restaurant) return (
    <MainLayout spacious>
      <div role="alert" className="space-y-4 py-16 text-[#2c2c2a]">
        <p>{error?.message ?? "Restaurante no encontrado."}</p>
        <Button type="button" onClick={() => refetch()}>Reintentar</Button>
        <Link to="/catalog" className="ml-4 underline">Volver a restaurantes</Link>
      </div>
    </MainLayout>
  );

  return (
    <MainLayout spacious className="max-sm:pb-[calc(80px+env(safe-area-inset-bottom))] max-sm:[&_main]:pt-3">
      <nav aria-label="Ruta de navegación" className="flex items-center gap-2 text-sm text-[#6b6b6b]">
        <Link to="/catalog" className="inline-flex items-center gap-2 hover:text-[#00733d] hover:underline max-sm:min-h-11"><ArrowLeft className="size-5 sm:hidden" aria-hidden="true" />Restaurantes</Link>
        <ChevronRight className="hidden size-4 sm:block" aria-hidden="true" />
        <span aria-current="page" className="hidden font-semibold text-[#2c2c2a] sm:inline">{restaurant.name}</span>
      </nav>

      <section className="mt-2 grid items-stretch gap-4 bg-white sm:mt-6 sm:gap-6 md:grid-cols-2 md:gap-8">
        <img src={restaurant.imageUrl?.trim() || "/images/image-restaurant-03.webp"} alt={restaurant.imageUrl?.trim() ? restaurant.name : "Imagen ilustrativa del restaurante"} fetchPriority="high" className="h-32 w-full rounded-xl object-cover sm:h-64 md:h-[290px]" onError={({ currentTarget }) => {
          const fallback = "/images/image-restaurant-03.webp";
          if (currentTarget.getAttribute("src") === fallback) return;
          currentTarget.src = fallback;
          currentTarget.alt = "Imagen ilustrativa del restaurante";
        }} />
        <div>
          <h1 className="text-2xl font-extrabold leading-tight text-black sm:text-4xl lg:text-5xl">{restaurant.name}</h1>
          <p className="mt-2 text-sm text-[#777] sm:mt-3 sm:text-xl">{restaurant.category}</p>
          <p className="mt-3 text-sm leading-5 text-[#2c2c2a] sm:mt-6 sm:text-xl sm:leading-6">{restaurant.description?.trim() || "Elegí tu próximo plato: bowls frescos, recetas de estación y algo dulce para terminar."}</p>
          {restaurant.isEco && (
            <span className="mt-3 flex w-fit items-center gap-1 rounded-full bg-[#e6fdef] px-2 py-1 text-xs font-bold text-[#00733d] sm:mt-9">
              <span aria-hidden="true" className="size-2.5 rounded-full bg-white" />{restaurant.tag?.trim() || "Sustentable"}
            </span>
          )}
        </div>
      </section>

      <section aria-labelledby="restaurant-menu" className="mt-6 sm:mt-8">
        <h2 id="restaurant-menu" className="text-xl font-bold leading-7 text-[#2c2c2a] sm:text-[32px] sm:leading-10"><span className="sm:hidden">Menú</span><span className="hidden sm:inline">Menú de {restaurant.name}</span></h2>
        {categories.length > 0 ? (
          <>
            <nav aria-label="Categorías del menú" className="mt-3 flex gap-3 overflow-x-auto border-b border-[#b5b5b5] pb-3 sm:mt-8 sm:pb-8 max-sm:sticky max-sm:top-20 max-sm:z-30 max-sm:bg-white max-sm:pt-3">
              {[null, ...categories].map((category) => (
                <Button key={category ?? "all"} type="button" variant="ghost" aria-pressed={selectedCategory === category} aria-controls="restaurant-menu-products" onClick={() => setActiveCategory(category)} className={cn("h-auto min-h-11 shrink-0 rounded-lg px-4 py-3 text-sm font-bold sm:px-6", selectedCategory === category ? "bg-[#009951]! text-white!" : "bg-transparent! text-[#00733d]! hover:bg-[#e6fdef]!")}>
                  {category === null ? "Todos" : menuCategoryLabel(category)}
                </Button>
              ))}
            </nav>
            <div id="restaurant-menu-products">
            <p role="status" className="sr-only">{selectedCategory === null ? "Mostrando todas las categorías" : `Mostrando ${menuCategoryLabel(selectedCategory)}`}</p>
            {visibleMenuCategories(categories, selectedCategory).map((category) => {
              const index = categories.indexOf(category);
              return <section key={category} aria-labelledby={`menu-heading-${index}`} className="mt-5 sm:mt-8">
                <h3 id={`menu-heading-${index}`} className="text-lg font-bold text-[#2c2c2a] sm:text-2xl">{menuCategoryLabel(category)}</h3>
                {categoryDescriptions[category] && <p className="mt-2 text-sm text-[#6b6b6b]">{categoryDescriptions[category]}</p>}
                <div className={cn("mt-3 grid grid-cols-1 gap-3 sm:mt-5 sm:grid-cols-2 sm:gap-5", index === 0 && "lg:grid-cols-4")}>
                  {restaurant.products.filter((product) => product.category === category).map((product) => (
                    <Item key={product.id} {...product} restaurantId={restaurant.id} restaurantName={restaurant.name} layout={index === 0 ? "vertical" : "horizontal"} />
                  ))}
                </div>
              </section>;
            })}
            </div>
          </>
        ) : <p className="mt-8 text-[#545454]">Este restaurante todavía no tiene platos disponibles.</p>}
      </section>

      <aside role="note" className="mt-8 rounded-2xl border border-[#e8e8e8] bg-[#fcfffa] px-5 py-5">
        <p className="text-sm font-bold text-[#2c2c2a]">¿Tenés alguna alergia o restricción alimentaria?</p>
        <p className="mt-1 text-sm text-[#6b6b6b]">Antes de hacer tu pedido, consultá los ingredientes y la preparación con el restaurante. Las etiquetas de esta propuesta son orientativas.</p>
      </aside>
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">{totalItems > 0 ? `Carrito actualizado: ${totalItems} productos, total ${totalPrice}.` : ""}</p>
      {totalItems > 0 && (
        <nav aria-label="Acceso al carrito" className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E8E8E8] bg-white px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] sm:hidden">
          <Link to="/cart" className="flex min-h-12 items-center gap-3 rounded-lg bg-[#009951] px-4 py-3 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00733d]">
            <span className="flex items-center gap-2"><ShoppingCart className="size-5" aria-hidden="true" /><span className="rounded bg-white px-2 py-0.5 text-[#003d29]">{totalItems}</span></span>
            <span>Ver carrito</span>
            <span className="ml-auto">{totalPrice}</span>
          </Link>
        </nav>
      )}
    </MainLayout>
  );
};

export default RestaurantDetail;
