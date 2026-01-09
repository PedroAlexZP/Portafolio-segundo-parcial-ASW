import { useState, useEffect } from "react";
import "../../../styles/hojaVida.css";
import type { HojaVida as HojaVidaType } from "../../../types/hojaVida";
import type { CategoriaTrabajo } from "../../../types/categoriaTrabajo";

const API = import.meta.env.VITE_API_URL;

export default function HojaVida() {
  const [hojaVida, setHojaVida] = useState<HojaVidaType | null>(null);
  const [categorias, setCategorias] = useState<CategoriaTrabajo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [editando, setEditando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const [form, setForm] = useState<Omit<HojaVidaType, 'id_hojaVida'>>({
    usuario_id: "",
    experiencia: "",
    descripcion: "",
    habilidades: "",
    categoria_trabajo_id: "",
  });

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const usuarioId = user?.usuario?.id_usuario || user?.id_usuario;

  useEffect(() => {
    cargarCategorias();
    cargarHojaVida();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cargarCategorias = async () => {
    try {
      const res = await fetch(`${API}/categoria-trabajo`);
      if (res.ok) {
        const data = await res.json();
        setCategorias(data);
      }
    } catch (error) {
      console.error("Error cargando categorías:", error);
    }
  };

  const cargarHojaVida = async () => {
    try {
      const res = await fetch(`${API}/hoja-vida`);
      if (res.ok) {
        const hojas: HojaVidaType[] = await res.json();
        const miHojaVida = hojas.find(
          (h) => h.usuario_id === usuarioId
        );
        
        if (miHojaVida) {
          setHojaVida(miHojaVida);
          setForm({
            usuario_id: miHojaVida.usuario_id,
            experiencia: miHojaVida.experiencia,
            descripcion: miHojaVida.descripcion,
            habilidades: miHojaVida.habilidades,
            categoria_trabajo_id: miHojaVida.categoria_trabajo_id,
          });
        } else {
          setEditando(true); // Si no tiene hoja de vida, activar modo creación
        }
      }
    } catch (error) {
      console.error("Error cargando hoja de vida:", error);
    } finally {
      setCargando(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje("");

    // Validaciones
    if (!form.experiencia || !form.descripcion || !form.habilidades || !form.categoria_trabajo_id) {
      setMensaje("Por favor, completa todos los campos");
      return;
    }

    try {
      const payload = {
        usuario_id: usuarioId,
        experiencia: form.experiencia,
        descripcion: form.descripcion,
        habilidades: form.habilidades,
        categoria_trabajo_id: form.categoria_trabajo_id,
      };

      let res;
      if (hojaVida) {
        // Actualizar
        res = await fetch(`${API}/hoja-vida/${hojaVida.id_hojaVida}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        // Crear
        res = await fetch(`${API}/hoja-vida`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Error al guardar");
      }

      setMensaje(hojaVida ? "Hoja de vida actualizada" : "Hoja de vida creada");
      setEditando(false);
      cargarHojaVida();
    } catch (error: unknown) {
      setMensaje(`Error: ${error instanceof Error ? error.message : "Error desconocido"}`);
    }
  };

  const handleEliminar = async () => {
    if (!hojaVida) return;
    if (!confirm("¿Estás seguro de eliminar tu hoja de vida?")) return;

    try {
      const res = await fetch(`${API}/hoja-vida/${hojaVida.id_hojaVida}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Error al eliminar");

      setMensaje("Hoja de vida eliminada");
      setHojaVida(null);
      setForm({
        usuario_id: usuarioId,
        experiencia: "",
        descripcion: "",
        habilidades: "",
        categoria_trabajo_id: "",
      });
      setEditando(true);
    } catch (error: unknown) {
      setMensaje(`Error: ${error instanceof Error ? error.message : "Error desconocido"}`);
    }
  };

  if (cargando) {
    return <div className="hoja-vida-container"><p>Cargando...</p></div>;
  }

  return (
    <div className="hoja-vida-container">
      <h1>Mi Hoja de Vida</h1>

      {mensaje && (
        <div className={`mensaje ${mensaje.includes("Error") ? "error" : "exito"}`}>
          {mensaje}
        </div>
      )}

      {!editando && hojaVida ? (
        <div className="hoja-vida-vista">
          <div className="campo-vista">
            <label>Experiencia:</label>
            <p>{hojaVida.experiencia}</p>
          </div>

          <div className="campo-vista">
            <label>Descripción:</label>
            <p>{hojaVida.descripcion}</p>
          </div>

          <div className="campo-vista">
            <label>Habilidades:</label>
            <p>{hojaVida.habilidades}</p>
          </div>

          <div className="campo-vista">
            <label>Categoría:</label>
            <p>
              {categorias.find(c => c.id === hojaVida.categoria_trabajo_id)?.nombre || "N/A"}
            </p>
          </div>

          <div className="acciones">
            <button className="btn-editar" onClick={() => setEditando(true)}>
              Editar
            </button>
            <button className="btn-eliminar" onClick={handleEliminar}>
              Eliminar
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="hoja-vida-form">
          <div className="campo-form">
            <label htmlFor="experiencia">Experiencia *</label>
            <textarea
              id="experiencia"
              name="experiencia"
              value={form.experiencia}
              onChange={handleChange}
              placeholder="Describe tu experiencia laboral"
              rows={4}
              required
            />
          </div>

          <div className="campo-form">
            <label htmlFor="descripcion">Descripción *</label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              placeholder="Describe tus objetivos y perfil profesional"
              rows={4}
              required
            />
          </div>

          <div className="campo-form">
            <label htmlFor="habilidades">Habilidades *</label>
            <input
              type="text"
              id="habilidades"
              name="habilidades"
              value={form.habilidades}
              onChange={handleChange}
              placeholder="Ej: JavaScript, React, Node.js"
              required
            />
          </div>

          <div className="campo-form">
            <label htmlFor="categoria_trabajo_id">Categoría de Trabajo *</label>
            <select
              id="categoria_trabajo_id"
              name="categoria_trabajo_id"
              value={form.categoria_trabajo_id}
              onChange={handleChange}
              required
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="acciones">
            <button type="submit" className="btn-guardar">
              {hojaVida ? "Actualizar" : "Crear"}
            </button>
            {hojaVida && (
              <button
                type="button"
                className="btn-cancelar"
                onClick={() => {
                  setEditando(false);
                  setForm({
                    usuario_id: hojaVida.usuario_id,
                    experiencia: hojaVida.experiencia,
                    descripcion: hojaVida.descripcion,
                    habilidades: hojaVida.habilidades,
                    categoria_trabajo_id: hojaVida.categoria_trabajo_id,
                  });
                }}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}