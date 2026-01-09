import { useState, useEffect } from "react";
import type { Postulacion } from "../../../types/postulacion";
import type { Contrato } from "../../../types/contrato";

const API = import.meta.env.VITE_API_URL;

interface Props {
  postulacion: Postulacion;
  volver: () => void;
}

export default function DescargarContrato({ postulacion, volver }: Props) {
  const [contrato, setContrato] = useState<Contrato | null>(null);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    cargarContrato();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // const cargarContrato = async () => {
  //   try {
  //     // Obtener todos los contratos y buscar el de esta postulación
  //     const res = await fetch(`${API}/contrato`);
  //     if (!res.ok) {
  //       throw new Error("Error al cargar contratos");
  //     }

  //     const contratos: Contrato[] = await res.json();
      
  //     // Buscar el contrato que corresponde a esta postulación
  //     // El contrato se vincula a través de contratoIdContrato en la postulación
  //     let contratoEncontrado: Contrato | undefined;
      
  //     if (postulacion.contratoIdContrato) {
  //       contratoEncontrado = contratos.find(c => c.id_contrato === postulacion.contratoIdContrato);
  //     }

  //     if (contratoEncontrado) {
  //       setContrato(contratoEncontrado);
  //     } else {
  //       setMensaje("No hay contrato disponible para esta postulación. Espera a que el administrador lo genere.");
  //     }
  //   } catch (error) {
  //     console.error(error);
  //     setMensaje("Error al cargar el contrato");
  //   } finally {
  //     setCargando(false);
  //   }
  // };

  // const descargarContrato = async () => {
  //   if (!contrato) return;

  //   try {
  //     setMensaje("Descargando contrato...");
  //     // Generar el PDF usando el endpoint del admin con los datos del contrato
  //     const res = await fetch(`${API}/contrato/pdf`, {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({
  //         fecha_inicio: contrato.fecha_inicio,
  //         fecha_final: contrato.fecha_final,
  //         postulacion_id: postulacion.id_postulacion,
  //       }),
  //     });

  //     if (!res.ok) {
  //       throw new Error("Error al generar el PDF");
  //     }

  //     const blob = await res.blob();
  //     const url = window.URL.createObjectURL(blob);
  //     const a = document.createElement("a");
  //     a.href = url;
  //     a.download = `mi-contrato-${contrato.id_contrato}.pdf`;
  //     a.click();
  //     window.URL.revokeObjectURL(url);

  //     setMensaje("Contrato descargado correctamente");
  //   } catch (error) {
  //     console.error(error);
  //     setMensaje("Error al descargar el contrato");
  //   }
  // };
const cargarContrato = async () => {
  try {
    const query = `
      query GetContrato($id: String!) {
        contrato(id: $id) {
          id_contrato
          fecha_inicio
          fecha_final
          pdf_url
        }
      }
    `;

    const res = await fetch(`${API}/graphql`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        variables: { id: postulacion.contratoIdContrato }
      })
    });

    const data = await res.json();

    if (!data.data?.contrato) {
      setMensaje("No hay contrato disponible para esta postulación.");
      return;
    }

    setContrato(data.data.contrato);
  } catch (error) {
    console.error(error);
    setMensaje("Error al cargar el contrato");
  } finally {
    setCargando(false);
  }
};


const descargarContrato = async () => {
  if (!contrato) return;

  try {
    setMensaje("Descargando contrato...");

    // Usamos el pdf_url que viene del backend
    const res = await fetch(`${API}${contrato.pdf_url}`);

    if (!res.ok) {
      throw new Error("Error al descargar el PDF");
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `mi-contrato-${contrato.id_contrato}.pdf`;
    a.click();

    window.URL.revokeObjectURL(url);

    await fetch(`${API}/usuario/${postulacion.usuario_id}/trabajador`,{
      method: "PATCH",
    });

    setMensaje("Contrato descargado correctamente");
  } catch (error) {
    console.error(error);
    setMensaje("Error al descargar el contrato");
  }
};


  if (cargando) {
    return (
      <div className="contrato-container">
        <p>Cargando contrato...</p>
      </div>
    );
  }

  return (
    <div className="contrato-container">
      <h2>Mi Contrato</h2>
      <p>Postulación: <b>{postulacion.vacante?.descripcion ?? "N/A"}</b></p>

      {mensaje && <p className="mensaje">{mensaje}</p>}

      {contrato ? (
        <div className="contrato-info">
          <p><strong>Fecha de inicio:</strong> {new Date(contrato.fecha_inicio).toLocaleDateString()}</p>
          <p><strong>Fecha de finalización:</strong> {new Date(contrato.fecha_final).toLocaleDateString()}</p>

          <div className="acciones">
            <button onClick={descargarContrato}>Descargar PDF</button>
            <button onClick={volver}>Volver</button>
          </div>
        </div>
      ) : (
        <div className="acciones">
          <button onClick={volver}>Volver</button>
        </div>
      )}
    </div>
  );
}
