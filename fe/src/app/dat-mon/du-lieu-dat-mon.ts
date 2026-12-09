"use client";

import { useQuery } from "@tanstack/react-query";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

export function useTrangThaiNhanDon() {
  const api = useApi();
  return useQuery<components["schemas"]["IntakeStatus"], ApiFailure>({
    queryKey: ["order-intake", "status"],
    queryFn: async () => {
      const r = await call(api.GET("/order-intake/status"));
      if (!r.ok) throw r.failure;
      return r.data;
    },
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    retry: false,
  });
}
