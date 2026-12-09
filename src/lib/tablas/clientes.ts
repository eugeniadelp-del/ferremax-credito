// TABLA: clientes
// El «maestro de clientes»: un cliente aparece una sola vez, aunque tenga muchos pedidos.
// Los datos viven en la base de datos (Supabase, tabla public.clientes). Valores en millones de COP.
// Aquí solo queda la forma de una fila.

export type Cliente = {
  id: string
  nombre: string
  /** Cupo de crédito. null = no tiene cupo en el maestro. */
  cupo: number | null
  /** Plazo de crédito en días. null = no tiene plazo en el maestro. */
  plazoDias: number | null
  tieneNit: boolean
  /** Tiene facturas vencidas. Lo confirma Sandra Beltrán. */
  carteraVencida: boolean
  /** Pedidos a crédito abiertos de este cliente que no están en la bandeja (por ejemplo, ya aprobados y sin entregar). */
  abiertosFuera: number
}
