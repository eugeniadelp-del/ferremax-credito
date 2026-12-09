// TABLA: pedidos
// Cada pedido a crédito que espera aprobación. Se conecta con su cliente por clienteId.
// Los datos viven en la base de datos (Supabase, tabla public.pedidos). Valores en millones de COP.
// Aquí solo queda la forma de una fila.

export type Sede = "Bogotá" | "Medellín" | "Cali"

export const SEDES: Sede[] = ["Bogotá", "Medellín", "Cali"]

export type Pedido = {
  id: string
  /** → clientes.id */
  clienteId: string
  /** Sede que despacha el pedido. */
  sede: Sede
  /** Valor del pedido, en millones de COP. */
  valor: number
  /** Debería ser la fecha de entrada (ver DATOS.md, «Lo que falta»). Hoy es un número fijo, contra una fecha de corte simulada. */
  horasEsperando: number
  /** Sandra marcó como enviado el mensaje para quien debe aprobar. */
  mensajeEnviado: boolean
  /** "prototipo" = lo creó alguien con «Agregar pedido». Sin valor = dato de ejemplo. */
  origen?: "prototipo"
}
