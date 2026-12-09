# DATOS.md · Los datos del tablero de crédito

Este archivo explica, en palabras sencillas, qué datos guarda el prototipo, cómo se conectan y qué reglas («candados») deben tener cuando pasen a una base de datos de verdad.

Sale de [BRIEF.md](BRIEF.md) y de los archivos de `src/lib/tablas/`. Todos los datos de ejemplo son inventados.

## El mapa en una línea

```
clientes 1 ──< pedidos 1 ──o aprobaciones >── 1 usuarios
```

Se lee así:
- Un **cliente** puede tener **muchos pedidos**. Cada pedido es de **un solo cliente**.
- Un **pedido** tiene **como mucho una aprobación**: la decisión de aprobarlo o rechazarlo. Puede no tener ninguna todavía.
- Cada **aprobación** la hizo **un usuario**. Un usuario puede hacer muchas aprobaciones.

## Cómo leer los candados

Un candado es una regla que la base de datos hace cumplir por su cuenta, aunque la pantalla se equivoque.

| Candado | Qué significa |
|---|---|
| **Obligatorio** | No se puede dejar vacío. |
| **Único** | No puede haber dos filas con el mismo valor. |
| **Lista cerrada** | Solo acepta unos valores fijos. |
| **Se elige de otra tabla** | Tiene que ser un valor que ya existe en otra tabla. Así no se puede apuntar a algo que no existe. |
| **Opcional** | Puede quedar vacío, y vacío quiere decir algo. |

---

## 1. Tabla `usuarios`

**Una fila es** una persona que puede decidir sobre un pedido. Hoy son tres: Sandra Beltrán, Marcela Ríos y Andrés Molina.

**Se conecta con:** `aprobaciones`. Cada aprobación dice qué usuario la hizo.

| Campo | Qué guarda | Ejemplo | Candados |
|---|---|---|---|
| `id` | El código de la persona. | U-01 | Obligatorio · Único |
| `nombre` | Nombre completo. | Sandra Beltrán | Obligatorio |
| `iniciales` | Las letras del circulito en pantalla. | SB | Obligatorio · Único |
| `rol` | Su cargo. | Administración y cartera | Obligatorio |
| `aprueba` | Qué puede aprobar, escrito en palabras. | Hasta COP 20 millones | Obligatorio (ver «Lo que falta») |

## 2. Tabla `clientes`

**Una fila es** un cliente de Ferremax. Es el «maestro de clientes»: cada cliente aparece **una sola vez**, aunque tenga muchos pedidos.

**Se conecta con:** `pedidos`. Cada pedido dice de qué cliente es.

| Campo | Qué guarda | Ejemplo | Candados |
|---|---|---|---|
| `id` | El código del cliente. | C-005 | Obligatorio · Único |
| `nombre` | Nombre del cliente. | Industria Ejemplo E | Obligatorio |
| `cupo` | Cupo de crédito, en millones de COP. | 15 | **Opcional**: vacío quiere decir «no tiene cupo en el maestro», y el pedido queda en «Falta un dato». Si tiene valor, debe ser mayor que cero. |
| `plazoDias` | Plazo de crédito, en días. | 30 | **Opcional**: vacío quiere decir «sin plazo», y el pedido va a Andrés Molina. Si tiene valor, debe ser mayor que cero. |
| `tieneNit` | Si el cliente tiene NIT registrado. | sí | Obligatorio (sí o no) |
| `carteraVencida` | Si tiene facturas vencidas. Lo confirma Sandra. | no | Obligatorio (sí o no). Empieza en «no». |
| `abiertosFuera` | Valor de otros pedidos a crédito abiertos que no están en la bandeja (por ejemplo, aprobados y sin entregar), en millones. | 8 | Obligatorio · cero o más (ver «Lo que falta») |

## 3. Tabla `pedidos`

**Una fila es** un pedido a crédito que espera aprobación.

**Se conecta con:**
- `clientes`: cada pedido dice de qué cliente es (`clienteId`).
- `aprobaciones`: cuando alguien decide, la decisión se guarda allá, no aquí.

| Campo | Qué guarda | Ejemplo | Candados |
|---|---|---|---|
| `id` | El número del pedido. | E-011 | Obligatorio · Único |
| `clienteId` | De qué cliente es. | C-011 | Obligatorio · **Se elige de `clientes`** |
| `sede` | Qué bodega lo despacha. | Medellín | Obligatorio · **Lista cerrada**: Bogotá, Medellín, Cali |
| `valor` | Cuánto vale, en millones de COP. | 1,6 | Obligatorio · mayor que cero |
| `horasEsperando` | Cuántas horas lleva esperando aprobación. | 47 | Obligatorio · cero o más (ver «Lo que falta») |
| `mensajeEnviado` | Si Sandra ya marcó como enviado el mensaje para quien debe aprobar. | no | Obligatorio (sí o no). Empieza en «no». |
| `origen` | Si lo creó alguien con «Agregar pedido». Vacío = dato de ejemplo. | prototipo | Opcional · **Lista cerrada**: «prototipo» |

## 4. Tabla `aprobaciones`

**Una fila es** una decisión: quién aprobó o rechazó qué pedido, y cuándo. Empieza vacía porque nadie ha decidido nada todavía.

**Se conecta con:**
- `pedidos`: sobre qué pedido se decidió (`pedidoId`).
- `usuarios`: quién decidió (`usuarioId`).

| Campo | Qué guarda | Ejemplo | Candados |
|---|---|---|---|
| `id` | El código de la decisión. | A-001 | Obligatorio · Único |
| `pedidoId` | Sobre qué pedido se decidió. | E-011 | Obligatorio · **Se elige de `pedidos`** · **Único**: un pedido se decide una sola vez. Es el candado que impide aprobar dos veces el mismo pedido. |
| `usuarioId` | Quién decidió. | U-01 | Obligatorio · **Se elige de `usuarios`** |
| `decision` | Qué se decidió. | aprobado | Obligatorio · **Lista cerrada**: aprobado, rechazado |
| `fecha` | Cuándo se decidió (fecha y hora). | 2026-12-08 20:15 | Obligatorio · la pone la base de datos sola, con la hora del momento |

---

## Las cuatro acciones que escriben datos

Están en `src/lib/acciones.ts` y corren solo en el servidor. Son lo único que una persona puede cambiar desde la pantalla. Todo lo demás (la columna de cada tarjeta, a quién le toca, el orden) **se calcula** con las reglas, no se guarda.

| Acción | Qué hace la persona | En qué tabla escribe |
|---|---|---|
| `decidir` | Aprueba o rechaza un pedido (arrastrando la tarjeta o con el botón). | **`aprobaciones`**: agrega una fila con el pedido, quién decidió, la decisión y la hora. |
| `cambiarCartera` | Marca o desmarca «cartera vencida» de un cliente. | **`clientes`**: cambia `carteraVencida` en la fila del cliente. Afecta a todos sus pedidos a la vez. |
| `marcarEnviado` | Marca como enviado el mensaje de un pedido que pasó 24 horas. | **`pedidos`**: cambia `mensajeEnviado` a «sí». |
| `crearPedido` | Crea un pedido con «Agregar pedido». | **`pedidos`**: agrega una fila. Si el cliente es nuevo, **también `clientes`**: agrega el cliente primero. |

---

## La revisión: tres preguntas

### 1. Si cambio un dato, ¿lo cambio en un solo lugar?

**Casi siempre sí.** El cupo, el plazo, el NIT y la cartera vencida viven solo en `clientes`. Si Sandra marca la cartera vencida de un cliente, cambia en una sola fila y todos sus pedidos se enteran. La decisión vive solo en `aprobaciones`.

**Falla en dos puntos:**
- ❌ **`usuarios.aprueba`** repite en palabras una regla que también está en `src/lib/reglas.ts`. Si la política cambia (por ejemplo, el tope pasa de 20 a 25 millones), hay que cambiarla en dos lugares, y pueden quedar diciendo cosas distintas.
- ❌ **`clientes.abiertosFuera`** es un total escrito a mano. Si un pedido de ese cliente se entrega o se cancela, alguien tiene que acordarse de corregir el número.

### 2. ¿Puedo guardar una cosa sin inventarme otra?

**Sí.**
- Un cliente se puede guardar sin pedidos.
- Un pedido se puede guardar sin aprobación: así entra a la bandeja.
- Un pedido no se puede guardar sin un cliente que exista, y eso está bien. Si el cliente es nuevo, «Agregar pedido» crea primero el cliente y después el pedido, sin inventar nada.
- Una aprobación necesita un pedido y un usuario que existan, y eso también está bien.

⚠️ **Ojo:** el brief habla del **vendedor asignado** (a quien se le pide el dato que falta y a quien se le avisa a las 48 horas), pero no hay dónde guardarlo. Hoy aparece solo como texto en pantalla. No falla la pregunta, pero queda pendiente.

### 3. Si borro una cosa, ¿pierdo otra que no quería borrar?

**Sí, puede fallar si no se ponen candados para borrar:**
- ❌ Si borro un **cliente**, sus pedidos quedan apuntando a un cliente que no existe, o se borran con él.
- ❌ Si borro un **pedido**, se pierde su aprobación: el registro de quién decidió y cuándo.
- ❌ Si borro un **usuario**, sus aprobaciones quedan sin saber quién decidió.

**Propuesta:** la base de datos **no deja borrar** un cliente que tenga pedidos, un pedido que tenga aprobación ni un usuario que haya aprobado algo. Si algo ya no se usa, se marca como inactivo en vez de borrarlo. Para eso habría que agregar un campo, así que lo dejo como pregunta para ti.

---

## Lo que falta

Campos que hoy se guardan como un número o texto fijo y que **deberían calcularse**:

| Campo de hoy | Problema | Qué debería guardarse y qué calcularse |
|---|---|---|
| `pedidos.horasEsperando` | Es un número fijo: 47 horas hoy y 47 horas mañana. No avanza con el reloj. | Guardar la **fecha y hora en que entró el pedido**. Las horas esperando se calculan: ahora menos esa fecha. El prototipo usa una fecha de corte simulada a propósito, para que los ejemplos den siempre igual. |
| `clientes.abiertosFuera` | Es un total escrito a mano y se desactualiza solo. | Calcularlo sumando los pedidos del cliente que no se han entregado ni cancelado. Para eso, la tabla `pedidos` necesitaría saber si un pedido fue entregado o cancelado, y hoy no lo guarda. **Queda pendiente**: el brief deja por fuera despachar y entregar. |
| `usuarios.aprueba` | Repite en palabras una regla que ya está en el código. | Mostrarlo a partir de la regla de `src/lib/reglas.ts`, o guardar el **tope en número** (20 millones) en un solo lugar. |
| `clientes.tieneNit` | Guarda «sí o no», pero no el NIT. | Guardar el **NIT** (opcional y único). «Tiene NIT» se calcula: si el campo tiene algo, sí. |
| `pedidos.mensajeEnviado` | Dice que se envió, pero no cuándo. | Opcional: guardar la **fecha en que se marcó enviado**. «Enviado» se calcula: si hay fecha, sí. |

Y una cosa que **no hace falta guardar**, porque ya se calcula bien: la columna de cada tarjeta, a quién le toca, la excepción que aplica y el orden de la bandeja. Todo eso sale de las reglas del brief cada vez que se abre la página.

---

## Quién puede ver y cambiar

Hoy la base tiene **una sola puerta**: el servidor del prototipo, con la clave secreta. Desde afuera (el navegador o cualquier persona con la clave publicable) no se ve ni se cambia nada: cada tabla tiene la seguridad por filas encendida, sin ninguna regla que abra paso, y los roles públicos (`anon` y `authenticated`) no tienen permisos.

- **`usuarios`**: solo el servidor la lee. Nadie la cambia desde la pantalla. Los usuarios se agregan con SQL en Supabase.
- **`clientes`**: solo el servidor la lee y la cambia. Desde la pantalla, cualquiera que abra el prototipo puede marcar la cartera vencida o agregar un cliente nuevo con «Agregar pedido».
- **`pedidos`**: solo el servidor la lee y la cambia. Desde la pantalla, cualquiera puede crear un pedido o marcar un mensaje como enviado.
- **`aprobaciones`**: solo el servidor la lee y la escribe. Desde la pantalla, cualquiera puede aprobar o rechazar, pero siempre queda a nombre de Sandra (U-01), porque todavía no hay login. Un pedido solo acepta una aprobación.

## Usuarios, roles y permisos

Esta es la propuesta de quién podrá hacer qué cuando exista el login. Todavía no está construida. La idea de fondo: **cada persona entra con su propia cuenta y solo ve o cambia lo que necesita para su trabajo.** Lo que no sale de BRIEF.md está marcado «sin regla escrita».

### Los roles

| Rol | Quién es hoy | Qué hace en la operación |
|---|---|---|
| **admin** | Sin regla escrita: el brief no dice quién es. | Crea cuentas y les asigna su rol. **No aprueba ni rechaza pedidos ni toca clientes**, aunque maneje los permisos de todos. |
| **cartera** | Sandra Beltrán | Revisa la bandeja, aprueba o rechaza pedidos de hasta COP 20 millones, confirma si un cliente tiene cartera vencida y le escribe a quien debe aprobar. |
| **operaciones** | Marcela Ríos | Aprueba o rechaza pedidos de hasta COP 20 millones, igual que Sandra, «la que esté». |
| **gerencia** | Andrés Molina | Aprueba o rechaza los pedidos de más de COP 20 millones y los que tienen una excepción (se pasa del cupo, cartera vencida o sin plazo). |
| **vendedor** | Vendedor asignado | Toma el pedido del cliente y lo registra. Es a quien se le pide el dato que falta. |

### La matriz

Se empezó con todo en «nada» y se abrió solo lo necesario. **Nadie borra**: ni pedidos, ni clientes, ni aprobaciones.

| Rol | `usuarios` | `clientes` | `pedidos` | `aprobaciones` |
|---|---|---|---|---|
| **admin** | ver · crear · cambiar | nada | nada | nada |
| **cartera** | ver (solo nombre y rol) | ver · cambiar (solo «cartera vencida») | ver · cambiar (solo «mensaje enviado») | ver · crear (hasta 20 M, sin excepción) |
| **operaciones** | ver (solo nombre y rol) | ver | ver | ver · crear (hasta 20 M, sin excepción) |
| **gerencia** | ver (solo nombre y rol) | ver | ver | ver · crear (más de 20 M o con excepción) |
| **vendedor** | nada | ver · crear (cliente nuevo: sin regla escrita) | ver · crear (ver solo sus pedidos: sin regla escrita) | ver (solo de sus pedidos: sin regla escrita) |

Por qué está así:
- **Nadie puede «cambiar» una aprobación.** Una decisión se toma una vez y queda como registro. Si hay que corregirla: sin regla escrita.
- **Cupo, plazo y NIT no los cambia nadie desde el prototipo.** El brief deja por fuera los cambios de cupo y dice que ningún sistema cambia un cupo. Quién los corrige en el maestro de clientes: sin regla escrita.
- **El vendedor no ve la tabla `usuarios`.** No la necesita para registrar un pedido.
- Para que el vendedor vea «solo sus pedidos», la tabla `pedidos` necesita guardar quién es el vendedor asignado, y hoy no lo guarda (ver «Lo que falta»).

### Las acciones delicadas

Son las que mueven plata (dar crédito) o no se pueden deshacer.

| Acción | Quién puede | Límite | Dónde queda el registro |
|---|---|---|---|
| **Aprobar un pedido** | cartera u operaciones | Hasta COP 20 millones (20 exactos es «hasta») y sin excepciones. | `aprobaciones`: qué pedido, quién (`usuario_id`) y cuándo (`fecha`, la pone la base). |
| | gerencia | Más de COP 20 millones, o cualquier monto con excepción. Si gerencia también puede aprobar los pequeños: sin regla escrita. | Igual, en `aprobaciones`. |
| **Rechazar un pedido** | Los mismos, con los mismos límites. | Con qué criterio se rechaza: sin regla escrita. Qué pasa después: sin regla escrita. | Igual, en `aprobaciones`. |
| **Confirmar cartera vencida** | Solo cartera (Sandra). | Ninguno. Afecta a todos los pedidos del cliente y lo manda a gerencia. | ⚠️ **Hoy no queda registro.** Solo cambia el valor en `clientes`. Falta guardar quién lo cambió y cuándo. |
| **Dar o quitar un rol** | Solo admin. | Nadie se da permisos a sí mismo. | ⚠️ **Hoy no queda registro.** Falta guardar quién cambió el rol de quién y cuándo. |
| **Cambiar cupo, plazo o NIT** | Sin regla escrita. | Sin regla escrita. | No aplica: el prototipo no lo permite. |

Dos reglas que salen del brief y la base debe cuidar aunque la pantalla falle:
- **Aprobar solo lo hace una persona.** Ningún sistema aprueba, rechaza ni cambia un cupo.
- **Sandra no puede aprobar por Andrés.** Un pedido de gerencia solo lo decide gerencia.

## Antes de usar datos reales

El prototipo sirve para datos de ejemplo. Para usar datos reales de Ferremax faltan tres cosas:

1. **Login.** Hoy no se pregunta quién eres: todos entran como Sandra. Cada persona debe entrar con su propia cuenta, y la aprobación debe guardar a quien de verdad decidió.
2. **Permisos por persona.** El servidor debe revisar quién pide cada cambio. Por ejemplo, Sandra y Marcela aprueban hasta 20 millones, solo Andrés aprueba lo que pasa de ahí, solo Sandra marca la cartera vencida y el vendedor crea pedidos pero no aprueba. Hoy esas reglas solo deciden «a quién le toca», no quién puede hacer clic.
3. **Respaldo.** Una copia automática de la base, guardada aparte, y una prueba de que se puede recuperar. El plan gratis de Supabase no trae copias que se puedan restaurar a un momento exacto. Además, las aprobaciones no se deben poder borrar ni editar, para que quede el registro de quién decidió y cuándo.
