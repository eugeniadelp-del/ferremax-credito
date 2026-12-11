# Decisions

Behaviour chosen on purpose, especially where the code looks wrong to a
newcomer. Append-only. Newest at the bottom.

## What this file is for

`AGENTS.md` says how the codebase is built. This file says why it behaves
the way it does: the judgement calls that are invisible in the code and
that someone will otherwise "fix".

The entries that belong here share one shape: two places do the same sort
of thing differently, and the difference is intentional. That looks exactly
like a mistake unless someone wrote it down.

## Rules

**Before "fixing" an inconsistency**, in this order:

1. Search this file for the symbol or route.
2. `git log -S'<the exact line>' -- <file>` and read the commit bodies.
3. `git log --oneline -5 -- <the consumer>`. The reason often lives with
   the code that uses the result.

Empty on all three? Then it is drift. Fix it and add an entry saying so.

**Adding an entry:** one entry at the bottom per durable decision, in the
PR that makes it. Never rewrite, reorder or delete an entry. A decision
that replaces an older one gets a new entry that names the old one. Mark
the code with a comment `// DECISION D-00N: <one line>`.

## Template

```markdown
## D-00N — <what was decided, in one line> (YYYY-MM-DD)

**Where:** <files, routes or symbols>
**What looks wrong:** <what a newcomer would want to "fix">
**Why it is this way:** <the reason, and who decided>
**If you change it:** <what breaks, or what to check first>
```

---

## D-001 — «Cartera vencida» se guarda, no se calcula (2026-12-10)

**Where:** `clientes.cartera_vencida` (`supabase/migrations/001_primeras_tablas.sql`), `cambiarCartera` en `src/lib/acciones.ts`.
**What looks wrong:** parece un dato que podría salir de una tabla de facturas, como los otros campos que DATOS.md pide calcular.
**Why it is this way:** la política dice que la cartera vencida la confirma Sandra Beltrán: es una decisión de una persona (BRIEF.md §4; DATOS.md, «Lo que falta»).
**If you change it:** dejaría de pasar por Sandra una excepción que manda el pedido a Andrés Molina.

## D-002 — Las horas esperando son un número fijo (2026-12-10)

**Where:** `pedidos.horas_esperando` (`supabase/migrations/001_primeras_tablas.sql`), `src/lib/tablero.ts`.
**What looks wrong:** las horas no avanzan con el reloj; lo normal sería guardar la fecha de entrada.
**Why it is this way:** BRIEF.md §6 fija una «fecha de corte simulada y fija» para que los ejemplos den siempre el mismo resultado esperado. DATOS.md lo deja anotado como algo que debería calcularse más adelante.
**If you change it:** el orden de la bandeja y las marcas de 24 y 48 horas cambiarían cada hora, y el «Resultado esperado» del brief dejaría de cumplirse.
