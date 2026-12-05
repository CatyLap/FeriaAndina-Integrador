import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAppDispatch } from '../store';
import { entrar } from '../store/sesionSlice';
import type { Usuario } from '../tipos';

// Login simple del MVP: elegís un usuario precargado, sin contraseña (ver contrato).
export default function Login() {
  const dispatch = useAppDispatch();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.usuarios().then(setUsuarios).catch((e: Error) => setError(e.message));
  }, []);

  async function elegir(id: number) {
    try {
      dispatch(entrar(await api.login(id)));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const grupos: { titulo: string; lista: Usuario[] }[] = [
    { titulo: 'Cooperativas', lista: usuarios.filter((u) => u.rol === 'cooperativa') },
    { titulo: 'Compradores', lista: usuarios.filter((u) => u.rol === 'comprador') },
  ];

  return (
    <div className="login">
      <div className="tarjeta login-tarjeta">
        <span className="logo grande" aria-hidden>FA</span>
        <h1>Feria Andina</h1>
        <p className="suave">Catálogo, pedidos y ventas de las cooperativas de la Quebrada y la Puna.</p>
        <h2>Entrar como…</h2>
        {error && <p className="error">{error}</p>}
        {grupos.map((g) => (
          <section key={g.titulo}>
            <h3>{g.titulo}</h3>
            <div className="usuarios">
              {g.lista.map((u) => (
                <button key={u.id} className="usuario" onClick={() => elegir(u.id)}>
                  {u.nombre}
                </button>
              ))}
            </div>
          </section>
        ))}
        <p className="nota">Demo sin contraseña. En una versión real va con login y token.</p>
      </div>
    </div>
  );
}
