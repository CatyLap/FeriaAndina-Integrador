import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../api';
import type { Producto } from '../tipos';

export interface EstadoProductos {
  lista: Producto[];
  cargando: boolean;
  error: string | null;
}

const estadoInicial: EstadoProductos = { lista: [], cargando: false, error: null };

export const cargarProductos = createAsyncThunk('productos/cargar', () => api.productos());

const productosSlice = createSlice({
  name: 'productos',
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarProductos.pending, (estado) => {
        estado.cargando = true;
        estado.error = null;
      })
      .addCase(cargarProductos.fulfilled, (estado, accion) => {
        estado.cargando = false;
        estado.lista = accion.payload;
      })
      .addCase(cargarProductos.rejected, (estado, accion) => {
        estado.cargando = false;
        estado.error = accion.error.message ?? 'No se pudieron cargar los productos';
      });
  },
});

export default productosSlice.reducer;
