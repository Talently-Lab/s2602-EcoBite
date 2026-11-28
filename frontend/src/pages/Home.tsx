import { Bike, Leaf, MapPin, Motorbike } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/pages/layout/MainLayout";
import { RestaurantCard } from "@/components/RestaurantCard";
import { useRestaurants } from "@/hooks/useRestaurants";
import { useAuthStore } from "@/context/auth-store";

const FEATURES = [
  {
    id: "packaging",
    icon: Leaf,
    title: "Envases 100% biodegradables",
    description: "Menos residuos y menor impacto ambiental.",
  },
  {
    id: "delivery",
    icon: Bike,
    title: "Envíos amigables con el ambiente",
    description: "Comida sana y sustentable.",
  },
  {
    id: "waste",
    icon: Leaf,
    title: "Comida sana y sustentable",
    description: "Menos residuos y menor impacto ambiental.",
  },
];

const Home = () => {
  const navigate = useNavigate();
  const signedIn = useAuthStore((s) => s.session !== null);
  const { restaurants, loading, error, refetch } = useRestaurants();

  return (
    <MainLayout spacious>
      {/* Hero */}
      <section className="grid items-stretch gap-8 lg:grid-cols-[minmax(0,460fr)_minmax(0,690fr)] lg:gap-[50px]">
        <div className="flex w-full flex-col items-start">
          <h1 className="text-[28px] font-normal leading-[1.2] sm:text-[32px] text-[#2C2C2A]">
            Comé rico y cuidá el planeta en cada pedido
          </h1>
          <p className="mt-4 max-w-[460px] text-lg leading-6 text-[#545454] sm:text-xl">
            Restaurantes de tu barrio con envases sustentables. Además, te mostramos el CO₂ que ahorrás.
          </p>
          <Button
            type="button"
            onClick={() => navigate(signedIn ? "/catalog" : "/auth?mode=register")}
            className="mt-10 h-10 whitespace-normal rounded-lg bg-[#009951]! px-6 text-sm font-bold text-[#FFFFFF]!"
          >
            {signedIn ? "Explorá restaurantes" : "Registrate y sumate al cambio"}
          </Button>
        </div>
        <picture>
          <source media="(min-width: 1024px)" srcSet="/images/image-home.webp" />
          <img
            src="/images/image-home-02.webp"
            alt="Persona disfrutando un plato sustentable"
            fetchPriority="high"
            className="h-60 w-full rounded-2xl object-cover lg:h-full lg:min-h-60"
          />
        </picture>
      </section>

      {/* Diferenciales */}
      <section className="my-10 grid grid-cols-1 divide-y divide-[#b5b5b5] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {FEATURES.map((feature) => (
          <div key={feature.id} className="flex min-h-[185px] flex-col items-center justify-center px-6 py-4 text-center">
            <span className="flex size-9 items-center justify-center rounded-full bg-[#04E762] text-[#003D29]">
              <feature.icon size={22} className={feature.icon === Leaf ? "fill-current" : undefined} aria-hidden="true" />
            </span>
            <h2 className="mt-4 mb-4 max-w-72 text-xl font-bold leading-6 text-[#2C2C2A]">{feature.title}</h2>
            <p className="max-w-64 text-sm leading-[18px] text-[#2C2C2A]">
              {feature.description}
            </p>
          </div>
        ))}
      </section>

      {/* Restaurantes */}
      <section>
        <h2 className="text-sm font-bold leading-5 text-[#2C2C2A]">
          Encontrá restaurantes y conocé qué prácticas ambientales implementan.
        </h2>
        {loading && (
          <div className="mt-3.5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-[#2C2C2A]/30" />
            ))}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-[#AEACAC] bg-white p-6 text-center sm:flex-row sm:justify-between sm:text-left"
          >
            <p className="text-sm text-destructive">No pudimos cargar los restaurantes. Intentá nuevamente.</p>
            <Button type="button" onClick={() => refetch()} className="cursor-pointer bg-[#009951]! text-[#FFFFFF]!">
              Reintentar
            </Button>
          </div>
        )}

        {!error && !loading && restaurants.length === 0 && (
          <p className="mt-4 text-sm text-muted-foreground">
            No hay restaurantes disponibles por ahora.
          </p>
        )}

        {!loading && restaurants.length > 0 && (
          <div className="mt-3.5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {restaurants.slice(0, 4).map((restaurant, index) => (
              <RestaurantCard
                key={restaurant.id}
                name={restaurant.name}
                description={restaurant.description?.trim() || restaurant.category}
                isEco={restaurant.isEco}
                tag={restaurant.tag}
                featured
                imageAlt={restaurant.imageUrl?.trim() ? restaurant.name : "Imagen ilustrativa del restaurante"}
                imageSrc={restaurant.imageUrl?.trim() || ["/images/image-restaurant-02.webp", "/images/image-restaurant-03.webp", "/images/image-restaurant.webp", "/images/image-dish.webp"][index]}
                onView={() => navigate(`/catalog/${restaurant.id}`)}
              />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="impact-method-title" className="mt-16 text-[#2C2C2A]">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#e6fdef] px-3 py-1.5 text-xs font-bold text-[#00733d]">
          <Leaf className="size-4" aria-hidden="true" />Nuestro impacto
        </span>
        <h2 id="impact-method-title" className="max-w-2xl text-[28px] font-bold leading-[1.2] sm:text-[32px]">
          ¿Cómo calculamos tu ahorro de CO₂?
        </h2>
        <p className="mt-4 max-w-3xl text-base leading-6 text-[#545454]">
          Estimamos las emisiones que evitamos frente a un envío tradicional en moto, usando una fórmula simple y transparente:
        </p>
        <div className="mt-8 overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-sm">
          <img
            src="/images/sustainable-delivery-route.png"
            alt="Ilustración de un reparto en bicicleta entre el restaurante y el destino"
            width={2400}
            height={496}
            loading="lazy"
            className="h-auto w-full"
          />
          <div className="grid divide-y divide-[#E8E8E8] md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="p-6 sm:p-8">
              <span className="mb-4 grid size-9 place-items-center rounded-full bg-[#04E762] text-[#003D29]">
                <MapPin className="size-5" aria-hidden="true" />
              </span>
              <h3 className="text-xl font-bold leading-6">Distancia estimada</h3>
              <p className="mt-3 text-sm leading-6 text-[#545454]">
                Calculamos los kilómetros en línea recta entre el centro de la zona del restaurante y tu zona de entrega.
              </p>
            </div>
            <div className="p-6 sm:p-8">
              <span className="mb-4 grid size-9 place-items-center rounded-full bg-[#04E762] text-[#003D29]">
                <Motorbike className="size-5" aria-hidden="true" />
              </span>
              <h3 className="text-xl font-bold leading-6">Factor de emisión</h3>
              <p className="mt-3 text-sm leading-6 text-[#545454]">
                Una moto de reparto estándar emite cerca de 80g de CO₂ por km (basado en su consumo promedio de combustible y el factor de emisión correspondiente).
              </p>
            </div>
          </div>
          <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-[#E8E8E8] bg-[#e6fdef] px-6 py-6 text-center text-base font-bold leading-6 text-[#003D29] sm:text-lg">
            <span>Distancia estimada</span>
            <span>× 80g de CO₂</span>
            <span>= Tu ahorro por pedido</span>
          </p>
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-6 text-[#545454]">
          Nota: Es un cálculo estimado que nos ayuda a visualizar juntos el impacto positivo de cada entrega.
        </p>
      </section>
    </MainLayout>
  );
};

export default Home;
