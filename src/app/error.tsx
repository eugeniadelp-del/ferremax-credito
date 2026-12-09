"use client"

// Si algo falla al armar una página, se muestra esto en vez de la pantalla técnica de Next.

export default function ErrorDePagina({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="mx-auto w-full max-w-xl space-y-3 px-4 py-16 text-center md:px-6">
      <h1 className="text-xl font-semibold tracking-tight">Algo salió mal al cargar esta página</h1>
      <p className="text-sm text-muted-foreground">
        Puede que la base de datos no haya respondido. Intenta de nuevo en un momento.
      </p>
      <button type="button" onClick={() => retry()} className="text-sm font-medium underline underline-offset-4">
        Intentar de nuevo
      </button>
    </div>
  )
}
