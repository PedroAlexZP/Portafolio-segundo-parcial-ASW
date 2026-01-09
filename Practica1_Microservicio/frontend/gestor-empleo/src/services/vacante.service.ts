const API = import.meta.env.VITE_API_URL;

export const vacanteService = {
  async getAll() {
    const res = await fetch(`${API}/vacante`);
    return res.json();
  },

  async create(descripcion: string, profesional: boolean, usuario_id: string) {
    const res = await fetch(`${API}/vacante`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ descripcion, profesional, usuario_id }),
    });

    return res.json();
  },
};
