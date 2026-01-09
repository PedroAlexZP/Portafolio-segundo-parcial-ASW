export async function apiFetch(url: string, options: RequestInit = {}) {
    const API = import.meta.env.VITE_API_URL;
    const token = localStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
    };

    const res = await fetch(`${API}${url}`, { ...options, headers });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Error en la petición");
    }

    return res.json();
}
