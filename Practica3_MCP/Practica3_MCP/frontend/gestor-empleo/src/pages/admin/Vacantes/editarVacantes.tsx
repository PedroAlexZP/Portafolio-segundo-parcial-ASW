import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL;

type Categoria = {
  id: string;
  nombre: string;
};

type Vacante = {
  id_vacante: string;
  descripcion: string;
  profesional: boolean;
  categoria_id?: string;
  categoria?: Categoria;
};


type EditarVacanteProps = {
    vacante: Vacante;
    volver: () => void;
};

export default function EditarVacante({ vacante, volver }: EditarVacanteProps) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [form, setForm] = useState({
    descripcion: "",
    profesional: false,
    categoria_id: "",
  });

  // Cuando cambia la vacante seleccionada
  useEffect(() => {
    if (vacante) {
      setForm({
        descripcion: vacante.descripcion,
        profesional: vacante.profesional,
        categoria_id: vacante.categoria_id ?? vacante.categoria?.id ?? "",
      });
    }
  }, [vacante]);

  // Cargar categorías
  useEffect(() => {
    fetch(`${API}/categoria-trabajo`)
      .then((res) => res.json())
      .then((data: Categoria[]) => setCategorias(data))
      .catch((err) => console.error("Error al cargar categorías:", err));
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const target = e.target;
    const value = target.type === "checkbox" ? (target as HTMLInputElement).checked : target.value;
    setForm({ ...form, [target.name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch(`${API}/vacante/${vacante.id_vacante}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) return alert("Error al actualizar la vacante");

    alert("Vacante actualizada correctamente");
    volver();
  };

  // -------- ELIMINAR VACANTE --------
  const handleEliminar = async () => {
    if (!confirm("¿Seguro que deseas eliminar esta vacante?")) return;

    const res = await fetch(`${API}/vacante/${vacante.id_vacante}`, {
      method: "DELETE",
    });

    if (!res.ok) return alert("Error al eliminar la vacante");

    alert("Vacante eliminada correctamente");
    volver();
  };

  return (
    <div>
      <h2>Editando Vacante</h2>

      <form onSubmit={handleSubmit}>
        <textarea
          name="descripcion"
          value={form.descripcion}
          onChange={handleChange}
          style={{ display: "block", width: "100%", marginBottom: "10px" }}
        />

        <label style={{ display: "block", marginBottom: "10px" }}>
          <input
            type="checkbox"
            name="profesional"
            checked={form.profesional}
            onChange={handleChange}
          />
          Profesional
        </label>

        <select
          name="categoria_id"
          value={form.categoria_id}
          onChange={handleChange}
          style={{ display: "block", marginBottom: "10px" }}
        >
          <option value="">Seleccione una categoría</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>

        <button type="submit">Guardar cambios</button>
      </form>

      <button
        onClick={handleEliminar}
        style={{ marginTop: "10px", backgroundColor: "red", color: "white" }}
      >
        🗑️ Eliminar Vacante
      </button>

      <button onClick={volver} style={{ marginTop: "10px" }}>
        ← Volver
      </button>
    </div>
  );
}
