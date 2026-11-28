import { useEffect, useRef, useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Menu as DropdownMenu } from "@base-ui/react/menu";
import { ChevronDown, House, Menu, UserRound, Utensils, X, ShoppingCart } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/context/cart-store";
import { useAuthStore } from "@/context/auth-store";
import { useProfile } from "@/hooks/useAuth";

const navigationClass = "flex min-h-11 items-center gap-2 rounded-sm px-2 text-base font-bold text-white underline-offset-8 aria-[current=page]:underline hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const menuItemClass = "block cursor-pointer px-5 py-2 text-center text-sm text-[#161616] outline-none hover:bg-black/10 data-highlighted:bg-black/10";

function NavigationMenu({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger openOnHover className={cn(navigationClass, "group w-full cursor-pointer justify-between")}>
        {label}
        <ChevronDown aria-hidden="true" className="size-5 transition-transform group-data-popup-open:rotate-180" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Positioner sideOffset={0} align="start" className="z-60">
          <DropdownMenu.Popup className="min-w-36 bg-[#e8e8e8] py-1 shadow-sm outline-none">
            {children}
          </DropdownMenu.Popup>
        </DropdownMenu.Positioner>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export const Navbar = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const session = useAuthStore((s) => s.session);
  const profile = useProfile();
  const clearSession = useAuthStore((s) => s.clearSession);
  const signedIn = session !== null;

  useEffect(() => {
    if (!session) return;
    const remaining = session.expiresAt - Date.now();
    if (remaining <= 0) {
      clearSession();
      return;
    }
    const timeout = window.setTimeout(clearSession, remaining);
    return () => window.clearTimeout(timeout);
  }, [session, clearSession]);
  const totalItems = useCartStore((s) =>
    s.items.reduce((acc, item) => acc + item.quantity, 0)
  );
  const closeMenu = () => setOpen(false);
  const logout = () => {
    clearSession();
    queryClient.clear();
    closeMenu();
    navigate("/home");
  };
  const authLinks = (
    <>
      <DropdownMenu.LinkItem closeOnClick render={<NavLink to="/auth" onClick={closeMenu} />} className={menuItemClass}>
        Iniciá sesión
      </DropdownMenu.LinkItem>
      <DropdownMenu.LinkItem closeOnClick render={<NavLink to="/auth?mode=register" onClick={closeMenu} />} className={menuItemClass}>
        Registrate
      </DropdownMenu.LinkItem>
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full bg-[#009951] text-white">
      <nav aria-label="Navegación principal" className="relative mx-auto flex min-h-20 max-w-[1248px] flex-wrap items-center justify-between gap-x-4 px-4 py-3 sm:px-6 xl:min-h-29 xl:flex-nowrap xl:gap-x-12 xl:py-5">
        <NavLink to="/home" onClick={closeMenu} className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" aria-label="EcoBite - inicio">
          <img src="/images/logo-eco-02.png" alt="EcoBite" width={454} height={115} fetchPriority="high" className="h-auto w-36 object-contain sm:w-42" />
        </NavLink>

        <button ref={menuToggle} type="button" onClick={() => setOpen((value) => !value)} aria-controls="main-navigation" aria-expanded={open} aria-label={open ? "Cerrar menú" : "Abrir menú"} className={cn(navigationClass, "cursor-pointer xl:hidden")}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <ul id="main-navigation" onKeyDown={(event) => {
          if (event.key === "Escape" && open && !event.defaultPrevented) {
            closeMenu();
            menuToggle.current?.focus();
          }
        }} className={cn("mt-3 w-full flex-col gap-1 border-t border-white/30 pt-3 xl:mt-0 xl:flex xl:w-auto xl:flex-1 xl:flex-row xl:items-center xl:gap-5 xl:border-0 xl:pt-0", open ? "flex" : "hidden")}>
          <li><NavLink to="/home" onClick={closeMenu} className={navigationClass}><House aria-hidden="true" className="size-6 shrink-0 xl:hidden" />Inicio</NavLink></li>
          <li><NavLink to="/catalog" onClick={closeMenu} className={navigationClass}><Utensils aria-hidden="true" className="size-6 shrink-0 xl:hidden" />Restaurante</NavLink></li>
          <li className="xl:ml-auto">
            <NavLink to="/cart" onClick={closeMenu} aria-label={totalItems > 0 ? `Mi carrito, ${totalItems} productos` : "Mi carrito"} className={cn(navigationClass, "relative justify-start xl:justify-center")}>
              <ShoppingCart aria-hidden="true" className="size-6 shrink-0" />
              <span className="xl:sr-only">Mi carrito</span>
              {totalItems > 0 && <span aria-hidden="true" className="ml-auto grid min-w-5 place-items-center rounded-full bg-white px-1 text-xs font-bold text-[#003d29] xl:absolute xl:-top-1 xl:-right-1">{totalItems}</span>}
            </NavLink>
          </li>
          <li>
            <NavigationMenu label={<span className="flex items-center gap-2"><UserRound aria-hidden="true" className="size-6 shrink-0 xl:size-7" />Mi perfil</span>}>
              {signedIn ? (
                <>
                  <DropdownMenu.LinkItem closeOnClick render={<NavLink to="/profile" onClick={closeMenu} />} className={menuItemClass}>Mi perfil</DropdownMenu.LinkItem>
                  <DropdownMenu.LinkItem closeOnClick render={<NavLink to="/orders" onClick={closeMenu} />} className={menuItemClass}>Mis pedidos</DropdownMenu.LinkItem>
                  <DropdownMenu.LinkItem closeOnClick render={<NavLink to="/my-impact" onClick={closeMenu} />} className={menuItemClass}>Mi impacto</DropdownMenu.LinkItem>
                  <DropdownMenu.LinkItem closeOnClick render={<NavLink to="/restaurant-request" onClick={closeMenu} />} className={menuItemClass}>Mi solicitud</DropdownMenu.LinkItem>
                  {profile.data?.role === "RESTAURANTE_ADMIN" && <DropdownMenu.LinkItem closeOnClick render={<NavLink to="/restaurant" onClick={closeMenu} />} className={menuItemClass}>Mi restaurante</DropdownMenu.LinkItem>}
                  {profile.data?.role === "ADMIN_PLATAFORMA" && <DropdownMenu.LinkItem closeOnClick render={<NavLink to="/admin" onClick={closeMenu} />} className={menuItemClass}>Administración</DropdownMenu.LinkItem>}
                  <DropdownMenu.Item onClick={logout} className={cn(menuItemClass, "w-full")}>Cerrar sesión</DropdownMenu.Item>
                </>
              ) : authLinks}
            </NavigationMenu>
          </li>
        </ul>
      </nav>
    </header>
  );
};
