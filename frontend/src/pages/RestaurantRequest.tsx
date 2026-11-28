import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { AccountPage, AccountSelect, Field, QueryFeedback } from "@/components/AccountPage";
import { RestaurantRequestInfo } from "@/components/RestaurantRequestInfo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProfile } from "@/hooks/useAuth";
import { useCategories, useOwnRequest, useSubmitRestaurantRequest } from "@/hooks/useAccount";
import { useZones } from "@/hooks/useFilters";
import { requestFormSchema } from "@/schemas/account.schema";

function RequestForm() {
  const categories = useCategories();
  const zones = useZones();
  const mutation = useSubmitRestaurantRequest();
  const { register, control, handleSubmit, formState: { errors } } = useForm<z.infer<typeof requestFormSchema>>({
    resolver: zodResolver(requestFormSchema),
    defaultValues: { name: "", address: "", description: "", email: "", commitmentAccepted: false },
  });
  return <form className="max-w-xl space-y-5" onSubmit={handleSubmit((values) => { if (!mutation.isPending) mutation.mutate(values); })}>
    <h2 className="text-xl font-bold">Solicitar alta de restaurante</h2>
    <QueryFeedback query={categories} /><QueryFeedback query={zones} />
    <fieldset disabled={mutation.isPending} className="space-y-5">
      <Field label="Nombre del restaurante" error={errors.name?.message}><Input required maxLength={120} aria-invalid={Boolean(errors.name)} {...register("name")} /></Field>
      <Field label="Categoría" error={errors.category?.message}><Controller control={control} name="category" render={({ field }) => <AccountSelect label="Categoría" value={field.value ?? ""} onChange={field.onChange} required invalid={Boolean(errors.category)} options={(categories.data ?? []).map((category) => ({ value: category.key, label: category.label }))} />} /></Field>
      <Field label="Barrio" error={errors.zoneId?.message}><Controller control={control} name="zoneId" render={({ field }) => <AccountSelect label="Barrio" value={field.value ?? ""} onChange={field.onChange} required invalid={Boolean(errors.zoneId)} options={zones.zones.map((zone) => ({ value: zone.id, label: zone.name }))} />} /></Field>
      <Field label="Dirección" error={errors.address?.message}><Input required maxLength={200} aria-invalid={Boolean(errors.address)} {...register("address")} /></Field>
      <Field label="Email del restaurante" error={errors.email?.message}><Input type="email" required maxLength={254} aria-invalid={Boolean(errors.email)} {...register("email")} /></Field>
      <Field label="Descripción (opcional)" error={errors.description?.message}><textarea maxLength={500} rows={4} className="w-full rounded-lg border border-[#545454]/50 bg-white p-3 font-normal" aria-invalid={Boolean(errors.description)} {...register("description")} /></Field>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1 size-5 shrink-0 accent-[#00733d]" aria-invalid={Boolean(errors.commitmentAccepted)} {...register("commitmentAccepted")} />Acepto el compromiso de buenas prácticas sustentables de EcoBite.</label>
      {errors.commitmentAccepted && <p role="alert" className="text-sm text-destructive">{errors.commitmentAccepted.message}</p>}
      <Button type="submit" disabled={categories.isPending || categories.isError || zones.isPending || zones.isError}>{mutation.isPending ? "Enviando…" : "Enviar solicitud"}</Button>
    </fieldset>
    {mutation.isError && <p role="alert" className="text-destructive">{mutation.error.message}</p>}
    {mutation.isSuccess && <p role="status">Solicitud enviada.</p>}
  </form>;
}

function RequestContent() {
  const query = useOwnRequest();
  const profile = useProfile();
  return <><QueryFeedback query={query} />{query.isSuccess && <>
    {query.data ? <RestaurantRequestInfo request={query.data} /> : <p>No tenés solicitudes registradas.</p>}
    {query.data?.status === "APROBADA" && <p>Tu solicitud fue aprobada. Podés acceder a «Mi restaurante» desde tu cuenta.</p>}
    {query.data?.status === "RECHAZADA" && <p>Podés volver a enviar una solicitud con otro email.</p>}
    {profile.data?.role === "CLIENTE" && (!query.data || query.data.status === "RECHAZADA") && <RequestForm />}
  </>}</>;
}

export default function RestaurantRequest() {
  return <AccountPage title="Mi solicitud de restaurante"><RequestContent /></AccountPage>;
}
