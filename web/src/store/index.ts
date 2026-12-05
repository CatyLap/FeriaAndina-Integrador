import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import carrito from './carritoSlice';
import productos from './productosSlice';
import sesion from './sesionSlice';

export const store = configureStore({
  reducer: { sesion, carrito, productos },
});

export type EstadoApp = ReturnType<typeof store.getState>;
export type DespachoApp = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<DespachoApp>();
export const useAppSelector = useSelector.withTypes<EstadoApp>();
