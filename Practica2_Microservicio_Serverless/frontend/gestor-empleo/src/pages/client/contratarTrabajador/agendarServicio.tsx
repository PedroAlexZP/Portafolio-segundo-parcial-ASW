import { useState } from "react";
import type { Usuario } from "../../../types/usuario";
import { servicioService } from "../../../services/servicio.service";

interface Props {
  trabajador: Usuario;
  volver: () => void;
}

export default function SolicitarServicio({ trabajador, volver }: Props) {
  const [mensaje, setMensaje] = useState("");

  const enviarSolicitud = async () => {
    try {
      const storedUser = localStorage.getItem("user");
      const cliente = storedUser ? (JSON.parse(storedUser) as Usuario) : null;

      if (!cliente?.id_usuario) {
        setMensaje("Debes iniciar sesión como cliente para crear un servicio");
        return;
      }

      setMensaje("Enviando solicitud...");
      await servicioService.crearServicio(cliente.id_usuario, trabajador.id_usuario);
      setMensaje("Servicio creado correctamente");
    } catch (err) {
      console.error(err);
      setMensaje("Error al crear el servicio");
    }
  };

  return (
    <div className="p-6">
      <h2>Solicitar Servicio a {trabajador.nombre}</h2>
      {mensaje && <p>{mensaje}</p>}
      <p><strong>Email:</strong> {trabajador.correo}</p>

      <div className="flex gap-4 mt-4">
        <button onClick={enviarSolicitud} className="bg-blue-600 text-white p-2 rounded">
          Confirmar Servicio
        </button>

        <button onClick={volver} className="bg-gray-600 text-white p-2 rounded">
          Volver
        </button>
      </div>
    </div>
  );
}
