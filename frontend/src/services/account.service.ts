import { z } from "zod";
import { useAuthStore } from "@/context/auth-store";
import {
  profileSchema, profileFormSchema, paginationSchema, orderSchema, restaurantOrderSchema,
  impactSchema, statsSchema, categorySchema, requestSchema, requestFormSchema, adminRequestSchema,
  requestFilterSchema, packagingSchema, productSchema, productFormSchema, ownRestaurantSchema,
} from "@/schemas/account.schema";

const API_URL = import.meta.env.VITE_API_URL;

export async function accountRequest<T>(path: string, schema: z.ZodType<T>, token?: string, method = "GET", payload?: unknown): Promise<T> {
  if (!API_URL) throw new Error("No está configurada la conexión con la API.");
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(payload !== undefined && { "Content-Type": "application/json" }) },
      ...(payload !== undefined && { body: JSON.stringify(payload) }),
    });
  } catch {
    throw new Error("No pudimos conectar. Revisá tu conexión e intentá nuevamente.");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401) {
      if (token && useAuthStore.getState().session?.accessToken === token) useAuthStore.getState().clearSession();
      throw new Error("Tu sesión venció. Iniciá sesión nuevamente.");
    }
    throw new Error(typeof body?.error === "string" ? body.error : "No pudimos completar la operación.");
  }
  const result = schema.safeParse(body);
  if (!result.success) throw new Error("La respuesta recibida no tiene el formato esperado. Volvé a intentarlo.");
  return result.data;
}

export const getOrders = (token: string, page: number) => accountRequest(`/orders?page=${page}&limit=20`, z.object({ data: z.array(orderSchema), pagination: paginationSchema }), token);
export const getOrder = async (token: string, id: string) => (await accountRequest(`/orders/${encodeURIComponent(id)}`, z.object({ order: orderSchema }), token)).order;
export const getImpact = async (token: string) => (await accountRequest("/users/me/impact", z.object({ impact: impactSchema }), token)).impact;
export const updateProfile = async (token: string, values: z.infer<typeof profileFormSchema>) => {
  const input = profileFormSchema.parse(values);
  return (await accountRequest("/users/me", z.object({ user: profileSchema }), token, "PATCH", {
    phone: input.phone || null, address: input.address || null, zoneId: input.zoneId || null,
  })).user;
};
export const getCategories = async () => (await accountRequest("/restaurant-categories", z.object({ categories: z.array(categorySchema) }))).categories;
export const getOwnRequest = async (token: string) => (await accountRequest("/restaurant-requests/me", z.object({ request: requestSchema.nullable() }), token)).request;
export const submitRestaurantRequest = async (token: string, values: z.infer<typeof requestFormSchema>) => {
  const { description, ...input } = requestFormSchema.parse(values);
  return (await accountRequest("/restaurant-requests", z.object({ request: requestSchema }), token, "POST", {
    ...input, ...(description && { description }),
  })).request;
};
export const getOwnRestaurant = async (token: string) => (await accountRequest("/restaurants/me", z.object({ restaurant: ownRestaurantSchema }), token)).restaurant;
export const getRestaurantOrders = (token: string, page: number) => accountRequest(`/restaurants/me/orders?page=${page}&limit=20`, z.object({ data: z.array(restaurantOrderSchema), pagination: paginationSchema }), token);
export const getProducts = (token: string, page: number) => accountRequest(`/restaurants/me/products?page=${page}&limit=20`, z.object({ data: z.array(productSchema), pagination: paginationSchema }), token);
export const getPackagings = async () => (await accountRequest("/packagings", z.object({ packagings: z.array(packagingSchema) }))).packagings;
export const createProduct = async (token: string, input: z.infer<typeof productFormSchema>) => (await accountRequest("/restaurants/me/products", z.object({ product: productSchema }), token, "POST", productFormSchema.parse(input))).product;
export const getStats = (token: string) => accountRequest("/dashboard/stats", statsSchema, token);
export const getAdminRequests = (token: string, page: number, status: z.infer<typeof requestFilterSchema>) => accountRequest(`/admin/restaurant-requests?page=${page}&limit=20&status=${requestFilterSchema.parse(status)}`, z.object({ data: z.array(adminRequestSchema), pagination: paginationSchema }), token);
export const getAdminRequest = async (token: string, id: string) => (await accountRequest(`/admin/restaurant-requests/${encodeURIComponent(id)}`, z.object({ request: adminRequestSchema }), token)).request;
export const reviewRequest = async (token: string, input: { id: string; action: "approve" | "reject" }) => {
  const action = z.enum(["approve", "reject"]).parse(input.action);
  return (await accountRequest(`/admin/restaurant-requests/${encodeURIComponent(input.id)}/${action}`, z.object({ request: adminRequestSchema }), token, "POST", {})).request;
};
