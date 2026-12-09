// Las 4 tablas del prototipo, a la vista: dónde vive cada dato y cómo se conectan.
// Las tablas viven en la base de datos (Supabase).

import type { Metadata } from "next"

import { VerTablas } from "@/components/datos/ver-tablas"

export const metadata: Metadata = { title: "Datos · Ferremax" }

export default function PaginaDatos() {
  return <VerTablas />
}
