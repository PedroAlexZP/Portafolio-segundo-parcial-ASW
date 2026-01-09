import ListarVacantes from "./Vacantes/listarVacantes";
import EditarVacante from "./Vacantes/editarVacantes";

import ListaCategorias from "./categoriaTrabajos/listarCategoria";
import EditarCategoria from "./categoriaTrabajos/editarCategoria";

import ListarPostulaciones from "./contratos/ListarPostulaciones";
import CrearContrato from "./contratos/crearContrato";

import { useState } from "react";

export default function PanelAdmin() {
  const [vista, setVista] = useState<
    "listarVacantes" |
    "editarVacante" |
    "listarCategorias" |
    "editarCategoria" |
    "listarPostulaciones" |
    "crearContrato"
  >("listarVacantes");

  const [vacanteSeleccionada, setVacanteSeleccionada] = useState<any>(null);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<any>(null);
  const [postulacionSeleccionada, setPostulacionSeleccionada] = useState<any>(null);

  return (
    <div>
      <h1>Panel Admin</h1>
      <hr />

      <div style={{ marginBottom: "20px" }}>
        <button onClick={() => setVista("listarVacantes")}>Vacantes</button>
        <button onClick={() => setVista("listarCategorias")}>Categorías</button>
        <button onClick={() => setVista("listarPostulaciones")}>Postulaciones</button>
      </div>

      {/* Vacantes */}
      {vista === "listarVacantes" && (
        <ListarVacantes
          onSelect={(v) => {
            setVacanteSeleccionada(v);
            setVista("editarVacante");
          }}
        />
      )}
      {vista === "editarVacante" && vacanteSeleccionada && (
        <EditarVacante vacante={vacanteSeleccionada} volver={() => setVista("listarVacantes")} />
      )}

      {/* Categorías */}
      {vista === "listarCategorias" && (
        <ListaCategorias
          onSelect={(c: any) => {
            setCategoriaSeleccionada(c);
            setVista("editarCategoria");
          }}
        />
      )}
      {vista === "editarCategoria" && categoriaSeleccionada && (
        <EditarCategoria categoria={categoriaSeleccionada} volver={() => setVista("listarCategorias")} />
      )}

      {/* Postulaciones */}
      {vista === "listarPostulaciones" && (
        <ListarPostulaciones
          onSelect={(p: any) => {
            setPostulacionSeleccionada(p);
            setVista("crearContrato");
          }}
        />
      )}
      {vista === "crearContrato" && postulacionSeleccionada && (
        <CrearContrato
          postulacion={postulacionSeleccionada}
          volver={() => setVista("listarPostulaciones")}
        />
      )}
    </div>
  );
}
