# Tablero de crédito · Ferremax (prototipo)

Un tablero para aprobar pedidos a crédito. Muestra quién tiene que aprobar cada pedido, en qué paso va y por qué.

**Es un prototipo con base de datos.** Los datos son de ejemplo y viven en Supabase. Puedes mover tarjetas, aprobar, rechazar y crear pedidos, y **lo que cambias se queda guardado aunque recargues la página**.

## Cómo tenerlo en tu computador

### Lo que necesitas antes

- [Node.js](https://nodejs.org) 20 o más nuevo (la versión «LTS»).
- [Git](https://git-scm.com/downloads).
- Una cuenta en [GitHub](https://github.com).

### 1. Haz tu propia copia en GitHub («fork»)

Así tienes un repositorio tuyo, donde puedes cambiar lo que quieras sin tocar el original.

1. Entra a <https://github.com/Lfrancos/mi-prototipo>.
2. Arriba a la derecha, botón **Fork** → **Create fork**.
3. Ahora tienes `https://github.com/TU-USUARIO/mi-prototipo`.

### 2. Bájala a tu computador («clonar»)

En la terminal (en Windows, PowerShell):

```bash
git clone https://github.com/TU-USUARIO/mi-prototipo.git
cd mi-prototipo
```

Cambia `TU-USUARIO` por tu usuario de GitHub.

Luego pásate a la versión de la sesión. Es fija: no cambia aunque el original siga avanzando.

```bash
git remote add original https://github.com/Lfrancos/mi-prototipo.git
git fetch original tag sesion-1
git switch -c mi-trabajo sesion-1
git push -u origin mi-trabajo
```

Trabajas en tu rama `mi-trabajo`.

### 3. Ábrelo

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>. `npm install` solo se hace la primera vez.

Para que lea y guarde datos, necesita el archivo `.env.local` con las claves de tu proyecto de Supabase (ver «La base de datos», más abajo).

### 4. Guarda tus cambios en tu GitHub

Cuando cambies algo y quieras guardarlo:

```bash
git add .
git commit -m "Qué cambié, en pocas palabras"
git push
```

Se sube a tu copia, no al original.

> **Solo quiero mirarlo, sin GitHub:** en la página del repositorio, botón verde **Code** → **Download ZIP**. Descomprime la carpeta, ábrela en la terminal y sigue el paso 3. Así no puedes guardar cambios en GitHub.

## Qué hay en pantalla

| Menú | Qué muestra |
|---|---|
| **Tablero** | Los pedidos en 4 columnas: Falta un dato → Aprobar → Aprobados / Rechazados. Arrastra una tarjeta para aprobarla o rechazarla. |
| **Datos** | Las 4 tablas de donde sale todo, y cómo se conectan. |
| **Reglas** | De dónde sale cada decisión. Todo viene de [BRIEF.md](BRIEF.md). |

## Las 4 tablas

```
clientes 1 ──< pedidos 1 ──o aprobaciones >── 1 usuarios
```

| Tabla | Qué guarda | Forma de una fila (tipo) |
|---|---|---|
| `usuarios` | Quién decide: Sandra, Marcela, Andrés. | [src/lib/tablas/usuarios.ts](src/lib/tablas/usuarios.ts) |
| `clientes` | Cupo, plazo, NIT, cartera vencida. Un cliente, una fila. | [src/lib/tablas/clientes.ts](src/lib/tablas/clientes.ts) |
| `pedidos` | Cada pedido, con `clienteId` para saber de quién es. | [src/lib/tablas/pedidos.ts](src/lib/tablas/pedidos.ts) |
| `aprobaciones` | Quién aprobó o rechazó qué pedido, y cuándo. Empieza vacía. | [src/lib/tablas/aprobaciones.ts](src/lib/tablas/aprobaciones.ts) |

Los datos viven en Supabase. Todos son inventados. Los campos y sus candados están explicados en [DATOS.md](DATOS.md).

## Dónde está cada cosa

```
src/
  lib/
    tablas/        ← la forma de cada tabla (los datos están en la base)
    supabase.ts    ← la conexión con la base (solo en el servidor)
    traducir.ts    ← traduce los nombres de la base (cliente_id) a los del código (clienteId)
    datos.ts       ← lo que el servidor lee de la base para armar las páginas (con caché)
    acciones.ts    ← lo que una persona cambia: aprobar, rechazar, cartera, mensaje, crear pedido
    memoria.ts     ← entrega a las pantallas las tablas que llegaron de la base
    reglas.ts      ← las reglas del brief (quién aprueba, qué falta)
    tablero.ts     ← en qué columna cae cada pedido
  app/             ← las páginas: /, /datos, /reglas, /pedido/[id], /pedido/nuevo
  components/      ← lo que se ve
supabase/
  migrations/      ← el SQL que crea las tablas en Supabase
```

## La base de datos

El prototipo guarda todo en Supabase. Lo que muevas se queda aunque recargues.

- **Leer:** `src/lib/datos.ts` lee las 4 tablas y las guarda en caché con la etiqueta `tablas`.
- **Escribir:** cada acción de `src/lib/acciones.ts` (aprobar, rechazar, cambiar la cartera, marcar el mensaje, crear pedido) es una Server Action: corre en el servidor, revisa las reglas, escribe en la base y limpia la caché para que el dato nuevo se vea enseguida.
- **La base pone** los números nuevos (E-013, C-013, A-001…) y la fecha de cada decisión, y no deja decidir dos veces el mismo pedido.
- **Las claves** van en `.env.local` (`SUPABASE_URL` y `SUPABASE_SECRET_KEY`), que no se sube a GitHub. Solo el servidor las usa: el navegador nunca habla directo con la base.
- **Las tablas** se crean con [supabase/migrations/001_primeras_tablas.sql](supabase/migrations/001_primeras_tablas.sql), pegándolo en Supabase → SQL Editor → Run.

Las pantallas y las reglas no cambiaron.
