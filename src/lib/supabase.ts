import "server-only"

// LA CONEXIÓN CON LA BASE DE DATOS (Supabase). Vive solo en el servidor.
// Usa la clave secreta de .env.local: nunca llega al navegador, y el navegador nunca habla directo con la base.

import { createClient, type SupabaseClient } from "@supabase/supabase-js"

let cliente: SupabaseClient | null = null

export function base(): SupabaseClient {
  if (cliente) return cliente
  const url = process.env.SUPABASE_URL
  const clave = process.env.SUPABASE_SECRET_KEY
  if (!url || !clave) {
    throw new Error("Faltan SUPABASE_URL o SUPABASE_SECRET_KEY en .env.local.")
  }
  cliente = createClient(url, clave, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  return cliente
}
