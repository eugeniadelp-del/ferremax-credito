# mi-prototipo

Lee [BRIEF.md](BRIEF.md) antes de hacer cualquier cambio. Es el contexto de este proyecto. Las tablas y sus candados están en [DATOS.md](DATOS.md).

- Los datos viven en una base de datos (Supabase), en 4 tablas de `public`: usuarios, clientes, pedidos y aprobaciones. Son datos de ejemplo, inventados, y se marcan en pantalla como «datos de ejemplo». En `src/lib/tablas/` solo quedan los tipos.
- Los cambios se guardan en la base y no se borran al recargar. Leer: `src/lib/datos.ts` (con caché, etiqueta `tablas`). Escribir: las Server Actions de `src/lib/acciones.ts`, que limpian esa etiqueta con `updateTag`. Las pantallas leen con `useTablas()` (`src/lib/memoria.ts`).
- La conexión vive solo en el servidor (`src/lib/supabase.ts`, con `import "server-only"`) y usa `SUPABASE_URL` y `SUPABASE_SECRET_KEY` de `.env.local`. Ninguna clave llega al navegador y el navegador nunca habla directo con la base. Nunca muestres ni subas `.env.local`.
- La base pone los id nuevos (E-013, C-013, A-001…) y la fecha de cada decisión. Los nombres en la base van en snake_case; la traducción a camelCase está solo en `src/lib/traducir.ts`.
- No crees, cambies ni borres tablas o campos desde el código. Los cambios de la base van como SQL en `supabase/migrations/` y los ejecuta una persona en Supabase.
- Un dato vive en una sola tabla. Para juntar tablas se usa `completar()` en `src/lib/tablas/index.ts`.
- No inventes reglas que el brief no trae. Lo que falte se muestra en pantalla como pendiente.
