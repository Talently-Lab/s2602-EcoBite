import { useId, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuthStore } from "@/context/auth-store";
import { useProfile } from "@/hooks/useAuth";
import { MainLayout } from "@/pages/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AuthRole } from "@/types/auth";
import type { Pagination } from "@/schemas/account.schema";

export function AccountPage({ title, roles, children }: { title: string; roles?: AuthRole[]; children: ReactNode }) {
  const session = useAuthStore((s) => s.session);
  const profile = useProfile();
  const client = useQueryClient();
  const location = useLocation();
  const authenticated = Boolean(session);
  const role = profile.data?.role;
  return (
    <MainLayout>
      <section className="mx-auto max-w-4xl space-y-6 text-[#2c2c2a]">
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {!authenticated ? (
          <p>Iniciá sesión para continuar. <Link className="font-semibold text-[#00733d] underline" to="/auth" state={{ from: location.pathname }}>Iniciar sesión</Link></p>
        ) : <>
          <QueryFeedback query={profile} />
          {profile.data && !profile.isError && <>
            <nav aria-label="Mi cuenta" className="flex flex-wrap gap-3 text-sm font-semibold text-[#00733d] [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:rounded [&_a]:px-2 [&_a]:underline-offset-4 [&_a:hover]:underline [&_a[aria-current]]:underline">
              <NavLink to="/orders">Mis pedidos</NavLink><NavLink to="/my-impact">Mi impacto</NavLink><NavLink to="/profile">Mi perfil</NavLink>
              <NavLink to="/restaurant-request">Mi solicitud</NavLink>
              {role === "RESTAURANTE_ADMIN" && <NavLink to="/restaurant">Mi restaurante</NavLink>}
              {role === "ADMIN_PLATAFORMA" && <NavLink to="/admin">Administración</NavLink>}
              <Button type="button" variant="outline" disabled={profile.isFetching} onClick={() => {
                void client.invalidateQueries({ queryKey: ["profile"] });
                void client.invalidateQueries({ queryKey: ["account"] });
              }}>Actualizar datos</Button>
            </nav>
            {roles && (!role || !roles.includes(role)) ? <p role="alert">Tu cuenta no tiene acceso a esta sección.</p> : children}
          </>}
        </>}
      </section>
    </MainLayout>
  );
}

export function QueryFeedback({ query }: { query: { isPending: boolean; isError: boolean; error: Error | null; refetch: () => unknown } }) {
  if (query.isPending) return <p role="status">Cargando…</p>;
  if (query.isError) return <div role="alert" className="space-y-3 rounded-lg border border-destructive/30 p-4"><p>{query.error?.message}</p><Button type="button" variant="outline" onClick={() => query.refetch()}>Reintentar</Button></div>;
  return null;
}

export function PageControls({ pagination, onPage }: { pagination: Pagination; onPage: (page: number) => void }) {
  return <nav aria-label="Paginación" className="flex flex-wrap items-center gap-3">
    <Button type="button" variant="outline" disabled={pagination.page <= 1} onClick={() => onPage(pagination.page - 1)}>Anterior</Button>
    <span role="status" className="text-sm">Página {pagination.page} de {Math.max(1, pagination.totalPages)} · {pagination.total} resultados</span>
    <Button type="button" variant="outline" disabled={pagination.page >= pagination.totalPages} onClick={() => onPage(pagination.page + 1)}>Siguiente</Button>
  </nav>;
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return <label className="block space-y-2 text-sm font-semibold"><span>{label}</span>{children}{error && <span role="alert" className="block text-sm font-normal text-destructive">{error}</span>}</label>;
}

export function AccountSelect({ label, value, onChange, options, required = false, invalid = false }: {
  label: string; value: string; onChange: (value: string) => void;
  options: { value: string; label: string }[]; required?: boolean; invalid?: boolean;
}) {
  const id = useId();
  return <Select value={value || null} onValueChange={(next) => onChange(next ?? "")} items={options} required={required}>
    <SelectTrigger id={id} aria-label={label} aria-invalid={invalid} className="w-full"><SelectValue placeholder="Elegí una opción" /></SelectTrigger>
    <SelectContent>{options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
  </Select>;
}
