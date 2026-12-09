"use client"

// LAS TABLAS QUE SE VEN EN PANTALLA.
// Vienen de la base de datos: el servidor las lee (src/lib/datos.ts) y las entrega aquí.
// Los cambios se guardan con las Server Actions de src/lib/acciones.ts; al guardar, el servidor
// manda las tablas nuevas y la pantalla se actualiza sola. Si recargas, siguen ahí.

import { createContext, createElement, useContext } from "react"

import type { FilasNuevas, Tablas } from "./tablas"

const TablasContexto = createContext<Tablas | null>(null)

export function ProveedorTablasCliente({ tablas, children }: { tablas: Tablas; children: React.ReactNode }) {
  return createElement(TablasContexto.Provider, { value: tablas }, children)
}

/** Las 4 tablas, como están ahora en la base. */
export function useTablas(): Tablas {
  const tablas = useContext(TablasContexto)
  if (!tablas) throw new Error("useTablas() se usó fuera de <ProveedorTablas>.")
  return tablas
}

/** Id provisional para la vista previa de «Agregar pedido». El de verdad lo pone la base al guardar. */
export const ID_PROVISIONAL = { pedido: "E-nuevo", cliente: "C-nuevo" }

/** Solo para la vista previa: cómo quedarían las tablas con las filas nuevas. No guarda nada. */
export function conFilas(t: Tablas, filas: FilasNuevas) {
  const clienteId = filas.cliente ? ID_PROVISIONAL.cliente : filas.pedido.clienteId
  const pedidoId = ID_PROVISIONAL.pedido
  return {
    pedidoId,
    tablas: {
      ...t,
      clientes: filas.cliente ? [...t.clientes, { ...filas.cliente, id: clienteId }] : t.clientes,
      pedidos: [...t.pedidos, { ...filas.pedido, id: pedidoId, clienteId }],
    },
  }
}
