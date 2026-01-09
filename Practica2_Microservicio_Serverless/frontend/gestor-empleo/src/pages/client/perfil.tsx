import { useEffect, useState } from "react";
import "../../styles/perfil.css";
const API = import.meta.env.VITE_API_URL;

export default function ClientePerfil() {
  const [usuario, setUsuario] = useState<any>(null);
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [mensaje, setMensaje] = useState("");

  const token = localStorage.getItem("token");

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    setMensaje("");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user?.id_usuario) {
      console.error("Error: Usuario no encontrado");
      return;
    }
    setUsuario(user);
    setNuevoNombre(user.nombre);
  }, []);

  if (!usuario) return <p>Cargando...</p>;

  // === ACTUALIZAR NOMBRE ===
    const actualizarNombre = async () => {
    const res = await fetch(`${API}/usuario/${usuario.id_usuario}`, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({ nombre: nuevoNombre }),
    });

    if (!res.ok) return setMensaje("No se pudo actualizar el nombre");

    const data = await res.json();
    localStorage.setItem("user", JSON.stringify(data));
    setUsuario(data);
    setMensaje("Nombre actualizado ✔");
    };

  // === CAMBIAR CONTRASEÑA ===
    const cambiarPassword = async () => {
    if (passwordNueva.length < 6) return setMensaje("La contraseña debe tener mínimo 6 caracteres");

    const res = await fetch(`${API}/usuario/${usuario.id_usuario}`, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({
        password: passwordNueva,
        }),
    });

    if (!res.ok) return setMensaje("Error cambiando contraseña");

    setPasswordNueva("");
    setMensaje("Contraseña actualizada ✔");
    };

  // === ELIMINAR CUENTA ===
    const eliminarCuenta = async () => {
    if (!confirm("¿Seguro? Esta acción no se puede deshacer.")) return;

    const res = await fetch(`${API}/usuario/${usuario.id_usuario}`, {
        method: "DELETE",
        headers: authHeaders,
    });

    if (!res.ok) return setMensaje("No se pudo eliminar la cuenta");

    localStorage.removeItem("user");
    localStorage.removeItem("token");

    alert("Cuenta eliminada");
    window.location.href = "/";
    };

  return (
    <div className="perfil">
      <h1>Perfil</h1>

      <p><strong>Correo:</strong> {usuario.correo}</p>

      {/* CAMBIAR NOMBRE */}
      <section>
        <h2>Actualizar nombre</h2>
        <input value={nuevoNombre} onChange={(e) => setNuevoNombre(e.target.value)} />
        <button onClick={actualizarNombre}>Guardar</button>
      </section>

      {/* CAMBIAR PASSWORD */}
      <section>
        <h2>Cambiar contraseña</h2>
        <input
          type="password"
          placeholder="Nueva contraseña"
          value={passwordNueva}
          onChange={(e) => setPasswordNueva(e.target.value)}
        />
        <button onClick={cambiarPassword}>Cambiar contraseña</button>
      </section>

      {/* ELIMINAR CUENTA */}
      <section>
        <h2>Eliminar cuenta</h2>
        <button style={{ background: "red" }} onClick={eliminarCuenta}>
          Eliminar permanentemente
        </button>
      </section>

      {mensaje && <p>{mensaje}</p>}
    </div>
  );
}
