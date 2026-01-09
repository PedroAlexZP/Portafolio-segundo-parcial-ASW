import { useEffect, useState } from 'react';
import type { Service } from '../../types/service';

const API_BASE_URL = import.meta.env.VITE_API_URL;

export default function PanelWorker({ trabajadorId }: { trabajadorId: string }) {
  const [servicios, setServicios] = useState<Service[]>([]);

  useEffect(() => {
    if (!API_BASE_URL) {
      console.error('API base URL no configurada (VITE_API_URL)');
      return;
    }

    fetch(`${API_BASE_URL}/servicio/trabajador/${trabajadorId}`)
      .then(res => res.json())
      .then(data => setServicios(data))
      .catch(err => console.error(err));
  }, [trabajadorId]);

  return (
    <div className="p-6">
      <h2>Panel del Trabajador</h2>
      <ul>
        {servicios.map(s => (
          <li key={s.id_servicio}>
            {s.nombre} - Cliente: {s.cliente_id} - Estado: {s.estadoServicio}
          </li>
        ))}
      </ul>
    </div>
  );
}
