import { useEffect, useState } from "react";
import { useWebSocket } from "../../../hooks/useWebSocket";
import type { Postulacion } from "../../../types/postulacion";
import { postulacionService } from "../../../services/postulacion.service";

export default function ConsultarPostulaciones() {
  const { messages, sendMessage } = useWebSocket("ws://localhost:8080/ws");
  const [postulaciones, setPostulaciones] = useState<Postulacion[]>([]);
  const [seleccionados, setSeleccionados] = useState<string[]>([]);

  useEffect(() => {
    postulacionService.getPostulaciones()
      .then(setPostulaciones)
      .catch(console.error);
  }, []);

  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!last) return;

    // Nueva postulación
    if (last.event === "NUEVA_POSTULACION") {
      setPostulaciones(prev => [last.data, ...prev]);
    }

    if (last.event === "POSTULACION_CONFIRMADA") {
      const updated = last.data;
      setPostulaciones(prev =>
        prev.map(p =>
          p.id_postulacion === updated.id_postulacion
            ? { ...p, estado_postulacion: "confirmada" }
            : p
        )
      );
    }

    // Evento masivo: que viene con DOS ARRAYS: confirmados, rechazados
    if (last.event === "POSTULACION_RECHAZADA_MASIVA" || last.event === "SELECCION_FINALIZADA") {
      const { confirmados = [], rechazados = [] } = last.data || {};

      setPostulaciones(prev =>
        prev.map(p => {
          if (confirmados.includes(p.id_postulacion)) {
            return { ...p, estado_postulacion: "confirmada" };
          }
          if (rechazados.includes(p.id_postulacion)) {
            return { ...p, estado_postulacion: "rechazada" };
          }
          return p;
        })
      );
    }

  }, [messages]);

  const toggleSeleccion = (id: string) => {
    const p = postulaciones.find(x => x.id_postulacion === id);
    if (!p) return;
    if (p.estado_postulacion !== "pendiente") {
      alert(`La postulación de este usuario ya fue ${p.estado_postulacion}.`);
      return;
    }
    
    setSeleccionados(prev =>
      prev.includes(id)
        ? prev.filter(x => x !== id)
        : [...prev, id]
    );
  };

  const finalizarSeleccion = async () => {
    if (seleccionados.length === 0) {
      alert("Selecciona al menos un usuario");
      return;
    }

    try {
      const confirmados: string[] = [];
      const rechazados: string[] = [];

      for (const id of seleccionados) {
        const p = postulaciones.find(x => x.id_postulacion === id);
        if (p?.estado_postulacion !== "confirmada") {
          await postulacionService.actualizarEstado(id, "confirmada");
        }
        confirmados.push(id);
      }

      for (const p of postulaciones) {
        if (!seleccionados.includes(p.id_postulacion) && p.estado_postulacion === "pendiente") {
          await postulacionService.actualizarEstado(p.id_postulacion, "rechazada");
          rechazados.push(p.id_postulacion);
        }
      }

      setPostulaciones(prev =>
        prev.map(p => {
          if (confirmados.includes(p.id_postulacion)) return { ...p, estado_postulacion: "confirmada" };
          if (rechazados.includes(p.id_postulacion)) return { ...p, estado_postulacion: "rechazada" };
          return p;
        })
      );

      sendMessage({
        event: "FINALIZAR_SELECCION",
        data: { confirmados, rechazados }
      });

      setSeleccionados([]);

    } catch (err) {
      console.error(err);
      alert("Error en selección múltiple");
    }
  };

  const handleActualizarEstado = async (id: string, estado: string) => {
    const p = postulaciones.find(x => x.id_postulacion === id);
    if (!p) return;
    if (p.estado_postulacion !== "pendiente") {
      alert(`Esta postulación ya fue ${p.estado_postulacion}. No puedes modificarla.`);
      return;
    }
    try {
      const actualizada = await postulacionService.actualizarEstado(id, estado);

      setPostulaciones(prev =>
        prev.map(p => p.id_postulacion === id ? actualizada : p)
      );

      sendMessage({
        event: "POSTULACION_CONFIRMADA",
        data: actualizada
      });

    } catch (err) {
      console.error(err);
      alert("No se pudo actualizar la postulación");
    }
  };

  return (
    <div className="postulaciones-shell">
      <h2 className="postulaciones-title">📌 Postulaciones Recientes</h2>

      {postulaciones.length === 0 && (
        <p className="postulaciones-empty">No hay postulaciones</p>
      )}

      <button
        className="btn btn-finalizar"
        onClick={finalizarSeleccion}
        disabled={seleccionados.length === 0}
      >
        Finalizar Selección Múltiple
      </button>

      <ul className="postulaciones-list">
        {postulaciones.map((p) => (
          <li key={p.id_postulacion} className="postulacion-card">

            <input
              type="checkbox"
              checked={seleccionados.includes(p.id_postulacion)}
              onChange={() => toggleSeleccion(p.id_postulacion)}
            />

            <div className="postulacion-info">
              <p><strong>Usuario:</strong> {p.usuario?.nombre ?? p.usuario?.correo ?? "Desconocido"}</p>
              <p><strong>Vacante:</strong> {p.vacante?.descripcion ?? "Sin descripción"}</p>
              <p><strong>Estado:</strong> {p.estado_postulacion}</p>
            </div>

            <div className="acciones">
                <button
                  className="btn btn-confirmar"
                  onClick={() => handleActualizarEstado(p.id_postulacion, "confirmada")}
                  disabled={p.estado_postulacion !== "pendiente"}
                >
                  Confirmar
                </button>

                <button
                  className="btn btn-rechazar"
                  onClick={() => handleActualizarEstado(p.id_postulacion, "rechazada")}
                  disabled={p.estado_postulacion !== "pendiente"}
                >
                  Rechazar
                </button>
            </div>

          </li>
        ))}
      </ul>

    </div>
  );
}
