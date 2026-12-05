import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import type { EstadoPedido, Pedido } from '../tipos';
import ListaPedidos from './ListaPedidos';

const SIGUIENTE: Record<EstadoPedido, EstadoPedido | null> = {
  recibido: 'preparado',
  preparado: 'entregado',
  entregado: null,
};

export default function PedidosCooperativa() {
  const [pedidos, setPedidos] = useState<Pedido[] | null>(null);
  const [filtro, setFiltro] = useState<EstadoPedido | 'todos'>('todos');
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(() => {
    api.pedidos().then(setPedidos).catch((e: Error) => setError(e.message));
  }, []);

  useEffect(cargar, [cargar]);

  async function avanzar(pedido: Pedido, estado: EstadoPedido) {
    setError(null);
    try {
      await api.cambiarEstado(pedido.id, estado);
      cargar();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const visibles = (pedidos ?? []).filter((p) => filtro === 'todos' || p.estado === filtro);

  return (
    <>
      <div className="barra">
        <div className="pestanas">
          {(['todos', 'recibido', 'preparado', 'entregado'] as const).map((e) => (
            <button key={e} className={filtro === e ? 'pestana activa' : 'pestana'} onClick={() => setFiltro(e)}>
              {e} ({e === 'todos' ? pedidos?.length ?? 0 : pedidos?.filter((p) => p.estado === e).length ?? 0})
            </button>
          ))}
        </div>
        <button className="secundario" onClick={cargar}>Actualizar</button>
      </div>
      {error && <p className="error">{error}</p>}
      {!pedidos ? (
        <p className="suave">Cargando…</p>
      ) : (
        <ListaPedidos
          pedidos={visibles}
          accion={(p) => {
            const siguiente = SIGUIENTE[p.estado];
            return siguiente && <button onClick={() => avanzar(p, siguiente)}>Marcar como {siguiente}</button>;
          }}
        />
      )}
    </>
  );
}
