import { useState } from "react";

const API = import.meta.env.VITE_API_URL;

export default function CreateCategoria() {
  const [form, setForm] = useState({
    nombre: "",
    descripcion: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const res = await fetch(`${API}/categoria-trabajo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    if (!res.ok) {
      alert("Error al crear la categoría");
      return;
    }

    alert("Categoría creada con éxito");
    setForm({ nombre: "", descripcion: "" });
  };

  return (
    <div>
      <h1>Crear Categoría de Trabajo</h1>

      <form onSubmit={handleSubmit}>
        <input
          name="nombre"
          placeholder="Nombre"
          value={form.nombre}
          onChange={handleChange}
        />

        <textarea
          name="descripcion"
          placeholder="Descripción"
          value={form.descripcion}
          onChange={handleChange}
        />

        <button type="submit">Crear</button>
      </form>
    </div>
  );
}
