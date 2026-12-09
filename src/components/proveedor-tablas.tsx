// Lee las 4 tablas de la base (en el servidor) y se las entrega a todas las pantallas.
// Si la base no responde, muestra una pantalla simple en vez de la pantalla técnica de Next.

import { ProveedorTablasCliente } from "@/lib/memoria"
import { obtenerTablasOSinBase } from "@/lib/datos"

import { SinBase } from "./sin-base"

export async function ProveedorTablas({ children }: { children: React.ReactNode }) {
  const tablas = await obtenerTablasOSinBase()
  if (!tablas) return <SinBase />
  return <ProveedorTablasCliente tablas={tablas}>{children}</ProveedorTablasCliente>
}
