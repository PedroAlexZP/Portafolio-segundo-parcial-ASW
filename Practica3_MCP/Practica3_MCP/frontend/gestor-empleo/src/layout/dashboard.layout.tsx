import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";

export default function DashboardLayout() {
  return (
    <div className="Sidebar-layout">
        <Sidebar />
      <main className="Outlet-layout">
        <Outlet />
      </main>
    </div>
  );
}
