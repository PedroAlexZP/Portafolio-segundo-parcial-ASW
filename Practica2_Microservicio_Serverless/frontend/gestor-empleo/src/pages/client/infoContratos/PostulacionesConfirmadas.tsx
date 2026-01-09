import { useEffect, useState } from "react";
import { postulacionService } from "../../../services/postulacion.service";
import type { Postulacion } from "../../../types/postulacion";

const API = import.meta.env.VITE_API_URL;

export default function PostulacionesConfirmadas() {
  const [postulaciones, setPostulaciones] = useState<Postulacion[]>([]);

  useEffect(() => {
    postulacionService.getPostulaciones()
      .then(data => {
        // Solo las postulaciones confirmadas del usuario actual
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const usuarioId = user?.usuario?.id_usuario ?? user?.id_usuario;
        
        const confirmadas = data.filter((p: Postulacion) => 
          p.estado_postulacion.toLowerCase() === "confirmada" && 
          p.usuario_id === usuarioId
        );
        setPostulaciones(confirmadas);
      })
      .catch(console.error);
  }, []);

  const generarPDF = async (postulacion: Postulacion) => {
    try {
      const ahora = new Date();
      const fechaInicio = ahora.toISOString().split('T')[0];
      const fechaFinal = new Date(ahora.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      // Usar el endpoint del admin para generar el PDF
      const res = await fetch(`${API}/contrato`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha_inicio: fechaInicio,
          fecha_final: fechaFinal,
          postulacion_id: postulacion.id_postulacion,
        }),
      });

      if (!res.ok) {
        alert("Error al generar el PDF");
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `contrato-${postulacion.vacante?.descripcion || 'contrato'}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert("Error al generar el PDF");
    }
  };

  return (
    <div>
      <h2>Mis Postulaciones Confirmadas</h2>
      {postulaciones.length === 0 && <p>No tienes postulaciones confirmadas.</p>}
      <ul>
        {postulaciones.map(p => (
          <li key={p.id_postulacion}>
            {p.vacante?.descripcion ?? "Sin descripción"} - Estado: {p.estado_postulacion}
            <button onClick={() => generarPDF(p)}>Generar PDF</button>
          </li>
        ))}
      </ul>
    </div>
  );
}