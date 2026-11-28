import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type RestaurantCardProps = {
  name?: string;
  description?: string;
  isEco?: boolean;
  tag?: string | null;
  featured?: boolean;
  compactOnMobile?: boolean;
  imageSrc?: string;
  imageAlt?: string;
  className?: string;
  onView?: () => void;
};

export const RestaurantCard = ({
  name = "Nombre del Restaurante",
  description = "Comida saludable",
  isEco = false,
  tag,
  featured = false,
  compactOnMobile = false,
  imageSrc = "/images/image-restaurant-02.webp",
  imageAlt = "Interior del restaurante",
  className,
  onView,
}: RestaurantCardProps) => {
  return (
    <Card
      className={cn(
        "gap-0 overflow-hidden py-0 border border-[#E8E8E8]! bg-[#FFFFFF]!",
        featured && "min-h-[360px] rounded-2xl ring-0 shadow-sm",
        compactOnMobile && "max-sm:min-h-0",
        className
      )}
    >
      <CardContent className={cn("flex h-full flex-col items-start gap-0 px-3 py-3", featured && "p-4", compactOnMobile && "max-sm:grid max-sm:grid-cols-[88px_minmax(0,1fr)] max-sm:gap-x-3 max-sm:p-3")}>
        <img
          src={imageSrc}
          alt={imageAlt}
          loading="lazy"
          onError={({ currentTarget }) => {
            const fallback = "/images/image-restaurant-02.webp";
            if (currentTarget.getAttribute("src") === fallback) return;
            currentTarget.src = fallback;
            currentTarget.alt = "Imagen ilustrativa del restaurante";
          }}
          className={cn("h-40 w-full object-cover rounded-[8px]", compactOnMobile && "max-sm:col-start-1 max-sm:row-span-4 max-sm:row-start-1 max-sm:h-24")}
        />
        {isEco && (
          <span className={cn("mt-3 flex items-center gap-1 rounded-full bg-[#e6fdef] px-2 py-1 text-xs font-bold text-[#00733d]", compactOnMobile && "max-sm:col-start-2 max-sm:row-start-3 max-sm:mt-2 max-sm:w-fit max-sm:max-w-full max-sm:whitespace-normal")}>
            <span aria-hidden="true" className="size-2.5 rounded-full bg-white" />
            {tag?.trim() || "Sustentable"}
          </span>
        )}
        <CardTitle className={cn("mt-2 text-xl font-extrabold tracking-[0.010em] text-black", featured && "mt-3 text-[32px] leading-9", compactOnMobile && "max-sm:col-start-2 max-sm:row-start-1 max-sm:mt-0 max-sm:text-base max-sm:leading-5")}>
          {name}
        </CardTitle>
        <p className={cn("mt-1.5 line-clamp-3 text-xs text-[#6B6B6B]", featured && "mt-3 text-sm", compactOnMobile && "max-sm:col-start-2 max-sm:row-start-2 max-sm:mt-1 max-sm:line-clamp-2 max-sm:text-xs")}>
          {description}
        </p>
        <Button
          type="button"
          onClick={onView}
          className={cn("ml-auto mt-3 rounded-lg bg-[#009951]! px-5 py-3 text-sm text-white!", featured && "h-10 font-bold", compactOnMobile && "max-sm:col-start-2 max-sm:row-start-4 max-sm:ml-0 max-sm:h-11 max-sm:w-full max-sm:px-2")}
        >
          Ver restaurante
        </Button>
      </CardContent>
    </Card>
  );
};
