// src/services/servicio.service.ts
const API = import.meta.env.VITE_API_URL;

export const servicioService = {
  crearServicio: async (cliente_id: string, trabajadorId: string) => {
    const res = await fetch(`${API}/servicio`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: "Servicio X",
        clienteId: cliente_id,
        trabajadorId,
        estadoServicio: "pendiente",
      }),
    });

    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
};

