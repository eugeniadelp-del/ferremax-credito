# AGENTS.md · Tablero de crédito de Ferremax (prototipo)

Prototipo de un curso: una bandeja donde Sandra Beltrán (Administración y cartera) aprueba o rechaza pedidos a crédito de Ferremax, una empresa ficticia. El contexto del negocio está en [BRIEF.md](BRIEF.md) y el diseño de los datos en [DATOS.md](DATOS.md). Todos los datos son de ejemplo, inventados.

## The Stack

- Next.js 16.4.6 (App Router, Turbopack, `cacheComponents` y `partialPrefetching` activados en `next.config.ts`), React 19.3, TypeScript 5. Fuente: `package.json`, `next.config.ts`.
- Tailwind CSS 4 y componentes shadcn/ui (`src/components/ui/`, `components.json`). Arrastrar y soltar con `@dnd-kit/react`.
- Base de datos: Supabase (PostgreSQL) con `@supabase/supabase-js`, solo desde el servidor (`src/lib/base/conexion.ts`).
- Gestor de paquetes: npm (`package-lock.json`). Runtime: Node.js 20 o más nuevo (README.md, «Lo que necesitas antes»).

## Commands

| Para qué | Comando |
|---|---|
| Instalar | `npm install` |
| Servidor de desarrollo | `npm run dev` (http://localhost:3000) |
| Lint | `npm run lint` (pasa, ~26 s) |
| Tipos | `npx tsc --noEmit` (pasa, ~17 s; no hay script en `package.json`) |
| Build | `npm run build` |
| Tests | No hay: el proyecto no tiene framework ni archivos de test. |

## Critical rules

- **La conexión a la base vive solo en el servidor.** `src/lib/base/conexion.ts` importa `server-only` (línea 5) y es el único lugar que lee `SUPABASE_URL` y `SUPABASE_SECRET_KEY`. Se usa desde `src/lib/datos.ts:9` y `src/lib/acciones.ts:9`. Nunca importes la conexión, `datos.ts` ni `acciones.ts` como módulo desde un componente `"use client"` (las acciones se llaman como Server Actions).
- **Leer con caché, escribir con Server Actions que limpian la caché.** Lectura: `leerTablas()` en `src/lib/datos.ts:36-38` (`"use cache"` + `cacheTag(ETIQUETA_TABLAS)`). Escritura: las 4 acciones de `src/lib/acciones.ts` (`decidir`, `cambiarCartera`, `marcarEnviado`, `crearPedido`), y cada una llama `updateTag(ETIQUETA_TABLAS)` (líneas 57, 71, 86, 101, 131).
- **El servidor vuelve a revisar las reglas antes de guardar.** `decidir` llama `puedeMover(tarjetaDe(completar(pedido, tablas)), decision)` en `src/lib/acciones.ts:60`. No confíes en lo que mande el navegador.
- **snake_case ↔ camelCase solo en `src/lib/base/traducir.ts`.** Lo usan `src/lib/datos.ts:10` y `src/lib/acciones.ts:10`.
- **Un dato vive en una sola tabla; para juntar se usa `completar()`** (`src/lib/tablas/index.ts`). Usos: `src/lib/acciones.ts:60`, `src/lib/datos.ts:49`, `src/components/tablero/detalle-por-id.tsx:15`.
- **No inventes reglas que el brief no trae.** Lo que falta se muestra como «Sin regla escrita» (`src/app/reglas/page.tsx:2`).
- **Los id nuevos (E-013, C-013, A-001) y la fecha de cada decisión los pone la base**, no el código (`supabase/migrations/001_primeras_tablas.sql`).
- **No crees, cambies ni borres tablas o campos desde el código.** Los cambios de la base van como SQL nuevo en `supabase/migrations/` y los ejecuta una persona en el SQL Editor de Supabase.
- Todo en español: textos de pantalla, comentarios y documentos.

## Environment variables

Solo nombres. Viven en `.env.local`, que está en `.gitignore` (`.env*`) y nunca se sube.

- Base de datos (solo servidor): `SUPABASE_URL`, `SUPABASE_SECRET_KEY`.

## Tests

No hay tests automáticos. Las comprobaciones disponibles son `npm run lint` y `npx tsc --noEmit`. Las pruebas de la app se hacen a mano en el navegador.

## Deployment

No está publicado: no hay configuración de hosting en el repositorio (ni `vercel.json`, ni `.vercel/`, ni Dockerfile) ni marcas de despliegue en GitHub. Solo corre en local.

## Sensitive areas

- `src/lib/base/conexion.ts`: usa la clave secreta de Supabase, que salta la seguridad por filas (RLS).
- `src/lib/acciones.ts`: lo único que escribe en la base, incluido un borrado (`crearPedido` borra el cliente si el pedido falla).
- `supabase/migrations/`: esquema, candados y permisos (`002_permisos_servidor.sql` deja todo cerrado para `anon` y `authenticated`).
- `src/lib/reglas.ts`, `src/lib/movimientos.ts`, `src/lib/tablero.ts`: las reglas de quién aprueba qué crédito.
- `.env.local`: las claves. Nunca se lee su valor ni se sube.

## Reading guide

| Si vas a… | Lee |
|---|---|
| Entender el producto | [BRIEF.md](BRIEF.md), [context/project-overview.md](context/project-overview.md) |
| Tocar datos o la base | [DATOS.md](DATOS.md), [context/architecture.md](context/architecture.md), `supabase/migrations/` |
| Cambiar una regla de aprobación | BRIEF.md §4, `src/lib/reglas.ts`, `src/lib/movimientos.ts` |
| Cambiar la pantalla | [context/architecture.md](context/architecture.md), `src/components/tablero/` |
| Montar la base desde cero | [GUIA-SESION.md](GUIA-SESION.md), README.md |

## Workflow Adapter

<!-- flow adapter v1. Written by /flow:setup from what it found in this
repository. Edit any line by hand; the workflow skills read this section
first and follow it over their own defaults. A line marked (assumed) was
not found in the code: check it. -->

- **Talking to the owner:** plain, everyday language in every chat
  message, in the owner's language. No jargon, file paths or commands
  unless they ask for the technical detail. Explain what something is
  for before asking them to decide or do it. Files written into the
  repository stay precise.
- **Language:** español (docs, comentarios, commits y textos de pantalla). Chat is free.
- **Owner:** Eugenia (`git config user.name`). Los 7 commits actuales son de Lorenzo Franco Serna, el autor del curso; el repositorio es el fork `eugeniadelp-del/ferremax-credito` de `Lfrancos/mi-prototipo`. Ask business, user-visible, money, risk and data
  questions, by parking; decide technical choices alone and record the reason.
- **Base branch:** `mi-trabajo-s10` (`git symbolic-ref refs/remotes/origin/HEAD`). Nunca se sube nada al remoto `original` (Lfrancos), que tiene la URL de push en `NO_PUSH`.
- **Board:** `docs/plans/README.md` (Now / To try / Next / Loose ends /
  Parked / Done). Now is the ordered queue. Every plan has a row there and
  a `> **Plan status:**` line kept in sync.
- **Plans:** `docs/plans/<slug>.md`, using the plan template at the bottom
  of the board. Phases inside the plan are the tickets. Finished plans move
  to `docs/plans/done/` keeping their filename.
- **Branches and commits:** `feat/<slug>` or `fix/<slug>` from the base
  branch; one commit per phase; a plan alone goes on `docs/<slug>`.
  Commit style: frase corta en español, con el tema primero y dos puntos cuando hay tema («Base de datos: el prototipo lee y guarda en Supabase», «README: …»); sin conventional commits.
- **Commands:**
  - Install: `npm install`
  - Tests: none (no hay framework de tests)
  - Lint: `npm run lint`
  - Typecheck: `npx tsc --noEmit`
  - Build: `npm run build`
  - Docs check: none: check changed links by hand
- **Tests:** none: no framework and no test files. Seams: not found. Si un plan necesita tests, agregar el framework es una dependencia nueva y se pregunta (ver «Stops»). Tests never touch a real database or the network.
- **Real-app checks:** `npm run dev`, http://localhost:3000, sin login (todo se hace como Sandra, `USUARIO_ACTUAL = "U-01"`). Usa la única base que existe: el proyecto de Supabase de `.env.local`, con datos de ejemplo. No hay copia de prueba aparte: **not safe: assume production**. Leer está bien; escribir (aprobar, crear pedidos, cambiar cartera) solo con el visto bueno de la dueña y borrando después las filas de prueba.
- **Evidence:** `docs/testing/reports/<date>-<slug>-<step>.md`.
- **Living docs:** `context/<area>.md` say how each area works today, junto con `DATOS.md` (datos) y `BRIEF.md` (negocio).
  A change that makes a line there or in this file false fixes that line
  in the same PR.
- **Decision log:** `docs/decisions/DECISIONS.md`, append-only, one entry
  per durable decision.
- **Review triage log:** `REVIEW_TRIAGE_LOG.md`.
- **Merging:** Claude merges. Three things stop a merge and nothing
  else: a red gate (tests, verify, review, CI), which Claude fixes
  without asking; something only the owner can do or see that is still
  open (a key to add, an unanswered question, a "Before it goes live"
  check the plan names); and no go-ahead yet. The go-ahead is the plan's
  `**Merge:**` line, set in the interview, or the owner saying "merge"
  in the chat.
- **What a merge does here:** nothing is deployed automatically: no hay hosting configurado. El cambio queda en GitHub y se ve al correr `npm run dev` con la rama base.
- **Production check:** none (no hay sitio publicado).
- **Questions to the owner:** only where the answer changes something
  and the owner can judge it: what users see, a business rule, money,
  risk to real data, a sensitive area, a look before something goes
  live. Never a technical choice. Each one says in plain words what is
  being decided, what could go wrong, and what Claude recommends.

### Sensitive areas

Places where a mistake costs money, locks people out or loses data. The
interview asks about them once, in plain words, before anything is
built: what will be touched, what could go wrong, whether Claude may
build it, and whether Claude may merge it alone or the owner looks
first. The answer is a dated Decision in the plan. Nothing here is built
without that Decision, and nobody is asked a second time at the merge.

- **Conexión y clave secreta** — `src/lib/base/conexion.ts`, `.env.local`: la clave secreta entra a la base saltando RLS; si llega al navegador o a GitHub, cualquiera puede leer y cambiar todo.
- **Escrituras en la base** — `src/lib/acciones.ts`: insertan, cambian y borran filas en la única base que existe.
- **Esquema y permisos** — `supabase/migrations/`: candados (`unique`, `check`, `on delete restrict`), RLS y `grant`/`revoke`. Un error abre la base a desconocidos o pierde datos.
- **Reglas de aprobación de crédito** — `src/lib/reglas.ts`, `src/lib/movimientos.ts`, `src/lib/tablero.ts`: deciden quién puede aprobar cuánto crédito (BRIEF.md §4). Un error deja aprobar a quien no debe.
- No encontrado: login y sesiones, pagos, envío de correo, webhooks, tareas programadas.

### What the agent decides alone, and where it stops

A plan's own interview can add to these lists, never remove a stop.

**Decides alone and writes down the reason**

- Every technical choice: how to build it, file layout, naming, test
  structure and seams, which fix after a failed verify.
- The phase list. The owner can change it afterwards.
- Branch names, commit messages, one commit per phase.
- Merging a piece once its gates pass and its go-ahead exists.
- The triage class of each review finding.
- Missing test data in the test environment, added through a seed script
  or through the app as a test account.

**Stops: the piece parks and waits for the owner**

- A product question: what users see, a business rule, money, risk, data,
  scope, or a change to something the owner decided in the plan. The agent
  writes its recommendation and never acts on it.
- Any credential, token or env value. The agent never asks for a value in
  chat and never prints one.
- Actions in an external service account (hosting, database, payments,
  email, GitHub settings).
- Anything that deletes or rewrites data, in any database.
- A new dependency the plan did not name (asked once per plan).
- Closing a piece with a BLOCKED criterion: needs the owner's written yes.
- Building in a sensitive area without the owner's dated approval in the plan.
- A "Before it goes live" check the plan names: the owner looks, then
  Claude merges.
- Ejecutar SQL en Supabase: el agente escribe la migración en `supabase/migrations/` y la dueña la pega en el SQL Editor.
- Subir cualquier cosa al repositorio original de Lfrancos.

### Ready for /drive

What Claude needs to do the whole job alone with `/drive`.

- A test database separate from production: missing — solo existe el proyecto de Supabase de `.env.local`; crear un segundo proyecto con `001` y `002` para pruebas.
- A way for the agent to log in without real credentials (test accounts): ready — no hay login; la app entra siempre como Sandra (`USUARIO_ACTUAL`, `src/lib/tablas/usuarios.ts`).
- A safe place to run the app (a local test server or preview deployments): missing — `npm run dev` corre en local, pero apunta a la única base; queda seguro cuando exista la base de prueba.
- CI that runs tests, lint and build on every PR: missing — no hay `.github/workflows/`; agregar uno que corra `npm run lint`, `npx tsc --noEmit` y `npm run build`.
