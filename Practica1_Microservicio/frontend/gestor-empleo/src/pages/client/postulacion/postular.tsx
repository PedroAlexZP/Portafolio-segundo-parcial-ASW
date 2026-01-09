import { useState, useEffect } from "react";
import "../../../styles/postular.css";
import type { Vacante } from "../../../types/vacante";
import type { HojaVida } from "../../../types/hojaVida";

const API = import.meta.env.VITE_API_URL;

interface Props {
  vacante: Vacante;
  volver: () => void;
}

export default function Postular({ vacante, volver }: Props) {
  const [hojaVida, setHojaVida] = useState<HojaVida | null>(null);
  const [necesitaHojaVida, setNecesitaHojaVida] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const usuarioId = user?.usuario?.id_usuario || user?.id_usuario;

  const cargarHojaVida = async () => {
    try {
      const res = await fetch(`${API}/hoja-vida`);
      if (res.ok) {
        const hojas: HojaVida[] = await res.json();
        // Buscar la hoja de vida del usuario actual
        const miHojaVida = hojas.find(
          (h) => h.usuario_id === usuarioId
        );
        setHojaVida(miHojaVida || null);
      }
    } catch (error) {
      console.error("Error cargando hoja de vida:", error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    // Verificar si la vacante requiere profesional
    if (vacante.profesional) {
      setNecesitaHojaVida(true);
      cargarHojaVida();
    } else {
      setCargando(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vacante.profesional]);

  const handlePostular = async () => {
    // Validar que si requiere profesional, tenga hoja de vida
    if (necesitaHojaVida && !hojaVida) {
      setMensaje("Esta vacante requiere que seas profesional y tengas una hoja de vida registrada.");
      return;
    }

    try {
      const payload = {
        vacante_id: vacante.id_vacante,
        usuario_id: usuarioId,
        estado_postulacion: "pendiente",
      };

      const res = await fetch(`${API}/postulacion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Error al postular");
      }

      setMensaje("¡Postulación enviada exitosamente!");
      setTimeout(() => volver(), 2000);
    } catch (error: unknown) {
      setMensaje(`Error: ${error instanceof Error ? error.message : "Error desconocido"}`);
    }
  };

  if (cargando) {
    return <div className="postular-container"><p>Cargando...</p></div>;
  }

  return (
    <div className="postular-container">
      <h2>Postular a Vacante</h2>

      <div className="vacante-detalles">
        <h3>Información de la Vacante</h3>
        
        <div className="detalle-item">
          <label>Descripción:</label>
          <p>{vacante.descripcion}</p>
        </div>

        <div className="detalle-item">
          <label>Requiere Profesional:</label>
          <p className={vacante.profesional ? "badge-si" : "badge-no"}>
            {vacante.profesional ? "Sí" : "No"}
          </p>
        </div>

        {vacante.categoria && (
          <div className="detalle-item">
            <label>Categoría:</label>
            <p>{vacante.categoria.nombre}</p>
          </div>
        )}

        {vacante.usuario && (
          <div className="detalle-item">
            <label>Publicado por:</label>
            <p>{vacante.usuario.nombre}</p>
          </div>
        )}
      </div>

      {necesitaHojaVida && (
        <div className="requisitos-profesional">
          <h3>Requisitos Profesionales</h3>
          {hojaVida ? (
            <div className="hoja-vida-resumen">
              <p className="status-ok">✓ Tienes una hoja de vida registrada</p>
              <div className="hoja-detalles">
                <p><strong>Experiencia:</strong> {hojaVida.experiencia}</p>
                <p><strong>Descripción:</strong> {hojaVida.descripcion}</p>
                <p><strong>Habilidades:</strong> {hojaVida.habilidades}</p>
              </div>
            </div>
          ) : (
            <div className="alerta-warning">
              <p className="status-error">✗ No tienes una hoja de vida registrada</p>
              <p>Esta vacante requiere que seas profesional. Por favor, crea tu hoja de vida primero.</p>
              <button 
                className="btn-crear-hoja"
                onClick={() => window.location.href = "/cliente/hoja-vida"}
              >
                Crear Hoja de Vida
              </button>
            </div>
          )}
        </div>
      )}

      {mensaje && (
        <div className={`mensaje ${mensaje.includes("Error") ? "error" : "exito"}`}>
          {mensaje}
        </div>
      )}

      <div className="acciones">
        <button 
          className="btn-postular"
          onClick={handlePostular}
          disabled={necesitaHojaVida && !hojaVida}
        >
          Confirmar Postulación
        </button>
        <button className="btn-cancelar" onClick={volver}>
          Cancelar
        </button>
      </div>
    </div>
  );
}