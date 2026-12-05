import { useState } from 'react';
import Carrito from './componentes/Carrito';
import Catalogo from './componentes/Catalogo';
import Login from './componentes/Login';
import MisPedidos from './componentes/MisPedidos';
import PedidosCooperativa from './componentes/PedidosCooperativa';
import ProductosCooperativa from './componentes/ProductosCooperativa';
import Ventas from './componentes/Ventas';
import { useAppDispatch, useAppSelector } from './store';
import { vaciar } from './store/carritoSlice';
import { salir } from './store/sesionSlice';
import type { Rol } from './tipos';

type Vista = 'catalogo' | 'carrito' | 'mis-pedidos' | 'pedidos' | 'productos' | 'ventas';

const MENU: Record<Rol, { vista: Vista; texto: string }[]> = {
  comprador: [
    { vista: 'catalogo', texto: 'Catálogo' },
    { vista: 'carrito', texto: 'Carrito' },
    { vista: 'mis-pedidos', texto: 'Mis pedidos' },
  ],
  cooperativa: [
    { vista: 'pedidos', texto: 'Pedidos' },
    { vista: 'productos', texto: 'Productos' },
    { vista: 'ventas', texto: 'Ventas' },
  ],
};

export default function App() {
  const usuario = useAppSelector((e) => e.sesion.usuario);
  const enCarrito = useAppSelector((e) => e.carrito.items.reduce((s, i) => s + i.cantidad, 0));
  const dispatch = useAppDispatch();
  const [vista, setVista] = useState<Vista | null>(null);

  if (!usuario) return <Login />;

  const menu = MENU[usuario.rol];
  const actual = vista ?? menu[0]!.vista;
  const titulo = menu.find((m) => m.vista === actual)?.texto ?? '';

  function cerrarSesion() {
    dispatch(vaciar());
    dispatch(salir());
    setVista(null);
  }

  return (
    <div className="app">
      <aside className="lateral">
        <div className="marca">
          <span className="logo" aria-hidden>FA</span>
          <div>
            <strong>Feria Andina</strong>
            <small>{usuario.rol === 'cooperativa' ? 'Panel de la cooperativa' : 'Compras a cooperativas'}</small>
          </div>
        </div>
        <nav aria-label="Principal">
          {menu.map((m) => (
            <button key={m.vista} className={m.vista === actual ? 'nav activo' : 'nav'} onClick={() => setVista(m.vista)}>
              {m.texto}
              {m.vista === 'carrito' && enCarrito > 0 && <span className="contador">{enCarrito}</span>}
            </button>
          ))}
        </nav>
      </aside>
      <div className="principal">
        <header className="cabecera">
          <h1>{titulo}</h1>
          <div className="perfil">
            <span>{usuario.nombre}</span>
            <button className="secundario" onClick={cerrarSesion}>Salir</button>
          </div>
        </header>
        <main className="contenido">
          {actual === 'catalogo' && <Catalogo alIrAlCarrito={() => setVista('carrito')} />}
          {actual === 'carrito' && <Carrito alConfirmar={() => setVista('mis-pedidos')} />}
          {actual === 'mis-pedidos' && <MisPedidos />}
          {actual === 'pedidos' && <PedidosCooperativa />}
          {actual === 'productos' && <ProductosCooperativa />}
          {actual === 'ventas' && <Ventas />}
        </main>
      </div>
    </div>
  );
}
