import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/context/auth-store";
import * as api from "@/services/account.service";
import type { z } from "zod";
import type { requestFilterSchema } from "@/schemas/account.schema";

function useAccountQuery<T>(key: unknown[], load: (token: string) => Promise<T>, enabled = true) {
  const session = useAuthStore((s) => s.session);
  return useQuery({
    queryKey: ["account", session?.accessToken, ...key],
    queryFn: () => load(session!.accessToken),
    enabled: enabled && Boolean(session),
  });
}

function useAccountMutation<Input, Result>(save: (token: string, input: Input) => Promise<Result>) {
  const client = useQueryClient();
  const session = useAuthStore((s) => s.session);
  return useMutation({
    mutationFn: (input: Input) => {
      if (!session || session.expiresAt <= Date.now()) throw new Error("Iniciá sesión nuevamente.");
      return save(session.accessToken, input);
    },
    retry: false,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["account"] });
      void client.invalidateQueries({ queryKey: ["profile"] });
      void client.invalidateQueries({ queryKey: ["restaurants"] });
    },
  });
}

export const useOrders = (page: number) => useAccountQuery(["orders", page], (token) => api.getOrders(token, page));
export const useOrder = (id: string) => useAccountQuery(["order", id], (token) => api.getOrder(token, id), Boolean(id));
export const useImpact = () => useAccountQuery(["impact"], api.getImpact);
export const useUpdateProfile = () => useAccountMutation(api.updateProfile);
export const useOwnRequest = () => useAccountQuery(["own-request"], api.getOwnRequest);
export const useSubmitRestaurantRequest = () => useAccountMutation(api.submitRestaurantRequest);
export const useOwnRestaurant = () => useAccountQuery(["restaurant"], api.getOwnRestaurant);
export const useRestaurantOrders = (page: number) => useAccountQuery(["restaurant-orders", page], (token) => api.getRestaurantOrders(token, page));
export const useProducts = (page: number) => useAccountQuery(["products", page], (token) => api.getProducts(token, page));
export const useCreateProduct = () => useAccountMutation(api.createProduct);
export const useStats = () => useAccountQuery(["stats"], api.getStats);
export const useAdminRequests = (page: number, status: z.infer<typeof requestFilterSchema>) => useAccountQuery(["requests", page, status], (token) => api.getAdminRequests(token, page, status));
export const useAdminRequest = (id: string) => useAccountQuery(["request", id], (token) => api.getAdminRequest(token, id));
export const useReviewRequest = () => useAccountMutation(api.reviewRequest);
export const useCategories = () => useQuery({ queryKey: ["restaurant-categories"], queryFn: api.getCategories });
export const usePackagings = () => useQuery({ queryKey: ["packagings"], queryFn: api.getPackagings });
