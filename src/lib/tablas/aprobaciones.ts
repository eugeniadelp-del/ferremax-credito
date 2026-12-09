// TABLA: aprobaciones
// Cada vez que alguien aprueba o rechaza un pedido, se agrega una fila aquí.
// Los datos viven en la base de datos (Supabase, tabla public.aprobaciones).
// La base pone el id (A-001…) y la fecha, y no deja decidir dos veces el mismo pedido.

export type Decision = "aprobado" | "rechazado"

export type Aprobacion = {
  id: string
  /** → pedidos.id */
  pedidoId: string
  /** → usuarios.id: quién decidió. */
  usuarioId: string
  decision: Decision
  /** Cuándo se decidió (fecha y hora). La pone la base. */
  fecha: string
}
