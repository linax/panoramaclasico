---
title: Portal de conciertos Panorama Clásico (Valdivia) - Plan
type: feat
date: 2026-12-11
topic: portal-conciertos-valdivia
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-brainstorm
execution: code
---

# Portal de conciertos Panorama Clásico (Valdivia) - Plan

## Goal Capsule

- **Objetivo:** Una persona de Valdivia que se interesa por la cultura, pero no sabe de música clásica, entiende en segundos qué es Panorama Clásico, encuentra los conciertos de cámara de la semana en lenguaje simple y se suscribe para recibirlos cada semana.
- **Medio:** un sitio Next.js sobre Supabase, desplegado en Vercel (KTD1).
- **Autoridad:** `docs/vision.md` y el Product Contract mandan sobre el comportamiento. Los KTD mandan sobre el mecanismo, dentro de lo que fijan los R. Una unidad no anula ninguno de los dos.
- **Alcance activo:** el sitio con su agenda, el ingreso manual de conciertos y el borrador del newsletter.
- **Fuera del alcance activo:** el bot de recopilación, el envío del newsletter desde el propio sitio, las cuentas de terceros, la cuenta de Instagram y las ciudades adicionales (ver `### Scope Boundaries`).
- **Perfil de ejecución:** código nuevo en un repositorio vacío. Se prueba primero lo que es lógica (ventana de fechas, borrador, reglas de acceso) y se verifica con pruebas de humo lo que es configuración.
- **Quién termina:** la administradora crea los proyectos de Supabase y Vercel y entrega las claves. Quien ejecute construye y verifica todo en local antes de desplegar.
- **Condición de parada:** detenerse y consultar si una decisión técnica obliga a cambiar el comportamiento que fija un R.
- **Bloqueos abiertos:** ninguno.

---

## Product Contract

### Summary

Un sitio web para Valdivia con una portada que abre con un hero que presenta el proyecto a quien no lo conoce, seguido de la agenda de conciertos de la semana. Cada concierto tiene su propia ficha y el sitio ofrece suscripción al newsletter semanal. La administradora carga los conciertos a mano desde un panel privado, y el sitio le genera el borrador semanal del newsletter para enviarlo desde una herramienta externa.

### Problem Frame

Hoy la gente se entera de los conciertos de cámara por avisos de conocidos, por Instagram, en persona o por la radio Beethoven. Nada junta la información de la semana en un solo lugar, y el lenguaje habitual del medio aleja a quien no sabe de música clásica.

La persona que se quiere alcanzar tiene entre 25 y 40 años, se interesa por la música y la cultura, probablemente usa dispositivos Apple y no abriría un portal por iniciativa propia. El newsletter es lo que la engancha, y el sitio es la fuente de verdad donde se publican los conciertos y donde la gente se suscribe. El sitio también debe resultar legible y amable para personas mayores.

### Key Decisions

- **El sitio genera el borrador semanal del newsletter, y el envío se hace desde una herramienta externa.** (session-settled: user-directed — chosen over solo capturar emails, y sobre enviar desde el propio sitio: el newsletter es el gancho principal y generar el borrador ahorra trabajo semanal.) Governs R13, R14.
- **Solo la administradora carga conciertos, desde un panel privado.** (session-settled: user-directed — chosen over un formulario público de propuestas y sobre cuentas para organizadores: es lo más simple para validar la idea primero.) Governs R9, R10.
- **La portada es la agenda de la semana precedida por un hero.** (session-settled: user-directed — chosen over una portada centrada en la suscripción y sobre una portada con forma de edición del newsletter: nadie conoce el sitio y el hero debe invitar a recorrerlo.) Governs R1, R2, R3.
- **Solo Valdivia en esta versión, sin selector de ciudad.** (session-settled: user-directed — chosen over un selector de ciudad con newsletter mezclado: mantener esta versión simple y resolver las ciudades después.) Governs R11.
- **El formulario de suscripción también va dentro del hero.** (session-settled: user-approved — el newsletter es lo que engancha a la persona objetivo, que no volvería al portal por sí sola.) Governs R2, R7.
- **El tono de todos los textos es cercano y sin tecnicismos, sin caer en lo informal.** Es el tono que el vision pide para que los músicos lo vean con respeto y para que el público no se aleje.

### How This Work Fits Together

Este plan cubre un solo frente: el sitio de Valdivia con agenda, ingreso manual y borrador del newsletter. El resto es la comprensión actual, no una hoja de ruta comprometida.

- Bot de recopilación automática
  - Depends on este plan: necesita el modelo de conciertos y el panel ya funcionando.
  - Still to decide: cuándo conviene, según si los organizadores envían la información por su cuenta.
- Varias ciudades
  - Depends on este plan: parte de que cada concierto ya pertenece a una ciudad.
  - Still to decide: selector de ciudad o secciones por ciudad, y newsletter único o por ciudad.
- Envío del newsletter desde el propio sitio
  - Depends on este plan: reutiliza el borrador y la lista de suscriptores.
  - Can proceed independently of el bot y de las ciudades adicionales.
- Cuenta de Instagram
  - Can proceed independently of todo lo anterior: la arma la administradora fuera del sitio.

### Actors

- A1. Visitante: persona de 25 a 40 años interesada en la cultura que no necesariamente conoce la música clásica. También hay personas mayores.
- A2. Administradora: carga los conciertos, genera el borrador del newsletter y lo envía desde la herramienta externa.
- A3. Organizadores y músicos: envían la información de sus conciertos a la administradora por fuera del sitio, y no usan el sitio directamente.

### Requirements

**Portada y agenda**

- R1. La portada muestra, de arriba hacia abajo, un hero, la agenda de la semana y un cierre con el formulario de suscripción.
- R2. El hero explica en pocas palabras qué es Panorama Clásico, por qué puede gustarle a quien no sabe de música clásica y qué va a encontrar en el sitio, e incluye el formulario de suscripción y una invitación a ver la agenda.
- R3. La agenda lista los conciertos de la semana en Valdivia y muestra por cada uno el artista o ensamble, una o dos líneas en lenguaje normal, día, hora, lugar y un enlace a tickets o más información.
- R4. Cada concierto tiene su propia ficha con una dirección que se puede compartir, y la agenda enlaza a ella.
- R5. La administradora puede marcar un concierto como "recomendado de la semana", y la agenda y el borrador lo destacan.
- R6. Un concierto deja de aparecer en la agenda cuando pasó su fecha, y su ficha sigue accesible por su dirección.

**Suscripción**

- R7. El formulario de suscripción pide solo un correo, confirma al visitante que quedó suscrito y rechaza correos inválidos con un mensaje claro. Aparece en el hero y al cierre de la portada.
- R8. Los correos suscritos quedan disponibles para el envío del newsletter sin que la administradora tenga que copiarlos a mano, y un mismo correo no queda repetido.

**Administración**

- R9. Solo la administradora puede entrar al panel de administración.
- R10. La administradora puede crear, editar y eliminar conciertos con los datos de R3, la marca de R5 y la ciudad de R11.
- R11. Cada concierto pertenece a una ciudad. En esta versión es siempre Valdivia, y el visitante no ve ningún selector de ciudad.

**Borrador del newsletter**

- R12. Cada edición semanal del newsletter apunta a entre 4 y 6 conciertos, y el recomendado de la semana es opcional.
- R13. La administradora puede generar el borrador de una edición, con por cada concierto los mismos datos de R3 y un enlace a su ficha, y el recomendado primero y destacado, en un texto listo para copiar a la herramienta de envío.
- R14. Al generar el borrador, la administradora elige qué conciertos incluye. Por defecto se proponen los de la semana, los mismos que muestra la agenda.

**Experiencia de uso**

- R15. El sitio se ve y funciona bien en celulares y computadores, con especial cuidado en dispositivos Apple.
- R16. El sitio es fácil de leer y usar para personas mayores, con texto grande, buen contraste y navegación simple.

### Key Flows

- F1. Visitante nuevo
  - **Trigger:** Una persona llega al sitio por un enlace compartido o por una búsqueda.
  - **Actors:** A1
  - **Steps:** Lee el hero y entiende qué es el proyecto. Se suscribe ahí mismo o baja a la agenda. Abre la ficha de un concierto. Al cierre de la portada puede suscribirse si aún no lo hizo.
  - **Outcome:** Queda suscrita o sabe qué concierto le interesa y cómo llegar.
  - **Covered by:** R1, R2, R3, R4, R7

- F2. Ciclo semanal de la administradora
  - **Trigger:** Llega información de conciertos de organizadores o músicos.
  - **Actors:** A2, A3
  - **Steps:** Carga cada concierto en el panel. Marca el recomendado si corresponde. Genera el borrador de la edición, elige los conciertos, copia el texto y lo envía desde la herramienta externa.
  - **Outcome:** La agenda del sitio y el newsletter de la semana muestran los mismos conciertos.
  - **Covered by:** R9, R10, R5, R13, R14

### Home Layout

El orden de la portada, de arriba hacia abajo:

```mermaid
flowchart TB
  H[Hero: qué es Panorama Clásico, invitación a ver la agenda y formulario de suscripción]
  A[Agenda de la semana en Valdivia: una tarjeta por concierto con el recomendado destacado]
  S[Cierre: formulario de suscripción]
  H --> A --> S
```

### Acceptance Examples

- AE1. **Covers R3, R6.** **Given** hay un concierto el jueves y otro que ya pasó, **when** un visitante abre la portada el viernes, **then** la agenda muestra solo el del jueves siguiente y no el que ya pasó.
- AE2. **Covers R3.** **Given** no hay conciertos cargados para la semana, **when** un visitante abre la portada, **then** la agenda muestra un mensaje claro de que aún no hay conciertos publicados y el formulario de suscripción sigue disponible.
- AE3. **Covers R7, R8.** **Given** un visitante escribe un correo válido, **when** envía el formulario, **then** ve la confirmación de suscripción, y si escribe un correo mal formado ve un mensaje que le dice cómo corregirlo.
- AE4. **Covers R13, R14.** **Given** hay cinco conciertos cargados para la semana y uno está marcado como recomendado, **when** la administradora genera el borrador, **then** el texto trae los cinco conciertos con sus datos y enlaces, con el recomendado primero y destacado.

### Success Criteria

A las seis semanas del lanzamiento:

- Al menos 15 suscriptores.
- Tasa de apertura del newsletter de 50% o más, medida en la herramienta de envío.
- Una o dos personas cuentan que fueron a un concierto gracias a la información. La administradora recoge esos casos conversando con la gente.

### Scope Boundaries

**Deferred for later**

- Varias ciudades: selector de ciudad y newsletter por ciudad.
- Bot que recopila conciertos automáticamente.
- Envío del newsletter desde el propio sitio.
- Formulario público para que organizadores propongan conciertos, y cuentas para organizadores y músicos.

**Outside this plan**

- La cuenta de Instagram: la arma y la mantiene la administradora fuera del sitio.

### Dependencies / Assumptions

- La base técnica propuesta en `docs/vision.md` es Next.js en su última versión, Tailwind para el estilo, y Supabase con Vercel por su facilidad y gratuidad. El plan la toma como punto de partida, y la planificación puede ajustarla.
- El newsletter se envía con una herramienta externa (Substack, Beehiiv u otra), que está por elegir.
- La administradora escribe las una o dos líneas de cada concierto. El sitio no las redacta solo.
- La administradora aporta el texto y las imágenes del hero.

### Outstanding Questions

**Deferred to Planning**

- ¿Qué herramienta de envío se usa: Substack, Beehiiv u otra? Cuando se elija, se evalúa sincronizar los suscriptores de forma automática en lugar de la descarga (KTD4).
- ¿Cómo se registra y se mide el caso de alguien que fue a un concierto gracias al newsletter?
- ¿Qué texto e imágenes definitivos lleva el hero?
- Antes de lanzar: ¿cómo se manejan las bajas y el borrado de datos de un suscriptor que lo pide? Si la baja ocurre solo en la herramienta de envío, hay que confirmar que esa herramienta no re-suscriba a quien se dio de baja cuando se vuelva a subir el CSV completo.
- ¿Debe cada concierto mostrar precio o si es de entrada liberada? R3 no lo incluye y hoy solo se vería en el enlace de entradas.

---

## Planning Contract

Product Contract changed, wording only: R12 pasa de "incluye" a "apunta a" entre 4 y 6 conciertos, y R14 y AE4 precisan que la semana es la misma ventana de la agenda. Sin cambio de alcance.

### Key Technical Decisions

- KTD1. **Next.js (App Router) con TypeScript, Tailwind, Supabase y Vercel.** Es la base que pide `docs/vision.md`, y encaja: renderizado en servidor para páginas livianas y legibles, y planes gratuitos para validar. Se instalan las últimas versiones estables al crear el proyecto (hoy Next.js 16.5, React 19 y Tailwind 4). Las páginas públicas se renderizan en servidor y las escrituras van por Server Actions.
- KTD2. **Cuatro tablas en Supabase: ciudades, conciertos, suscriptores y administradores.** Los visitantes leen conciertos con una política de acceso por fila. La tabla de suscriptores no es accesible desde el navegador y solo se escribe desde el servidor con la clave de servicio. Governs R3, R7, R8, R9, R11.
- KTD3. **El panel usa enlace por correo, sin contraseña, solo para el correo de la administradora.** (session-settled: user-approved — chosen over contraseña: nada que recordar ni filtrar, y hay una sola usuaria.) Se desactiva el registro público en Supabase Auth, la tabla de administradores decide quién puede escribir, y cada acción del panel lo revisa en el servidor. Governs R9, R10.
- KTD4. **Los suscriptores viven en la base propia y se descargan en un CSV para la herramienta de envío.** (session-settled: user-approved — chosen over integrar ya una herramienta concreta: la herramienta de envío aún no está elegida.) El correo se guarda normalizado y sin repetirse. Cuando se elija la herramienta, se agrega la sincronización automática sin tocar el formulario. Governs R7, R8.
- KTD5. **"La semana" son los 7 días desde el comienzo de hoy, en hora de Santiago.** (session-settled: user-approved — chosen over la semana calendario de lunes a domingo: la agenda nunca queda vacía a mitad de semana.) Los horarios se guardan con zona horaria y se muestran en español de Chile. Un solo módulo define la ventana y lo usan la agenda y el borrador. Governs R3, R6, R14.
- KTD6. **Las páginas públicas se renderizan en cada visita, sin caché.** Un concierto pasado sale de la agenda y una edición se ve al instante sin lógica de refresco, y el tráfico esperado es bajo. Si más adelante la velocidad lo pide, se agrega caché. Governs R3, R6.
- KTD7. **A lo más un concierto recomendado por ciudad a la vez.** Marcar uno desmarca el anterior, y la base de datos lo impone. Governs R5.
- KTD8. **El borrador se arma primero como datos y luego se muestra en dos formatos: texto con formato para pegar y texto plano.** Un botón copia ambos al portapapeles, y la administradora pega en la herramienta de envío. Así el contenido se prueba sin interfaz. Governs R13, R14.
- KTD9. **Cada ficha tiene una dirección legible, `/conciertos/<artista>-<fecha>`, que no cambia al editar.** Governs R4.
- KTD10. **Base de accesibilidad y de uso en Apple:** texto base de 18 px o más, contraste AA, zonas táctiles de 44 px, campos de formulario de 16 px o más para que iOS no haga zoom, `lang="es"`, foco visible y alturas con `dvh`. Se verifica con pruebas automáticas de accesibilidad, con WebKit y a mano en un iPhone. Governs R15, R16.

### Assumptions

Apuestas del plan que no se confirmaron con la administradora:

- Un concierto se publica en cuanto se guarda: no hay estado de borrador.
- El enlace a tickets o información es opcional, y sin enlace la tarjeta no muestra el botón.
- Las una o dos líneas de resumen tienen un tope de 280 caracteres.
- Hay una sola cuenta de administración.
- La ficha de un concierto pasado sigue visible por su dirección (R6).

### High-Level Technical Design

Datos y flujo semanal:

```mermaid
flowchart TB
  A[Administradora en el panel] -->|crea y edita conciertos| DB[(Supabase: ciudades, conciertos, suscriptores, administradores)]
  DB -->|ventana de 7 días| W[Agenda y fichas públicas]
  V[Visitante] --> W
  V -->|correo| F[Formulario de suscripción]
  F -->|guarda sin repetir| DB
  DB -->|conciertos elegidos| D[Generador del borrador]
  A -->|elige conciertos y copia| D
  DB -->|descarga CSV| A
  A -->|pega borrador y sube lista| E[Herramienta externa de envío]
  E -->|newsletter con enlaces a las fichas| V
```

Modelo de datos:

```mermaid
erDiagram
  CITIES ||--o{ CONCERTS : "tiene"
  CITIES { text slug text name }
  CONCERTS { text slug text artist text summary timestamptz starts_at text venue text link_url bool is_featured }
  SUBSCRIBERS { text email timestamptz created_at }
  ADMINS { text email }
```

### Output Structure

```text
package.json
.env.example
src/
  app/
    layout.tsx
    page.tsx
    conciertos/[slug]/page.tsx
    admin/
      page.tsx
      conciertos/
      newsletter/
      suscriptores/export/route.ts
    auth/confirm/route.ts
  components/
  lib/
    supabase/
    concerts/
    newsletter/
    subscribers/
supabase/
  migrations/
  seed.sql
tests/
  unit/
  db/
  e2e/
```

El árbol muestra la forma esperada. Las listas de archivos de cada unidad mandan sobre él.

### System-Wide Impact

- **Datos personales:** los correos de suscriptores son datos personales. Solo se leen desde el servidor y desde el CSV que descarga la administradora.
- **Autenticación:** el panel y la descarga del CSV exigen la sesión de administración (KTD3). Ninguna ruta pública escribe en conciertos.
- **Hora:** toda fecha pasa por el módulo de KTD5, para no mezclar la hora del servidor con la de Valdivia.

### Risks & Dependencies

- **Supabase en plan gratuito pausa los proyectos inactivos.** Si el sitio queda una semana sin uso, la agenda deja de cargar. Mitigación: la administradora entra al panel cada semana, y se revisa el estado del proyecto antes de lanzar.
- **Vercel Hobby es solo para uso no comercial.** Si el proyecto empieza a cobrar o a tener publicidad, hay que pasar a un plan de pago.
- **Datos personales:** conviene revisar las obligaciones de la ley chilena de protección de datos personales (Ley 21.719) y poner una frase de consentimiento junto al formulario. Es una verificación pendiente de la administradora, no un requisito del producto todavía.
- **Correos falsos o automáticos en el formulario:** se mitiga con validación en servidor y un campo trampa, sin captcha ni límite por dirección IP en esta versión. Si aparece abuso real, se agrega un límite con las reglas de la plataforma de despliegue o con una tabla de intentos.
- **El correo integrado de Supabase tiene un tope bajo de envíos y está pensado para pruebas.** Sirve para el enlace de entrada de una sola administradora, que es dueña del proyecto. Si el enlace llega tarde o no llega, se configura un servicio de correo propio antes de lanzar.
- **El pegado con formato puede salir distinto según la herramienta de envío.** Se revisa con la herramienta que se elija, y el texto plano queda como respaldo (KTD8).
- **Dependencia externa:** la herramienta de envío aún no está elegida (ver Outstanding Questions).

---

## Implementation Units

### U1. Proyecto base y herramientas

- **Goal:** Dejar un proyecto que compila, con estilos, pruebas y reglas de código listos, y una base visual accesible.
- **Requirements:** R15, R16. KTD1, KTD10.
- **Dependencies:** ninguna.
- **Files:** `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `.env.example`, `.gitignore`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`.
- **Approach:**
  - Crear el proyecto con las últimas versiones estables y fijarlas en `package.json`.
  - Definir los scripts que usa el Verification Contract: `lint`, `typecheck`, `test`, `test:db`, `test:e2e` y `build`.
  - Fijar la base de KTD10 en `globals.css` y `layout.tsx`: idioma, tamaños de texto, contraste, foco visible.
  - Documentar en `.env.example` las variables de Supabase, y el correo de la administradora.
  - Extender `.gitignore` con `node_modules`, `.next` y `.env*.local`, sin quitar la entrada que ya existe.
- **Execution note:** Es configuración: se verifica con una prueba de humo de compilación, no con pruebas unitarias.
- **Test scenarios:** Test expectation: none -- andamiaje y configuración; lo cubre la compilación y la página de inicio que responde.
- **Verification:** `lint`, `typecheck` y `build` pasan, y la página de inicio responde con `lang="es"`.

### U2. Datos, reglas de acceso y módulos de fechas

- **Goal:** Tener el modelo de datos, sus políticas de acceso y la lógica de ventana semanal y de direcciones lista y probada.
- **Requirements:** R3, R5, R6, R8, R9, R11. KTD2, KTD5, KTD7, KTD9.
- **Dependencies:** U1.
- **Files:** `supabase/migrations/0001_init.sql`, `supabase/seed.sql`, `src/lib/supabase/server.ts`, `src/lib/supabase/admin.ts`, `src/lib/concerts/week-window.ts`, `src/lib/concerts/slug.ts`, `src/lib/concerts/queries.ts`, `tests/unit/week-window.test.ts`, `tests/unit/slug.test.ts`, `tests/db/rls.test.ts`.
- **Approach:**
  - La migración crea ciudades, conciertos, suscriptores y administradores, y la siembra deja Valdivia como única ciudad.
  - Las políticas de acceso dan lectura pública de conciertos y de ciudades, escritura de conciertos solo a administradores, y ninguna lectura ni escritura de suscriptores desde el navegador.
  - La tabla de administradores solo se lee con la clave de servicio: ningún usuario, ni siquiera con sesión, puede leerla ni escribirla desde el navegador. La comprobación de "es administradora" ocurre en el servidor.
  - Solo hay clientes de Supabase para el servidor (sesión y lecturas) y para el servidor con clave de servicio (suscriptores y administradores). No hay cliente de navegador.
  - La siembra local incluye un usuario administrador de prueba que usan las pruebas de extremo a extremo; nunca se siembra en producción.
  - Un índice único parcial impone un recomendado por ciudad (KTD7).
  - `week-window.ts` calcula el rango de 7 días desde el comienzo de hoy en hora de Santiago, y es el único lugar que lo hace.
  - `slug.ts` genera la dirección del concierto desde el artista y la fecha, resuelve choques con un sufijo numérico y no cambia al editar.
- **Execution note:** Lógica de fechas y de direcciones con pruebas primero. Las políticas de acceso se prueban contra una base local de Supabase.
- **Test scenarios:**
  - Covers AE1. Un concierto del jueves siguiente entra en la ventana de un viernes y uno de ayer queda fuera.
  - Una fecha a las 23:30 de Santiago de hoy entra en la ventana aunque en UTC ya sea mañana.
  - El día del cambio de horario en Chile, la ventana sigue siendo de 7 días de calendario y no de 168 horas.
  - Dos conciertos del mismo artista el mismo día reciben direcciones distintas, y editar el nombre no cambia la dirección.
  - Marcar un segundo concierto como recomendado en la misma ciudad desmarca el primero.
  - Un visitante sin sesión puede leer conciertos pero no insertarlos, editarlos ni borrarlos.
  - Un visitante sin sesión no puede leer ni escribir la tabla de suscriptores.
  - Un usuario con sesión que no está en administradores no puede escribir conciertos.
  - Ni un visitante ni un usuario con sesión pueden leer ni escribir la tabla de administradores desde el navegador.
- **Verification:** `test` y `test:db` pasan, y la migración se aplica limpia desde cero con `seed.sql`.

### U3. Suscripción

- **Goal:** Que un visitante deje su correo y quede registrado una sola vez.
- **Requirements:** R7, R8. KTD2, KTD4.
- **Dependencies:** U2.
- **Files:** `src/components/subscribe-form.tsx`, `src/lib/subscribers/subscribe.ts`, `src/lib/subscribers/actions.ts`, `tests/unit/subscribe.test.ts`, `tests/e2e/subscribe.spec.ts`.
- **Approach:**
  - `subscribe.ts` valida y normaliza el correo en servidor y lo guarda sin repetirlo.
  - La acción de servidor aplica el campo trampa antes de guardar.
  - El formulario tiene etiqueta visible, una línea de consentimiento junto al botón (texto provisional hasta que la administradora lo defina) y campos de 16 px o más (KTD10).
  - Estados: mientras envía, el botón queda deshabilitado con el texto "Enviando…"; la confirmación y los errores aparecen en una región que los lectores de pantalla anuncian; el formulario del hero y el del cierre tienen identificadores propios; tras confirmar, el campo se vacía y el mensaje reemplaza al botón.
  - Un correo ya suscrito recibe la misma confirmación que uno nuevo, para no revelar quién está en la lista.
- **Patterns to follow:** KTD10 para tamaños y foco.
- **Test scenarios:**
  - Covers AE3. Un correo válido guarda un suscriptor y muestra la confirmación.
  - Covers AE3. Un correo mal formado no guarda nada y muestra un mensaje que dice cómo corregirlo.
  - El mismo correo en mayúsculas y con espacios no crea un segundo registro.
  - Un correo ya suscrito ve la misma confirmación que uno nuevo.
  - Un envío con el campo trampa lleno no guarda nada.
  - Con el hero y el cierre en la misma página, enviar uno no cambia ni confunde el estado del otro.
  - Si la base de datos falla, el visitante ve un mensaje de reintento y no una pantalla de error.
- **Verification:** `test` y la prueba de extremo a extremo de suscripción pasan en Chromium y en WebKit.

### U4. Portada, agenda y fichas

- **Goal:** Mostrar la portada con hero, agenda de la semana y cierre, y la ficha de cada concierto.
- **Requirements:** R1, R2, R3, R4, R5, R6, R15, R16. KTD5, KTD6, KTD9, KTD10.
- **Dependencies:** U2, U3.
- **Files:** `src/app/page.tsx`, `src/app/conciertos/[slug]/page.tsx`, `src/components/hero.tsx`, `src/components/concert-card.tsx`, `src/components/agenda.tsx`, `src/components/site-header.tsx`, `src/components/site-footer.tsx`, `tests/e2e/home.spec.ts`, `tests/e2e/concert-page.spec.ts`, `tests/e2e/a11y.spec.ts`.
- **Approach:**
  - La portada compone, en este orden: hero con el formulario, agenda y cierre con el formulario. El orden está en el diagrama de `### Home Layout`.
  - La agenda lee la ventana de KTD5, ordena por fecha y pone primero el recomendado, con la etiqueta de texto "Recomendado de la semana" además del estilo destacado.
  - Si la lectura de datos falla, la agenda muestra un mensaje de "no pudimos cargar los conciertos, intenta de nuevo", distinto del mensaje de semana sin conciertos, y el formulario sigue visible.
  - Las fechas se muestran en español de Chile y hora de Santiago.
  - La ficha muestra todos los datos del concierto, con el encabezado del sitio y un enlace de vuelta a la agenda. Si el concierto ya pasó, dice "Este concierto ya se realizó", oculta el botón de entradas y ofrece el formulario de suscripción para no perder al visitante.
  - El hero usa texto provisional hasta que la administradora entregue el definitivo, sin imágenes pesadas que frenen la carga.
- **Patterns to follow:** KTD10 para tamaños, contraste y alturas.
- **Test scenarios:**
  - Covers AE1. Con un concierto del jueves y otro ya pasado, la agenda muestra solo el del jueves.
  - Covers AE2. Sin conciertos en la semana, la agenda muestra el mensaje de que aún no hay conciertos y el formulario sigue visible.
  - El concierto recomendado aparece primero, con su etiqueta de texto, aunque otro tenga fecha anterior; sin ninguno marcado, todas las tarjetas se ven iguales y van por fecha.
  - Si la lectura de datos falla, la agenda muestra el mensaje de error y no el de semana vacía.
  - Una tarjeta sin enlace no muestra el botón de más información.
  - La ficha de un concierto pasado carga, muestra sus datos y el aviso de que ya se realizó, no muestra el botón de entradas y ofrece volver a la agenda.
  - Una dirección de ficha inexistente muestra una página de "no encontrado" clara.
  - La portada pasa las verificaciones automáticas de accesibilidad en vista de celular y de computador.
  - En WebKit con viewport de iPhone, el campo del formulario del hero se ve completo, tiene un tamaño de texto computado de 16 px o más y un área táctil de al menos 44 px de alto. El comportamiento real de zoom al enfocar se revisa a mano en un iPhone.
- **Verification:** `test:e2e` pasa en Chromium y WebKit, y la portada se revisa a mano en un iPhone.

### U5. Panel de administración y carga de conciertos

- **Goal:** Que la administradora entre con su correo y cree, edite y borre conciertos.
- **Requirements:** R5, R9, R10, R11. KTD3, KTD7, KTD9.
- **Dependencies:** U2.
- **Files:** `src/app/admin/page.tsx`, `src/app/admin/login/page.tsx`, `src/app/auth/confirm/route.ts`, `src/app/admin/conciertos/page.tsx`, `src/app/admin/conciertos/nuevo/page.tsx`, `src/app/admin/conciertos/[id]/page.tsx`, `src/lib/admin/guard.ts`, `src/lib/concerts/actions.ts`, `src/lib/concerts/schema.ts`, `src/proxy.ts`, `tests/unit/concert-schema.test.ts`, `tests/e2e/admin.spec.ts`.
- **Approach:**
  - El acceso usa el enlace por correo de Supabase Auth y el servidor comprueba, en cada acción, que el correo esté en la tabla de administradores.
  - `src/app/auth/confirm/route.ts` recibe el enlace del correo, intercambia el código por la sesión y lleva a `/admin`; si el enlace venció o ya se usó, vuelve a la entrada con un mensaje. La ruta queda fuera de la protección de `proxy.ts`, y la dirección del sitio y esta ruta se registran como direcciones de redirección permitidas en Supabase, para producción y para desarrollo local.
  - La página de entrada tiene tres estados: formulario, "revisa tu correo" tras enviar, y error de enlace vencido. Muestra el mismo mensaje para cualquier correo, esté o no autorizado, para no revelar quién administra.
  - `proxy.ts` mantiene la sesión y redirige a quien no la tenga fuera de `/admin`.
  - La primera administradora se crea a mano: se crea su usuario en Supabase Auth y se inserta su correo en la tabla de administradores. Los pasos quedan en el Verification Contract.
  - El formulario del concierto valida los datos con el tope de 280 caracteres (con contador visible), muestra los errores junto a cada campo, deshabilita el botón mientras guarda y confirma al terminar; la ciudad queda fija en Valdivia.
  - Borrar un concierto pide confirmación explícita antes de ejecutarse.
  - La lista del panel muestra los conciertos futuros y los pasados.
- **Execution note:** Empezar por las pruebas de acceso: nada del panel debe responder sin sesión de administración.
- **Test scenarios:**
  - Un visitante sin sesión que abre cualquier ruta de `/admin` llega a la página de entrada.
  - Un enlace de entrada válido abre la sesión y lleva al panel; uno vencido o ya usado vuelve a la entrada con un mensaje.
  - Pedir entrada con un correo no autorizado muestra el mismo mensaje que con uno autorizado y no da acceso.
  - Un usuario con sesión cuyo correo no está en administradores no puede crear ni editar conciertos.
  - La administradora crea un concierto con todos los datos y lo ve en la agenda pública sin esperar.
  - Editar un concierto cambia la agenda pública y no cambia su dirección.
  - Borrar un concierto pide confirmación; al confirmar, lo quita de la agenda y su ficha deja de existir, y al cancelar no cambia nada.
  - Un resumen de más de 280 caracteres se rechaza con un mensaje claro.
  - Una fecha ya pasada se acepta, para poder cargar conciertos atrasados.
  - Marcar un concierto como recomendado desmarca el anterior (KTD7).
- **Verification:** `test` y `test:e2e` pasan, y un correo no autorizado no puede ejecutar ninguna acción del panel.

### U6. Borrador del newsletter y descarga de suscriptores

- **Goal:** Generar el borrador semanal desde los conciertos elegidos y descargar la lista de suscriptores.
- **Requirements:** R5, R8, R12, R13, R14. KTD4, KTD5, KTD8.
- **Dependencies:** U2, U5.
- **Files:** `src/app/admin/newsletter/page.tsx`, `src/components/admin/newsletter-builder.tsx`, `src/lib/newsletter/build-draft.ts`, `src/lib/newsletter/render-html.ts`, `src/lib/newsletter/render-text.ts`, `src/app/admin/suscriptores/export/route.ts`, `src/lib/subscribers/export-csv.ts`, `tests/unit/build-draft.test.ts`, `tests/unit/export-csv.test.ts`, `tests/e2e/newsletter.spec.ts`.
- **Approach:**
  - La página propone por defecto los conciertos de la ventana de KTD5, los mismos que muestra la agenda, y deja agregar o quitar.
  - Debajo de la selección muestra una vista previa del borrador. Al copiar, un aviso confirma "Copiado" (o dice que falló) y el texto plano queda visible y seleccionable como respaldo.
  - `build-draft.ts` arma el contenido como datos: el recomendado primero y destacado, y por cada concierto los datos de R3 y el enlace a su ficha.
  - Dos funciones lo convierten a texto con formato y a texto plano, y un botón copia ambos.
  - La página avisa cuando la edición tiene menos de 4 o más de 6 conciertos, sin impedir generarla.
  - La descarga entrega el CSV de suscriptores solo con sesión de administración.
- **Execution note:** El borrador se prueba como datos y como texto, sin interfaz.
- **Test scenarios:**
  - La vista previa se actualiza al agregar o quitar un concierto, y copiar muestra el aviso de "Copiado".
  - Covers AE4. Con cinco conciertos y uno recomendado, el borrador trae los cinco con sus datos y enlaces, y el recomendado primero y destacado.
  - Sin recomendado, el borrador respeta el orden por fecha.
  - Un concierto sin enlace de tickets sale sin botón y con el enlace a su ficha.
  - Con 3 o con 7 conciertos, la página muestra el aviso y deja generar el borrador igual.
  - Los acentos, las eñes y los caracteres como `&` salen bien en el texto con formato y en el plano.
  - El CSV de suscriptores trae un correo por fila, sin repetidos, y escapa correctamente las comas.
  - Pedir el CSV sin sesión de administración devuelve una respuesta de no autorizado.
  - Con cero suscriptores, la descarga entrega un archivo con solo la cabecera.
- **Verification:** `test` y `test:e2e` pasan, y el borrador pegado en la herramienta de envío elegida conserva el formato razonablemente, con el texto plano como respaldo.

---

## Verification Contract

| Puerta | Comando | Qué prueba |
|---|---|---|
| Estilo | `npm run lint` | Reglas de código |
| Tipos | `npm run typecheck` | Tipos de TypeScript |
| Unitarias | `npm run test` | Ventana de fechas, direcciones, validación, borrador, CSV y suscripción |
| Acceso a datos | `npm run test:db` | Políticas de acceso contra una base local de Supabase |
| Extremo a extremo | `npm run test:e2e` | Portada, ficha, suscripción, panel y newsletter en Chromium y WebKit |
| Compilación | `npm run build` | El proyecto compila para producción |

Verificaciones manuales antes de lanzar:

- Revisar la portada, una ficha y el formulario en un iPhone con Safari.
- Revisar la portada con VoiceOver y con el tamaño de texto del sistema aumentado.
- Probar el borrador pegado en la herramienta de envío elegida.
- Confirmar que el proyecto de Supabase está activo y que el registro público está desactivado.
- Crear a la primera administradora: su usuario en Supabase Auth y su correo en la tabla de administradores, y registrar la dirección del sitio y `/auth/confirm` como redirecciones permitidas. Probar el ciclo completo de entrada con el correo real en producción.

---

## Definition of Done

- Cada requisito R1 a R16 se cumple y sus ejemplos AE1 a AE4 pasan.
- Las seis puertas del Verification Contract pasan y las verificaciones manuales están hechas.
- La administradora puede cargar un concierto, ver la agenda actualizada, generar el borrador y descargar la lista sin ayuda técnica.
- No quedan código ni archivos de intentos abandonados en el repositorio.
- `.env.example` documenta todas las variables, y ninguna clave real está en el repositorio.
- Cada unidad cumple su propia verificación:
  - U1: el proyecto compila y su página de inicio responde.
  - U2: las políticas de acceso y los módulos de fechas pasan sus pruebas.
  - U3: un correo válido queda registrado una sola vez.
  - U4: la portada y las fichas se ven bien en celular y computador, y pasan las verificaciones de accesibilidad.
  - U5: solo la administradora puede cargar conciertos.
  - U6: el borrador y el CSV se generan correctamente.
