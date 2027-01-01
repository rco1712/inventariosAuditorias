# CLAUDE.md — contexto del proyecto (léelo primero)

Este archivo es para que Claude (o cualquier persona) pueda modificar la app **sin leer todo el código**.
Primero lee esto. Después abre solo la sección de `app.js` que vas a tocar (búscala por su encabezado `// =====`, ver §6).
Historial de cambios: **`CHANGELOG.md`**. Todo está en español porque la app y el negocio lo están.

> **Regla:** cada modificación se documenta. Agrega su renglón a `CHANGELOG.md` en el mismo PR y, si cambia
> cómo funciona algo descrito aquí (flujo, regla, archivo o función clave), actualiza también este archivo.

---

## 1. Qué es

- **AuditoriaModulos**: PWA de inventario, despiece, instalaciones, auditorías y herramienta de **Closets Vera**.
- 6 módulos en dos zonas (v400, `ZONAS`): 1 = Saltillo, Escobedo y Apodaca (Dirección; la usan a diario) · 2 = Guadalajara, Tlaquepaque y Querétaro (auditor de zona; arrancan en enero).
- En vivo: `https://rco1712.github.io/inventariosAuditorias/` (GitHub Pages, se publica al fusionar a `main`).
  Repo: `rco1712/inventariosAuditorias` (**público**). Nube: Supabase.
- Roles (tabla `perfiles`): **admin = Dirección** ve y corrige todo; **coordinador** solo su módulo;
  **supervisor** solo lectura. Dirección también hace de **auditor**. **auditor_zona** (v400) = Dirección, pero solo de su zona.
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

### Cómo trabajar con Dirección (acordado el 1-dic)
- Dirección pide así: qué pasa (módulo, calle o color, fecha) + qué quiere: «explícame», «dime los pasos» (lo corrige ella)
  o «arréglalo para siempre» (cambio en la app). Si hay números, manda respaldo.
- Siempre: revisar el respaldo ANTES de afirmar algo (nunca suponer) → diagnóstico corto (qué, por qué, cuánto) → opciones con
  riesgo (a mano / actualización) y recomendación → ejemplo en imagen → «súbelo» → revisar el respaldo después para confirmar.
  Al arreglar algo, revisar los 3 módulos para que no vuelva a pasar en otro.
- **Revisión diaria:** Dirección manda el respaldo alrededor de las 10 pm, después de los cierres. Se responde con UNA imagen por
  módulo: piezas contra cortado, instalaciones sin verificar, capturas dobles, mermas raras, celulares sin actualizar y lo que
  ella tiene que decidir.

## 3. Archivos

| Archivo | Qué tiene |
|---|---|
| `index.html` | Estructura, CSS, carga de librerías (CDN), registro del service worker, banner «Hay una versión nueva» y recarga sola si no hay captura en curso (`hayCapturaEnCurso`). |
| `bootstrap.js` | Arranque: importa los módulos y llama a `app.js`. |
| `app.js` | **Toda la app** (~20 mil líneas, un solo archivo a propósito). Ver el mapa en §6. |
| `db.js` | Datos **locales primero**: Dexie/IndexedDB, sincronizado con Supabase (tabla `docs`). API tipo Firestore: `db.collection(c).doc(id).set/update/get`, `.where().get()`. Los pendientes se suben solos cuando hay señal. Desde v357 se sube **solo lo que cambió ese celular** (`_campos`) encima de lo que hay en la nube, y un borrado de otro aparato se respeta: un celular atrasado ya no borra lo que otro hizo (p. ej. la verificación). Desde v360, `revisarAlDia(modulo)`: sube, baja y compara con la nube los últimos cierres, movimientos y hojas del módulo (se usa antes del cierre y de la hoja del día). Desde v369 cada tabla se lee del disco una vez y se reusa (`leerTabla`); cada consulta recibe su copia (`aDocs`, `copiaDe`). Desde v391 un cambio no relee la tabla: dentro de `enTx` se guarda con `poner(name, fila)` y al terminar se pone en memoria con `aplicar(name, [f])`; lo que baja de la nube va por grupos (`guardarBajados`). **Si agregas otra escritura a `ddb` en db.js, usa `poner` + `aplicar`, o llama `tocar(name)` (relee todo).** Desde v372, todo «leer y luego escribir» un documento va dentro de `enTx(name, …)` (una transacción): si no, la sincronización puede escribir encima de lo que la app acaba de guardar (se perdían verificaciones). |
| `auth.js` | Sesión y perfil. Desde v332, la sesión espera máximo 4 s y el perfil sale del celular (se actualiza por detrás). |
| `supabase.js` | Cliente de Supabase (solo la llave pública). |
| `sw.js` | Service worker. Guarda la app para abrir sin internet. Desde v391 abre con la copia guardada al instante y revisa internet por detrás (antes, v332, esperaba a internet hasta 3 s por archivo); la versión nueva se instala sola porque cambia `CACHE`. Las librerías del CDN, de la caché primero. |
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
  - `piezasPrueba`: inventario de piezas, hoja de corte (`tipo` corte), recortes (`reclas`), hoja del día (`hdia_…`),
    auditorías de verificación (`audv_…`, tipo `audVerif`) y piezas sin explicar (`pzantes_<mod>` tipo `pzAntes`, `pzdec_…` tipo `pzDecide`).
  - `prestamos` (con eventos), `sobrantes`, `deudasAuditoria`, `resets` (fecha del último conteo inicial por módulo), `config` y `cierres`.
- **Inventario = conteo inicial (reset) + movimientos.** El motor es `calcFormula` / `calcularFormula`.
  **Lo pendiente cuenta** en lo que debe haber (teórico); lo rechazado o anulado no cuenta.
  Regla exacta: `cuentaEnInventario(m)` — en el inventario oficial lo pendiente solo cuenta si es `instalacion` o trae
  `cuentaPendiente` (v341: merma del acta de regreso esperando a Dirección). La hoja del día (`hdCuenta`) cuenta todo lo pendiente.
- **Hojas (melamina y MDF)** se llevan en **completas** y **cortado**:
  - Las entradas y salidas son de completas.
  - El corte pasa de completas a cortado, sin cambiar el total.
  - Las instalaciones descuentan del cortado.
  - En el cierre del turno se cuentan solo las completas y la app calcula el corte. Las «completas de más» van a Dirección.
- **Sistema nuevo por módulo** (v296+): Paso 0 / conteo inicial → cierre del turno → hoja de corte del cortador →
  hoja del día (conteo diario con firma) → actas firmadas. El conteo inicial deja el módulo exactamente con lo contado (`resets`).
  **Lo anterior al reset ya no afecta** el inventario.
  **Desde v383 la última auditoría APLICADA es el nuevo punto de partida** (pedido por Dirección, 19-dic: todas sus diferencias decididas,
  `audAplicada`, `audPartida`): lo de ese día o antes (`audAbsorbe`; el mismo día solo si no se cortó después de contar) ya no sale como pendiente
  en ¿Todo fluye? (movimientos del cortado sin piezas, hoja de corte que falta), «Antes de contar», el candado del coordinador (`hcFaltantes`) ni
  el inventario de piezas («Contaste X», `R.partida`, `R.absorbido`, `R.des0`, `R.sinCap0`, `pzpAvVig`; lo que movió esa auditoría es la fuente
  `audAj`). Los números no cambian: sus diferencias ya eran movimientos. Si agregas un aviso o pendiente con fecha, que respete el punto de partida.
  Dirección captura el conteo inicial desde «🧮 Conteo inicial (lo capturas tú)» en el Inicio del módulo (`audConteoDir`, v335); la pestaña 📋 Auditoría en módulos del sistema nuevo abre la auditoría de verificación.
  **Desde v339 el conteo de un módulo del sistema nuevo se pasa a hojas por medida** (`audValMedida`, `valorMedida`), igual que
  descuentan las instalaciones y la hoja de corte; un conteo con receta se revalúa al usarlo (`audRevaluarMedida`). Para los ya
  aplicados con receta (Saltillo, 30-nov) está la tarjeta «🔧 Ajuste de valuación» (`valPendCargar`, `valAplicar`, `motivo:'ajusteValuacion'`).
  Desde v340 `valPorMedida` es «sí» en todo módulo del sistema nuevo aunque el celular no tenga `cfg_<módulo>` (el de Saltillo
  descontaba con la receta), y el ajuste resta lo que ya absorbieron los movimientos con receta (`valYaAbsorbido`).
  Si `cfg_<módulo>` no está en el celular, `hcCfgDe` lo busca en la nube (`buscarRemotos`) y reintenta cada minuto.

## 5. Flujos importantes y sus reglas

- **Auditor de zona y zonas** (v400, sección «v400 · Auditor de zona y módulos nuevos»). `esAdmin()` = manda en lo que ve (Dirección o auditor de zona); `esDireccion()` = solo Dirección. Lo que solo ella hace va con `esDireccion()` y su pantalla en `ZONA_NO`.
  - La nube lo limita (`sql/v400-auditor-de-zona.sql`): `perfiles.modulo` lleva la lista `Guadalajara,Tlaquepaque,Querétaro,_zona2,__almacen2` (`zonaPerfilTxt`). **Todo lo que escriba debe llevar `modulo` de esa lista**, o se queda «por sincronizar»: lo de toda la zona va con
    `modGlobal()` y `docZona(id)`; nunca `_global`. Prueba: `fakeboot.js` con rol `auditor_zona` junta en `__rls` lo que escribe fuera.
  - `MODULOS` = los que ve la cuenta; `MODULOS_TODOS` = los 6 (a quién se manda o de quién llegó). `ALM` cambia con la zona; un regreso va al almacén de la zona del módulo (`almDe`).
  - PIN: compara siempre con `await pinOk(pin)` y pide con `elPin()`; nunca leas `getPinCero()` directo.
  - Hoy de Dirección enseña una zona (`_dirZona`); `chk` se arma para todas.
  - Arranque (`renderArr`): los pasos se leen de los datos (`arrCargar`). Si cambia el arranque de un módulo, cambia su paso.

- **Pestañas de Dirección (v358): 🏠 Hoy · 📋 Auditoría · 📊 Reportes · ☰ Más.** Hoy = `renderHomeDir` (Tu día + 🌙 respaldo); al módulo
  se entra tocándolo en el clóset → «Entrar a …» (v389). Dentro de un módulo del sistema nuevo, `renderHomeModDir`: «📍 Módulo hoy» (`_dirChk`/`_dirMS`), diferencias cerradas
  (`irDifs`), «Ver» y «✍️ Capturar como coordinador» cerrado. 📋 Auditoría = `audDirAbrir(mod)` (la pestaña; `irA('aud')` sigue abriendo
  la auditoría directo). ☰ Más = `renderMasDir` con «🗄️ Casi no se usa». Lo que no es del día va a ☰ Más; nada se quita, se cierra.
- **🧭 Tu día** (Inicio de Dirección, `pendDirHtml` / `cargarPendDir`, v341): sus 4 pasos — 1 🔍 Verificar · 2 ✅ Por decidir (`D`: todo lo que
  solo ella decide, una lista) · 3 🚦 ¿Todo fluye? (`chk` por módulo + avisos generales `A`; piezas contra cortado con `pzcRevisar` en `dirHcCargar`)
  · 4 ✏️ Hacer un movimiento (`dirMovAbrir`, `DIR_MOV_ACC`). Semáforo por módulo (`MS`). Solo lleva a las pantallas de siempre; no mueve nada.
  Desde v387 cada razón del semáforo se guarda con `mark(mod, 'rojo'|'nar', etiqueta, js, texto, detalle)` (`MS[mod].w`) y sale en «¿Por qué no está en verde?»: si agregas un aviso, dale su texto y su `js`.
  Desde v388 los colores son llenos y por importancia (`PRI`, `priMod`): rojo = decides tú, naranja = no fluye, amarillo = sin prisa (`PRI_BAJA`); igual en las tarjetas de «Antes de aplicar».
  **Desde v389 Hoy es UNA lista** (Dirección: «los anuncios repetidos»): los renglones de `mark` se juntan por tipo (`TIPOS`, `GR`) con sus módulos, y lo que no es de un
  módulo entra con `suelto` (`SU`); grupos Por decidir (rojo) · No va fluyendo (naranja) · Sin prisa (amarillo, cerrado). Ya no se pintan los 4 pasos ni `D`/`A` (se siguen
  armando); `chk` completo sale en «Revisión completa». Un aviso nuevo: `mark` (de un módulo) o `suelto` (general), nunca los dos. El clóset (`.clo`, un cuerpo `.cb` por módulo, un cajón `.cj.on` por renglón de `MS[mod].w`) y los cajones grandes (`.dr`, armados en `ren`) están en `index.html`. Tocar un módulo = `dirSel` (`_dirSel`: abajo solo lo suyo; se quita solo a los 10 min); el cajón que se resuelve se cierra con `_cloAnt`/`_cloCie`; los dibujos son `CLO_DIB`. Un tipo de aviso que puede salir en varios módulos va en `TIPOS`, para que se junte.
  **Desde v397 cada aviso lleva su frase en `DIR_EXP`** (qué es y qué puede faltar, en palabras simples): si agregas un tipo de aviso, agrega la suya.
  **Material cortado sin explicar** (v397, sección «v397 · ¿Por qué no cuadra?»): `pzcRevisar` compara piezas y cortado al último día cerrado (`pzcCierre`) y hoy, y resta lo conocido (`pzcConocido`); **Puertas cortadas
  sin instalar** = `pzcPuertas` (4 días, `PAP_DIAS`). Los dos abren `pzcAbrir(mod)`, que explica y no mueve nada; «Ya lo revisé» = `dirVistoPon` (`config/revisadoDir`). Si algo nuevo hace que piezas y cortado no
  den lo mismo por una causa conocida, réstalo en `pzcConocido`.
  Desde v389 los botones de Dirección llevan relieve (`.b3` y `body.dir3` en `index.html`, `ico3`): verde (`b3v`) sí · rojo (`b3r`) no · naranja (`b3n`) corregir · azul (`b3a`) abrir · gris (`b3s`) dejarlo. Un botón nuevo de decidir va con `b3 b3f`, dibujo y qué va a pasar en `<small>`. Verificar enseña siempre la lista completa.
  Si agregas un aviso nuevo para Dirección: si ella lo decide, a `D`; si es de un módulo, una línea en `chk`; si es general, a `A`.
  En `chk`, lo que todavía está a tiempo sale ⏳ (`espera`, no pinta el semáforo) y pasa a ⚠️ a su hora (`DIR_HORA`, sacada de los
  respaldos): hoja del día 12 pm, reporte de salida 12 pm (todo módulo con sistema nuevo, decidido 2-dic, y los que lo usaron en 7 días), cierre 6 pm
  (desde las 4 pm sale ⏳). Desde v360 («ocupo que anoten la hoja de corte diario»), la hoja de corte de hoy es ⏳ hasta las 7 pm y la de un día
  anterior ya es ⚠️ (también si está incompleta).
  Desde v360, en `D` (Por decidir) también sale lo que se corrige con un botón (`_dirCorr`, `dirCorrCargar`, `dirCorrAbrir`): 🔧 cierre que descontó
  de más por datos viejos (`cierreViejoCalc`), ✂️ «No se cortó» del coordinador y 🔍 auditoría con la hoja de corte de un día anterior que llegó tarde
  (`audTardeCalc`). Desde v376 también: 🔍 cuadre del cortado de la última auditoría que quedó viejo porque después cambió algo de antes de contar
  (`audCuadreFilas`, `dirCorrCuadre`) y ✂️ hojas de corte de después de la última auditoría sin merma porque «no cabían» por poquito (`hcCalc`,
  «Calcular la merma», `dirCorrHc`) o que de verdad no cuadran (`hcMal`). Desde v383: 🚪 lo que la última auditoría aplicada dejó sin terminar
  (`audPendCalc`, `dirCorrPuerta`, `pendRev`): lo cortado para puertas que quitó sin medir (`pendAj`; «Sí estaba» lo regresa y mueve el
  cortado solo lo demás del cuadre) y el cuadre en «Recontar» («Aplicar» o «Dejarlo así»). Si agregas otro error que se pueda corregir solo, que salga ahí con su explicación y su botón.
  Desde v363 («💡 Te recomiendo», `recMerma`, `recSx`, `recHerr`) cada cosa que decide Dirección dice qué haría la app y por qué (solo enseña).
  Si agregas algo nuevo a «Por decidir», ponle su recomendación; lo que solo se sabe en el taller va como «Pregúntale a …».
  Domingo no se revisa nada del día. Los celulares de cada módulo cuentan solo coordinadores; los demás aparatos van a `A`.
  Desde v344 la hoja del día firmada **con objeción** cuenta como firmada; si sus diferencias siguen sin decidir sale ⚠️ «firmada con objeción».
- **Inicio del coordinador** (v341, solo coordinadores de módulos con sistema nuevo, `coordNuevoUI()`; los demás ven la app como antes):
  `renderHomeCoordNuevo` arma «TU DÍA» (`tuDiaCoordHtml`): ☀️ 1 Hoja del día · 2 Reporte de salida · 🔨 4 botones (🔧 Instalación · 📥 Entró
  · 📤 Salió · ➕ Otro, menús en `coordMenuOps`/`coordMenu`) · 🌙 3 Reporte de cierre · 4 Cierre del turno y hoja de corte (rojo si falta una hoja
  de corte de un día anterior; con el cierre hecho, botón «📄 PDF del cierre», v345). Abajo, «⚠️ TE TOCA (N)»: las tarjetas de siempre que piden algo (cada tarjeta cuenta una; arriba, «Te toca N ⬇️»).
  Pestañas: 🏠 Inicio · 📦 Inventario · 🚪 Apartado (v399, vista `ptas`: puertas y retazos) · 📜 Historial (`renderHistCoord`) · ☰ Más (`renderMasCoordNuevo`). Nada cambia de regla: cada botón abre la
  pantalla de siempre. Si agregas algo del coordinador: si lo tiene que resolver, su tarjeta va a «Te toca»; si es del día, a un menú; si ya pasó,
  al Historial; si casi no se usa, a ☰ Más.
  Desde v394, además, un aviso corto con lo nuevo (`nov394`): para la siguiente versión con cambios para el coordinador, agrega su renglón a `NOV` (v395; clave `am_nov<versión>_<correo>`).
  **🧩 Piezas que debo tener** (v395, `mpAbrir`, sección «v395 · 🧩 Mis piezas»): el coordinador ve cuántas debe tener de cada pieza (`pzpYa`, igual que su Hoja del día). Solo enseña. (Con `HDC_ON`
  prendido no se abre hasta contar las piezas del día.)
  La primera vez que abre la v341 (y otra vez con la v345) le sale «📱 Tu app cambió» (`novedadesCoord`), una sola vez por celular y usuario (`am_nov345_<correo>`);
  solo se cierra con «Entendido». Para otra versión con cambios para el coordinador, cambia la clave y el texto.
- **«❓ ¿Cómo hago…?»** (v341, `ayudaAbrir`): las 10 dudas de Dirección (`AYUDA_DIR`) o del coordinador (`AYUDA_COORD`), con pasos y «Llévame
  ahí», y «📖 Qué quiere decir cada palabra» (`AYUDA_PALABRAS`). Si cambias un flujo o un nombre de botón, cambia también su duda aquí.
- **Limpieza (v341):** en ✍️ Anotar ya no salen «Corte del día» ni «Instalación manual» (`MOV_TIPOS_OCULTOS`; los movimientos viejos se ven
  igual). Borrar y poner en cero están en ⚙️ Configuración → «⚠️ Zona peligrosa» (cerrada, todo pide PIN). Reportes de Dirección: 12 en 4
  grupos (`REP_PRINCIPALES`) y los demás en «➕ Más reportes»; el buscador busca en todos.

- **Instalaciones.** Se capturan el mismo día, con calle obligatoria, y el material se descuenta al capturar (queda pendiente).
  - **Solo Dirección verifica** («la app es un espejo de lo físico»: así se detecta material que no se instaló). Desde v341 la tarjeta
    de **🔍 Verificar** tiene 4 decisiones: «✅ Se instaló», «❌ No se instaló» (el coordinador firma el acta de regreso),
    «❓ No coincide o faltó algo» (el coordinador captura lo que de verdad se instaló y vuelve a Verificar; absorbió «🔸 Una parte», que nunca se usó)
    y «🗂️ Se capturó de más» (panel `acc 'dup'`: enseña las otras capturas de esa calle y si sobró ese material en una hoja del día;
    `verifRepetida(id,true)` anula sus descuentos y el material regresa, `verifRepetida(id)` lo quita sin regresar material). Puertas: además «⏳ Se instala otro día», solo en módulos sin sistema nuevo (v399: en los demás va al apartado).
    Desde v372, si se marcó sin regresar y era la misma, en la 📄 Ficha: «↩️ Era la misma instalación: regresar el material» (`verifRepetidaRegresa`; no si una auditoría aplicada es posterior).
  - **📄 Ficha de la instalación** (`instFicha(id)`, v341): todo lo que le pasó y cada movimiento con su estado. Solo consulta.
  - **Acta de regreso** (`verifDestGuardar`): lo que regresa se aplica directo. Desde v356, en el sistema nuevo no hay «Sobrantes»: 📦 Regresa
    al inventario (piezas de la lista a piezas) · 🗑️ Merma · ❌ No la tengo. Desde v399, en puertas, fijos y marcos: 🚪 Se guarda (sigue siendo puerta) o ♻️ Retazo (`rz`); las dos van a la lista de retazos con su medida (`retMed`), la
    guardada con su puerta (`reg`). La tarjeta de Te toca es `ptNoInstHtml` (`PT_NOINST`: Todo completo al apartado · Solo se ajustan y salen hoy · Van con algo nuevo · Solo regresó una parte) y el acta del sistema nuevo, `actaPintar`; destino `casa` = se quedó instalado: no entra al regreso ni es merma, sigue descontado (herrajes: `hCasa`, `herrajes[].casa`); `regresoTodo` firma con todo de regreso. Una pieza que va a «piezas» (`r.pz`) regresa como retazo
    y en el mismo guardar se vuelve piezas (`ptGuardaPiezas`). Desde v341 la **merma** y lo que el
    coordinador dice que **no tiene** van como merma pendiente (lote propio, `cuentaPendiente`) a Aprobaciones: descuenta igual que antes;
    si Dirección la rechaza, ese material cuenta como que sí está. Desde v359, si dice que tiene menos, escribe **por qué** (`porque`, obligatorio para el coordinador) y le llega a Dirección en esa merma.
  - `verifGuardar` ya no sobrescribe quién verificó (`verif.por/fecha`) cuando el coordinador decide (v341).
  - **Modo automático** (v294, temporal): el coordinador confirmaba sus instalaciones. Desde v341 no se puede prender en módulos con sistema nuevo (`modoAutoMod`).
  - **Medida de la puerta (v376):** no se guarda una puerta de menos de 50 o más de 450 cm de ancho, ni de menos de 100 o más de 320 de alto (v384 lo subió a 400 y v385 lo regresó: arriba de 320 el fijo no sale de una hoja) (`PUERTA_MED`,
    `puertaMedidaMala`; instalación, cambio, regreso, garantía y sobrante). Sale «⛔ Revisa la medida» y, si parece en metros, «2.7 m son 270 cm».
    Origen: Saltillo, 12 y 14-dic, puertas de 2 y 2.7 cm (descontaron 0.33 hoja en vez de ~2.9).
  - **Cambio de modelo** (`guardarCambioModelo`):
    - Mueve solo la diferencia.
    - Desde v329 confirma con el servidor si la vieja ya estaba aprobada.
    - Si quedó a medias, se detecta con `cambiosRotos()` y Dirección lo termina con `terminarCambioRoto`. Si es aviso falso (dos capturas iguales), «No, está bien» (`cambioRotoNo`). Desde v336 la nueva guarda `cambioOrigen`.
    - Ya no se puede cambiar una instalación verificada ✅ ni una de más de 7 días (`DIAS_CAMBIO_MODELO`).
    - Desde v343, «❓ No coincide» solo sigue abierto si nadie hizo el cambio (`verifModeloAbierto`: sin `resuelto` y sin `cambiadaPor`).
      Antes, un cambio hecho fuera de Verificar dejaba la vieja «esperando al coordinador» (Montepeña 210, Apodaca).
  - Puertitas sin push o jaladeras: casilla `i-puertitas-sinjal` (v333).
  - **Jaladeras y push son herrajes** (v378): en toda receta van sin color (`'—'`); se descuentan de «Jaladeras»/«Push» por nombre.
  - **Zóclos 10×52** (`buildDespiece`): 2 por mueble (el de espejo lleva los suyos). La cajonera, los 2 del color del frente. Desde v344 la
    **entrepañera** lleva 1 del frente y 1 del color de la estructura (todo blanco = 2 blancos; «todo de un color» = 2 de ese color).
    Ej.: Doble 3 Cajones Durango = 3 Durango + 1 Blanco. Igual en combinaciones (`buildComposicion`) y en la entrepañera extra con frente.
  - **Cajonera de color (v375):** si la cajonera no es Blanco, todo el fondo del modelo va de ese color (paredes, maleteros, cargadores,
    entrepaños y cuadros de cajón; `fondoColor`); frentes, zóclos y jaladeras del frente (sin el 1 y 1 de la entrepañera). En «por muebles»
    los frentes, jaladeras y puertitas van del frente. Max y «todo de un color» no cambian.
  - Zapatera dentro del modelo (Lateral y Central, «por muebles»): `zapatera`, `zapatera_grande` (v231, sin tapa) y desde v373 `zapatera_puerta` (con puerta;  dentro del modelo, con o sin puerta, solo 7 entrepaños 27×40, sin el de 30×40, `enModelo`; cuerpo del color de la cajonera, puerta y zóclos del frente, `PIEZAS_ZAPATERA_FRENTE`).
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
    - 4 Guardar → «💰 Diferencias por decidir» → `hdAplicarAud` (faltante = se da de baja, sobrante = se suma, recontar = nada). Desde v352,
      «✅ Aplicar toda SIN COBRAR» (`hdAplicarAud(id, true)`): lo mismo sin la marca de cobrado (es el que usa Dirección).
  - **📒 Registro de faltantes (v395)**: `faltRegCalc` lo saca de las auditorías y hojas del día ya decididas (`difs` con `resol` ok o deuda), más los `deudasAuditoria` viejos.
    PDF: `faltRegPDF`. **Solo consulta: no avisa, no se salda y no mueve nada** (Dirección: «solo como registro»). No le vuelvas a poner pendiente. «Cobrar» sigue creando su doc en `deudasAuditoria` como marca.
  - **Posible causa (v397)**: `faltPistas(doc, {pp, movs, logs})` da una pista por pieza faltante (registro, su PDF y Diferencias por decidir). Solo enseña; si agregas una pista, mídela contra las auditorías pasadas.
  - **🔎 Antes de aplicar (v387)**: `audRevCards(h, ex)` arma las preguntas (solo lo raro: comp, raro, falta, sobra, baja, sube, rotas, cierre), `audRevHtml` las pinta y
    `hdAplicarAud` no aplica hasta que se contestan (`revAntes`, con `sig` de lo contado: si cambia, vuelve a preguntar). No mueve inventario. Los umbrales se midieron con las 9
    auditorías de diciembre. «📐 Medir» (`audRevMedir`/`audRMGuardar`) agrega retazos a una auditoría guardada y sin aplicar (`retMed`, `retAj` y el cuadre `c_<color>`).
  - Desde v353, antes de aplicar se puede corregir lo contado de un renglón: «✏️ Me equivoqué al contar» (`hdCorregirConteo`).
    Desde v370 también **después** de aplicar (📜 Actas → 🔍 Auditoría → «✏️ Me equivoqué al contar (ya aplicada)», PIN; `audCorrAplAbrir`/`audCAGuardar`):
    anula el movimiento del renglón (`difK`) y hace el de la nueva diferencia con `audMovDif`; también corrige el color de un armado, cuadro y frente (v371, `audCARecolor`, `corrArm`).
    El PDF sale con lo correcto y **sin notas** de corrección (decidido por Dirección); lo de antes queda en `corrAplic`.
  - Lo que debe haber se toma al empezar; **🔄 Actualizar** lo recalcula sin borrar lo contado. Desde v360, al guardar revisa si cambió (`audVRevisarTarde`)
    y al decidir o aplicar una guardada corrige primero lo que trajo una hoja de corte de un día anterior que llegó tarde (`audTardeAntes`).
    Desde v376, ahí mismo corrige el **cuadre del cortado** si cambió algo de antes de contar (p. ej. rechazaste una merma después de contar; `audCuadreRecalcPend`);
    en una ya aplicada (la última del módulo, 14 días) sale en «Por decidir» con lo que cambió y su botón (`dirCorrCuadre`, `cuadreRev`, `cuadreCorr`).
    Desde v388 solo sale si corregir acerca el cortado a las piezas: un cambio de modelo hecho después de contar parecía cuadre viejo y descontaba doble.
  - El borrador se guarda en el celular 3 días (`audV_<mod>`).
  - **Correderas** (v331): juegos, hembras y machos se comparan por mitades (`audVCorrJuntar`) y solo sale el faltante real.
    Si falta una media de juegos completos, al aplicar se separan esos juegos (`rompe`).
  - PDF: Debe haber · Hay · Falta/Sobra (sin la decisión, v350), hojas completas, herrajes y conteo de piezas. Desde v354 el cuadre
    del cortado sale aparte en el PDF («Ajuste del cortado»).
  - Desde v399, la puerta que regresó y se guardó tiene su renglón (`pg_<instalación>_<color>`, `gua`: ✅/❌, no se mide), lo cortado para puertas va por corte (`ap_<color>`, `ap_<color>#1`…, `aS` en cm²; `pendNo` = las que no estaban) y los
    retazos anotados se tocan (`rl`). `audVRetFin` guarda lo medido con su `reg`.
  - Desde v350 salen todas las piezas de todos los colores; las que la app dice 0 (`cero`) solo cuentan si encuentras alguna (`audVCta`).
  - **Desde v345 la auditoría es el punto de partida de piezas y cortado:** se miden los retazos por color (`retMed`); al guardar, el
    inventario de piezas queda como se contó (`audVAjustePz`) y el renglón de cuadre por color (`audVCuadre`, motivo `audCortado`, excluido del
    inventario de piezas) deja el cortado oficial igual. El cuadre no es deuda automática. Desde v383 lo cortado para puertas que no se han
    instalado tiene su renglón 🚪 por color con la calle (`ap_<color>`, `apart`): «✅ Sí está» lo deja apartado y cuenta en el cuadre; solo
    «❌ No está» lo quita (`pendAj`; antes se quitaba al revisar el retazo del color). «✅ Lo demás de este grupo sí está» no contesta los
    retazos de un color con retazo anotado ni las puertas (`audVTodoNo`), y antes de guardar avisa lo que se va a borrar sin medir.
    Los muebles armados contados en la auditoría son la lista de armados desde ahí.
- **Cierre y hoja de corte al día** (v360, sección «v360 · Cierre y hoja de corte al día»):
  - Antes del cierre y de la hoja del día, `alDiaRevisar` (usa `revisarAlDia` de `db.js`) y `cierreSinLlegar`: si un día con trabajo no tiene cierre
    en ESE celular, pregunta «¿Hiciste el cierre del sáb 5?»; si sí, no sigue hasta que llegue (Dirección desbloquea con PIN). Origen: Saltillo, lun 7
    (el cierre del sábado estaba en otro aparato y el del lunes descontó dos veces 10 hojas de MDF 3 mm, 661 pijas 2…).
  - Al guardar la hoja de corte (`hcColRevisar`): cada color que cortó el cierre lleva lo que salió o «🚫 No se cortó» (`noCorte`, decide Dirección);
    un color con piezas que el cierre no cortó dice cuántas hojas y se anota ese corte (`motivo:'corteDeHoja'`, `hcColAplicar`); si un cierre posterior
    ya contó esas hojas, se pasan de ese corte (nunca se descuentan dos veces); o «🗑️ las anoté en otro día» (`hcColQuitar`). Desde `V360_DESDE` (lun 7-dic)
    una hoja incompleta cuenta como hoja que falta (`hcFaltantes`, `hcFaltaDet`): bloquea la hoja del día siguiente (`v360AntesHojaDia`) y el cierre.
    La pantalla de la hoja de corte se puede abrir antes de firmar la hoja del día. Desde v361 el coordinador tampoco saca el PDF del cierre sin su hoja de corte (`hcPdfBloqueo`). Dirección ve ahí «🔍 ¿Qué salió de las hojas?» por color (`hcRevisarHtml`).
  - Las correcciones de Dirección (cierre de más, «No se cortó», auditoría tardía) nunca cambian el total de hojas por sí solas, salvo regresar lo
    que el cierre descontó de más (renglón por renglón, con palomita; las hojas vienen sin palomita: primero se cuentan); la de la auditoría deja las piezas como se contaron y el cuadre del cortado
    compensa lo mismo (sin piezas a la medida ni lo cobrado).
  - Una merma del corte que se calcula en un celular sin el corte de ese día no se crea (Saltillo, MDF del sáb 5). No se vuelve a crear después de una
    auditoría: la auditoría ya la contó.
- **Hoja de corte** (sección «v273»):
  - El coordinador copia la hoja del cortador.
  - La merma del corte va a Aprobaciones solo si es de más de media hoja (`MERMA_SOLA`; o MDF incompleto, o con piezas sin explicar); la demás se aprueba sola (v399, `hcMermaSola`). Desde v359, en Aprobaciones «🔍 ¿Qué salió de las hojas?» (`hcMermaVer`) enseña hojas cortadas, piezas con su receta, retazo,
    lo que se tiró, lo instalado ese día que no está en la hoja (desde v362 con cuántas tenían ya cortadas: ✅ alcanzaban / ⚠️ faltan) y un veredicto (🔴 ≥ 1 hoja sin piezas · 🟠 > 10 % · ✅). Solo consulta. Desde v348 se calcula una a la vez por módulo y día (`_hcSyncCola`) y las copias repetidas se anulan solas (`hcMermaDobleLimpiar`).
  - **Piezas sin explicar** (v341, sección «v341 · Piezas sin explicar»): al guardar, `pzSxPreparar` busca lo que falta de nuevo ese día
    (`pzSxNuevas`: total de cada pieza, sin capturas «de más» ni «No se instaló», `pzSxD`) y pregunta ✂️ se cortaron (se anotan; deben
    caber, `pzSxLibre`) · ♻️ retazo (debe alcanzar el retazo anotado, `pzSxRet`) · ❓ no sé (`sinExplicar` en la hoja; deja la pieza en 0).
    Con «no sé», la merma del corte de ese color no se aprueba sola.
    Desde v345 también pregunta lo «A la medida» que usó retazo sin anotar (renglón `ret|<color>`, `medA`) y existe «🔁 De otra pieza» (recorte `sx`). Las de antes (hasta `pzSxCorte`) se contestan una vez (`pzantes_<mod>`).
    Dirección decide (`pzSxDirAbrir`/`pzSxDecidir`, docs `pzDecide`): cobrar = deuda `sinInventario` (no mueve inventario). La auditoría
    guarda `sx` y el PDF tiene la sección «Piezas sin explicar». Desde v355 las de antes de una auditoría se cierran solas (`dec:'auditoria'`). Desde v365 también las de antes que nunca se contestaron (`pzSxAntes` → `porAud`). Nada de esto mueve el inventario oficial.
    **Desde v399 (`pzSxD(D, f)`)** solo se quitan las capturas «No se instaló» o repetidas de después de la última auditoría aplicada y sin acta de regreso; las demás ya quedaron contadas y quitarlas suma sus piezas dos veces.
    Prueba: el día de la auditoría, `pzpCalcular(pzSxD(D,dia),dia)` debe dar lo mismo que `pzpCalcular(pzpYa(D),dia)`. Antes, al guardar, `hcMaxRevisar` pregunta si los cajones son Max o normales (`HC_GEM`).
    Desde v379, las de una captura que ya no cuenta (borrada, cambiada de modelo o quitada como repetida) no se suman al inventario de piezas (`sxSinCaptura`, `R.sxFuera`).
    Desde v380 no hay «❓ No sé»: primero se revisa cada instalación (✅ Está bien / ✏️ Está mal → cambio de modelo, `pzSxCapBien`/`pzSxCapMal`) y la opción de
    respaldo es «📦 Ya estaban cortadas (de otro día)» (`otroDia`, igual que «nose» para todo lo demás, `pzSxSinExp`).
  - Lo que sobró de las hojas para puertas (v346): ya no se pregunta al coordinador; sale del retazo anotado que no cabe en las demás
    hojas y lo demás se tiró (`puertasSobra.auto`). La tarjeta solo la ve Dirección. Desde v374 (`pzpApAbierta`, `V374_DESDE`), lo apartado para otra dirección
    cuya puerta no se ha instalado no entra en «se tiró»: sigue apartado (se compara número o palabra de la calle; en las que Dirección regresó con «Sí estaba», `rest`, el mismo número en otra calle no cuenta, v388).
  - Lo anotado tiene que caber en las hojas cortadas (`hcNoCabe`, v376): las piezas y el retazo pueden salir también de lo que sobró de las hojas para
    puertas; solo es error (no se calcula la merma) si piezas y retazos solos no caben o si hay más hojas para puertas que cortadas. Y nunca se crea una
    merma del corte nueva para un día que ya contó una auditoría aplicada (ese día o después, `audCubre`). Desde v377, el retazo de las hojas para
    puertas (auto) ya es parte del retazo anotado: la merma y «¿Qué salió de las hojas?» no lo cuentan dos veces (`aRetM`). Desde v398 se pregunta con `hcPsAuto(ps, cc)`,
    nunca con `ps.auto` a secas (al guardar dos veces se perdía la marca); lo contestado a mano lleva `man`. Y «falta calcular la merma» solo avisa si la cuenta en seco
    (`hcDesperdicioSync0(mod, f, null, datos)`, no guarda nada) no da cero. Una merma calculada con
    la v376 que sigue por aprobar sale otra vez en «Por decidir» para recalcularla (`noCabeRev[].v377`).
  - Retazos con medida (v345): la Hoja 2 enseña los retazos anotados (y desde v399 las puertas guardadas, `hcPuertaAPiezas`) para tocar el usado (`pzpRetLista`); si se tira más de 12 % y
    0.75 hoja, pide `porqueTiro`. Desde v347, en «Piezas sacadas de un retazo» se puede anotar una pieza a la medida (`retFilas[].med`): solo dice
    qué retazo se usó y qué se tiró; no vuelve a descontar.
  - «🔁 Corregir pieza mal anotada» (reclas) es solo para Dirección.
- **Piezas y cortado (etapa 1, v344):** en módulos del sistema nuevo el cortado se corrige solo con piezas («Piezas encontradas» /
  «Merma de piezas»); «Corregir un artículo» solo cambia completas. Todo movimiento que mueve el cortado debe decir qué piezas son
  (`piezasPz`, o un modo en `pzpOtroAuto`); si no, queda «sin acomodar» y sale en ¿Todo fluye? («movimientos del cortado sin piezas»,
  `_dirSinPz`, `dirSinPzAbrir`). Garantías sin lista de piezas → `puertaSob`; desde v345 una garantía mixta baja sus piezas y solo lo de medida va a `puertaSob` (`porCortarQ`); lo que regresa de una garantía → `garRetPiezas`. Cambio de modelo → `pzSobra` (desde v368 las piezas a la medida que no son de puertas, como repisas, salen por su medida `{k:null, dim, n, q}`; los de antes se buscan en las «otras» de la hoja de corte por área exacta). Corregir o borrar un corte
  vuelve a calcular la merma de su hoja (`hcDesperdicioSync`). Si agregas un movimiento nuevo que toque el cortado, dale sus piezas.
- **Lista de retazos** (`pzpRetLista`, v345/v356): auditoría (`retMed`), corte («¿sobró retazo?»), puertas y lo que regresó (devoluciones con
  `retMed`). Sale con «Hoja 2» (`retFilas`), cuando se tira, con la auditoría o cuando la misma puerta se vuelve a instalar. Al capturar una
  puerta igual a una que regresó, `puertaDeRegreso` pregunta «¿Son las mismas?» para no volver a cobrar las tiras. Sobrantes de antes: `sobARetazo`.
- **Piezas a la medida del conteo inicial** (v353, `pendIni`): son lo apartado para puertas del conteo; las puertas lo usan después de lo
  apartado en la hoja de corte y antes del retazo. No entran a `R.pend` (para que «lo que sobró de las hojas para puertas» no las tire).
- **Cambio de modelo sin verificar** (v390): en `pzpCalcular` cuenta UNA captura. Normal: la de antes, igual que `cuentaEnInventario` (así piezas y cortado se comparan
  parejo). Con `pzpYa(D)` (`cambioYa`): la corregida, que es la que salió (hoja del día, piezas sin explicar, merma del corte). Si agregas algo que se compare con el oficial,
  usa el normal; si es lo físico, `pzpYa`.
- **Nombre que se ve** (v390): `nomVer(nombre)` pone «Beige (Chardonnay)». Solo para enseñar (nunca para guardar, comparar ni buscar en `MEL_COLORES`); todo `<option>` de color lleva
  `value="${c}"`.
- **Día sin cierre** (v341): en el inventario de piezas, una instalación de un día sin cierre cuenta en el siguiente día con cierre
  (`pzpDiaCierre`), porque lo que se cortó para ella queda en ese cierre.
- **Hoja del día** (`hdia_…`): conteo diario con firma. Sus diferencias van a «Diferencias por decidir» (`hdResolver`).
  **Apagado en v397 (`HDC_ON = false`; Dirección: «los está trabando, quita ese paso»; no lo prendas sin que ella lo pida y nunca vuelvas a bloquear la captura con un conteo).** En v394–v396, antes de enseñar los números se contaban 3 piezas (`hdCElegir`, `hdCAbrir`, sección «v394 · Conteo de piezas»): `ciegos` = cuáles, `ciegoRes` = lo contado, `ciegoSeg` = cuánto tardó.
  Cuentan sueltas + armadas (igual que el renglón); lo que lleva cada armado está en `HDC_ARM` (si cambias una receta, cámbialo ahí). Una hoja sin `ciegos` abre como antes.
- **Papel contra montón** (v394, sección «v394 · El montón contra el papel del cortador»): `hcPapelRevisar` en `hcGuardar`; lo contestado va en `corte[color].papel394` (`res`: papel, cierre o dir).
  **Regla: el corte manda lo que salió del montón, nunca el papel.** Si el montón está completo, se quitan piezas de la hoja; no se sube el corte.
- **Tiras de marco** (v394): `tirasMarco` en la instalación = marcos que salieron de tiras 10×244 ya cortadas (`pzpCalcular` baja la tira y no toma ese material de la hoja). Es pregunta, no automático.
- **Puertas** (`calcularPuerta`): Normal, Con pared falsa, Con dos paredes falsas, Con cubos a los lados y Con cubo al centro.
  - La hoja mide 122×244 y la sierra 5 mm.
  - Primero se acomodan puertas y paredes falsas. Marcos, fijos y extensiones van en los sobrantes de esas hojas;
    si no caben, se cobran proporcional, nunca una hoja completa.
  - Un pedazo de 10 cm × 27 cm o más queda en cortado; de menos de 10 cm es merma.
- **Regreso de garantías** (v364, sección «v364 · Garantías: ¿regresó el material?»): el coordinador anota lo que regresó (↩️ Regreso) o «No regresó»;
  le sale diario en «Te toca» (`garRegCoordHtml`). Desde v399 se pregunta al terminar el cierre, ya guardado (`garPreguntar`, máximo 3, nunca detiene); «Todavía no» = `espera:{dia,veces}`. Todo se guarda con `garRegresoGuardar` (pantalla y pregunta). Si salió antes de la
  última auditoría se pregunta si regresó antes (solo se anota, `garAntesAud`) o después (suma, `garCuandoReg`). Dirección: morado en Por decidir (`garDirAbrir`).
- **Mermas de herrajes por recoger** (v364): motivo obligatorio y «guárdalas»; lista del coordinador (`merRecCoordHtml`) y de Dirección en 📋 Auditoría
  (`merRecAbrir`, `recogida`). Solo control, empieza de cero en cada auditoría aplicada.
  «📦 Por regresar» (`merRecAbrir`, `porRegCargar`) junta garantías (`audRec`) y mermas con ✅ / ❌ / ➖ No aplica. El PDF de la auditoría
  empieza con «Resumen de faltantes» y «Lo que se fue y si regresó» (`audPdfResumen`, entre la auditoría anterior y esta).
- **🚪 Puertas y retazos** (v399, sección «v399 · 🚪 Puertas»; vista `ptas`, `ptArma(mod, D)`): `ap` = cortadas sin instalar (`pzcPuertas`) · `reg` = regresaron completas (`ptGuardadas`: todas sus hojas de puerta siguen
  en la lista de retazos con el mismo `reg`) · `sep` = se instalan otro día · `ret` = retazos sueltos. **Nada se descuenta desde ahí:** abre la captura con `ptPre`; «ya no está» es merma pendiente
  (`puertaCortada` con `ptAp`, `retazoTirado` con `retQuita`); «es para otra casa», «quedó como retazo» y «ya es retazo» son docs `ptx_…` (tipo `puertaX`: `dir`, `retazo`, `aRetazo`).
  - **Hacer piezas** (de una guardada, una ya cortada o un retazo): `ptPideSalio` pregunta qué salió y qué se guardó; `ptGuardaPiezas` escribe el doc `ptx_…` `acc:'piezas'` ({piezasDe, salio, queda, mov, con}) que el motor (`pzpCalcular`, `pzpRetLista`)
    lee solo, y la merma `puertaRetazo` de lo tirado. **No va también en la Hoja 2**: ahí solo se enseña. Si Dirección rechaza esa merma, el material cuenta como que sí está (`ptNoTiro`). «Deshacer» = `ptDeshacer` (anula el doc, su `con` y su merma; no si una auditoría ya lo contó).
  - **Sin agendar** (Dirección, 31-dic: agendar e instalar se confunden): cada puerta tiene «🔧 Instalarla» (`ptSale` → `envReg` la que regresó; `ptCapturar` la ya cortada: su casa u otra) y «Otra cosa» (`ptQue`). No agregues una opción para programarla. En la captura, `ptEnCaptura` enseña las del apartado y las cortadas para tocarlas.
  - **🚚 Mandar las mismas** (sección «v399 · 🚚», `_env`): `envLog` (de Te toca) y `envReg` (del apartado) abren `envPintar`; `envGuardar` firma el acta en silencio (o da de baja lo que no va) y `envCrear` hace la captura nueva: consumo = lo que miden las piezas que ya existían
    (llevan `ap:true`; en el motor bajan de lo que regresó, nunca de lo cortado) + la receta de las nuevas (`envCosto`); `deRegreso.guardada`, `envio` = qué fue nuevo y qué sobró. Si algo más mete o copia una captura con piezas `ap`, que las conserve (`ptHereda`).
    **Puertas de otra medida:** `envReparteMed` (las que regresaron no se usan; marcos y fijo sí, si son de esa medida). `ptCasaDe(D, l)` = lo que ya está en la casa de una puerta que regresó (acta + `envio` + lo mandado después sin puertas; `usada` si ya le mandaron otras). La captura normal
    pregunta con `ptPrevia` y sigue en `envPrevia`: si agregas otra forma de capturar una puerta, que también pregunte, o se descuentan otra vez marcos y herrajes.
    Herrajes: `va` = se mandan, lo demás está en la casa (`hCasa`, `ac` = ya se sabía por el acta) o en el inventario; `envHSale` = lo que descuenta la captura nueva. A la misma casa el neto siempre es 0. `envio.enCasa` / `envio.hCasa` = lo que ya estaba allá (sirve si la puerta vuelve a regresar).
  - **Retazos** (`ptRetHtml`): salen de la lista con la Hoja 2 (por su medida; `hcRetCual` pregunta si escribieron otra), con «Hacer piezas» o con «Ya no está» (`ptRetBaja`). `retAgregar` = uno que no estaba: solo lista (`retazoLista`) si `ret` ya traía ese material sin medida;
    si no, movimiento `piezasEncontradas` con `retEnc` por aprobar. Los viernes, `retRevHtml` en Te toca (doc `retRev`); no detiene.
  - Al guardar una puerta, `ptAlCapturar`: misma medida que una guardada → pregunta, y si es la del apartado sigue en `envReg` (no se guarda la captura); dirección de un corte → la liga sola (`apDe`);
    de otra dirección → pregunta solo si las hojas alcanzan para esa puerta.
  - **Lo cortado para puertas (reglas del motor):** una hoja apartada sigue abierta hasta que cada casa tiene su puerta (`ptAbierta`, `ptFaltan`, `dirCasas`). El retazo que se guardó de ella sale de lo apartado
    (`rg`, `info.retPuertas`). **Una hoja entera nunca se da por tirada** (`ptEnteras`: compara las hojas que se cortaron con las que ocupa cada puerta acomodada por separado): ese corte se queda con `mas:true`, `ent` (hojas enteras) y `ofx`
    (lo que la receta ya descontó de más en sus puertas; se resta para no descontarlo otra vez). `uso`/`upz` = lo que ya usaron sus puertas o la de otra casa sin corte propio. En la lista, `h` es la medida y `hOf` lo que se descuenta si ya no está.
    Las reglas valen por fecha: `V399_RET` (el día siguiente al que se sube) y `V399_DESDE`. Si cambias una regla del motor, ponle fecha: los días cerrados no se recalculan distinto.
- **Mermas del corte que se aprueban solas** (v399, `hcMermaSola`): media hoja o menos (`MERMA_SOLA`; en MDF, con sus piezas completas, `hcMdfNormal`), si las piezas sin explicar de ese color suman menos de 0.25 de hoja. Dirección, 30-dic: la de más de media
  hoja **siempre le llega**, aunque sea normal, con lo que salió, lo que se tira y si es normal (`mermaCard`, `mermaDet`; los datos salen de `hcMermaVer(…, true)`). Las que la app recomienda aprobar se juntan en «✅ Aprobar las normales» (`mermaNormAprobar`). Con ese mismo límite, una pieza sin explicar no se pregunta ni le llega a Dirección (`poco`).
  `hcMermaAlDia` recalcula las pendientes al abrir Aprobaciones y «Antes de contar».
- **Hojas de más** (v399, sección «v399 · Hojas de más»). **Regla: las hojas completas son las que contaron en el montón; el papel nunca las baja.** Si algo sube un corte después de un conteo, tiene que preguntar cuántas quedaron
  (`hmContoCorte`, `hcColContar`) y, si hay más, dejar el ajuste `montonContado` pendiente. `hmCalc` junta los ajustes pendientes de `HM_MOT`; `hmCausa` propone con `hmLibre` (hojas de ese día sin nada anotado). «Se cortaron menos» = `hmBajaCorte`
  (regresa a completas y baja el cortado); «Sí hay más» = aprueba el ajuste. El cierre guarda `conteoHojas`.
- **🕐 Se confirma mañana** (v399): `confM:{dia,por,en,veces}` en la instalación; `verifMan(l)` = todavía no toca. Al contar pendientes por verificar, sáltalas. En la auditoría van en su grupo (no deben estar en el taller).
- **Salió de un módulo y no llegó igual** (v399, `salModCalc`): compara «Salida → otro módulo» con la entrada del otro (de 1 día antes a 7 después). Solo avisa; «Ya lo revisé» = `config/revisadoDir`.
- **La dirección se toca** (v399, `dirHoyCargar`, `dirCampoPintar`, `hcDirHtml`): las del reporte de salida, lo instalado ese día y lo cortado para puertas en 4 días. Al capturar salen las del reporte y, si no hay reporte (Escobedo), las demás.
  Al guardar la hoja de corte, hojas para puertas sin casa se preguntan una vez (`hcDirRevisar`, `sinDir`); nunca detiene.
- **Lo que quedó de un retazo** (v399, `retFilas[].queda`, `hcQuedaA`): opcional. Con medida sigue en la lista de retazos y lo demás es tirado; sin medida, como siempre (se supone que quedó todo lo que no se usó).
- **🔁 ¿Es la misma?** (v399, sección «v399 · 🔁 ¿Es la misma?»): lo no instalado sigue descontado (`misSinInst`). Al capturar, `instAvisos` → `misPreguntar` (misma casa con `calleParecida`, mismo tipo, 10 días); en Te toca,
  `_verifCoord.mis` / `misCoordHtml`; en Hoy, `misCalc` / `misAbrir`. «Es la misma» = `misCerrarEn(mod, vieja, nueva)`: anula los descuentos y regresos de la vieja y de los cambios de modelo de donde viene, y la marca
  `registroDuplicado{regresa, misma}`. No agregues otro `confirm` de «ya está capturado»: los aceptaban sin leer. `colorPregunta` compara el color con la hoja de corte y `juegosPregunta` (`UNI_PAR`) pregunta juegos o piezas.
- **🔩 Herrajes dos veces en una casa** (v399): `herAntes(n, L, MV)` busca otra captura de esa casa, de OTRO día (45), con herrajes todavía descontados. Al capturar, `herPreguntar` (solo con candado, ver abajo): `herrCasa{de, items}` = los que ya estaban allá (salen del `consumo`) · `herrOtros{de}` = Dirección dijo que sí van nuevos.
  Dirección: `herCalc` / `herAbrir` en Hoy y `herVerifHtml` en Verificar, solo lo de después de la última auditoría aplicada; `herDirSi` anula esos descuentos. Si agregas otra forma de capturar, que llame a `herPreguntar`. **Puertas con su modelo el mismo día = otro clóset** (239 de 274 en diciembre; hasta 4 iguales en la misma casa y día): nunca lo trates como repetido. Lo sospechoso son puertas solas en una casa que ya tenía. Medido con diciembre: 1 de 946; si aflojas los filtros, mídelo otra vez.
- **🔒 Candado de herrajes por casa** (v399). **Solo puertas** (Dirección, 1-ene: los clósets se quedan como estaban, sin pregunta ni «Se quedaron en la casa»; no se lo agregues) **y solo si el coordinador escogió «🏠 Se quedaron en la casa» en el acta** («si no se selecciona esa opción todo sigue igual»): sin eso, `herPreguntar` no pregunta nada. **Regla: lo que ya se dejó en una casa no se vuelve a descontar por lo que conteste el coordinador; solo Dirección lo descuenta.** `herDejo(v)` = el acta dijo que se quedaron. `herPreguntar` regresa `items` (no se descuentan) y
  `marca`: `herrCasa` y, si dice que mandó nuevos o que es otro clóset, `herrPide{q, motivo:'nuevos'|'otro', dec}`; Dirección decide en Hoy (`herPCalc`, `herPDir`), y `herSuelta` hace el descuento en la misma captura (la marca primero, para que no se repita). Si Dirección captura,
  se aplica de una vez. En el envío, `ac` = ya estaban allá: no se pueden mandar otra vez (`envHMax`), `E.pide` = los pide. `herDeCasa(l)` = los que una captura usó de la casa: si algo la cambia o la copia, que los respete (`herCambio`). Historial: `herHist`. Después de una
  auditoría aplicada, un pedido sin decidir ya no sale: ella los contó.
- **🎨 Cambió de color** (v399): puerta de otro color en una casa con una que no se instaló (`colOtro`). Nunca es «la misma»: `colGuarda` firma el acta de la de antes (completa al apartado) y la nueva se captura normal; `colParte` si no regresó completa.
  `herrCasa` = los herrajes son de otra captura: si esa se regresa (`verifDestino`) o se quita (`misCerrarEn`), se respetan. Si agregas otra forma de regresar o quitar una captura, que también los respete.
- **📋 Lo que descontaste** (v401, sección «v401 · 📋»): doc `resinst_<mod>_<dia>` tipo `resInst` (`ids`, `piezas`, `herr`, por, nombre, en). `resAntesCierre` lo abre desde `setView('cierre')`, solo al coordinador del sistema nuevo. **Nunca detiene el cierre** y no mueve nada: los
  totales salen de `consumo` y `piezasMel`. Una instalación es del día en que se capturó (`resDia`). «No salió» = `noSalio` (con `resumen`), «repetida» = `resRep`; los dos salen en Verificar y el material sigue descontado hasta que Dirección decida.
- **🎄 Vacaciones** (v392, sección «v392 · 🎄 Vacaciones»): docs `config/vac_<mod>` (`rangos` de {del, reg}; `reg` = día que ya trabajan), en memoria `vacMap`. `vacDe(mod, dia)`
  dice si ese día es de vacaciones. **Si agregas un aviso o candado de algo diario, que no salga con `vacDe(mod)`.** Pantalla `vacAbrir`; coordinador `vacCoordHtml`; Hoy `vacHoyHtml` y `vacRegresoHtml`.
- **📣 Avisos** (v364, sección «v364 · 📣 Avisos de Dirección»): `avisoBtn` en cada ⚠️ de ¿Todo fluye? y «Módulo hoy», `avisoComponer`/`avisoEnviar`
  (doc `aviso_<mod>_<ts>`, tipo `aviso`). Coordinador: `avisoRevisar` al pintar su Inicio y cada minuto; pantalla completa, solo «Entendido» (`avisoLeido`, guarda `leido`).
  Dirección: «Mensajes que le mandaste» (`avisosMandadosHtml`, últimos 7 días).
- **Garantías** (v349): tipos 🚪 Puertas · 🧩 Pieza (lista por grupos, `GAR_PZ_GRUPOS`) · 📐 A medida · 📦 Cajonera o cajón · 🗄️ Mueble
  (zapatera, entrepañera o modelo completo, `garMueblePiezas`, misma receta que la instalación) · 🔩 Herraje.
  Desde v378 la zapatera, zapatera grande y entrepañera de 🗄️ Mueble piden color de paredes y entrepaños (`colorCuerpo`, Blanco de inicio) y del frente
  (`color`: zóclos y puerta), como el Extra («la zapatera es igual que la cajonera»).
- **Taquetes** (v386, `ajustarCajas`): se cuentan en bolsitas de 100; el número que escriben son bolsitas y nunca se divide (la v251 lo sugería y descontaba de más).
- **Artículo nuevo** (v367, `PRIMER_CONTEO`, `primerConteoCierre`): empieza en 0; el primer conteo en el cierre es con lo que empieza (ajuste `primerConteo`). Para otro artículo nuevo, agrégalo al catálogo y a `PRIMER_CONTEO`.
- **Vehículos** (`veh*`, colecciones `vehiculos` y `vehMovs`; en el respaldo desde v382): el mantenimiento pide fecha, km y qué se le hizo (`VEH_TRABAJOS`, v382).
- **Herramienta:** el stock del módulo es un fondo (v328). Funciones: `herrEsStock`, `stockFuera` y el movimiento `stockQueda`.
  Lo que se puede enviar del almacén = `herrAlmDisponibles` (buena, sin prestada ni en garantía; v381), igual que «🟢 Buenas».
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
| `v394 · Conteo de piezas` | Las piezas que se cuentan en la hoja del día (`hdC*`) |
| `v394 · El montón contra el papel` | Papel del cortador contra el cierre (`hcPap*`) |
| `v341 · Etapa 3b: Inicio del coordinador` | Inicio, menús, 📜 Historial y ☰ Más del coordinador (`coordNuevoUI`) |
| `v341 · Etapa 5: «❓ ¿Cómo hago…?»` | Ayuda (`AYUDA_DIR`, `AYUDA_COORD`, `AYUDA_PALABRAS`) |
| `v364 · Garantías: ¿regresó el material?` | Te toca del coordinador, «No regresó nada», regresos en Por decidir (`garReg*`, `garDir*`) |
| `v364 · 📣 Avisos de Dirección` | Avisos con «Entendido» obligatorio (`aviso*`) |
| `v399 · 🚪 Puertas` | Pestaña de puertas y retazos, preguntas al capturar una puerta (`pt*`) |
| `v399 · 🚚 Mandar las mismas puertas` | Las mismas con piezas nuevas: qué va, qué se corta y a dónde va lo que sobra (`env*`) |
| `v399 · 🔩 Herrajes dos veces` | Pregunta al capturar y aviso a Dirección (`her*`) |
| `v399 · Hojas de más` | Aviso, causa y corrección de hojas completas de más (`hm*`) |
| `v399 · Lo cortado para puertas` | Reglas por fecha, varias casas (`dirCasas`, `ptAbierta`, `ptLibre`) |
| `v399 · Salió de un módulo` | Salidas entre módulos que no llegaron igual (`salMod*`) |
| `v397 · ¿Por qué no cuadra?` | Material cortado sin explicar, puertas cortadas sin instalar y frases de los avisos (`pzc*`, `DIR_EXP`) |
| `v363 · Te recomiendo` | Recomendación en mermas, piezas sin explicar y herrajes (`recMerma`, `recSx`, `recHerr`) |
| `v401 · 📋 Lo que descontaste` | Total del día y «Aceptar» antes del cierre (`res*`) |
| `v400 · Auditor de zona y módulos nuevos` | Zonas, PIN, preguntas a Dirección, arranque de un módulo (`zona*`, `pin*`, `preg*`, `arr*`) |
| `v360 · Cierre y hoja de corte al día` | Celular al día, «¿Hiciste el cierre…?», hoja de corte completa y las correcciones de Dirección (`dirCorr*`, `audTarde*`) |

## 7. Cómo probar (Playwright, fuera del repo)

- **Hoy al día (v392):** `cargarPendDir` corre primero con lo guardado y otra vez si bajó algo nuevo (`datosBajados()` de `db.js` contra `_dirBaj`, `dirOtraVez`). Un cálculo pesado con
  su propio tope de tiempo (como `dirHcCargar` y `dirCorrCargar`) debe esperar `sync1Espera()`, o se queda con lo viejo hasta que venza su tope.
- **Velocidad (v391):** si algo va lento, primero mídelo con un respaldo real y el procesador frenado 4 veces. En los avisos de `loadStock` usa `renderHomeLuego()`
  (no `renderHome()`), lee con `.where('modulo','==',…)` si solo quieres un módulo, y no repitas `snap.docs.map(d=>d.data())` de `movimientos`: guárdalo en una variable.

- Se sirve el repo con `python3 -m http.server 8765` y se carga `index.html` con una cabecera que reemplaza la nube por
  los datos de un **respaldo JSON** que manda Dirección. jsPDF se carga local.
- Se simulan Dirección y coordinadores; se toman capturas para mandar como ejemplo.
- Para los PDF, se intercepta `URL.createObjectURL` y se renderiza con `pdftoppm`.
- Siempre revisa:
  - que no haya errores de JavaScript;
  - que no se descuente de más;
  - que los totales cuadren contra el respaldo.

## 8. Pendientes y decisiones abiertas

- Revisado (v342): lo que el acta de regreso manda a merma o a Sobrantes no se contaba de más; si no era toda la instalación, el
  regreso y la salida quedaban «sin acomodar» y se cancelaban. Desde v342 se acomodan con las piezas del acta (`actaPz` / `actaReg_<id>`
  en `pzpOtroAuto`).
- v342: en `pzpOtroAuto` las piezas de un regreso se buscan en `PIEZAS_AUDIT` del tipo del material (`mel` o `mdf`); antes solo `mel` y los
  fondos de MDF caían en retazo. Las piezas encontradas de MDF sin `piezasPz` se leen de `piezasDetalle`.
- **Rediseño (MODO REDISEÑO, 1-dic).** Idea de Dirección: «conteo inicial + movimientos = la auditoría cuadra». Coordinador: mañana (hoja del día +
  reporte de salida), día (4 botones: 🔧 Instalación · 📥 Entró · 📤 Salió · ➕ Otro), tarde (reporte de cierre + cierre del turno con hoja de corte).
  Dirección: 1 Verificar · 2 Por decidir (UNA lista) · 3 ¿Todo fluye? (revisión diaria automática por módulo) · 4 Hacer un movimiento.
  Decidido: la hoja del día se queda diario; el reporte de instalaciones se queda (Dirección verifica con él y con el grupo); Gasolina, Pedidos,
  Maquinaria y Multas pasan a ☰ Más; se quita la lista de «Posibles duplicados» (112 de 134 eran de antes de los conteos) y los dobles se
  resuelven en Verificar con 🗂️. Uso real medido: «Corte del día» a mano e «Instalación manual» con 0 usos (se quitan).
  Etapas (las 6 subidas juntas en v341, 2-dic): 1 Verificar + bandeja 🚦 · 2 Inicio de Dirección «🧭 Tu día» ·
  3 piezas sin explicar · 3b Inicio del coordinador · 4 limpieza (repetidos, reportes 36→12, zona peligrosa, historial único) · 5 palabras y
  «¿Cómo hago…?». Cada etapa: ejemplo → «hazlo» → prueba con respaldo → «súbelo».
  Decidido (2-dic): las pestañas de Dirección se quedan en 6. Cambiado el 8-dic (v358): 4 pestañas, Hoy · Auditoría · Reportes · Más. Escobedo no manda
  el reporte de instalaciones desde el 16-nov: en su «Tu día» le sigue saliendo en rojo hasta que lo mande y a Dirección le avisa «¿Todo fluye?».

- **Piezas y cortado, etapas 2 y 3 (propuestas 2-dic, pendientes):** 2 · conteo diario de 3 piezas al azar en la hoja del día y lista de
  retazos para escoger el usado (lo pidió Chino, Escobedo); 3 · el cortado se calcula de las piezas (una sola cuenta) cuando 1 y 2 lleven
  2 semanas sin diferencias. Visto: el retazo del inventario de piezas está en negativo en varios colores (retazos que no se anotan).
- Hecho en v400: rol de auditor de zona y módulo Querétaro. Falta arrancar Guadalajara, Tlaquepaque y Querétaro.
- Ideas en evaluación para cortadores que no registran retazos ni recortes:
  - candado de merma (más de 12% y más de 0.75 hoja → registrar en 🧩 Sobrantes o foto);
  - conteo diario aleatorio de 3 piezas.
- Cosmético: el aviso «Ya estaba aplicada» queda tapado por «✅ Listo».
- Resuelto (v375): en una **combinación**, los frentes de cajón van del color del frente (antes salían del color de la cajonera).
- Desde v338, `avisoMismoMueble` ignora las instalaciones marcadas «No se instaló» cuyo material ya regresó con el acta.
- El aviso «Ese mueble ya está capturado» (`avisoMismoMueble` / `calleParecida`) y el botón «🗂️ Se capturó dos veces (el material regresa)» (`verifRepetida(id,true)`) se subieron por error con la v331. El 30-nov Dirección decidió **dejarlos**.
