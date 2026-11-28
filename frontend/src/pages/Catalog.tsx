import { useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { RestaurantCard } from "@/components/RestaurantCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRestaurants } from "@/hooks/useRestaurants";
import { MainLayout } from "@/pages/layout/MainLayout";
import { cn } from "@/lib/utils";

const categoryOptions = [
  "Comida saludable",
  "Comida de estación",
  "Comida vegana",
  "Comida casera",
];
const restaurantImages = [
  "/images/image-restaurant-02.webp",
  "/images/image-restaurant-03.webp",
  "/images/image-restaurant.webp",
  "/images/image-dish.webp",
];
const filterClass = "mt-1.5 w-full rounded-lg border-[#545454] px-4 text-sm shadow-none data-[size=default]:h-10";

const Catalog = () => {
  const { restaurants, loading, error, refetch } = useRestaurants();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState<string | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const [mobilePanel, setMobilePanel] = useState<"search" | "filters" | null>(null);
  const closePanel = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!mobilePanel) return;
    const desktop = window.matchMedia("(min-width: 640px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMobilePanel(null);
    };
    closeOnDesktop();
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [mobilePanel]);
  const tags = [...new Set(restaurants.filter((restaurant) => restaurant.isEco).map((restaurant) => restaurant.tag?.trim() || "Sustentable"))];
  const filteredRestaurants = restaurants.filter(
    (restaurant) =>
      restaurant.name.toLocaleLowerCase("es").includes(search.trim().toLocaleLowerCase("es")) &&
      (!cuisine || cuisine === "Todos" || restaurant.category === cuisine) &&
      (!tag || tag === "Todas" || (restaurant.isEco && (restaurant.tag?.trim() || "Sustentable") === tag)),
  );
  const activeFilters = Number(Boolean(cuisine && cuisine !== "Todos")) + Number(Boolean(tag && tag !== "Todas"));
  const categoryButtons = (
    <div role="group" aria-label="Categorías de comida" className="grid grid-cols-2 gap-2">
      {categoryOptions.map((category) => (
        <Button key={category} type="button" variant="outline" aria-pressed={cuisine === category} onClick={() => setCuisine(cuisine === category ? null : category)} className={cn("h-auto min-h-12 whitespace-normal rounded-lg border px-2 py-2 text-sm leading-5", cuisine === category ? "border-[#00733d]! bg-[#e6fdef]! text-[#003d29]! ring-1 ring-[#00733d]" : "border-[#E8E8E8]! bg-white! text-[#2c2c2a]!")}>
          {category}
        </Button>
      ))}
    </div>
  );

  return (
    <MainLayout spacious className="max-sm:pb-[calc(80px+env(safe-area-inset-bottom))] max-sm:[&_main]:pt-6">
      <Dialog.Root open={mobilePanel !== null} onOpenChange={(open) => { if (!open) setMobilePanel(null); }}>
        <section>
          <h1 className="text-[26px] font-bold leading-8 text-[#2c2c2a] sm:text-[32px] sm:leading-10">Restaurantes</h1>
          <p className="mt-2 text-base leading-6 text-[#2c2c2a] sm:text-xl sm:leading-7">
            Encontrá restaurantes y comé saludable.
          </p>

          <div className="mt-5 sm:hidden">
            {categoryButtons}
            {(activeFilters > 0 || search.trim()) && (
              <div className="mt-2 flex items-center justify-between gap-3 text-sm text-[#545454]">
                <p className="min-w-0 break-words">{search.trim() ? `Buscando: ${search.trim()}` : `${activeFilters} filtros activos`}</p>
                <Button type="button" variant="ghost" onClick={() => { setSearch(""); setCuisine(null); setTag(null); }} className="h-11 shrink-0 text-[#00733d]!">Limpiar</Button>
              </div>
            )}
          </div>

          <div className="relative mt-8 hidden sm:block">
            <label htmlFor="restaurant-search" className="sr-only">Buscar restaurantes por nombre</label>
            <Search aria-hidden="true" className="pointer-events-none absolute top-3 left-4 size-4 text-[#8c8c8c]" />
            <Input id="restaurant-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Escribí acá..." className="h-10 rounded-lg border-[#545454] pl-10 text-sm placeholder:text-sm" />
          </div>

          <div className="mt-8 hidden sm:block">
            <h2 className="text-sm font-bold text-[#2c2c2a]">Filtrá por:</h2>
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:w-[588px]">
              <div>
                <label htmlFor="filter-category" className="text-sm text-[#2c2c2a]">Categoría</label>
                <Select value={cuisine} onValueChange={setCuisine}>
                  <SelectTrigger id="filter-category" className={filterClass}>
                    <SelectValue placeholder="Escribí acá..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todos">Todas las categorías</SelectItem>
                    {categoryOptions.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="filter-tag" className="text-sm text-[#2c2c2a]">Etiqueta</label>
                <Select value={tag} onValueChange={setTag}>
                  <SelectTrigger id="filter-tag" className={filterClass}>
                    <SelectValue placeholder="Escribí acá..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todas">Todas las etiquetas</SelectItem>
                    {tags.map((label) => <SelectItem key={label} value={label}>{label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="mt-6 sm:mt-8">
            <h2 className="text-lg font-bold leading-6 text-[#2c2c2a] sm:text-[26px] sm:font-normal sm:leading-8">
              <span className="sm:hidden">Restaurantes{!loading && !error ? ` (${filteredRestaurants.length})` : ""}</span>
              <span className="hidden sm:inline">Restaurantes destacados</span>
            </h2>
            <p role="status" className="sr-only">{!loading && !error ? `${filteredRestaurants.length} restaurantes encontrados` : ""}</p>
            {loading && (
              <div role="status" aria-label="Cargando restaurantes" className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-48 animate-pulse rounded-2xl bg-[#2c2c2a]/10 sm:h-90" />)}
              </div>
            )}
            {error && (
              <div role="alert" className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-[#aeacac] bg-white p-6 text-center sm:flex-row sm:justify-between sm:text-left">
                <p className="text-sm text-destructive">No pudimos cargar los restaurantes. Intentá nuevamente.</p>
                <Button type="button" onClick={() => refetch()} className="bg-[#009951]! text-white!">Reintentar</Button>
              </div>
            )}
            {!error && !loading && filteredRestaurants.length === 0 && (
              <p role="status" className="my-24 text-center text-sm text-[#545454]">No se encontraron restaurantes.</p>
            )}
            {!error && !loading && filteredRestaurants.length > 0 && (
              <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
                {filteredRestaurants.map((restaurant) => (
                  <RestaurantCard
                    key={restaurant.id}
                    name={restaurant.name}
                    description={restaurant.description?.trim() || restaurant.category}
                    isEco={restaurant.isEco}
                    tag={restaurant.tag}
                    featured
                    compactOnMobile
                    imageSrc={restaurant.imageUrl?.trim() || restaurantImages[restaurants.indexOf(restaurant) % restaurantImages.length]}
                    imageAlt={restaurant.imageUrl?.trim() ? restaurant.name : "Imagen ilustrativa del restaurante"}
                    onView={() => navigate(`/catalog/${restaurant.id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
        <nav aria-label="Herramientas del catálogo" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-3 border-t border-[#E8E8E8] bg-white px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_#003d290a] sm:hidden">
          <Dialog.Trigger render={<Button type="button" variant="outline" />} onClick={() => setMobilePanel("search")} className="h-12 gap-2 rounded-lg border-[#00733d]! bg-white! text-[#003d29]!">
            <Search className="size-5" aria-hidden="true" />Buscar
          </Dialog.Trigger>
          <Dialog.Trigger render={<Button type="button" />} onClick={() => setMobilePanel("filters")} className="h-12 gap-2 rounded-lg bg-[#009951]! text-white!">
            <SlidersHorizontal className="size-5" aria-hidden="true" />Filtros{activeFilters > 0 ? ` (${activeFilters})` : ""}
          </Dialog.Trigger>
        </nav>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-60 bg-black/40" />
          <Dialog.Popup initialFocus={closePanel} className="fixed inset-x-0 bottom-0 z-70 flex max-h-[85dvh] flex-col rounded-t-2xl bg-white pb-[env(safe-area-inset-bottom)] text-[#2c2c2a] outline-none">
            <div className="flex items-center justify-between gap-4 border-b border-[#E8E8E8] px-4 py-3">
              <Dialog.Title className="text-xl font-bold">{mobilePanel === "search" ? "Buscar restaurante" : "Filtrar restaurantes"}</Dialog.Title>
              <Dialog.Close ref={closePanel} render={<Button type="button" variant="ghost" />} aria-label="Cerrar panel" className="size-12 text-[#2c2c2a]!">
                <X className="size-6" aria-hidden="true" />
              </Dialog.Close>
            </div>
            <div className="min-h-0 overflow-y-auto px-4 py-5">
              <Dialog.Description className="mb-4 text-sm text-[#545454]">{mobilePanel === "search" ? "Escribí un nombre si ya sabés dónde querés pedir." : "Elegí las opciones que preferís. Podés cambiarlas cuando quieras."}</Dialog.Description>
              {mobilePanel === "search" ? (
                <div>
                  <label htmlFor="mobile-restaurant-search" className="text-sm font-semibold">Nombre del restaurante</label>
                  <Input id="mobile-restaurant-search" type="search" enterKeyHint="search" value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); setMobilePanel(null); } }} placeholder="Por ejemplo, Huerta de Palermo" className="mt-2 h-12 text-base placeholder:text-sm" />
                  {search && <Button type="button" variant="ghost" onClick={() => setSearch("")} className="mt-2 h-11 text-[#00733d]!">Borrar búsqueda</Button>}
                </div>
              ) : (
                <div className="space-y-6">
                  {categoryButtons}
                  <fieldset>
                    <legend className="mb-3 text-sm font-semibold">Opciones sustentables</legend>
                    <div className="space-y-2">
                      {["Todas", ...tags].map((option) => (
                        <label key={option} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-[#E8E8E8] px-3 py-2 text-sm">
                          <input type="radio" name="mobile-tag" value={option} checked={option === "Todas" ? !tag || tag === "Todas" : tag === option} onChange={() => setTag(option === "Todas" ? null : option)} className="size-5 shrink-0 accent-[#00733d]" />
                          {option === "Todas" ? "Todas las opciones" : option}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <Button type="button" variant="ghost" onClick={() => { setCuisine(null); setTag(null); }} className="h-11 text-[#00733d]!">Limpiar filtros</Button>
                </div>
              )}
            </div>
            <div className="shrink-0 border-t border-[#E8E8E8] p-4">
              <Dialog.Close render={<Button type="button" />} className="h-12 w-full bg-[#009951]! text-white!">
                {loading || error ? "Volver al catálogo" : `Ver ${filteredRestaurants.length} restaurantes`}
              </Dialog.Close>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </MainLayout>
  );
};

export default Catalog;
