import { useMutation, UseMutationOptions, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { toast } from "sonner";

interface MutationConfig<TData, TVariables> {
    url: string;
    method?: "POST" | "PUT" | "DELETE";
    invalidateKeys?: string[];
    successMessage?: string;
}

export function useApiMutation<TData = unknown, TVariables = unknown>(
    config: MutationConfig<TData, TVariables>,
    options?: UseMutationOptions<TData, Error, TVariables, unknown>
) {
    const queryClient = useQueryClient();

    return useMutation<TData, Error, TVariables, unknown>({
        mutationFn: async (variables: TVariables) => {
            const method = config.method || "POST";
            if (method === "PUT") {
                return apiClient.put<TData>(config.url, variables);
            }
            if (method === "DELETE") {
                return apiClient.delete<TData>(config.url);
            }
            return apiClient.post<TData>(config.url, variables);
        },
        onSuccess: (data, variables, context, mutationContext) => {
            if (config.successMessage) {
                toast.success("Success", { description: config.successMessage });
            }
            if (config.invalidateKeys) {
                queryClient.invalidateQueries({ queryKey: config.invalidateKeys });
            }
            // Properly pass all 4 parameters forward to optional user-defined callbacks
            options?.onSuccess?.(data, variables, context, mutationContext);
        },
        onError: (error, variables, context, mutationContext) => {
            toast.error("Action Failed", { description: error.message });
            options?.onError?.(error, variables, context, mutationContext);
        },
        ...options,
    });
}