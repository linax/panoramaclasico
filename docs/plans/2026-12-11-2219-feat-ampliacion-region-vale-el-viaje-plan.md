---
title: 'Ampliación a Los Ríos y "Vale el viaje" - Plan'
type: feat
date: 2026-12-11
topic: ampliacion-region-vale-el-viaje
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-brainstorm
execution: code
---

# Ampliación a Los Ríos y "Vale el viaje" - Plan

## Goal Capsule

- **Objetivo:** Una lectora de Valdivia encuentra, en el mismo sitio y en el mismo newsletter semanal, los conciertos de Valdivia, algunos de localidades cercanas de Los Ríos y unos pocos eventos de ciudades vecinas que valen el viaje.
- **Autoridad:** `docs/vision.md` y el Product Contract mandan sobre el comportamiento. Los KTD mandan sobre el mecanismo, dentro de lo que fijan los R. Una unidad no anula ninguno de los dos. Este plan reemplaza R11 del plan base de Valdivia (`docs/plans/2026-12-11-1929-feat-portal-conciertos-valdivia-plan.md`) y ajusta sus R3, R12 y R14. El resto del plan base sigue vigente.
- **Alcance activo:** localidades de Los Ríos en la agenda, el bloque "Vale el viaje", y el comportamiento de la agenda y del borrador del newsletter cuando la semana tiene pocos conciertos.
- **Fuera del alcance activo:** cobertura semanal de ciudades fuera de Los Ríos, selector de ciudad, newsletter por ciudad, formulario público de organizadores y bot de recopilación (ver `### Scope Boundaries`).
- **Perfil de ejecución:** código sobre un sitio ya construido (Next.js, Tailwind, Supabase). La lógica de fechas y de grupos se prueba primero con pruebas unitarias. La migración y la interfaz se verifican con revisión en modo de demostración mientras no exista el proyecto de Supabase de desarrollo.
- **Quién termina:** quien ejecute construye y verifica todo lo que no necesita Supabase. La administradora aplica la migración `0002` en su proyecto de Supabase y corre `npm run test:db` y `npm run test:e2e` cuando exista el proyecto de desarrollo.
- **Condición de parada:** detenerse y consultar si una decisión técnica obliga a cambiar el comportamiento que fija un R.
- **Bloqueos abiertos:** ninguno.

---

## Product Contract

### Summary

Panorama Clásico sigue siendo el portal de una lectora de Valdivia, con un solo sitio y un solo newsletter semanal. Suma conciertos de localidades de Los Ríos cuando alguien se los envía a la administradora, y un bloque curado "Vale el viaje" con pocos eventos grandes de ciudades cercanas, como un festival en Frutillar. Cuando la semana tiene pocos conciertos, la agenda y el newsletter se completan con los de los 7 días siguientes.

### Problem Frame

Valdivia es una ciudad pequeña y quienes viven en ella suelen viajar a conciertos de ciudades cercanas, como Frutillar, Puerto Varas, Puerto Montt o Temuco. Esa información está repartida en redes sociales y en festivales conocidos, sin un lugar que la reúna. Una agenda solo de Valdivia deja fuera lo que esta persona ya busca por su cuenta.

La administradora tiene una hora a la semana para buscar y cargar conciertos. Eso alcanza para Valdivia y para lo que organizadores y músicos le envíen, pero no para seguir cada semana a varias ciudades. Algunas semanas habrá pocos conciertos, y el newsletter semanal no puede quedar vacío.

La evidencia de que la gente viaja es la observación de la administradora y de su entorno. Aún no hay datos de lectoras que lo hagan.

### Key Decisions

- **Un solo portal con Valdivia al centro.** (session-settled: user-directed — chosen over un portal por ciudad y una agenda regional sin centro: la evidencia es que la gente de Valdivia viaja, no que haya públicos propios en otras ciudades.) Governs R2, R11.
- **Cobertura semanal solo de Valdivia y Los Ríos; lo de fuera es "Vale el viaje".** (session-settled: user-directed — chosen over cubrir cada semana Frutillar, Puerto Varas y Puerto Montt: no hay una fuente ordenada fuera de Valdivia y una hora semanal no alcanza.) Governs R1, R4, R5.
- **La carga es manual.** La administradora busca solo en Valdivia y recibe lo de Los Ríos de quienes le escriben. (session-settled: user-directed — chosen over un formulario público y un bot: no hay que construir nada nuevo.) Governs R3.
- **El newsletter sale siempre.** Si faltan conciertos de la semana, se completa con los 7 días siguientes y con "Vale el viaje". (session-settled: user-directed — chosen over enviar solo con un mínimo de 3 conciertos y enviar sin completar: mantiene el hábito semanal sin inventar contenido.) Governs R9, R10.
- **"Vale el viaje" se activa desde el lanzamiento y es un extra.** No tiene criterio de éxito propio ni condiciona el resto. (session-settled: user-directed — chosen over esperar a validar las seis semanas: prueba la hipótesis de que la gente viaja desde el primer día, casi sin trabajo semanal.) Governs R5.

### How This Work Fits Together

<!-- ce-section: work-relationships -->
Este plan cubre un solo frente: Los Ríos y "Vale el viaje" sobre el sitio de Valdivia. El resto es la comprensión actual, no una hoja de ruta comprometida.

- Plan base de Valdivia
  - Depends on este plan: lo modifica en R3, R11, R12 y R14, y necesita su sitio, su panel y su borrador del newsletter funcionando. Aún no se despliega.
- Cobertura semanal de Frutillar, Puerto Varas, Puerto Montt y Temuco
  - Depends on este plan: parte de lo que muestre "Vale el viaje" sobre si la gente viaja.
  - Still to decide: cuándo conviene, y de dónde saldría la información cada semana.
- Formulario público de organizadores y bot de recopilación
  - Depends on este plan.
  - Still to decide: si el volumen de Los Ríos supera la hora semanal de la administradora.

### Requirements

**Localidades en la agenda**

- R1. Un concierto de una localidad de Los Ríos distinta de Valdivia muestra el nombre de su localidad en la agenda, en su ficha y en el borrador del newsletter. Los de Valdivia no repiten la ciudad.
- R2. El sitio no tiene selector ni filtro de localidad.
- R3. La administradora asigna la localidad al cargar un concierto desde el panel del plan base, con Valdivia como valor por defecto.

**Vale el viaje**

- R4. La administradora puede cargar un evento como "Vale el viaje" cuando ocurre fuera de Valdivia y de Los Ríos.
- R5. La portada muestra los eventos "Vale el viaje" en un bloque propio, debajo de la agenda de la semana y separado de ella. Si no hay ninguno publicado, el bloque no aparece.
- R6. Cada evento muestra artista o festival, localidad, fecha (un día o un rango de días), una o dos líneas en lenguaje normal, el tiempo de viaje aproximado desde Valdivia y un enlace a más información.
- R7. Un evento está visible desde que se publica hasta que termina su último día, sin el límite de 7 días de la agenda. Su ficha sigue accesible después, como en R6 del plan base.
- R8. Cada evento tiene una ficha propia y compartible, como en R4 del plan base.

**Semanas con pocos conciertos**

- R9. Cuando la semana tiene menos de 4 conciertos, la agenda agrega un grupo "Pronto" con los de los 7 días siguientes, rotulado para que no se confunda con los de esta semana.
- R10. El borrador del newsletter se puede generar en cualquier semana, incluso con pocos conciertos. Trae los de la semana, el grupo "Pronto" cuando aplica (R9) y los eventos "Vale el viaje" publicados (R5), cada grupo rotulado y con los mismos conciertos que muestra el sitio.

**Mensaje del sitio**

- R11. El nombre del sitio y el título del hero siguen centrados en Valdivia. Las localidades de Los Ríos y "Vale el viaje" no los cambian.

### Key Flows

- F1. Semana con pocos conciertos
  - **Trigger:** La administradora prepara la edición y hay menos de 4 conciertos en la semana.
  - **Steps:** Revisa lo cargado. Genera el borrador, que ya trae el grupo "Pronto" y los eventos "Vale el viaje". Lo copia y lo envía desde la herramienta externa.
  - **Outcome:** El newsletter sale esa semana con contenido suficiente, sin conciertos inventados.
  - **Covered by:** R9, R10

- F2. Alta de un evento "Vale el viaje"
  - **Trigger:** La administradora encuentra un festival o un concierto grande fuera de Los Ríos.
  - **Steps:** Lo carga en el panel como "Vale el viaje", con localidad, fechas, tiempo de viaje y enlace. Aparece en el bloque de la portada y deja de aparecer al terminar.
  - **Outcome:** La lectora ve el evento con tiempo para planear el viaje.
  - **Covered by:** R4, R5, R6, R7

### Acceptance Examples

- AE1. **Covers R9, R10.** **Given** la semana tiene 2 conciertos, los 7 días siguientes tienen 3 y hay un festival publicado como "Vale el viaje", **when** la administradora genera el borrador, **then** trae los 2 bajo la semana, los 3 bajo "Pronto" y el festival bajo "Vale el viaje".
- AE2. **Covers R5, R7.** **Given** un festival de varios días publicado tres semanas antes de su inicio, **when** una visitante abre la portada cualquier día hasta su último día, **then** el festival aparece en "Vale el viaje", y después de ese día ya no aparece.
- AE3. **Covers R5.** **Given** no hay eventos "Vale el viaje" publicados, **when** una visitante abre la portada, **then** no ve el bloque ni un mensaje de que está vacío.
- AE4. **Covers R1, R2.** **Given** hay un concierto en Panguipulli, **when** una visitante abre la portada, **then** la tarjeta muestra "Panguipulli" y no hay ningún selector de localidad.

### Success Criteria

- Siguen los criterios del plan base: al menos 15 suscriptores, apertura de 50% o más y una o dos personas que cuentan que fueron a un concierto gracias a la información. "Vale el viaje" no tiene criterio propio y no condiciona seguir ampliando.
- La rutina semanal de la administradora (buscar en Valdivia, cargar lo recibido y generar el borrador) cabe en una hora.
- Deseable, no obligatorio: poder ver cuánta gente abre los eventos "Vale el viaje". Este plan no lo construye (ver `### Scope Boundaries`).

### Scope Boundaries

**Deferred for later**

- Cobertura semanal de Frutillar, Puerto Varas, Puerto Montt y Temuco.
- Selector de ciudad y newsletter por ciudad.
- Formulario público de organizadores y bot de recopilación.

**Deferred to Follow-Up Work**

- Medir cuánta gente abre los eventos "Vale el viaje". Hace falta decidir cómo contar visitas a enlaces externos y a fichas, y no es barato de hacer bien dentro de este plan.

**Outside this plan**

- La cuenta de Instagram y el envío del newsletter desde el propio sitio, ya fuera del alcance en el plan base.

### Dependencies / Assumptions

- El plan base de Valdivia debe estar construido y desplegado antes de aplicar este plan. Esa base aún no se lanza.
- Que una lectora de Valdivia viaje por un concierto que le llega en el newsletter es una hipótesis sin validar.
- "Pocos conciertos" significa menos de 4, el mínimo que fija R12 del plan base. Es un valor por defecto que la administradora puede cambiar al revisarlo.
- El modelo de datos ya guarda una ciudad por concierto (`supabase/migrations/0001_init.sql:18`) y hoy permite un solo recomendado por ciudad (`supabase/migrations/0001_init.sql:32-34`). KTD4 cambia esa regla.

### Outstanding Questions

**Deferred to Implementation**

- El texto exacto de los rótulos "Pronto" y "Vale el viaje" y de la nota que invita a confirmar fecha y entradas (KTD8), dentro del tono del sitio.

### Sources / Research

- `docs/vision.md`: el MVP empieza por Valdivia y espera que los conciertos se carguen a mano o por un bot.
- `docs/plans/2026-12-11-1929-feat-portal-conciertos-valdivia-plan.md`: plan base que este plan modifica.
- `supabase/migrations/0001_init.sql`: tabla de conciertos con `city_id`, regla de un recomendado por ciudad y reglas de acceso por fila.

---

## Planning Contract

**Product Contract preservation:** sin cambios de comportamiento. Las preguntas que el Product Contract dejaba para planificación quedaron resueltas en KTD4, KTD5, KTD6 y KTD8, y la medición de visitas pasó a `### Scope Boundaries`.

### Key Technical Decisions

- KTD1. **Las localidades son filas de la tabla `cities` existente.** Cada concierto conserva su `city_id`, y no se agrega un concepto de región. Los Ríos se distingue de "fuera" por el marcador de KTD2, no por una región guardada. Cumple R1, R3.
- KTD2. **"Vale el viaje" es un marcador del concierto, no una tabla aparte.** Una tabla propia duplicaría la ficha, la dirección compartible, el formulario del panel y las reglas de acceso, que R8 pide iguales. El marcador excluye al evento de la agenda semanal y del grupo "Pronto". Cumple R4, R5, R8.
- KTD3. **Un evento de varios días guarda el último día como fecha, no como instante.** El festival se anuncia por días y la administradora lo escribe por días. Sin fecha final, el evento dura el día de su inicio. Cumple R6, R7.
- KTD4. **"Recomendado de la semana" pasa a ser uno solo en todo el sitio, y un evento "Vale el viaje" no puede serlo.** La regla actual (uno por ciudad) mostraría varios recomendados a la vez en cuanto haya varias localidades, y R5 del plan base habla de un recomendado. Cambia el índice y el disparador de la migración. Resuelve la pregunta que el Product Contract dejó abierta.
- KTD5. **El panel elige la localidad en una lista de las ya cargadas, con la opción "Otra localidad" que la crea al guardar.** Una lista cerrada obligaría a pedir ayuda cada vez que aparezca un pueblo nuevo, y un texto libre duplicaría nombres con errores de tipeo. La creación usa la sesión de la administradora con una política de inserción propia. Cumple R3.
- KTD6. **Un módulo puro decide el grupo de cada concierto, y lo usan el sitio y el borrador.** Dos piezas: `groupOf` clasifica un concierto solo por su fecha y su marcador (evento "Vale el viaje", los 7 días siguientes a la semana, o semana), y `groupAgenda` aplica además la regla de que "Pronto" solo se muestra cuando la semana tiene menos de `WEEK_MIN` (4) conciertos. El borrador usa `groupOf`, porque la selección manual de la administradora (R14 del plan base) no debe perder conciertos por esa regla. La portada y la selección por defecto del borrador usan `groupAgenda`, así que muestran lo mismo (R10). El bloque "Vale el viaje" no tiene tope: R7 fija su visibilidad por fechas, y la administradora decide cuántos publica. Cumple R5, R7, R9, R10.
- KTD7. **La visibilidad de un evento "Vale el viaje" se calcula en código con días de calendario de Santiago, igual que la semana.** La consulta trae los eventos marcados, que son pocos, y la función los filtra por su último día. Un filtro en la consulta no puede expresar "fecha final o, si falta, fecha de inicio". Cumple R7.
- KTD8. **La tarjeta y la ficha de un evento "Vale el viaje" llevan una nota breve que invita a confirmar fecha y entradas en el enlace del organizador.** Es un valor por defecto para el riesgo de datos no verificados (un concierto cancelado que la administradora no alcanzó a confirmar). Cumple R6.
- KTD9. **La migración es aditiva y se aplica antes de desplegar el código.** El código nuevo pide columnas que antes no existían, y el código anterior ignora las nuevas. La única regla que cambia es la de KTD4. Se escribe para poder correrse más de una vez, igual que `0001`.

### High-Level Technical Design

El reparto en grupos es el centro del plan: de él salen la portada y el borrador.

```mermaid
flowchart TB
  C[Conciertos cargados] --> T{Marcado Vale el viaje}
  T -->|si| E{Ya termino su ultimo dia}
  E -->|no| TB[Vale el viaje: todos los vigentes, el mas cercano primero]
  E -->|si| X[No se muestra, su ficha sigue accesible]
  T -->|no| W{Cae en los proximos 7 dias}
  W -->|si| WK[Semana]
  W -->|no| S{Cae en los 7 dias siguientes}
  S -->|si| SN[Candidato a Pronto]
  WK --> N{Semana con menos de 4}
  SN --> N
  N -->|si| SO[Pronto: los 7 dias siguientes]
  N -->|no| NO[Sin Pronto]
  WK --> OUT[Portada y borrador]
  SO --> OUT
  TB --> OUT
```

### Assumptions

- Los Ríos se carga con sus 12 comunas (Valdivia, Corral, Futrono, La Unión, Lago Ranco, Lanco, Los Lagos, Máfil, Paillaco, Panguipulli, Río Bueno y San José de la Mariquina). Las ciudades de "Vale el viaje" arrancan con Frutillar, Puerto Varas, Puerto Montt, Temuco y Osorno. Cualquier otra se crea desde el panel (KTD5).
- El proyecto de Supabase de desarrollo aún no existe. Las pruebas de base de datos y de extremo a extremo se escriben ahora y se corren cuando exista.
- La administradora aplica la migración a mano en el editor SQL de Supabase, como `0001`. El repositorio no usa la herramienta de línea de comandos de Supabase.

### Risks and Mitigations

| Riesgo | Mitigación |
|---|---|
| Desplegar el código antes de aplicar `0002` rompe la portada, porque las consultas piden columnas nuevas. | KTD9 y la nota de despliegue. La portada ya muestra un mensaje claro cuando la lectura falla. |
| Un evento "Vale el viaje" con fecha errada o cancelado daña la confianza. | KTD8: la nota invita a confirmar en el enlace del organizador. |
| Cambiar la regla del recomendado deja a la administradora sin recomendado en la semana si marca uno de una localidad y otro de Valdivia. | KTD4 deja uno solo. El texto del panel ya avisa que "este lo reemplaza". |
| Un nombre de localidad con errores crea duplicados. | KTD5 ofrece primero la lista y crea la localidad solo con "Otra localidad". |

### Operational Notes

- Orden de despliegue: aplicar `supabase/migrations/0002_localidades_y_vale_el_viaje.sql` en el editor SQL de Supabase y después desplegar el código. No hay variables de entorno nuevas.

---

## Implementation Units

### U1. Migración de localidades y "Vale el viaje"

- **Goal:** El modelo guarda localidades, el marcador y las fechas de un evento "Vale el viaje", y el recomendado pasa a ser único en el sitio.
- **Requirements:** R1, R3, R4, R6, R7; KTD1, KTD2, KTD3, KTD4, KTD5, KTD9.
- **Dependencies:** ninguna.
- **Files:**
  - Create `supabase/migrations/0002_localidades_y_vale_el_viaje.sql`
  - Modify `supabase/seed.sql`
  - Test `tests/db/rls.test.ts` (se ajusta en U6)
- **Approach:**
  - Agregar a `public.concerts` el marcador `is_worth_trip` (falso por defecto), `ends_on` (fecha, opcional) y `travel_time` (texto de hasta 60 caracteres, opcional).
  - Agregar una restricción que exige `travel_time` con contenido cuando el marcador es verdadero, y otra que impide marcar como recomendado un evento "Vale el viaje".
  - Quitar el índice `concerts_one_featured_per_city` y crear uno que permita un solo recomendado en toda la tabla. Reemplazar con `create or replace` la función `public.unfeature_other_concerts` para que desmarque cualquier otro recomendado, sin filtrar por ciudad. El disparador `concerts_single_featured` de `0001` se conserva.
  - Agregar la política `cities_insert_admin` (solo `private.is_admin()`) y el permiso de inserción en `public.cities` para `authenticated`.
  - Insertar las localidades de `### Assumptions` con `on conflict (slug) do nothing`. Slugs ASCII y en minúsculas.
  - Todo debe poder correrse dos veces sin error (`add column if not exists`, `drop ... if exists`, `create ... if not exists`).
  - En `supabase/seed.sql`, sumar un concierto de ejemplo en una localidad de Los Ríos y un evento "Vale el viaje" con fechas relativas a hoy.
- **Patterns to follow:** estructura, comentarios en español y estilo de `supabase/migrations/0001_init.sql`.
- **Test scenarios:**
  - Covers AE4. Un concierto en Panguipulli se inserta con la ciudad creada por la migración y se lee con acceso público.
  - Marcar un segundo concierto de otra ciudad como recomendado desmarca el primero.
  - Un evento con el marcador activo y sin `travel_time` es rechazado.
  - Un evento con el marcador activo no puede ser recomendado.
  - Una usuaria que no es administradora no puede insertar una ciudad, y la administradora sí.
  - La migración corrida dos veces seguidas no falla ni duplica localidades.
- **Execution note:** estas pruebas necesitan el proyecto de Supabase de desarrollo; se escriben en U6 y se corren cuando exista.
- **Verification:** el archivo es idempotente por lectura, y el seed no rompe `0001`. Con un proyecto de desarrollo, `0001` y `0002` aplicadas en ese orden dejan las columnas, el índice nuevo y las localidades.

### U2. Dominio: tipos, consultas y reparto en grupos

- **Goal:** El código sabe la localidad de cada concierto, qué eventos son "Vale el viaje" y a qué grupo pertenece cada uno.
- **Requirements:** R1, R5, R7, R9, R10; KTD1, KTD2, KTD3, KTD6, KTD7.
- **Dependencies:** U1.
- **Files:**
  - Modify `src/lib/concerts/types.ts`
  - Modify `src/lib/concerts/queries.ts`
  - Modify `src/lib/concerts/agenda.ts`
  - Modify `src/lib/concerts/week-window.ts`
  - Modify `tests/unit/agenda.test.ts`
  - Modify `tests/unit/week-window.test.ts`
  - Modify `src/lib/concerts/demo.ts` (solo para que los conciertos actuales cumplan el tipo nuevo)
  - Modify `tests/unit/build-draft.test.ts` (solo los datos de ejemplo, por los campos nuevos)
- **Approach:**
  - `Concert` suma la localidad (nombre y dirección), el marcador, el último día (texto `AAAA-MM-DD` o vacío) y el tiempo de viaje. La consulta pide también el nombre de la ciudad relacionada.
  - `getWeekConcerts` deja fuera los eventos marcados. Una consulta nueva trae los conciertos de la ventana de los 7 días siguientes, y otra trae los eventos marcados. Otra más lista las localidades para el panel.
  - `week-window.ts` suma la ventana de los 7 días siguientes, el cálculo de cuándo termina un evento (fin del último día en Santiago), y un formateador de rangos de días que `formatWeekRange` también reutiliza.
  - `agenda.ts` exporta `WEEK_MIN`, `groupOf(concerto, ahora)` y `groupAgenda(conciertos, ahora)`, que devuelve `{ week, soon, trips }` según KTD6 y el diagrama. Un concierto fuera de las dos ventanas cae en `week` con `groupOf`, para no perderlo en una selección manual.
  - Los datos de ejemplo de `demo.ts` y de las pruebas existentes se actualizan para cumplir el tipo nuevo, de modo que `typecheck` pase al cerrar esta unidad.
- **Patterns to follow:** funciones puras con la hora como parámetro, como `getWeekWindow(now)` y `inWeekWindow` en `src/lib/concerts/week-window.ts`.
- **Test scenarios:**
  - Covers AE1. Con 2 conciertos esta semana, 3 la siguiente y un evento marcado, el reparto da `week` de 2, `soon` de 3 y `trips` de 1.
  - Con 4 conciertos en la semana, `soon` queda vacío aunque haya conciertos la semana siguiente.
  - Con 3 en la semana, `soon` se llena; con 4, no (límite de `WEEK_MIN`).
  - Un evento marcado nunca aparece en `week` ni en `soon`.
  - Covers AE2. Un festival del día 20 al 25 aparece el día 22 y el 25 a las 23:59, y no aparece el 26 a las 00:00 (hora de Santiago).
  - Un evento marcado sin último día aparece solo el día de su inicio.
  - Con varios eventos vigentes, `trips` los trae todos, ordenados por fecha de inicio.
  - `groupOf` manda a `week` un concierto fuera de las dos ventanas y a `soon` uno de los 7 días siguientes aunque la semana ya tenga 4 o más.
  - El rango se escribe "20 al 25 de enero" dentro de un mes y "30 de enero al 3 de febrero" entre dos.
  - La ventana de los 7 días siguientes es correcta en el cambio de horario de septiembre.
- **Verification:** `npm test`, `npm run typecheck` y `npm run lint` pasan, y las pruebas existentes siguen verdes.

### U3. Panel: localidad y campos de "Vale el viaje"

- **Goal:** La administradora elige la localidad de un concierto y puede cargar un evento "Vale el viaje" con sus fechas y tiempo de viaje.
- **Requirements:** R3, R4, R6; KTD1, KTD4, KTD5.
- **Dependencies:** U1, U2.
- **Files:**
  - Modify `src/lib/concerts/schema.ts`
  - Modify `src/lib/concerts/actions.ts`
  - Modify `src/lib/concerts/slug.ts` (exportar la función que normaliza nombres a direcciones)
  - Modify `src/components/admin/concert-form.tsx`
  - Modify `src/app/admin/(panel)/conciertos/nuevo/page.tsx`
  - Modify `src/app/admin/(panel)/conciertos/[id]/page.tsx`
  - Modify `src/app/admin/(panel)/conciertos/page.tsx`
  - Test `tests/unit/concert-schema.test.ts`
- **Approach:**
  - El formulario suma un selector de localidad con Valdivia por defecto y la opción "Otra localidad", que muestra un campo de texto (KTD5), y la casilla "Vale el viaje". Con la casilla marcada, el selector parte sin valor ("Elige la localidad") para que no quede Valdivia por descuido, se piden el último día (opcional) y el tiempo de viaje, se desmarca y se oculta "Recomendado de la semana", y los campos que aparecen se anuncian a lectores de pantalla. El plan no guarda qué localidades están fuera de Los Ríos (KTD1): elegir una de fuera es criterio de la administradora.
  - La validación en `schema.ts` exige localidad, tiempo de viaje cuando es "Vale el viaje", un último día que no sea anterior al de inicio, y rechaza la combinación de "Vale el viaje" y recomendado. Con la casilla desmarcada ignora y vacía los campos del evento.
  - Las acciones de crear y editar dejan de buscar la ciudad `valdivia` fija: resuelven la elegida, o para "Otra localidad" buscan primero una ciudad con la misma dirección normalizada y solo si no existe la crean con la sesión de la administradora. Un nombre cuya dirección quede vacía se rechaza con un error en ese campo. Guardan además los campos nuevos. La dirección compartible del concierto no cambia al editar (regla existente).
  - La página de edición carga los valores iniciales nuevos, y la lista del panel muestra la localidad y una etiqueta "Vale el viaje".
- **Patterns to follow:** el formulario con estado de servidor de `src/components/admin/concert-form.tsx` y la validación sin dependencias de `src/lib/concerts/schema.ts`.
- **Test scenarios:**
  - Un evento "Vale el viaje" sin tiempo de viaje devuelve el error en ese campo.
  - Un último día anterior al día de inicio devuelve el error.
  - "Vale el viaje" con recomendado marcado devuelve el error.
  - Un concierto común ignora un tiempo de viaje que haya quedado escrito y no lo guarda.
  - Una localidad nueva con espacios sobrantes se guarda sin ellos, y su dirección queda en minúsculas y sin tildes.
  - Un concierto sin localidad elegida devuelve el error.
  - "Otra localidad" con un nombre que se normaliza a una dirección ya existente ("Puerto  Varas", "Valdivía") reutiliza esa ciudad y no intenta crear otra.
  - "Otra localidad" con un nombre sin letras ni dígitos devuelve el error en el campo de la localidad.
  - Un evento válido de varios días se acepta con sus campos.
- **Verification:** las pruebas de validación pasan, y en modo de demostración el formulario muestra y oculta los campos según la casilla.

### U4. Sitio público: localidad, "Pronto" y "Vale el viaje"

- **Goal:** La portada y las fichas muestran la localidad, el grupo "Pronto" y el bloque "Vale el viaje" según R1 a R11.
- **Requirements:** R1, R2, R5, R6, R7, R8, R9, R11; KTD6, KTD7, KTD8.
- **Dependencies:** U2.
- **Files:**
  - Modify `src/app/page.tsx`
  - Modify `src/components/agenda.tsx`
  - Modify `src/components/concert-card.tsx`
  - Create `src/components/trip-block.tsx`
  - Modify `src/app/conciertos/[slug]/page.tsx`
  - Modify `src/lib/concerts/demo.ts`
  - Test `tests/e2e/home.spec.ts` y `tests/e2e/concert-page.spec.ts` (se ajustan en U6)
- **Approach:**
  - `page.tsx` pide los conciertos, los reparte con la función de U2 y pasa `week` y `soon` a `Agenda` y `trips` a `TripBlock`, que va entre la agenda y el cierre. Si la lectura falla, se mantiene el mensaje de error actual y el bloque no aparece.
  - `Agenda` cuenta solo los de la semana en su título. Cuando `soon` trae conciertos, agrega el grupo "Pronto" con su rango de fechas, rotulado aparte. El mensaje de semana vacía de R3 del plan base se mantiene.
  - Las tarjetas muestran la localidad junto al lugar cuando no es Valdivia (R1).
  - `TripBlock` no dibuja nada si `trips` está vacío (AE3). Cada tarjeta muestra artista o festival, localidad, rango de fechas, tiempo de viaje, resumen, un enlace a más información que abre en otra pestaña, el enlace a la ficha y la nota de KTD8. Orden de lectura: artista o festival y rango de fechas, luego localidad con tiempo de viaje, resumen y nota. El enlace externo "más información" es la acción principal y la ficha es secundaria. La diferencia con las entradas de la semana sale del rótulo del bloque y de un tratamiento propio construido con los tokens de `src/app/globals.css`, no de una copia de `concert-card`.
  - La ficha muestra rango de fechas, localidad y tiempo de viaje cuando corresponde. Un evento termina según su último día, no según su hora de inicio. No muestra el sello de recomendado en un evento "Vale el viaje".
  - `demo.ts` suma, a los conciertos que U2 ya adaptó al tipo, uno en una localidad de Los Ríos y un evento "Vale el viaje" de varios días, para revisar todo sin Supabase.
- **Patterns to follow:** los componentes de `src/components/concert-card.tsx` y `src/components/agenda.tsx`, el tema y las utilidades de `src/app/globals.css`, y el modo de demostración de `src/lib/concerts/demo.ts`.
- **Test scenarios:**
  - Covers AE4. Un concierto de Panguipulli muestra "Panguipulli" en su tarjeta y la portada no tiene ningún selector de localidad.
  - Un concierto de Valdivia no repite la ciudad.
  - Covers AE3. Sin eventos "Vale el viaje" la portada no tiene el bloque ni un mensaje de vacío.
  - Covers AE2. Un festival de varios días muestra su rango y el tiempo de viaje en la tarjeta, y su ficha sigue abriendo después de terminar, sin el bloque.
  - Con menos de 4 conciertos en la semana, "Pronto" aparece rotulado y aparte; con 4 o más, no aparece.
  - Con la semana vacía y conciertos en "Pronto", se ven el mensaje de semana vacía y el grupo.
  - Un evento "Vale el viaje" no muestra el sello de recomendado ni en la tarjeta ni en la ficha.
  - El título del hero y el nombre del sitio no cambian (R11).
- **Verification:** en `npm run dev` sin variables de Supabase, la portada muestra el concierto de Los Ríos con su localidad, el grupo "Pronto" cuando la semana tiene menos de 4, y el bloque "Vale el viaje", sin desbordes en un celular de 390 px.

### U5. Borrador del newsletter con grupos

- **Goal:** El borrador trae la semana, "Pronto" y "Vale el viaje" rotulados, con los mismos conciertos que muestra el sitio.
- **Requirements:** R1, R10; KTD6.
- **Dependencies:** U2.
- **Files:**
  - Modify `src/lib/newsletter/build-draft.ts`
  - Modify `src/lib/newsletter/render-html.ts`
  - Modify `src/lib/newsletter/render-text.ts`
  - Modify `src/components/admin/newsletter-builder.tsx`
  - Modify `src/app/admin/(panel)/newsletter/page.tsx`
  - Test `tests/unit/build-draft.test.ts`
- **Approach:**
  - Cada ítem del borrador lleva su grupo, su localidad y, en los eventos "Vale el viaje", el rango de fechas y el tiempo de viaje. `buildDraft` recibe la hora actual (opcional, por defecto la actual) y asigna el grupo con `groupOf` de U2, sin la regla de `WEEK_MIN`: la selección manual de la administradora no pierde conciertos y los que caen fuera de las ventanas van en el grupo de la semana.
  - Los dos formatos de salida escriben un rótulo por grupo solo cuando el borrador trae algo además de la semana, y mantienen la salida actual cuando hay un solo grupo. Orden: semana (recomendado primero), "Pronto", "Vale el viaje".
  - La localidad se escribe junto al lugar cuando no es Valdivia (R1).
  - La lista de candidatos de la página del panel es la unión de los conciertos que empiezan desde el inicio de la semana y los eventos "Vale el viaje" vigentes según su último día (KTD7), porque un festival ya empezado debe poder entrar. La selección por defecto es la de `groupAgenda`: la semana, "Pronto" si aplica y los eventos vigentes. La administradora puede quitar o agregar, como en R14 del plan base.
  - El aviso de tamaño de la edición conserva el rango de 4 a 6 de R12 del plan base, con el 4 tomado de `WEEK_MIN`. Cuenta solo los conciertos de la semana y de "Pronto", y se mantiene como aviso que no impide generar el borrador.
- **Patterns to follow:** el escape de todo el contenido en `src/lib/newsletter/render-html.ts` y la generación como datos de `src/lib/newsletter/build-draft.ts`.
- **Test scenarios:**
  - Covers AE1. Con 2 de la semana, 3 de "Pronto" y 1 evento marcado, el texto y el HTML traen los tres rótulos en ese orden.
  - Con solo conciertos de la semana, la salida no trae rótulos de grupo y coincide con la actual.
  - Un evento "Vale el viaje" escribe su rango de fechas y su tiempo de viaje.
  - Un concierto de Panguipulli escribe "Panguipulli" junto al lugar, y uno de Valdivia no.
  - El contenido nuevo (localidad, tiempo de viaje) va escapado en el HTML.
  - El aviso de tamaño no cuenta los eventos "Vale el viaje".
  - Una selección manual de 4 conciertos de la semana y uno de los 7 días siguientes conserva los cinco, con el último bajo "Pronto".
  - Las pruebas existentes que usan fechas fijas pasadas siguen pasando: sus conciertos caen en el grupo de la semana y la salida no cambia.
- **Verification:** `npm test` pasa con las pruebas existentes de `tests/unit/build-draft.test.ts` sin cambios de comportamiento para el caso de un solo grupo.

### U6. Pruebas de base de datos y de extremo a extremo

- **Goal:** Las reglas de la migración y los comportamientos de la portada, la ficha y el panel quedan cubiertos para correr cuando exista el proyecto de desarrollo.
- **Requirements:** R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11; KTD4, KTD5.
- **Dependencies:** U1, U3, U4, U5.
- **Files:**
  - Modify `tests/db/rls.test.ts`
  - Modify `tests/e2e/helpers.ts`
  - Modify `tests/e2e/home.spec.ts`
  - Modify `tests/e2e/concert-page.spec.ts`
  - Modify `tests/e2e/admin.spec.ts`
  - Modify `tests/e2e/newsletter.spec.ts`
  - Modify `tests/e2e/a11y.spec.ts`
- **Approach:**
  - `seedConcert` acepta localidad, marcador, último día y tiempo de viaje, y crea la localidad si falta, con el prefijo de limpieza que ya usa. Todo lo creado se borra al terminar, incluidas las localidades de prueba.
  - La prueba de recomendado único de `tests/db/rls.test.ts` pasa de "por ciudad" a "en todo el sitio" y suma los casos de la migración.
  - Las pruebas de la portada que dependen de que no haya conciertos ajenos en la semana mantienen su condición de omitirse, ahora también para "Pronto" y "Vale el viaje".
  - Se agrega una revisión de accesibilidad con un evento "Vale el viaje" y un grupo "Pronto" visibles.
- **Patterns to follow:** `tests/e2e/helpers.ts` (siembra, limpieza y prefijo propio por ejecución) y `tests/db/rls.test.ts`.
- **Test scenarios:**
  - Covers AE1. En el panel, la administradora genera el borrador con 2 conciertos, 3 de "Pronto" y un evento, y el resultado trae los tres grupos.
  - Covers AE2. Un evento con último día ayer no aparece en la portada y su ficha responde.
  - Covers AE3. Sin eventos propios ni ajenos, la portada no tiene el bloque.
  - Covers AE4. La tarjeta de un concierto en Panguipulli muestra su localidad y no hay selector.
  - En el panel, crear un evento "Vale el viaje" con una localidad nueva lo deja visible en el bloque, y sin tiempo de viaje muestra el error.
  - En el panel, "Vale el viaje" oculta la casilla de recomendado.
  - Marcar como recomendado un concierto de otra localidad desmarca el anterior.
  - La portada con todos los grupos no tiene violaciones de accesibilidad.
- **Execution note:** requieren `.env.local` con un proyecto de desarrollo y las migraciones `0001` y `0002` aplicadas. Sin eso no corren, y esa limitación debe quedar escrita en el resultado de la ejecución, no resuelta en silencio.
- **Verification:** `npm run typecheck` y `npm run lint` pasan sobre las pruebas nuevas. `npm run test:db` y `npm run test:e2e` pasan cuando exista el proyecto de desarrollo.

---

## Verification Contract

| Qué prueba | Comando | Cuándo aplica |
|---|---|---|
| Estilo | `npm run lint` | Siempre |
| Tipos | `npm run typecheck` | Siempre |
| Lógica de fechas, grupos, validación y borrador | `npm test` | Siempre |
| Compilación | `npm run build` | Siempre. Necesita red para bajar las tipografías de Google. |
| Reglas de la base de datos | `npm run test:db` | Con un proyecto de desarrollo y `0001` y `0002` aplicadas |
| Portada, ficha, panel y accesibilidad | `npm run test:e2e` | Con el mismo proyecto y los navegadores de Playwright instalados |
| Revisión visual | `npm run dev` sin variables de Supabase | Siempre. Muestra el modo de demostración en 1440 px y en 390 px. |

## Definition of Done

- U1 a U6 completas, y los R1 a R11 cumplidos según sus ejemplos AE1 a AE4.
- `npm run lint`, `npm run typecheck`, `npm test` y `npm run build` pasan.
- La portada, la ficha de un evento "Vale el viaje" y el borrador se revisaron en modo de demostración en escritorio y en celular.
- `npm run test:db` y `npm run test:e2e` pasan, o el resultado dice que no corrieron porque falta el proyecto de Supabase de desarrollo.
- No quedan restos de intentos descartados: código muerto, archivos temporales ni capturas en el repositorio.
- Las pruebas y el panel siguen funcionando para un concierto común de Valdivia, sin los campos nuevos.
