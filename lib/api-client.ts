// lib/api-client.ts

interface RequestOptions extends RequestInit {
    params?: Record<string, string | number | boolean>;
}

async function handleResponse<T>(response: Response): Promise<T> {
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            payload?.error || payload?.message || `HTTP error! status: ${response.status}`
        );
    }

    return payload as T;
}

export const apiClient = {
    async get<T>(url: string, options: RequestOptions = {}): Promise<T> {
        const { params, ...init } = options;

        // Construct URL with query parameters if provided
        const urlObj = new URL(url, window.location.origin);
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                urlObj.searchParams.append(key, String(value));
            });
        }

        const response = await fetch(urlObj.toString(), {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                ...init.headers,
            },
            ...init,
        });

        return handleResponse<T>(response);
    },

    async post<T>(url: string, data?: unknown, options: RequestOptions = {}): Promise<T> {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
            body: JSON.stringify(data),
            ...options,
        });

        return handleResponse<T>(response);
    },

    async put<T>(url: string, data?: unknown, options: RequestOptions = {}): Promise<T> {
        const response = await fetch(url, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
            body: JSON.stringify(data),
            ...options,
        });

        return handleResponse<T>(response);
    },

    async delete<T>(url: string, options: RequestOptions = {}): Promise<T> {
        const response = await fetch(url, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
            ...options,
        });

        return handleResponse<T>(response);
    },
};