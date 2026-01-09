import { useState } from "react";

const API = import.meta.env.VITE_API_URL;

export default function CrearContrato({ postulacion, volver }: { postulacion: any, volver: () => void }) {
  const [form, setForm] = useState({
    fecha_inicio: "",
    fecha_final: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const res = await fetch(`${API}/contrato`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, postulacion_id: postulacion.id_postulacion }),
    });

    if (!res.ok) {
        alert('Error al generar contrato');
        return;
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contrato-${postulacion.usuario.nombre}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);

    alert('Contrato generado ✅');
    volver();
    };

  return (
    <div>
      <h2>Crear Contrato para {postulacion.usuario.nombre}</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="date"
          name="fecha_inicio"
          value={form.fecha_inicio}
          onChange={handleChange}
          required
        />
        <input
          type="date"
          name="fecha_final"
          value={form.fecha_final}
          onChange={handleChange}
          required
        />
        <button type="submit">Generar Contrato</button>
        <button type="button" onClick={volver}>Cancelar</button>
      </form>
    </div>
  );
}
