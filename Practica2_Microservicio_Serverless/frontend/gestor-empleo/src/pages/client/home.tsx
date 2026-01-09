// src/pages/cliente/ClienteHome.tsx
import { useEffect, useState } from "react";
import { clienteService } from "../../services/cliente.service";
import { Briefcase, Send, UserCog } from "lucide-react";
import SolicitarServicio from "./contratarTrabajador/agendarServicio";
import "../../styles/home.css";
import Postular from "./postulacion/postular";

import type { Vacante } from "../../types/vacante";
import type { Usuario } from "../../types/usuario";

export default function ClienteHome() {
  const [vacantes, setVacantes] = useState<Vacante[]>([]);
  const [trabajadores, setTrabajadores] = useState<Usuario[]>([]);
  const [mensajeError, setMensajeError] = useState("");
  const [cargando, setCargando] = useState(true);

  const [vacanteSeleccionada, setVacanteSeleccionada] = useState<Vacante | null>(null);
  const [trabajadorSeleccionado, setTrabajadorSeleccionado] = useState<Usuario | null>(null);

  // 🌐 Obtener vacantes
  const fetchVacantes = async () => {
    setMensajeError("");
    try {
      const data = await clienteService.getVacantes();
      setVacantes(data);
    } catch (error) {
      console.error(error);
      setMensajeError("Error al cargar las vacantes.");
    }
  };

  // 🌐 Obtener trabajadores
  const fetchTrabajadores = async () => {
    try {
      const data = await clienteService.getTrabajadores();
      setTrabajadores(data);
    } catch (error) {
      console.error(error);
      setMensajeError("Error al cargar los trabajadores.");
    }
  };

  // 🔄 Cargar ambos al inicio
  useEffect(() => {
    Promise.all([fetchVacantes(), fetchTrabajadores()]).finally(() =>
      setCargando(false)
    );
  }, []);

  // Cuando el usuario elige postular
  const handlePostular = (vacante: Vacante) => {
    setVacanteSeleccionada(vacante);
  };

  // Volver atrás después de postular
  const volverALista = () => {
    setVacanteSeleccionada(null);
    fetchVacantes();
  };

  // Si hay una vacante seleccionada → abrir formulario de postulación
  if (vacanteSeleccionada) {
    return <Postular vacante={vacanteSeleccionada} volver={volverALista} />;
  }

  // Si hay un trabajador seleccionado → abrir formulario para contratar
  if (trabajadorSeleccionado) {
    return (
      <SolicitarServicio
        trabajador={trabajadorSeleccionado}
        volver={() => setTrabajadorSeleccionado(null)}
      />
    );
  }

  return (
    <div className="cliente-home flex">
      {/* CONTENIDO PRINCIPAL */}
      <div className="main-content flex-1 p-6">
        <h1 className="titulo flex items-center gap-2">
          <Briefcase size={28} />
          Vacantes disponibles
        </h1>

        {mensajeError && <p className="error">{mensajeError}</p>}
        {cargando && <p>Cargando vacantes...</p>}

        {/* LISTA DE VACANTES */}
        <div className="lista-vacantes grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {vacantes.length > 0 ? (
            vacantes.map((v) => (
              <div
                key={v.id_vacante}
                className="vacante-card bg-[#1a1d22] p-4 rounded-lg border border-gray-800"
              >
                <h3 className="vacante-titulo text-lg font-semibold">
                  {v.descripcion.substring(0, 50)}...
                </h3>

                <p className="vacante-descripcion text-gray-400">
                  {v.descripcion}
                </p>

                <p className="text-sm text-gray-500 mt-2">
                  {v.profesional ? "🎓 Requiere profesional" : "👤 No requiere profesional"}
                </p>

                <button
                  className="btn-postular mt-4 flex items-center gap-2 bg-[#0a66c2] hover:bg-[#004182] text-white px-3 py-2 rounded"
                  onClick={() => handlePostular(v)}
                >
                  <Send size={18} />
                  Postular
                </button>
              </div>
            ))
          ) : (
            <p>No hay vacantes disponibles.</p>
          )}
        </div>

        {/* TRABAJADORES */}
        <h1 className="titulo flex items-center gap-2 mt-10">
          <UserCog size={28} />
          Trabajadores disponibles
        </h1>

        <div className="lista-vacantes grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {trabajadores.map((t) => (
            <div
              key={t.id_usuario}
              className="vacante-card bg-[#1a1d22] p-4 rounded-lg"
            >
              <h3 className="text-lg font-semibold">{t.nombre}</h3>
              <p className="text-gray-400">{t.correo}</p>

              <button
                onClick={() => setTrabajadorSeleccionado(t)}
                className="mt-3 bg-green-600 text-white px-3 py-2 rounded flex items-center gap-2"
              >
                <Send size={16} /> Solicitar Servicio
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
