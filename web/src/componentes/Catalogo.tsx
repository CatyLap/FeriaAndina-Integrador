import { useEffect, useState } from 'react';
import { enPesos, nombreCooperativa } from '../formato';
import { useAppDispatch, useAppSelector } from '../store';
import { agregar } from '../store/carritoSlice';
import { cargarProductos } from '../store/productosSlice';

export default function Catalogo({ alIrAlCarrito }: { alIrAlCarrito: () => void }) {
  const dispatch = useAppDispatch();
  const { lista, cargando, error } = useAppSelector((e) => e.productos);
  const { items, aviso } = useAppSelector((e) => e.carrito);
  const [cooperativa, setCooperativa] = useState<number | 'todas'>('todas');

  useEffect(() => {
    void dispatch(cargarProductos());
  }, [dispatch]);

  const cooperativas = [...new Set(lista.map((p) => p.cooperativaId))];
  const visibles = cooperativa === 'todas' ? lista : lista.filter((p) => p.cooperativaId === cooperativa);

  return (
    <>
      <div className="barra">
        <label>
          Cooperativa{' '}
          <select value={cooperativa} onChange={(e) => setCooperativa(e.target.value === 'todas' ? 'todas' : Number(e.target.value))}>
            <option value="todas">Todas</option>
            {cooperativas.map((id) => (
              <option key={id} value={id}>{nombreCooperativa(id)}</option>
            ))}
          </select>
        </label>
        {items.length > 0 && <button onClick={alIrAlCarrito}>Ver carrito ({items.length})</button>}
      </div>
      {aviso && <p className="aviso">{aviso}</p>}
      {error && <p className="error">{error}</p>}
      {cargando && lista.length === 0 && <p className="suave">Cargando…</p>}
      <div className="grilla">
        {visibles.map((p) => {
          const enCarrito = items.find((i) => i.producto.id === p.id)?.cantidad ?? 0;
          return (
            <article key={p.id} className="tarjeta producto">
              <small className="etiqueta">{nombreCooperativa(p.cooperativaId)}</small>
              <h3>{p.nombre}</h3>
              <p className="suave">{p.descripcion}</p>
              <p className="precio">{enPesos(p.precio)}</p>
              <p className={p.stock === 0 ? 'stock agotado' : 'stock'}>{p.stock === 0 ? 'Sin stock' : `Stock: ${p.stock}`}</p>
              <button disabled={p.stock === 0 || enCarrito >= p.stock} onClick={() => dispatch(agregar(p))}>
                {enCarrito > 0 ? `Agregar otro (${enCarrito})` : 'Agregar al carrito'}
              </button>
            </article>
          );
        })}
      </div>
    </>
  );
}
