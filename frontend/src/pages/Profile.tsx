import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { AccountPage, AccountSelect, Field, QueryFeedback } from "@/components/AccountPage";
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
  return <form className="max-w-xl space-y-5" onSubmit={handleSubmit((values) => { if (!mutation.isPending) mutation.mutate(values); })}>
    <p>{profile.name} · {profile.email}</p>
    <p className="text-sm">Dejá un campo vacío para quitar ese dato de tu perfil.</p>
    <fieldset disabled={mutation.isPending} className="space-y-5">
      <Field label="Teléfono" error={errors.phone?.message}><Input type="tel" autoComplete="tel" maxLength={30} aria-invalid={Boolean(errors.phone)} {...register("phone")} /></Field>
      <Field label="Dirección habitual" error={errors.address?.message}><Input autoComplete="street-address" maxLength={200} aria-invalid={Boolean(errors.address)} {...register("address")} /></Field>
      <QueryFeedback query={zones} />
      <Field label="Barrio habitual" error={errors.zoneId?.message}>
        <Controller control={control} name="zoneId" render={({ field }) => <AccountSelect label="Barrio habitual" value={field.value || "none"} onChange={(value) => field.onChange(value === "none" ? "" : value)} invalid={Boolean(errors.zoneId)} options={[{ value: "none", label: "Sin barrio habitual" }, ...zones.zones.map((zone) => ({ value: zone.id, label: zone.name }))]} />} />
      </Field>
      <Button type="submit" disabled={zones.isPending || zones.isError}>{mutation.isPending ? "Guardando…" : "Guardar perfil"}</Button>
    </fieldset>
    {mutation.isError && <p role="alert" className="text-destructive">{mutation.error.message}</p>}
    {mutation.isSuccess && <p role="status">Perfil actualizado.</p>}
  </form>;
}

function ProfileContent() {
  const profile = useProfile();
  return profile.data ? <ProfileForm key={profile.data.id} profile={profile.data} /> : null;
}

export default function Profile() {
  return <AccountPage title="Mi perfil"><ProfileContent /></AccountPage>;
}
