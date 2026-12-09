// Pantalla simple cuando la base de datos no responde al leer.

export function SinBase() {
  return (
    <div className="mx-auto w-full max-w-xl space-y-3 px-4 py-16 text-center md:px-6">
      <h1 className="text-xl font-semibold tracking-tight">No pudimos leer los datos</h1>
      <p className="text-sm text-muted-foreground">
        La base de datos no respondió. Revisa tu conexión a internet y que el proyecto de Supabase esté activo, y
        vuelve a cargar la página.
      </p>
      <p>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- recarga completa a propósito: vuelve a leer la base */}
        <a href="/" className="text-sm font-medium underline underline-offset-4">
          Volver a intentar
        </a>
      </p>
    </div>
  )
}
