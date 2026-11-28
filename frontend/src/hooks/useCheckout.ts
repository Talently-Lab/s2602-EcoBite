import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createOrder, getDeliveryZones } from "@/services/checkout.service";
import { useAuthStore } from "@/context/auth-store";

export const useDeliveryZones = () => useQuery({
  queryKey: ["zones"],
  queryFn: getDeliveryZones,
});

export const useCreateOrder = () => {
  const accessToken = useAuthStore((s) => s.session?.accessToken);
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof createOrder>[0]) => createOrder(input, accessToken),
    retry: false,
    onSuccess: () => { void client.invalidateQueries({ queryKey: ["account"] }); },
  });
};
