import { NavLink } from "react-router-dom";
import { Home, User, ClipboardList, LogOut } from "lucide-react";

export default function Sidebar() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const role = user.rol;

  const menuCliente = [
    { path: "/cliente", label: "Inicio", icon: Home },
    { path: "/cliente/postulacion", label: "Mis Postulaciones", icon: ClipboardList },
    { path: "/cliente/perfil", label: "Mi Perfil", icon: User },
    { path: "/cliente/hoja-vida", label: "Hoja de vida", icon: ClipboardList },
  ];

  const menuAdmin = [
    { path: "/admin/dashboard", label: "Dashboard", icon: Home },
    { path: "/admin/gestion", label: "Panel Admin", icon: ClipboardList },
    { path: "/admin/crearVacante", label: "Crear Vacante", icon: ClipboardList },
    // { path: "/admin/listarVacante", label: "Listar Vacantes", icon: ClipboardList },
    { path: "/admin/crearCategoria", label: "Crear Categoría", icon: ClipboardList },
    // { path: "/admin/listaCategoria", label: "Lista Categorías", icon: ClipboardList },
    { path: "/admin/consultar", label: "Consultar Postulaciones", icon: ClipboardList },
  ];

  const menu = role === true ? menuAdmin: menuCliente;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/'
  }

  return (
    <aside className="bg-[#0f1115] text-white w-64 h-screen flex flex-col border-r border-gray-800">
      <h2 className="text-xl font-bold p-4">Gestor de Empleo</h2>

      <nav className="flex-1">
        {menu.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 transition ${
                isActive ? "bg-[#1a1d22] text-primary" : "text-gray-300 hover:bg-[#1a1d22]"
              }`
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>

      <button 
      onClick={handleLogout}
      className="flex items-center gap-3 px-4 py-3 hover:bg-[#1a1d22] text-red-400"
      >
        <LogOut size={20} />
        Cerrar sesión
      </button>
    </aside>
  );
}
