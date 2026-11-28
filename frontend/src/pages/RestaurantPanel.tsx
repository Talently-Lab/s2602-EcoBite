import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { AccountPage, AccountSelect, Field, PageControls, QueryFeedback } from "@/components/AccountPage";
import { OrderInfo } from "@/components/OrderInfo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOwnRestaurant, useRestaurantOrders, useProducts, usePackagings, useCreateProduct } from "@/hooks/useAccount";
import { productFormSchema } from "@/schemas/account.schema";
import { formatMoney } from "@/lib/account-format";

function ProductForm() {
  const packagings = usePackagings();
  const mutation = useCreateProduct();
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof productFormSchema>>({
    resolver: zodResolver(productFormSchema),
    defaultValues: { name: "", foodCategory: "", available: true, packagings: [{ packagingId: "", unitsPerPackage: 1 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "packagings" });
  return <form className="max-w-xl space-y-5 rounded-xl border border-[#e8e8e8] p-5" onSubmit={handleSubmit((values) => {
    if (!mutation.isPending) mutation.mutate(values, { onSuccess: () => reset() });
  })}>
    <h3 className="text-lg font-bold">Agregar producto</h3>
    <QueryFeedback query={packagings} />
    <fieldset disabled={mutation.isPending} className="space-y-5">
      <Field label="Nombre" error={errors.name?.message}><Input required maxLength={120} aria-invalid={Boolean(errors.name)} {...register("name")} /></Field>
      <Field label="Categoría de comida" error={errors.foodCategory?.message}><Input required maxLength={100} aria-invalid={Boolean(errors.foodCategory)} {...register("foodCategory")} /></Field>
      <Field label="Precio (ARS)" error={errors.price?.message}><Input type="number" required min="0.01" step="0.01" max="99999999.99" aria-invalid={Boolean(errors.price)} {...register("price", { valueAsNumber: true })} /></Field>
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" className="size-5 accent-[#00733d]" {...register("available")} />Disponible en el menú público</label>
      <fieldset className="space-y-4"><legend className="mb-3 font-semibold">Envases por unidad de producto</legend>
        {fields.map((field, index) => <div key={field.id} className="space-y-3 rounded-lg border border-[#e8e8e8] p-3">
          <Field label={`Envase ${index + 1}`} error={errors.packagings?.[index]?.packagingId?.message}><Controller control={control} name={`packagings.${index}.packagingId`} render={({ field: select }) => <AccountSelect label={`Envase ${index + 1}`} value={select.value} onChange={select.onChange} required invalid={Boolean(errors.packagings?.[index]?.packagingId)} options={(packagings.data ?? []).map((packaging) => ({ value: packaging.id, label: `${packaging.name} · ${packaging.ecoMaterial}` }))} />} /></Field>
          <Field label={`Cantidad del envase ${index + 1}`} error={errors.packagings?.[index]?.unitsPerPackage?.message}><Input type="number" min={1} max={2147483647} step={1} required aria-invalid={Boolean(errors.packagings?.[index]?.unitsPerPackage)} {...register(`packagings.${index}.unitsPerPackage`, { valueAsNumber: true })} /></Field>
          <Button type="button" variant="outline" onClick={() => remove(index)} aria-label={`Quitar envase ${index + 1}`}>Quitar envase</Button>
        </div>)}
        {(errors.packagings?.root?.message || errors.packagings?.message) && <p role="alert" className="text-sm text-destructive">{errors.packagings.root?.message ?? errors.packagings.message}</p>}
        <Button type="button" variant="outline" disabled={packagings.isPending || packagings.isError} onClick={() => append({ packagingId: "", unitsPerPackage: 1 })}>Agregar envase</Button>
      </fieldset>
      <Button type="submit" disabled={packagings.isPending || packagings.isError || !packagings.data?.length}>{mutation.isPending ? "Guardando…" : "Crear producto"}</Button>
    </fieldset>
    {mutation.isError && <p role="alert" className="text-destructive">{mutation.error.message}</p>}
    {mutation.isSuccess && <p role="status">Producto creado.</p>}
  </form>;
}

function Products() {
  const [page, setPage] = useState(1);
  const query = useProducts(page);
  return <section className="space-y-5" aria-labelledby="restaurant-products"><h2 id="restaurant-products" className="text-2xl font-bold">Productos</h2>
    <QueryFeedback query={query} />
    {query.data && !query.isError && <>
      {query.data.data.length === 0 ? <p>No hay productos en esta página.</p> : <ul className="space-y-3">{query.data.data.map((product) => <li key={product.id} className="space-y-2 rounded-xl border border-[#e8e8e8] p-4">
        <h3 className="text-lg font-bold">{product.name}</h3><p>{product.category} · {formatMoney(product.price)} · {product.available ? "Disponible" : "No disponible"}</p>
        <p className="text-sm">Envases: {product.packagings.map((packaging) => `${packaging.unitsPerPackage} × ${packaging.name}`).join(", ") || "Sin configurar"}</p>
      </li>)}</ul>}
      <PageControls pagination={query.data.pagination} onPage={setPage} />
    </>}
    <ProductForm />
  </section>;
}

function IncomingOrders() {
  const [page, setPage] = useState(1);
  const query = useRestaurantOrders(page);
  return <section className="space-y-5" aria-labelledby="restaurant-orders"><h2 id="restaurant-orders" className="text-2xl font-bold">Pedidos recibidos</h2>
    <QueryFeedback query={query} />
    {query.data && !query.isError && <>
      {query.data.data.length === 0 ? <p>No hay pedidos en esta página.</p> : query.data.data.map((order) => <OrderInfo key={order.id} order={order} />)}
      <PageControls pagination={query.data.pagination} onPage={setPage} />
    </>}
  </section>;
}

function RestaurantContent() {
  const query = useOwnRestaurant();
  return <><QueryFeedback query={query} />{query.data && !query.isError && <>
    <article className="space-y-2 rounded-xl border border-[#e8e8e8] p-5"><h2 className="text-xl font-bold">{query.data.name}</h2><p>{query.data.category} · {query.data.email}</p><p>{query.data.address}, {query.data.zone.name}</p>{query.data.description && <p>{query.data.description}</p>}<p className="font-semibold">{query.data.active ? "Restaurante activo" : "Restaurante inactivo"}</p></article>
    {query.data.active ? <><IncomingOrders /><Products /></> : <p role="status">Tu restaurante todavía no está habilitado para recibir pedidos ni administrar productos.</p>}
  </>}</>;
}

export default function RestaurantPanel() {
  return <AccountPage title="Mi restaurante" roles={["RESTAURANTE_ADMIN"]}><RestaurantContent /></AccountPage>;
}
