# CLAUDE.md — contexto del proyecto (léelo primero)

Este archivo es para que Claude (o cualquier persona) pueda modificar la app **sin leer todo el código**.
Primero lee esto. Después abre solo la sección de `app.js` que vas a tocar (búscala por su encabezado `// =====`, ver §6).
Historial de cambios: **`CHANGELOG.md`**. Todo está en español porque la app y el negocio lo están.

> **Regla:** cada modificación se documenta. Agrega su renglón a `CHANGELOG.md` en el mismo PR y, si cambia
> cómo funciona algo descrito aquí (flujo, regla, archivo o función clave), actualiza también este archivo.

---

## 1. Qué es

- **AuditoriaModulos**: PWA de inventario, despiece, instalaciones, auditorías y herramienta de **Closets Vera**.
- 5 módulos: Saltillo, Escobedo, Apodaca, Guadalajara y Tlaquepaque. La usan a diario Escobedo, Apodaca y Saltillo.
- En vivo: `https://rco1712.github.io/inventariosAuditorias/` (GitHub Pages, se publica al fusionar a `main`).
  Repo: `rco1712/inventariosAuditorias` (**público**). Nube: Supabase.
- Roles (tabla `perfiles`): **admin = Dirección** ve y corrige todo; **coordinador** solo su módulo;
  **supervisor** solo lectura. Dirección también hace de **auditor**. En diciembre se planea un rol de auditor de zona.
- El usuario que pide los cambios es **Dirección**. Hay que responderle en español, de forma breve y con ejemplos en imágenes.
  No está físicamente en los módulos: supervisa desde la app.

## 2. Reglas de trabajo (obligatorias)

1. **«Mándame ejemplos antes de subir cualquier actualización».** Primero se mandan capturas o simulaciones
   (Playwright) y se espera el visto bueno. Se sube solo cuando dice «súbelo».
2. **Cada versión** cambia dos cosas a la vez:
   - `const APP_VERSION = 'vNNN'` en `app.js`
   - `const CACHE = 'auditoriamodulos-vNNN'` en `sw.js`

   Antes de escribir `sw.js`, revisa que **no esté vacío**: en v309 se vació por error y se restauró en v318.
3. **Cómo se sube.** Va en una rama `vNNN-algo`.
   1. `git push -u origin <rama>`.
   2. Abre el PR: `gh api repos/rco1712/inventariosAuditorias/pulls -f title=… -f head=… -f base=main -F body=@archivo`.
   3. Fusiónalo: `gh api -X PUT repos/rco1712/inventariosAuditorias/pulls/N/merge -f merge_method=merge`.
   4. Espera a que `gh run list -R rco1712/inventariosAuditorias -L 1` termine en *success* con el `headSha` de `origin/main`.
4. **«Es sumamente importante que no se hagan descuentos de más.»** Ante la duda, no se descuenta y se avisa a Dirección.
5. **Nunca** se suben al repo contraseñas, respaldos ni JSON con datos, porque es público. Los respaldos se analizan fuera del repo.
6. La llave `service_role` de Supabase **nunca** va en la app.
7. Los cambios deben ser mínimos y claros: los coordinadores no son hábiles con el celular. Usa avisos grandes y pocos pasos.
   La auditoría debe poder hacerla otro auditor siguiendo los pasos de la app.
8. La lista `unaSolaVez` (cerca del final de `app.js`) protege los botones del doble toque.
   **Nunca** pongas una función dos veces: el botón deja de funcionar sin marcar error.
9. Los PDF se hacen con jsPDF. No uses '−', '→' ni emojis dentro del PDF, porque no se dibujan. `doc.text` lleva solo texto (`String()`).
10. Dominio propio, plan de Supabase y permisos de la nube están **en pausa** hasta que los aprueben los dueños.

## 3. Archivos

| Archivo | Qué tiene |
|---|---|
| `index.html` | Estructura, CSS, carga de librerías (CDN), registro del service worker, banner «Hay una versión nueva» y recarga sola si no hay captura en curso (`hayCapturaEnCurso`). |
| `bootstrap.js` | Arranque: importa los módulos y llama a `app.js`. |
| `app.js` | **Toda la app** (~20 mil líneas, un solo archivo a propósito). Ver el mapa en §6. |
| `db.js` | Datos **locales primero**: Dexie/IndexedDB, sincronizado con Supabase (tabla `docs`). API tipo Firestore: `db.collection(c).doc(id).set/update/get`, `.where().get()`. Los pendientes se suben solos cuando hay señal. |
| `auth.js` | Sesión y perfil. Desde v332, la sesión espera máximo 4 s y el perfil sale del celular (se actualiza por detrás). |
| `supabase.js` | Cliente de Supabase (solo la llave pública). |
| `sw.js` | Service worker. Guarda la app para abrir sin internet. Desde v332, internet con **3 s máximo** y si no, la copia guardada; las librerías del CDN, de la caché primero. |
| `schema.sql`, `sql/` | Esquema y políticas (RLS) de Supabase. |
| `CONTEXTO.md` | Versión vieja de este archivo; remite aquí. |

## 4. Cómo funciona por dentro

- **Datos:** todo se lee y escribe primero en el celular y se sincroniza con Supabase. Un coordinador solo puede subir
  documentos de **su** módulo; lo de otro módulo se queda «por sincronizar». Cuando participan dos módulos
  (traspasos, deudas), cada uno escribe solo lo suyo y el estado se calcula juntando eventos.
- **Colecciones principales:**
  - `movimientos`: entrada, salida, corte, instalacion, garantia, devolucion, merma, sobrante y ajuste. Tienen `estado`
    pendiente, aprobado o rechazado y pueden estar `anulado`.
  - `instalacionesLog`: una por mueble o puerta, con `calle`, `fechaDia`, `verif`, `cambioDe`/`cambiadaPor` y `registroDuplicado`.
  - `piezasPrueba`: inventario de piezas, hoja de corte (`tipo` corte), recortes (`reclas`), hoja del día (`hdia_…`)
    y auditorías de verificación (`audv_…`, tipo `audVerif`).
  - `prestamos` (con eventos), `sobrantes`, `deudasAuditoria`, `resets` (fecha del último conteo inicial por módulo), `config` y `cierres`.
- **Inventario = conteo inicial (reset) + movimientos.** El motor es `calcFormula` / `calcularFormula`.
  **Lo pendiente cuenta** en lo que debe haber (teórico); lo rechazado o anulado no cuenta.
- **Hojas (melamina y MDF)** se llevan en **completas** y **cortado**:
  - Las entradas y salidas son de completas.
  - El corte pasa de completas a cortado, sin cambiar el total.
  - Las instalaciones descuentan del cortado.
  - En el cierre del turno se cuentan solo las completas y la app calcula el corte. Las «completas de más» van a Dirección.
- **Sistema nuevo por módulo** (v296+): Paso 0 / conteo inicial → cierre del turno → hoja de corte del cortador →
  hoja del día (conteo diario con firma) → actas firmadas. El conteo inicial deja el módulo exactamente con lo contado (`resets`).
  **Lo anterior al reset ya no afecta** el inventario.
  Dirección captura el conteo inicial desde «🧮 Conteo inicial (lo capturas tú)» en el Inicio del módulo (`audConteoDir`, v335); la pestaña 📋 Auditoría en módulos del sistema nuevo abre la auditoría de verificación.
  **Desde v339 el conteo de un módulo del sistema nuevo se pasa a hojas por medida** (`audValMedida`, `valorMedida`), igual que
  descuentan las instalaciones y la hoja de corte; un conteo con receta se revalúa al usarlo (`audRevaluarMedida`). Para los ya
  aplicados con receta (Saltillo, 30-nov) está la tarjeta «🔧 Ajuste de valuación» (`valPendCargar`, `valAplicar`, `motivo:'ajusteValuacion'`).
  Desde v340 `valPorMedida` es «sí» en todo módulo del sistema nuevo aunque el celular no tenga `cfg_<módulo>` (el de Saltillo
  descontaba con la receta), y el ajuste resta lo que ya absorbieron los movimientos con receta (`valYaAbsorbido`).
  Si `cfg_<módulo>` no está en el celular, `hcCfgDe` lo busca en la nube (`buscarRemotos`) y reintenta cada minuto.

## 5. Flujos importantes y sus reglas

- **Instalaciones.** Se capturan el mismo día, con calle obligatoria, y el material se descuenta al capturar (queda pendiente).
  - Dirección verifica en **🔍 Verificar**: «Se instaló», «No se instaló» (el coordinador decide regreso, apartado o merma),
    «Se capturó dos veces» (`verifRepetida(id,true)`: anula sus descuentos y el material regresa) o «Es captura repetida» (`verifRepetida(id)`: el material se queda), «Se instala otro día».
  - **Cambio de modelo** (`guardarCambioModelo`):
    - Mueve solo la diferencia.
    - Desde v329 confirma con el servidor si la vieja ya estaba aprobada.
    - Si quedó a medias, se detecta con `cambiosRotos()` y Dirección lo termina con `terminarCambioRoto`. Si es aviso falso (dos capturas iguales), «No, está bien» (`cambioRotoNo`). Desde v336 la nueva guarda `cambioOrigen`.
    - Ya no se puede cambiar una instalación verificada ✅ ni una de más de 7 días (`DIAS_CAMBIO_MODELO`).
  - Puertitas sin push o jaladeras: casilla `i-puertitas-sinjal` (v333).
  - Extras sueltos (v337): «Puertita suelta (de cajonera)» (cada una con 1 bisagra y 1 jaladera; Max 1 push por par) y «Puerta de zapatera suelta» (1.5 bisagras y 1 jaladera).
  - **Reagendar (v334):** solo las **puertas** (`reagendable(l)`). Al apartar una puerta para otro día, solo quedan apartadas
    las puertas; los herrajes regresan al inventario y se descuentan otra vez en «🚚 Sale». Un **mueble** que no se instaló
    nunca se reagenda: el material va a inventario, sobrantes o merma, y se vuelve a capturar el día que sale (no se puede capturar con fecha futura).
- **Auditoría de verificación** (Dirección, `audV…`, sección «v298 · Auditoría de verificación»).
  - Pasos:
    - 0 «Antes de contar» (`audVPreAbrir`, botones `AUD_PRE_IR`, candados en rojo).
    - 1 «Lo que no se cuenta» (sep: apartado, se instala hoy, garantías, envíos, sobrantes).
    - 2 Armados (`audVArmAbrir`; las puertas de zapatera y puertitas solo se cuentan aquí, `AUD_SOLO_ARM`).
    - 3 Lo suelto, por secciones.
    - 4 Guardar → «💰 Diferencias por decidir» → `hdAplicarAud` (faltante = deuda, sobrante = se suma, recontar = nada).
  - Lo que debe haber se toma al empezar; **🔄 Actualizar** lo recalcula sin borrar lo contado.
  - El borrador se guarda en el celular 3 días (`audV_<mod>`).
  - **Correderas** (v331): juegos, hembras y machos se comparan por mitades (`audVCorrJuntar`) y solo sale el faltante real.
    Si falta una media de juegos completos, al aplicar se separan esos juegos (`rompe`).
  - PDF: diferencias con su decisión, hojas completas, herrajes y conteo de piezas.
- **Hoja de corte** (sección «v273»):
  - El coordinador copia la hoja del cortador.
  - La merma del corte va a Aprobaciones; arriba de 10% sale un aviso.
  - «🔁 Corregir pieza mal anotada» (reclas) es solo para Dirección.
- **Hoja del día** (`hdia_…`): conteo diario con firma. Sus diferencias van a «Diferencias por decidir» (`hdResolver`).
- **Puertas** (`calcularPuerta`): Normal, Con pared falsa, Con dos paredes falsas, Con cubos a los lados y Con cubo al centro.
  - La hoja mide 122×244 y la sierra 5 mm.
  - Primero se acomodan puertas y paredes falsas. Marcos, fijos y extensiones van en los sobrantes de esas hojas;
    si no caben, se cobran proporcional, nunca una hoja completa.
  - Un pedazo de 10 cm × 27 cm o más queda en cortado; de menos de 10 cm es merma.
- **Herramienta:** el stock del módulo es un fondo (v328). Funciones: `herrEsStock`, `stockFuera` y el movimiento `stockQueda`.
- **Traspasos y deudas entre módulos:**
  - Lo que se manda queda «en camino» y se suma hasta que el que recibe confirma.
  - Las deudas se pagan con envío y confirmación.
  - Al confirmar con el cierre ya hecho, se elige «YA las conté en mi cierre» para no sumar doble.
- **Duplicados** (`dupCargar`): «Quitar copia» anula; «No es duplicado» solo oculta el aviso y no mueve nada.

## 6. Mapa de `app.js` (busca el encabezado, no la línea: las líneas se mueven)

| Busca | Qué es |
|---|---|
| `// ===== Versión de la app` | `APP_VERSION` |
| `Hojas completas vs. material cortado` | Completas y cortado |
| `Herramienta (confirmado` / `Ferretería del almacén` | Herramienta y ferretería |
| `Motor de despiece compartido` | Despiece de modelos (`MODELOS`, `CATALOGO`, `CORR_TIPOS`) |
| `Adicionales: muebles extra` / `Composición "por muebles"` | Extras y combinaciones |
| `Capa 4: Instalaciones` | Captura de instalación (`renderInstMueble`, `previewInst`, `confirmarInst`) |
| `Cambio de modelo` | `iniciarCambioModelo`, `guardarCambioModelo`, `cambiosRotos` |
| `Verificar instalaciones` | `renderVerif`, `verifRepetida`, `verifEstadoTxt` |
| `v296 · Hoja del día` | Hoja del día y `hdResolver` / `hdAplicarAud` |
| `v298 · Auditoría de verificación` | Auditoría nueva (`audV*`) |
| `Garantías` | Garantías |
| `Capa 5: Traspasos` / `v279 … traspasos simples` | Traspasos y préstamos |
| `Aprobaciones (solo admin)` | Aprobaciones |
| `Cierre del turno` | `guardarCierre` (la fecha es la del día en que se hace) |
| `Sobrantes` / `Piezas cortadas encontradas` | Sobrantes (retazos con medida) y piezas encontradas |
| `Revisar duplicados` | Duplicados |
| `Anti doble toque` | `unaSolaVez` |
| `v231 · 🧪 Piezas` | Inventario de piezas (`pzpCargar`, `pzpCalcular`) |
| `v273: Hoja de corte` | Hoja de corte (`hc*`) |

## 7. Cómo probar (Playwright, fuera del repo)

- Se sirve el repo con `python3 -m http.server 8765` y se carga `index.html` con una cabecera que reemplaza la nube por
  los datos de un **respaldo JSON** que manda Dirección. jsPDF se carga local.
- Se simulan Dirección y coordinadores; se toman capturas para mandar como ejemplo.
- Para los PDF, se intercepta `URL.createObjectURL` y se renderiza con `pdftoppm`.
- Siempre revisa:
  - que no haya errores de JavaScript;
  - que no se descuente de más;
  - que los totales cuadren contra el respaldo.

## 8. Pendientes y decisiones abiertas

- Rol de auditor de zona y módulo Querétaro (diciembre). Conteo inicial nuevo de Saltillo.
- Ideas en evaluación para cortadores que no registran retazos ni recortes:
  - candado de merma (más de 12% y más de 0.75 hoja → registrar en 🧩 Sobrantes o foto);
  - conteo diario aleatorio de 3 piezas.
- Cosmético: el aviso «Ya estaba aplicada» queda tapado por «✅ Listo».
- Desde v338, `avisoMismoMueble` ignora las instalaciones marcadas «No se instaló» cuyo material ya regresó con el acta.
- El aviso «Ese mueble ya está capturado» (`avisoMismoMueble` / `calleParecida`) y el botón «🗂️ Se capturó dos veces (el material regresa)» (`verifRepetida(id,true)`) se subieron por error con la v331. El 30-nov Dirección decidió **dejarlos**.
