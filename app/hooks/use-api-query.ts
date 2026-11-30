import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

export function useApiQuery<T>(
    queryKey: string[],
    url: string,
    params?: Record<string, string | number | boolean>,
    options?: Omit<UseQueryOptions<T>, "queryKey" | "queryFn">
) {
    return useQuery<T>({
        queryKey: [...queryKey, params],
        queryFn: () => apiClient.get<T>(url, { params }),
        ...options,
    });
}