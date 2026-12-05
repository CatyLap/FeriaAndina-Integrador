// Error con código HTTP. El manejador de errores de app.ts lo convierte en { "error": mensaje }.
export class ErrorHttp extends Error {
  constructor(
    public readonly status: number,
    mensaje: string,
  ) {
    super(mensaje);
  }
}
