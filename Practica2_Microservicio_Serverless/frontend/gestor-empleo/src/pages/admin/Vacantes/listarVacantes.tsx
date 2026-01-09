// components/listarVacantes.tsx
import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL;

export default function ListarVacantes({ onSelect }: { onSelect?: (vac: any) => void }) {
  const [vacantes, setVacantes] = useState([]);

  useEffect(() => {
    fetch(`${API}/vacante`)
      .then(res => res.json())
      .then(data => setVacantes(data));
  }, []);

  return (
    <div>
      <h2>Vacantes Creadas</h2>

      <ul>
        {vacantes.map((v: any) => (
          <li key={v.id_vacante} style={{ marginBottom: "10px" }}>
            <b>{v.descripcion}</b> — {v.profesional ? "Profesional" : "No profesional"}

            <button
              style={{ marginLeft: "10px" }}
              onClick={() => onSelect && onSelect(v)}
            >
              Editar
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
