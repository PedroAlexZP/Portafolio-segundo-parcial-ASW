// src/services/cliente.service.ts
const API = import.meta.env.VITE_API_URL; // define tu base API, ej: http://localhost:3000

export const clienteService = {
  getVacantes: async () => {
    const res = await fetch(`${API}/vacante`);
    if (!res.ok) throw new Error("Error cargando vacantes");
    return res.json();
  },

  postularVacante: async (vacanteId: string, usuarioId: string) => {
    const res = await fetch(`${API}/postulacion`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vacante_id: vacanteId,
        usuario_id: usuarioId,
        estado_postulacion: "pendiente",
      }),
    });
    if (!res.ok) throw new Error("Error postulando");
    return res.json();
  },

  async getTrabajadores() {
    const res = await fetch(`${API}/usuario/trabajadores`);
    if (!res.ok) throw new Error("Error al obtener trabajadores");
    return res.json();
  }

// postularVacante: async (vacanteId: string) => {
//   const usuarioId = "c8129ef4-7b2b-48dc-95d3-0d6d89fc96d5"; // <---- pon aquí un ID REAL de tu tabla usuario

//   const payload = {
//     vacante_id: vacanteId,
//     usuario_id: usuarioId,
//     estado_postulacion: "pendiente",
//   };

//   console.log("Enviando:", payload);

//   const res = await fetch(`${API}/postulacion`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(payload),
//   });

//   if (!res.ok) {
//     console.error(await res.text());
//     throw new Error("Error postulando");
//   }

//   return res.json();
// }
};
