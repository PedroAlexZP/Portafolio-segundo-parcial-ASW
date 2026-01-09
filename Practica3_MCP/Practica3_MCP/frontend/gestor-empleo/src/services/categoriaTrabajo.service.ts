const API = import.meta.env.VITE_API_URL;

export const categoriaTrabajoService = {
  async getAll() {
    const res = await fetch(`${API}/categoria-trabajo`);
    return res.json();
  },

  async create(nombre: string, descripcion: string) {
    const res = await fetch(`${API}/categoria-trabajo`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ nombre, descripcion }),
    });
    return res.json();
  },

  async update(id: number, nombre: string, descripcion: string) {
    const res = await fetch(`${API}/categoria-trabajo/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ nombre, descripcion }),
    });
    return res.json();
  },

  async remove(id: number) {
    const res = await fetch(`${API}/categoria-trabajo/${id}`, {
      method: "DELETE",
    });
    return res.json();
  },
};
