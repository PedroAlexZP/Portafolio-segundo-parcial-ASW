// services/postulacion.service.ts
// import type { Postulacion } from "../types/postulacion";
const API = import.meta.env.VITE_API_URL;

export const postulacionService = {
  getPostulaciones: async () => {
    const res = await fetch(`${API}/postulacion`);
    return res.json();
  },

  actualizarEstado: async (id: string, estado: string) => {
    const res = await fetch(`${API}/postulacion/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado_postulacion: estado }),
    });
    return res.json();
  }
};
