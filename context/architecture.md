# Arquitectura

## Stack

Next.js 16.4.6 con App Router y Turbopack, React 19.3, TypeScript 5, Tailwind CSS 4, shadcn/ui y `@dnd-kit/react`. Base de datos Supabase (PostgreSQL) con `@supabase/supabase-js`. `next.config.ts` activa `cacheComponents` y `partialPrefetching`.

## Carpetas

```
src/
  app/              páginas: /, /datos, /reglas, /pedido/[id], /pedido/nuevo
    @modal/         rutas interceptadas: el detalle y «Agregar pedido» como modal
    error.tsx, global-error.tsx
  components/
    tablero/        tablero, tarjetas, detalle, modal, «Agregar pedido»
    datos/          la página de las 4 tablas
    ui/             componentes shadcn/ui
    tablas-de-la-base.tsx
  lib/
    base/           conexion.ts (Supabase, solo servidor) y traducir.ts (snake_case ↔ camelCase)
    tablas/         tipos de las 4 tablas y completar()
    datos.ts        lectura en el servidor, con caché
    acciones.ts     las 4 Server Actions que escriben
    memoria.ts      entrega las tablas a las pantallas (useTablas) y lo que se está guardando
    reglas.ts       reglas del brief: quién aprueba, qué falta
    movimientos.ts  qué movimientos de tarjeta se permiten (puedeMover)
    tablero.ts      en qué columna cae cada pedido, filtros, orden
    nuevo-pedido.ts validación de «Agregar pedido»
    borrador.ts     plantilla del borrador del mensaje («◆ IA · borrador», no llama a ningún modelo)
supabase/migrations/
  001_primeras_tablas.sql     tablas, candados, RLS y datos de ejemplo
  002_permisos_servidor.sql   grant a service_role, revoke a anon y authenticated
```

## Modelo de datos

```
clientes 1 ──< pedidos 1 ──o aprobaciones >── 1 usuarios
```

- 4 tablas en `public`: `usuarios`, `clientes`, `pedidos`, `aprobaciones`. Detalle de campos y candados en [DATOS.md](../DATOS.md).
- Los id se generan en la base con secuencias del esquema `privado` y la función `privado.nuevo_id` (U-04, C-013, E-013, A-001).
- `aprobaciones.pedido_id` es `unique`: un pedido se decide una sola vez. Un trigger pone la `fecha` con la hora del servidor.
- RLS activado sin políticas. Solo `service_role` tiene permisos (`002_permisos_servidor.sql`).
- Las migraciones se ejecutan a mano en el SQL Editor de Supabase. No hay herramienta de migraciones ni seed aparte: los datos de ejemplo están dentro de `001`.

## Cómo fluye una petición

1. **Leer.** El componente de servidor `src/components/tablas-de-la-base.tsx` llama `leerTablas()` en `src/lib/datos.ts` (y `obtenerPedido` / `obtenerIdsDePedidos` sirven a `/pedido/[id]`). Esa función tiene `"use cache"` y `cacheTag("tablas")`, lee las 4 tablas con `base()` (`src/lib/base/conexion.ts`) y traduce las filas con `desdeBase` (`src/lib/base/traducir.ts`).
2. **Pantallas.** Las tablas llegan a los componentes de cliente por `memoria.ts` (`useTablas()`), y estos calculan la columna y el responsable con `completar()`, `reglas.ts` y `tablero.ts`.
3. **Escribir.** Arrastrar una tarjeta o pulsar un botón llama una Server Action de `src/lib/acciones.ts`. La acción vuelve a leer sin caché (`leerTablasSinCache`), revisa la regla con `puedeMover`, escribe con `haciaBase` y llama `updateTag("tablas")`. Mientras tanto la tarjeta muestra «Guardando…».
4. **Errores.** Si la base rechaza algo (por ejemplo, el código `23505` al decidir dos veces), la acción devuelve `{ ok: false, mensaje }` y la pantalla lo muestra.

El navegador nunca habla con Supabase: la clave secreta solo existe en el servidor.
