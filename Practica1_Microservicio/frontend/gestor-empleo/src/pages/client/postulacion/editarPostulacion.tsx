import { useState } from "react";
import "../../../styles/editarPostulacion.css";
import type { Postulacion } from "../../../types/postulacion";

const API = import.meta.env.VITE_API_URL;

interface Props {
  postulacion: Postulacion;
  volver: () => void;
  onActualizar?: () => void;
}

export default function EditarPostulacion({ postulacion, volver, onActualizar }: Props) {
  const [estado, setEstado] = useState(postulacion.estado_postulacion);
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  const estadosDisponibles = [
    { valor: "pendiente", etiqueta: "Pendiente", color: "#ffa500" },
    { valor: "aceptado", etiqueta: "Aceptado", color: "#28a745" },
    { valor: "rechazado", etiqueta: "Rechazado", color: "#dc3545" },
    { valor: "cancelado", etiqueta: "Cancelado", color: "#6c757d" },
  ];

  const handleActualizar = async () => {
    if (estado === postulacion.estado_postulacion) {
      setMensaje("No hay cambios para actualizar");
      return;
    }

    setCargando(true);
    setMensaje("");

    try {
      const res = await fetch(`${API}/postulacion/${postulacion.id_postulacion}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado_postulacion: estado }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Error al actualizar");
      }

      setMensaje("Postulación actualizada exitosamente");
      if (onActualizar) onActualizar();
      setTimeout(() => volver(), 1500);
    } catch (error: unknown) {
      setMensaje(`Error: ${error instanceof Error ? error.message : "Error desconocido"}`);
    } finally {
      setCargando(false);
    }
  };

  const handleCancelar = async () => {
    if (!confirm("¿Estás seguro de cancelar esta postulación?")) return;

    setCargando(true);
    setMensaje("");

    try {
      const res = await fetch(`${API}/postulacion/${postulacion.id_postulacion}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado_postulacion: "cancelado" }),
      });

      if (!res.ok) throw new Error("Error al cancelar");

      setMensaje("Postulación cancelada");
      if (onActualizar) onActualizar();
      setTimeout(() => volver(), 1500);
    } catch (error: unknown) {
      setMensaje(`Error: ${error instanceof Error ? error.message : "Error desconocido"}`);
    } finally {
      setCargando(false);
    }
  };

  const handleEliminar = async () => {
    if (!confirm("¿Estás seguro de eliminar esta postulación? Esta acción no se puede deshacer.")) return;

    setCargando(true);
    setMensaje("");

    try {
      const res = await fetch(`${API}/postulacion/${postulacion.id_postulacion}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Error al eliminar");

      setMensaje("Postulación eliminada");
      if (onActualizar) onActualizar();
      setTimeout(() => volver(), 1500);
    } catch (error: unknown) {
      setMensaje(`Error: ${error instanceof Error ? error.message : "Error desconocido"}`);
    } finally {
      setCargando(false);
    }
  };

  const estadoActual = estadosDisponibles.find(e => e.valor === postulacion.estado_postulacion);

  return (
    <div className="editar-postulacion-container">
      <h2>Editar Postulación</h2>

      <div className="postulacion-info">
        <div className="info-item">
          <label>ID Postulación:</label>
          <p>{postulacion.id_postulacion}</p>
        </div>

        <div className="info-item">
          <label>Estado Actual:</label>
          <span 
            className="badge-estado"
            style={{ backgroundColor: estadoActual?.color }}
          >
            {estadoActual?.etiqueta}
          </span>
        </div>

        {postulacion.vacante && (
          <>
            <div className="info-item">
              <label>Vacante:</label>
              <p>{postulacion.vacante.descripcion}</p>
            </div>

            <div className="info-item">
              <label>Requiere Profesional:</label>
              <span className={postulacion.vacante.profesional ? "badge-si" : "badge-no"}>
                {postulacion.vacante.profesional ? "Sí" : "No"}
              </span>
            </div>
          </>
        )}

        {postulacion.usuario && (
          <div className="info-item">
            <label>Postulante:</label>
            <p>{postulacion.usuario.nombre} ({postulacion.usuario.correo})</p>
          </div>
        )}
      </div>

      <div className="editar-form">
        <h3>Cambiar Estado</h3>
        <div className="campo-form">
          <label htmlFor="estado">Nuevo Estado:</label>
          <select
            id="estado"
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            disabled={cargando}
          >
            {estadosDisponibles.map((est) => (
              <option key={est.valor} value={est.valor}>
                {est.etiqueta}
              </option>
            ))}
          </select>
        </div>
      </div>

      {mensaje && (
        <div className={`mensaje ${mensaje.includes("Error") ? "error" : "exito"}`}>
          {mensaje}
        </div>
      )}

      <div className="acciones">
        <button
          className="btn-actualizar"
          onClick={handleActualizar}
          disabled={cargando || estado === postulacion.estado_postulacion}
        >
          {cargando ? "Actualizando..." : "Actualizar Estado"}
        </button>

        {postulacion.estado_postulacion !== "cancelado" && (
          <button
            className="btn-cancelar-postulacion"
            onClick={handleCancelar}
            disabled={cargando}
          >
            Cancelar Postulación
          </button>
        )}

        <button
          className="btn-eliminar"
          onClick={handleEliminar}
          disabled={cargando}
        >
          Eliminar
        </button>

        <button
          className="btn-volver"
          onClick={volver}
          disabled={cargando}
        >
          Volver
        </button>
      </div>
    </div>
  );
}