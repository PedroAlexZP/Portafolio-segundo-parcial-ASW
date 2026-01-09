import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL;

type Categoria = {
  id: string;
  nombre: string;
  descripcion: string;
};

type ListaCategoriasProps = {
  onSelect?: (c: Categoria) => void;
};

export default function ListaCategorias({ onSelect }: ListaCategoriasProps) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  useEffect(() => {
    fetch(`${API}/categoria-trabajo`)
      .then(res => res.json())
      .then(data => setCategorias(data));
  }, []);

  return (
    <div>
      <h1>Categorías de Trabajo</h1>

      <ul>
        {categorias.map((c) => (
          <li key={c.id}>
            <b>{c.nombre}</b> — {c.descripcion}
            {onSelect && <button onClick={() => onSelect(c)}>Editar</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}
