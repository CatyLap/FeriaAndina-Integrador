import { useEffect, useState } from 'react';
import { api } from '../api';
import { enPesos } from '../formato';
import type { VentaPorMes, VentaPorProducto } from '../tipos';

export default function Ventas() {
  const [porProducto, setPorProducto] = useState<VentaPorProducto[] | null>(null);
  const [porMes, setPorMes] = useState<VentaPorMes[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.ventasPorProducto(), api.ventasPorMes()])
      .then(([p, m]) => {
        setPorProducto(p);
        setPorMes(m);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!porProducto || !porMes) return <p className="suave">Cargando…</p>;

  const total = porMes.reduce((s, m) => s + m.total, 0);
  const entregado = porMes.reduce((s, m) => s + (m.totalEntregado ?? 0), 0);
  const unidades = porMes.reduce((s, m) => s + m.unidades, 0);

  return (
    <>
      <div className="kpis">
        <div className="tarjeta kpi"><small>Vendido (todos los pedidos)</small><strong>{enPesos(total)}</strong></div>
        <div className="tarjeta kpi"><small>Ya entregado</small><strong>{enPesos(entregado)}</strong></div>
        <div className="tarjeta kpi"><small>Unidades vendidas</small><strong>{unidades}</strong></div>
      </div>
      <div className="dos-columnas iguales">
        <section className="tarjeta">
          <h2>Por producto</h2>
          <table>
            <thead><tr><th>Producto</th><th className="num">Unidades</th><th className="num">Total</th><th className="num">Entregado</th></tr></thead>
            <tbody>
              {porProducto.map((v) => (
                <tr key={v.productoId}>
                  <td>{v.producto}</td>
                  <td className="num">{v.unidades}</td>
                  <td className="num">{enPesos(v.total)}</td>
                  <td className="num">{enPesos(v.totalEntregado ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="tarjeta">
          <h2>Por mes</h2>
          <table>
            <thead><tr><th>Mes</th><th className="num">Unidades</th><th className="num">Total</th><th className="num">Entregado</th></tr></thead>
            <tbody>
              {porMes.map((v) => (
                <tr key={v.mes}>
                  <td>{v.mes}</td>
                  <td className="num">{v.unidades}</td>
                  <td className="num">{enPesos(v.total)}</td>
                  <td className="num">{enPesos(v.totalEntregado ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
