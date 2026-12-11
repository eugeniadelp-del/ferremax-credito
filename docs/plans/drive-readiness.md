# Drive Readiness Plan

> **Plan status:** 📋 Next — written by setup; next: align. All plans: [index](README.md).

## Overview

Lo que le falta al proyecto para que Claude pueda hacer un trabajo completo solo con `/drive`, de la idea a la versión guardada, sin arriesgar los datos y con una revisión automática que avise si algo se rompe.

- **Una base de prueba aparte** deja que el agente apruebe, cree pedidos y cambie datos para comprobar su trabajo sin tocar la base que la dueña usa.
- **Un lugar seguro para correr la app** sale casi solo de lo anterior: el mismo servidor local, apuntando a la base de prueba.
- **Una revisión automática en cada cambio (CI)** corre lint, tipos y build en GitHub antes de juntar un cambio, así un error no llega a la rama base.

## Current State

- **Base de prueba:** missing. Solo existe un proyecto de Supabase, el de `.env.local` (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`). No hay un segundo archivo de entorno ni un seed aparte; los datos de ejemplo vienen dentro de `supabase/migrations/001_primeras_tablas.sql`.
- **Entrar sin credenciales reales:** ready. No hay login: la app actúa siempre como `USUARIO_ACTUAL = "U-01"` (`src/lib/tablas/usuarios.ts:15`).
- **Lugar seguro para correr la app:** missing. `npm run dev` funciona en local, pero escribe en la única base.
- **CI:** missing. No existe `.github/workflows/`. En local pasan `npm run lint` y `npx tsc --noEmit`. No hay tests.

## Goals / Non-Goals

**Goals**
- Decidido en align.

**Non-Goals**
- Decidido en align.

## The picture

None: nothing visible changes.

## Decisions (YYYY-MM-DD, Eugenia)

Pendiente de align. Dónde vive la copia de prueba de los datos lo decide la dueña.

## What the agent decides alone, and where it stops

Adds to the standing lists in `AGENTS.md` §Workflow Adapter; never removes a stop.

**Decides alone:** Pendiente de align.

**Stops (the piece parks for the owner):** crear un proyecto en Supabase y pegar sus claves (cuenta externa y credenciales).

**Merge:** Pendiente de align.

## Acceptance criteria

Pendiente de align.

## Test seams

Pendiente de align.

## Implementation Plan

*(slice)* Pendiente.

## Owner checks

**Before it goes live (stops the merge):** Pendiente de align.

**After it is live:** Pendiente de align.

## Open questions

None at alignment.

## Testing Checklist

- [ ] Pendiente de align.

## Phase Log

<!-- append one entry per session: date, what landed (commits), what changed in the plan, owner checks for that phase -->
- 2026-12-10 · Plan escrito por `/flow:setup` con lo encontrado en el código.
