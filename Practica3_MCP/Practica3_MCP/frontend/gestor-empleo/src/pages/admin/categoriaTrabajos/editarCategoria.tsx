import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL;

type Categoria = {
  id: string;
  nombre: string;
  descripcion: string;
};

type EditarCategoriaProps = {
  categoria: Categoria;
  volver: () => void;
};

export default function EditarCategoria({ categoria, volver }: EditarCategoriaProps) {
  const [form, setForm] = useState({ nombre: categoria.nombre, descripcion: categoria.descripcion });

  useEffect(() => {
    setForm({ nombre: categoria.nombre, descripcion: categoria.descripcion });
  }, [categoria]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch(`${API}/categoria-trabajo/${categoria.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    if (!res.ok) return alert("Error al actualizar categoría");

    alert("Categoría actualizada");
    volver();
  };

  const handleEliminar = async () => {
    if (!confirm("¿Seguro que deseas eliminar esta categoría?")) return;

    const res = await fetch(`${API}/categoria-trabajo/${categoria.id}`, {
      method: "DELETE"
    });

    if (!res.ok) return alert("Error al eliminar categoría");

    alert("Categoría eliminada");
    volver();
  };

  return (
    <div>
      <h2>Editando: {categoria.nombre}</h2>

      <form onSubmit={handleUpdate}>
        <input
          name="nombre"
          value={form.nombre}
          onChange={handleChange}
        />
        <textarea
          name="descripcion"
          value={form.descripcion}
          onChange={handleChange}
        />
        <button type="submit">Guardar</button>
      </form>

      <button onClick={handleEliminar} style={{ marginTop: "10px", backgroundColor: "red", color: "white" }}>
        🗑️ Eliminar Categoría
      </button>

      <button onClick={volver} style={{ marginTop: "10px" }}>
        ← Volver
      </button>
    </div>
  );
}
