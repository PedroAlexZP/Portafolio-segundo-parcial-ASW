import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/auth.service";
import "../styles/login.css";

export default function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const data = await authService.login(correo, password);

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user));

      alert("Login exitoso!");
      if (data.user.rol === true) {
        navigate("/admin/dashboard");
      } else if (data.user.rol === false) {
        navigate("/cliente");
      } else{
        navigate("/worker/panelWorker");
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <main className="login-root">
      <section className="login-shell" aria-label="Formulario de autenticación">
        <aside className="login-brand">
          <div className="brand-inner">
            <div className="brand-logo">🚀</div>
            <h2 className="brand-title">SpaceBook Careers</h2>
            <p className="brand-sub">
              Conecta con oportunidades — encuentra talento — gestiona
              contrataciones.
            </p>
          </div>
          <div className="brand-illustration" aria-hidden="true" />
        </aside>

        <form
          className="login-card"
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin();
          }}
        >
          <h1 className="card-title">Iniciar sesión</h1>

          {error && (
            <p className="card-error" role="alert">
              {error}
            </p>
          )}

          <label className="field">
            <span className="field-label">Correo</span>
            <input
              className="input"
              type="email"
              placeholder="tu@correo.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
              autoComplete="email"
            />
          </label>

          <label className="field">
            <span className="field-label">Contraseña</span>
            <input
              className="input"
              type="password"
              placeholder="Al menos 8 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </label>

          <div className="helper-row">
            <button type="submit" className="btn btn-primary">
              Entrar
            </button>

            <button
              type="button"
              className="btn btn-link"
              onClick={() => navigate("/register")}
            > Crear cuenta </button>
          </div>

          <div className="alt-actions">
            <button
              type="button"
              className="social-btn"
              onClick={() => alert("Social login no configurado")}
            > Iniciar con Google </button>

            <a className="forgot" onClick={() => navigate("/forgot-password")}>
              ¿Olvidaste tu contraseña?
            </a>
          </div>
        </form>
      </section>
    </main>
  );
}