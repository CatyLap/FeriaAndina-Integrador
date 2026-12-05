import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { enPesos } from '../formato';
import { useAppDispatch, useAppSelector } from '../store';
import { cargarProductos } from '../store/productosSlice';
import type { Producto } from '../tipos';

interface Formulario {
  nombre: string;
  descripcion: string;
  precio: string;
  stock: string;
}

const VACIO: Formulario = { nombre: '', descripcion: '', precio: '', stock: '' };

export default function ProductosCooperativa() {
  const dispatch = useAppDispatch();
  const cooperativaId = useAppSelector((e) => e.sesion.usuario?.cooperativaId);
  const { lista, error: errorCarga } = useAppSelector((e) => e.productos);
  const [form, setForm] = useState<Formulario>(VACIO);
  const [editando, setEditando] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void dispatch(cargarProductos());
  }, [dispatch]);

  const mios = lista.filter((p) => p.cooperativaId === cooperativaId);

  function editar(p: Producto) {
    setEditando(p.id);
    setForm({ nombre: p.nombre, descripcion: p.descripcion ?? '', precio: String(p.precio), stock: String(p.stock) });
    setError(null);
  }

  function cancelar() {
    setEditando(null);
    setForm(VACIO);
    setError(null);
  }

  async function guardar(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const datos = {
      nombre: form.nombre,
      descripcion: form.descripcion.trim() === '' ? null : form.descripcion,
      // Si el campo está vacío mandamos NaN → la API responde 400 con el mensaje.
      precio: form.precio === '' ? Number.NaN : Number(form.precio),
      stock: form.stock === '' ? Number.NaN : Number(form.stock),
    };
    try {
      if (editando === null) await api.crearProducto(datos);
      else await api.editarProducto(editando, datos);
      cancelar();
      void dispatch(cargarProductos());
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function borrar(p: Producto) {
    setError(null);
    try {
      await api.borrarProducto(p.id);
      if (editando === p.id) cancelar();
      void dispatch(cargarProductos());
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const campo = (clave: keyof Formulario) => ({
    value: form[clave],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [clave]: e.target.value }),
  });

  return (
    <div className="dos-columnas">
      <div className="tarjeta">
        {errorCarga && <p className="error">{errorCarga}</p>}
        <table>
          <thead>
            <tr><th>Producto</th><th className="num">Precio</th><th className="num">Stock</th><th /></tr>
          </thead>
          <tbody>
            {mios.map((p) => (
              <tr key={p.id} className={editando === p.id ? 'seleccionada' : undefined}>
                <td>{p.nombre}<br /><small className="suave">{p.descripcion}</small></td>
                <td className="num">{enPesos(p.precio)}</td>
                <td className={p.stock === 0 ? 'num agotado' : 'num'}>{p.stock}</td>
                <td className="acciones-fila">
                  <button className="secundario" onClick={() => editar(p)}>Editar</button>
                  <button className="peligro" onClick={() => borrar(p)}>Dar de baja</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form className="tarjeta formulario" onSubmit={guardar}>
        <h2>{editando === null ? 'Nuevo producto' : `Editar producto #${editando}`}</h2>
        <label>Nombre<input {...campo('nombre')} /></label>
        <label>Descripción<input {...campo('descripcion')} /></label>
        <label>Precio<input type="number" min={0} step="0.01" {...campo('precio')} /></label>
        <label>Stock<input type="number" min={0} step={1} {...campo('stock')} /></label>
        {error && <p className="error">{error}</p>}
        <div className="acciones">
          {editando !== null && <button type="button" className="secundario" onClick={cancelar}>Cancelar</button>}
          <button type="submit">{editando === null ? 'Agregar' : 'Guardar cambios'}</button>
        </div>
      </form>
    </div>
  );
}
