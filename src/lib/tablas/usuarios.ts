// TABLA: usuarios
// Quién usa el sistema y decide. Los datos viven en la base de datos (Supabase, tabla public.usuarios).
// Aquí solo queda la forma de una fila.

export type Usuario = {
  id: string
  nombre: string
  iniciales: string
  rol: string
  /** Qué puede aprobar, en palabras. La regla de verdad está en src/lib/reglas.ts. */
  aprueba: string
}

/** Quien usa el prototipo. No hay inicio de sesión: siempre es Sandra (U-01 en la base). */
export const USUARIO_ACTUAL = "U-01"
