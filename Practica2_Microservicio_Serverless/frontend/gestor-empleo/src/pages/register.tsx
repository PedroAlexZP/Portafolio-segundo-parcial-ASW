import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/register.css";

const API = import.meta.env.VITE_API_URL;


export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    correo: "",
    password: "",
    nombre: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const res = await fetch(`${API}/usuario`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        correo: form.correo,
        password: form.password,
        nombre: form.nombre,
      }),
    });

    if(!res.ok){
      throw new Error('Error al registrar')
    }

    navigate('/')

    const data = await res.json();
    console.log("Usuario registrado:", data);
  };

return (
    <main className="login-root">
      <section className="login-shell">
        <aside className="login-brand">
          <div className="brand-inner">
            <div className="brand-logo">🚀</div>
            <h2 className="brand-title">Únete a SpaceBook Careers</h2>
            <p className="brand-sub">
              Crea tu cuenta para aplicar, gestionar oportunidades y conectar con talento.
            </p>
          </div>
          <div className="brand-illustration" aria-hidden="true" />
        </aside>

        <form className="login-card" onSubmit={handleSubmit}>
          <h1 className="card-title">Crear cuenta</h1>

          <label className="field">
            <span className="field-label">Nombre</span>
            <input
              className="input"
              name="nombre"
              placeholder="Tu nombre"
              onChange={handleChange}
              required
            />
          </label>

          <label className="field">
            <span className="field-label">Correo</span>
            <input
              className="input"
              name="correo"
              type="email"
              placeholder="tu@correo.com"
              onChange={handleChange}
              required
            />
          </label>

          <label className="field">
            <span className="field-label">Contraseña</span>
            <input
              className="input"
              name="password"
              type="password"
              placeholder="Mínimo 8 caracteres"
              onChange={handleChange}
              required
            />
          </label>

          <button className="btn btn-primary" type="submit">
            Registrar
          </button>

          <button className="btn btn-link" type="button" onClick={() => navigate("/")}>
            Ya tengo cuenta
          </button>
        </form>
      </section>
    </main>
  );
}