import "server-only"

// LO QUE EL SERVIDOR LEE DE LA BASE DE DATOS para armar las páginas.
// Lee las 4 tablas de una vez y las guarda en caché con la etiqueta ETIQUETA_TABLAS.
// Cada acción que escribe (src/lib/acciones.ts) limpia esa etiqueta, así el dato nuevo se ve enseguida.

import { cacheTag } from "next/cache"

import { base } from "./supabase"
import { completar, type PedidoCompleto, type Tablas } from "./tablas"
import {
  aprobacionDesdeBase,
  clienteDesdeBase,
  COLUMNAS_BASE,
  pedidoDesdeBase,
  usuarioDesdeBase,
  type FilaAprobacion,
  type FilaCliente,
  type FilaPedido,
  type FilaUsuario,
} from "./traducir"

export const ETIQUETA_TABLAS = "tablas"

/** Lee las 4 tablas directo de la base, sin caché. Si la base falla, lanza un error. */
export async function leerTablasDeLaBase(): Promise<Tablas> {
  const db = base()
  const [usuarios, clientes, pedidos, aprobaciones] = await Promise.all([
    db.from("usuarios").select(COLUMNAS_BASE.usuarios).order("id").returns<FilaUsuario[]>(),
    db.from("clientes").select(COLUMNAS_BASE.clientes).order("id").returns<FilaCliente[]>(),
    db.from("pedidos").select(COLUMNAS_BASE.pedidos).order("id").returns<FilaPedido[]>(),
    db.from("aprobaciones").select(COLUMNAS_BASE.aprobaciones).order("id").returns<FilaAprobacion[]>(),
  ])
  for (const r of [usuarios, clientes, pedidos, aprobaciones]) {
    if (r.error) throw new Error(`La base de datos no respondió: ${r.error.message}`)
  }
  return {
    usuarios: (usuarios.data ?? []).map(usuarioDesdeBase),
    clientes: (clientes.data ?? []).map(clienteDesdeBase),
    pedidos: (pedidos.data ?? []).map(pedidoDesdeBase),
    aprobaciones: (aprobaciones.data ?? []).map(aprobacionDesdeBase),
  }
}

/** Las 4 tablas, con caché. Un error no se guarda en caché: la próxima vez se intenta de nuevo. */
export async function obtenerTablas(): Promise<Tablas> {
  "use cache"
  cacheTag(ETIQUETA_TABLAS)
  return leerTablasDeLaBase()
}

/** Igual que obtenerTablas(), pero si la base no responde devuelve null en vez de romper la página. */
export async function obtenerTablasOSinBase(): Promise<Tablas | null> {
  try {
    return await obtenerTablas()
  } catch (e) {
    console.error("[datos] No se pudieron leer las tablas:", e instanceof Error ? e.message : e)
    return null
  }
}

export async function obtenerIdsDePedidos(): Promise<string[]> {
  const tablas = await obtenerTablasOSinBase()
  return tablas ? tablas.pedidos.map((p) => p.id) : []
}

export async function obtenerPedido(id: string): Promise<PedidoCompleto | null> {
  const tablas = await obtenerTablasOSinBase()
  const pedido = tablas?.pedidos.find((p) => p.id === id)
  return tablas && pedido ? completar(pedido, tablas) : null
}
