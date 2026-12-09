"use server"

// LO ÚNICO QUE CAMBIA UNA PERSONA. Son Server Actions: corren en el servidor y escriben en la base.
// El navegador las llama, pero nunca ve la clave ni habla directo con la base.
// Después de escribir, cada una limpia la caché (updateTag) para que el dato nuevo se vea enseguida.

import { updateTag } from "next/cache"

import { ETIQUETA_TABLAS, leerTablasDeLaBase } from "./datos"
import { puedeMover } from "./movimientos"
import { base } from "./supabase"
import { completar, USUARIO_ACTUAL, type Decision, type FilasNuevas } from "./tablas"
import { tarjetaDe } from "./tablero"
import { aprobacionHaciaBase, clienteHaciaBase, pedidoHaciaBase } from "./traducir"

export type Resultado = { ok: true; id: string } | { ok: false; mensaje: string }

const SIN_RESPUESTA = "No se pudo guardar: la base de datos no respondió. Intenta de nuevo."
const YA_DECIDIDO = "Este pedido ya fue decidido."

type ErrorBase = { code?: string; message?: string } | null

/** Convierte un error de la base en un mensaje claro para la pantalla. */
function mensajeDe(error: ErrorBase, siDuplicado = "Ya existe una fila igual en la base."): string {
  if (!error) return SIN_RESPUESTA
  if (error.code === "23505") return siDuplicado
  if (error.code === "23503") return "No se pudo guardar: apunta a algo que no existe en la base."
  if (error.code === "23514" || error.code === "22P02" || error.code === "23502") {
    return "No se pudo guardar: la base rechazó un dato que no cumple sus reglas."
  }
  // Sin código de la base = no hubo respuesta (sin internet, base dormida, clave mala…).
  return SIN_RESPUESTA
}

async function seguro(trabajo: () => Promise<Resultado>): Promise<Resultado> {
  try {
    return await trabajo()
  } catch (e) {
    console.error("[acciones]", e instanceof Error ? e.message : e)
    return { ok: false, mensaje: SIN_RESPUESTA }
  }
}

/** aprobaciones: agrega una fila con quién decidió. El id y la fecha los pone la base. */
export async function decidir(pedidoId: string, decision: Decision): Promise<Resultado> {
  return seguro(async () => {
    if (decision !== "aprobado" && decision !== "rechazado") return { ok: false, mensaje: "Decisión no válida." }

    // El servidor revisa las mismas reglas del tablero antes de guardar: no confía en el navegador.
    const tablas = await leerTablasDeLaBase()
    const pedido = tablas.pedidos.find((p) => p.id === pedidoId)
    if (!pedido) return { ok: false, mensaje: `No encontramos el pedido ${pedidoId}.` }
    if (tablas.aprobaciones.some((a) => a.pedidoId === pedidoId)) {
      updateTag(ETIQUETA_TABLAS) // la pantalla que estaba desactualizada se pone al día
      return { ok: false, mensaje: YA_DECIDIDO }
    }

    const movimiento = puedeMover(tarjetaDe(completar(pedido, tablas)), decision)
    if (!movimiento.ok) return { ok: false, mensaje: movimiento.motivo }

    const { data, error } = await base()
      .from("aprobaciones")
      .insert(aprobacionHaciaBase({ pedidoId, usuarioId: USUARIO_ACTUAL, decision }))
      .select("id")
      .single<{ id: string }>()
    if (error || !data) {
      if (error?.code === "23505") updateTag(ETIQUETA_TABLAS) // otra persona decidió primero
      return { ok: false, mensaje: mensajeDe(error, YA_DECIDIDO) }
    }

    updateTag(ETIQUETA_TABLAS)
    return { ok: true, id: data.id }
  })
}

/** clientes: cambia «cartera vencida». Afecta a todos los pedidos de ese cliente. */
export async function cambiarCartera(clienteId: string, carteraVencida: boolean): Promise<Resultado> {
  return seguro(async () => {
    const { data, error } = await base()
      .from("clientes")
      .update({ cartera_vencida: carteraVencida === true })
      .eq("id", clienteId)
      .select("id")
      .maybeSingle<{ id: string }>()
    if (error) return { ok: false, mensaje: mensajeDe(error) }
    if (!data) return { ok: false, mensaje: `No encontramos el cliente ${clienteId}.` }

    updateTag(ETIQUETA_TABLAS)
    return { ok: true, id: data.id }
  })
}

/** pedidos: marca el mensaje como enviado. */
export async function marcarEnviado(pedidoId: string): Promise<Resultado> {
  return seguro(async () => {
    const { data, error } = await base()
      .from("pedidos")
      .update({ mensaje_enviado: true })
      .eq("id", pedidoId)
      .select("id")
      .maybeSingle<{ id: string }>()
    if (error) return { ok: false, mensaje: mensajeDe(error) }
    if (!data) return { ok: false, mensaje: `No encontramos el pedido ${pedidoId}.` }

    updateTag(ETIQUETA_TABLAS)
    return { ok: true, id: data.id }
  })
}

/** pedidos (y clientes, si es nuevo): agrega las filas. Devuelve el id que puso la base (E-013…). */
export async function crearPedido(filas: FilasNuevas): Promise<Resultado> {
  return seguro(async () => {
    const db = base()
    let clienteId = filas.pedido.clienteId
    let clienteNuevo: string | null = null

    if (filas.cliente) {
      const { data, error } = await db
        .from("clientes")
        .insert(clienteHaciaBase(filas.cliente))
        .select("id")
        .single<{ id: string }>()
      if (error || !data) return { ok: false, mensaje: mensajeDe(error) }
      clienteId = data.id
      clienteNuevo = data.id
    }

    const { data, error } = await db
      .from("pedidos")
      .insert(pedidoHaciaBase(filas.pedido, clienteId))
      .select("id")
      .single<{ id: string }>()
    if (error || !data) {
      // Si el pedido no se pudo guardar, no dejamos un cliente nuevo suelto.
      if (clienteNuevo) await db.from("clientes").delete().eq("id", clienteNuevo)
      if (clienteNuevo) updateTag(ETIQUETA_TABLAS)
      return { ok: false, mensaje: mensajeDe(error) }
    }

    updateTag(ETIQUETA_TABLAS)
    return { ok: true, id: data.id }
  })
}
