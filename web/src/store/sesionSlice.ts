import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Usuario } from '../tipos';

export interface EstadoSesion {
  usuario: Usuario | null;
}

const estadoInicial: EstadoSesion = { usuario: null };

const sesionSlice = createSlice({
  name: 'sesion',
  initialState: estadoInicial,
  reducers: {
    entrar(estado, accion: PayloadAction<Usuario>) {
      estado.usuario = accion.payload;
    },
    salir(estado) {
      estado.usuario = null;
    },
  },
});

export const { entrar, salir } = sesionSlice.actions;
export default sesionSlice.reducer;
