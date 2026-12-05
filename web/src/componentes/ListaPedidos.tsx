import { enPesos, fecha, nombreCooperativa } from '../formato';
import type { Pedido } from '../tipos';

interface Props {
  pedidos: Pedido[];
  /** Si viene, se muestra un botón para avanzar el estado (vista de la cooperativa). */
  accion?: (pedido: Pedido) => React.ReactNode;
}

export default function ListaPedidos({ pedidos, accion }: Props) {
  if (pedidos.length === 0) return <p className="vacio">Todavía no hay pedidos.</p>;
  return (
    <div className="lista">
      {pedidos.map((p) => (
        <article key={p.id} className="tarjeta pedido">
          <div className="pedido-cabecera">
            <strong>Pedido #{p.id}</strong>
            <span className={`estado ${p.estado}`}>{p.estado}</span>
          </div>
          <p className="suave">
            {fecha(p.creadoEn)} · {accion ? `Comprador #${p.compradorId}` : nombreCooperativa(p.cooperativaId)}
          </p>
          <ul>
            {p.items.map((i) => (
              <li key={i.productoId}>
                {i.cantidad} × {i.nombre} <span className="suave">({enPesos(i.precioUnitario)} c/u)</span>
              </li>
            ))}
          </ul>
          <div className="pedido-pie">
            <strong>{enPesos(p.total)}</strong>
            {accion?.(p)}
          </div>
        </article>
      ))}
    </div>
  );
}
