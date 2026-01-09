import { useEffect, useState } from "react";
import { postulacionService } from "../../../services/postulacion.service";

export default function PostulacionesAceptadas({ onSelect }: { onSelect: (p: any) => void }) {
  const [postulaciones, setPostulaciones] = useState<any[]>([]);

  useEffect(() => {
    postulacionService.getPostulaciones()
      .then(data => {
        // Solo las confirmadas
        const aceptadas = data.filter((p: any) => p.estado_postulacion.toLowerCase() === "confirmada");
        setPostulaciones(aceptadas);
      })
      .catch(console.error);
  }, []);

  return (
    <div>
      <h2>Postulaciones Aceptadas</h2>
      {postulaciones.length === 0 && <p>No hay postulaciones aceptadas</p>}
      <ul>
        {postulaciones.map(p => (
          <li key={p.id_postulacion}>
            {p.usuario?.nombre ?? "Desconocido"} - {p.vacante?.descripcion ?? "Sin descripción"}
            <button onClick={() => onSelect(p)}>Generar Contrato</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
