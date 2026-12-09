import "server-only"

// TRADUCTOR entre la base de datos y el código. Es el único lugar donde se traduce.
// En la base los campos van en minúsculas con guion bajo (cliente_id); en el código, en camelCase (clienteId).
// Los valores en millones llegan de la base como número o texto: aquí se vuelven número.

import type { Aprobacion, Cliente, FilasNuevas, Pedido, Usuario } from "./tablas"

export type FilaUsuario = { id: string; nombre: string; iniciales: string; rol: string; aprueba: string }
export type FilaCliente = {
  id: string
  nombre: string
  cupo: number | string | null
  plazo_dias: number | null
  tiene_nit: boolean
  cartera_vencida: boolean
  abiertos_fuera: number | string
}
export type FilaPedido = {
  id: string
  cliente_id: string
  sede: Pedido["sede"]
  valor: number | string
  horas_esperando: number
  mensaje_enviado: boolean
  origen: "prototipo" | null
}
export type FilaAprobacion = { id: string; pedido_id: string; usuario_id: string; decision: Aprobacion["decision"]; fecha: string }

/** Las columnas que se leen de cada tabla. */
export const COLUMNAS_BASE = {
  usuarios: "id, nombre, iniciales, rol, aprueba",
  clientes: "id, nombre, cupo, plazo_dias, tiene_nit, cartera_vencida, abiertos_fuera",
  pedidos: "id, cliente_id, sede, valor, horas_esperando, mensaje_enviado, origen",
  aprobaciones: "id, pedido_id, usuario_id, decision, fecha",
} as const

const num = (v: number | string) => Number(v)

/* ---------- de la base al código ---------- */

export const usuarioDesdeBase = (f: FilaUsuario): Usuario => ({
  id: f.id,
  nombre: f.nombre,
  iniciales: f.iniciales,
  rol: f.rol,
  aprueba: f.aprueba,
})

export const clienteDesdeBase = (f: FilaCliente): Cliente => ({
  id: f.id,
  nombre: f.nombre,
  cupo: f.cupo === null ? null : num(f.cupo),
  plazoDias: f.plazo_dias,
  tieneNit: f.tiene_nit,
  carteraVencida: f.cartera_vencida,
  abiertosFuera: num(f.abiertos_fuera),
})

export const pedidoDesdeBase = (f: FilaPedido): Pedido => ({
  id: f.id,
  clienteId: f.cliente_id,
  sede: f.sede,
  valor: num(f.valor),
  horasEsperando: f.horas_esperando,
  mensajeEnviado: f.mensaje_enviado,
  ...(f.origen ? { origen: f.origen } : {}),
})

export const aprobacionDesdeBase = (f: FilaAprobacion): Aprobacion => ({
  id: f.id,
  pedidoId: f.pedido_id,
  usuarioId: f.usuario_id,
  decision: f.decision,
  fecha: f.fecha,
})

/* ---------- del código a la base (sin id: lo pone la base) ---------- */

export const clienteHaciaBase = (c: NonNullable<FilasNuevas["cliente"]>) => ({
  nombre: c.nombre,
  cupo: c.cupo,
  plazo_dias: c.plazoDias,
  tiene_nit: c.tieneNit,
  cartera_vencida: c.carteraVencida,
  abiertos_fuera: c.abiertosFuera,
})

export const pedidoHaciaBase = (p: FilasNuevas["pedido"], clienteId: string) => ({
  cliente_id: clienteId,
  sede: p.sede,
  valor: p.valor,
  horas_esperando: p.horasEsperando,
  mensaje_enviado: p.mensajeEnviado,
  origen: "prototipo" as const,
})

export const aprobacionHaciaBase = (a: Pick<Aprobacion, "pedidoId" | "usuarioId" | "decision">) => ({
  pedido_id: a.pedidoId,
  usuario_id: a.usuarioId,
  decision: a.decision,
})
