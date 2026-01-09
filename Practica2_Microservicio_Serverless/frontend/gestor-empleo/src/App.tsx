import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "./layout/dashboard.layout";


import Dashboard from './pages/Dashboard';

import Login from "./pages/login";
import Register from "./pages/register";
import ClientePerfil from "./pages/client/perfil";

import PanelAdmin from "./pages/admin/panelAdmin";
import CreateVacante from "./pages/admin/Vacantes/subirVacantes";
import CreateCategoria from "./pages/admin/categoriaTrabajos/crearCategoria";
import ListaCategorias from "./pages/admin/categoriaTrabajos/listarCategoria";

import ClienteHome from "./pages/client/home";
import PostulacionesAceptadas from "./pages/client/infoContratos/MisPostulaciones";
import ListarVacantes from "./pages/admin/Vacantes/listarVacantes";
import HojaVida from "./pages/client/postulacion/hojaVida";
import ConsultarPostulaciones from "./pages/admin/Vacantes/consultar";

export default function App() {
  return (
    <Routes>
      {/* Rutas sin sidebar */}
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Rutas con Sidebar (cliente) */}
      <Route element={<DashboardLayout />}>
        <Route path="/cliente" element={<ClienteHome />} />
        <Route path="/cliente/perfil" element={<ClientePerfil />} />
        <Route path="/cliente/postulacion" element={<PostulacionesAceptadas />} />
        <Route path="/cliente/hoja-vida" element={<HojaVida />} />
      </Route>

      {/* Rutas con Sidebar (admin) */}
      <Route element={<DashboardLayout />}>
        <Route path="/admin/panel" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/gestion" element={<PanelAdmin />} />
        <Route path="/admin/crearVacante" element={<CreateVacante />} />
        <Route path="/admin/crearCategoria" element={<CreateCategoria />} />
        <Route path="/admin/listaCategoria" element={<ListaCategorias />} />
        <Route path="/admin/listarVacante" element={<ListarVacantes />} />
        <Route path="/admin/consultar" element={<ConsultarPostulaciones />} />
      </Route>
    </Routes>
  );
}
