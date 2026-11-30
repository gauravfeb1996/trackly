
import {
    useQuery,
    type UseQueryOptions,
} from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

export function useApiQuery<T>(
    queryKey: readonly unknown[],
    url: string,
    params?: Record<string, string | number | boolean>,
    options?: Omit<
        UseQueryOptions<T>,
        "queryKey" | "queryFn"
    >
) {
    return useQuery<T>({
        queryKey: [...queryKey, params],
        queryFn: () => apiClient.get<T>(url, { params }),
        ...options,
    });
}
