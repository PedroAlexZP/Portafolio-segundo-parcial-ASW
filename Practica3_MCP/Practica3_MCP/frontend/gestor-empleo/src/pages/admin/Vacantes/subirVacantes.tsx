import { useState, useEffect } from "react";


const API = import.meta.env.VITE_API_URL;

export default function CreateVacante() {
  const [categorias, setCategorias] = useState([]);
  const [form, setForm] = useState({
    descripcion: "",
    profesional: false,
    categoria_id: ""
  });

  useEffect(() => {
    fetch(`${API}/categoria-trabajo`)
      .then(res => res.json())
      .then(data => setCategorias(data));
  }, []);

    const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
    const target = e.target;
    const value = target.type === "checkbox" ? (target as HTMLInputElement).checked : target.value;

    setForm({
        ...form,
        [target.name]: value
    });
    };

    const usuario = JSON.parse(localStorage.getItem("user") || "{}");
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const res = await fetch(`${API}/vacante`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        descripcion: form.descripcion,
        profesional: form.profesional,
        usuario_id: usuario.id_usuario,
        categoria_id: form.categoria_id ? Number(form.categoria_id) : undefined
      })
    });

    if (!res.ok) {
      alert("Error al crear la vacante");
      return;
    }

    alert("Vacante creada");
  };

  return (
    <div>
      <h1>Crear Vacante</h1>

      <form onSubmit={handleSubmit}>
        <textarea
          name="descripcion"
          placeholder="Descripción"
          onChange={handleChange}
        />

        <label>
          Requiere profesional:
          <input 
            type="checkbox" 
            name="profesional" 
            onChange={handleChange} 
          />
        </label>

        <select 
          name="categoria_id" 
          onChange={handleChange}
          defaultValue=""
        >
          <option value="">Seleccione una categoría</option>
          {categorias.map((cat: any) => (
            <option key={cat.id} value={cat.id}>
              {cat.nombre}
            </option>
          ))}
        </select>

        <button type="submit">Crear Vacante</button>
      </form>
    </div>
  );
}
