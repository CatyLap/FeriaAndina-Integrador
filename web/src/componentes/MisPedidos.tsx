import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Pedido } from '../tipos';
import ListaPedidos from './ListaPedidos';

export default function MisPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.pedidos().then(setPedidos).catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!pedidos) return <p className="suave">Cargando…</p>;
  return <ListaPedidos pedidos={pedidos} />;
}
