import { useState } from 'react';
import { api } from '../api';
import { enPesos, nombreCooperativa } from '../formato';
import { useAppDispatch, useAppSelector } from '../store';
import { cambiarCantidad, totalCarrito, vaciar } from '../store/carritoSlice';
import { cargarProductos } from '../store/productosSlice';

export default function Carrito({ alConfirmar }: { alConfirmar: () => void }) {
  const dispatch = useAppDispatch();
  const { items, aviso } = useAppSelector((e) => e.carrito);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) {
    return <p className="vacio">El carrito está vacío. Agregá productos desde el catálogo.</p>;
  }

  async function confirmar() {
    setEnviando(true);
    setError(null);
    try {
      // Solo mandamos productoId y cantidad: el precio y el total los calcula el back.
      await api.crearPedido(items.map((i) => ({ productoId: i.producto.id, cantidad: i.cantidad })));
      dispatch(vaciar());
      void dispatch(cargarProductos()); // el stock cambió
      alConfirmar();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="tarjeta">
      <p className="suave">Pedido a <strong>{nombreCooperativa(items[0]!.producto.cooperativaId)}</strong></p>
      <table>
        <thead>
          <tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th className="num">Subtotal</th></tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.producto.id}>
              <td>{i.producto.nombre}</td>
              <td>{enPesos(i.producto.precio)}</td>
              <td>
                <input
                  type="number"
                  min={0}
                  max={i.producto.stock}
                  value={i.cantidad}
                  aria-label={`Cantidad de ${i.producto.nombre}`}
                  onChange={(e) => dispatch(cambiarCantidad({ productoId: i.producto.id, cantidad: Number(e.target.value) }))}
                />
              </td>
              <td className="num">{enPesos(i.producto.precio * i.cantidad)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><td colSpan={3}>Total</td><td className="num">{enPesos(totalCarrito(items))}</td></tr>
        </tfoot>
      </table>
      {aviso && <p className="aviso">{aviso}</p>}
      {error && <p className="error">{error}</p>}
      <div className="acciones">
        <button className="secundario" onClick={() => dispatch(vaciar())}>Vaciar</button>
        <button onClick={confirmar} disabled={enviando}>{enviando ? 'Enviando…' : 'Confirmar pedido'}</button>
      </div>
    </div>
  );
}
