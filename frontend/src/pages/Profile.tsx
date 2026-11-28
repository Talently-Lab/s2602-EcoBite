import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Link } from "react-router-dom";
import { AccountSelect, Field, QueryFeedback } from "@/components/AccountPage";
import { MainLayout } from "@/pages/layout/MainLayout";
import { useAuthStore } from "@/context/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProfile } from "@/hooks/useAuth";
import { useUpdateProfile } from "@/hooks/useAccount";
import { useZones } from "@/hooks/useFilters";
import { profileFormSchema, type Profile as ProfileData } from "@/schemas/account.schema";

function ProfileForm({ profile }: { profile: ProfileData }) {
  const zones = useZones();
  const mutation = useUpdateProfile();
  const { register, control, handleSubmit, formState: { errors } } = useForm<z.infer<typeof profileFormSchema>>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { phone: profile.phone ?? "", address: profile.address ?? "", zoneId: profile.habitualZone?.id ?? "" },
  });
  return <div className="mt-8 grid items-start gap-6 md:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
    <section aria-labelledby="profile-account" className="min-w-0 md:pt-2">
      <h2 id="profile-account" className="text-lg font-bold text-[#003d29]">Tu cuenta</h2>
      <dl className="mt-5 space-y-5 border-t border-[#e8e8e8] pt-5">
        <div><dt className="text-xs text-[#545454]">Nombre</dt><dd className="mt-1 break-words text-xl font-semibold">{profile.name}</dd></div>
        <div><dt className="text-xs text-[#545454]">Correo electrónico</dt><dd className="mt-1 break-words text-sm leading-6">{profile.email}</dd></div>
      </dl>
    </section>
    <form className="space-y-6 rounded-2xl border border-[#e8e8e8] bg-white p-6 shadow-sm sm:p-8 [&_input]:h-11 [&_[data-slot=select-trigger]]:h-11" onSubmit={handleSubmit((values) => { if (!mutation.isPending) mutation.mutate(values); })}>
      <div><h2 className="text-xl font-bold">Tus datos de entrega</h2><p className="mt-2 text-sm leading-6 text-[#545454]">Guardá tus datos para completar más rápido tu próximo pedido. Todos los campos son opcionales.</p></div>
      <fieldset disabled={mutation.isPending} className="space-y-5">
        <Field label="Teléfono" error={errors.phone?.message}><Input type="tel" autoComplete="tel" placeholder="Tu número de contacto" maxLength={30} aria-invalid={Boolean(errors.phone)} {...register("phone")} /></Field>
        <Field label="Dirección habitual" error={errors.address?.message}><Input autoComplete="street-address" placeholder="Calle, número, piso y departamento" maxLength={200} aria-invalid={Boolean(errors.address)} {...register("address")} /></Field>
        <QueryFeedback query={zones} />
        <Field label="Barrio habitual" error={errors.zoneId?.message}>
          <Controller control={control} name="zoneId" render={({ field }) => <AccountSelect label="Barrio habitual" value={field.value || "none"} onChange={(value) => field.onChange(value === "none" ? "" : value)} invalid={Boolean(errors.zoneId)} options={[{ value: "none", label: "Sin barrio habitual" }, ...zones.zones.map((zone) => ({ value: zone.id, label: zone.name }))]} />} />
        </Field>
        <p className="text-xs leading-5 text-[#545454]">Para eliminar un dato guardado, dejá el campo vacío antes de guardar.</p>
        <Button type="submit" disabled={zones.isPending || zones.isError} className="h-11 w-full rounded-lg bg-[#009951]! px-6 font-bold text-white! sm:w-auto">{mutation.isPending ? "Guardando…" : "Guardar perfil"}</Button>
      </fieldset>
      {mutation.isError && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{mutation.error.message}</p>}
      {mutation.isSuccess && <p role="status" className="rounded-lg bg-[#e6fdef] p-3 text-sm font-semibold text-[#00733d]">Perfil actualizado.</p>}
    </form>
  </div>;
}

export default function Profile() {
  const session = useAuthStore((s) => s.session);
  const profile = useProfile();
  return <MainLayout spacious className="[&>main]:min-h-svh">
    <section className="mx-auto max-w-5xl text-[#2c2c2a]">
      <h1 className="text-[28px] font-bold leading-tight sm:text-[32px]">Mi perfil</h1>
      <p className="mt-2 text-base leading-6 text-[#545454]">Tu cuenta y tus datos, en un solo lugar.</p>
      {!session ? <p className="mt-8">Iniciá sesión para ver tu perfil. <Link to="/auth" state={{ from: "/profile" }} className="inline-flex min-h-11 items-center font-semibold text-[#00733d] underline">Iniciar sesión</Link></p> : <div className="mt-6"><QueryFeedback query={profile} />{profile.data && !profile.isError && <ProfileForm key={profile.data.id} profile={profile.data} />}</div>}
    </section>
  </MainLayout>;
}
