# Visión general del proyecto

## Qué es

Un prototipo de curso («30X Prototipos», sesión 10): un tablero donde Sandra Beltrán, de Administración y cartera de Ferremax S.A.S. (empresa ficticia), aprueba o rechaza pedidos a crédito. Resuelve dos problemas del brief: que toda solicitud tenga respuesta en 24 horas y que cada pedido llegue a quien le toca aprobarlo. Fuente: [BRIEF.md](../BRIEF.md) §1–2.

Todos los datos son de ejemplo, inventados, y se marcan en pantalla como «datos de ejemplo».

## Quién lo usa

Solo Sandra (`USUARIO_ACTUAL = "U-01"`, `src/lib/tablas/usuarios.ts`). Marcela Ríos, Andrés Molina y el vendedor aparecen solo como nombres. No hay login.

## Las áreas

| Área | Ruta | Qué hace | Código |
|---|---|---|---|
| Tablero | `/` | Pedidos en 4 columnas (Falta un dato → Aprobar → Aprobados / Rechazados). Se arrastra una tarjeta para aprobar o rechazar. Filtro «Le toca a» con `?le-toca=`. | `src/app/page.tsx`, `src/components/tablero/tablero.tsx`, `src/lib/tablero.ts` |
| Detalle de pedido | `/pedido/[id]` (también como modal) | Qué hay que hacer, por qué le toca a quien le toca, botones de decidir, cartera vencida, borrador del mensaje. | `src/app/pedido/[id]/page.tsx`, `src/app/@modal/(.)pedido/[id]/page.tsx`, `src/components/tablero/detalle-pedido.tsx` |
| Agregar pedido | `/pedido/nuevo` | Crea un pedido (y un cliente nuevo si hace falta) para ver en qué columna cae. | `src/app/pedido/nuevo/page.tsx`, `src/components/tablero/nuevo-pedido.tsx`, `src/lib/nuevo-pedido.ts` |
| Datos | `/datos` | Las 4 tablas y cómo se conectan. | `src/app/datos/page.tsx`, `src/components/datos/ver-tablas.tsx` |
| Reglas | `/reglas` | De dónde sale cada decisión; lo no escrito va como «Sin regla escrita». | `src/app/reglas/page.tsx`, `src/lib/reglas.ts` |

## Dónde corre

Solo en local (`npm run dev`, http://localhost:3000). No está publicado: no hay URL en vivo.

## Documentos relacionados

- [BRIEF.md](../BRIEF.md): negocio, reglas y resultado esperado.
- [DATOS.md](../DATOS.md): tablas, candados y lo que falta.
- [GUIA-SESION.md](../GUIA-SESION.md): guía del curso para montar la base.
- [architecture.md](architecture.md): cómo está construido.
