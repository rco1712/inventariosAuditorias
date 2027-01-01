# CHANGELOG — historial de versiones

Cada versión que se sube va aquí, **la más nueva arriba**. Formato: `## vNNN — fecha` y en cada renglón qué cambió y por qué.
Al hacer un cambio: agrega su sección en el mismo PR (y actualiza `CLAUDE.md` si cambia cómo funciona algo).
Las versiones anteriores a este archivo se reconstruyeron del historial de git.

## v401 — ene-2027

- **📋 Lo que descontaste** (`resAbrir`, `resAntesCierre`; Dirección, 1-ene: «que salga una lista… capturaste tantas instalaciones y se descontó este material, ¿es correcto?, con todas las piezas y herrajes… y que le toquen Aceptar»). Al abrir el
  cierre del turno el coordinador ve cuántas instalaciones capturó hoy y el total de herrajes y de piezas por color. «Aceptar, es correcto» lo guarda con su nombre y hora; «Algo no está bien» abre: me falta una, una está mal, una no salió, una está repetida. No detiene
  el cierre y no mueve inventario. Si captura otra después, le sale en «Te toca». Dirección lo ve en el módulo → «Lo que descontó». Comprobado con las 1,061 instalaciones de diciembre: 0 diferencias contra lo que de verdad se descontó.
- **Usuarios en tarjetas** (`renderUsuarios`): en el celular la tabla se salía de la pantalla y no se leían el rol ni el módulo (Dirección, 1-ene, al dar de alta al auditor). Ahora cada usuario dice con palabras qué es y de dónde; «Cambiar» abre el rol, el
  módulo, la contraseña y «Eliminar». Las funciones son las mismas.

## v400 — ene-2027

Los dueños (dic): desde enero hay **6 módulos en dos zonas**. La 1 (Saltillo, Escobedo, Apodaca) la lleva Dirección; la 2 (Guadalajara, Tlaquepaque, Querétaro), un **auditor de zona**. Nada cambia en los números ni en las pantallas de los 3
módulos que ya trabajan (0 diferencias en inventario y piezas contra la v399).

- **Módulo Querétaro** (`MODULOS_TODOS`).
- **Rol «Auditor de zona»** (`auditor_zona`, `esAudZona`): hace lo mismo que Dirección con los módulos de su zona y no ve los demás. Lo limita la nube (`sql/v400-auditor-de-zona.sql`, se pega una vez en Supabase; probado en una base local); la app recorta
  `MODULOS` al entrar. No ve Usuarios, zona peligrosa, multas, maquinaria, gasolina ni valores. Su almacén de herramienta es aparte (`ALM`, `__almacen2`).
- **Su PIN** (`pinOk`, `config/pin_<módulo>`, revuelto): también sirve en el celular de sus coordinadores. Al cambiar el de Dirección, ahora también vale en los celulares de su zona (antes ahí seguía el de fábrica).
- **✈️ Preguntar a Dirección** (`preg_…`): la duda del auditor sale en rojo en el Hoy de Dirección y la respuesta le llega al suyo.
- **Las dos zonas en Hoy** (`_dirZona`): Dirección ve la suya y abajo un resumen de la zona 2; al tocarlo ve lo mismo que el auditor.
- **🚀 Arrancar un módulo** (`arrAbrir`): los 7 pasos con palomitas automáticas. Solo junta pantallas que ya existían.
- **Nombre del coordinador** (`config/coord_<módulo>`): el que sale en sus actas; se pone en el paso 1.
- **Hoja de corte del día del conteo inicial** (`hcCorteTrasConteo`): si ese día se cortó después de contar, ya se puede pasar. Antes Dirección veía «Falta la hoja de corte» y la pantalla no dejaba.
- Los textos «los 5 módulos» ahora dicen los que ve cada quien (`nMods`).

## v399 — 1-ene-2027

Dirección, 30-dic: «quiero que los movimientos dentro de la app sean los adecuados y no cambiar lo que ya tenemos, haz un análisis». Se revisaron los 9,502 movimientos de diciembre: instalaciones, entradas,
préstamos y cierres están bien; lo que se hacía bola es el **material cortado**. La hoja de corte (papel y pantalla) **no cambia**; se descartó una hoja nueva «hoja por hoja» porque se veía revuelta. Probado
repitiendo las 46 hojas de corte reales del 8 al 28 de diciembre contra la v398.

- **Un corte para dos casas** (`dirCasas`, `ptFaltan`): esas hojas siguen apartadas hasta que se instala la puerta de cada casa. Antes, con la primera, lo de la otra se daba por tirado (26 de 193 cortes).
- **Retazo guardado de unas hojas para puertas** que todavía no se instalan: sale de lo apartado y entra al retazo una sola vez (`retPuertas`, `rg`). Antes subía el cortado con un «ajuste» falso y, al
  instalar la puerta, se daba por tirado (Apodaca, Polar del 19 y 24-dic). Vale desde `V399_RET`; lo de antes se pasa ese día (`trans`).
- **Hojas para puertas sin dirección** (desde `V399_DESDE`): siguen apartadas hasta que se instala una puerta de ese color que no tenga su propio corte. Antes se daban por tiradas.
- **Nadie tira una hoja completa** (`ptEnteras`, `mas`): si con las puertas ya instaladas sobra una hoja entera o más de las que se cortaron para esa casa, no sale como merma: sigue apartada y en 🚪 Puertas pregunta «¿Falta otra?».
  En las 46 hojas pasó 4 veces (8.5 hojas en total): en Saltillo una puerta se capturó dos días después («se tiró 3.52») y otra traía 2.7 cm de ancho («se tiró 2.11»). Las mermas de 2.57 y 2.27 que Dirección rechazó el 14-dic eran de esto.
- **Lo que el inventario ya descontó de una puerta no se vuelve a descontar como merma** (`ofx`): en un corte para varias casas se perdía la diferencia entre la receta y la medida de la primera puerta (0.07 a 0.34 de hoja de más). Y si una puerta
  sin corte propio usó el de otra casa, se le resta a ese corte (Apodaca, Durango del 21-dic: 0.17 en vez de 1.71; Cenizo del 19: +0.13 en vez de +0.71).
- **Mermas del corte** (Dirección, 30-dic: «si la merma es de más de media hoja sí me interesa saber qué salió de ahí y qué están tirando, y si están tirando una merma normal»): la de **media hoja o menos** se
  aprueba sola (`MERMA_SOLA`, `hcMermaSola`; en MDF, si salieron todas sus piezas, `hcMdfNormal`). La de más siempre le llega, y su tarjeta dice ahí mismo si es normal, qué salió de las hojas y qué están tirando
  (`mermaCard`, `mermaDet`). «✅ Aprobar las normales» junta las que la app recomienda aprobar (`mermaNormAprobar`). Repitiendo las 46 hojas: 151 → 47 cosas por decidir (42 mermas, 28 de ellas normales, y 5 ajustes). El MDF
  completo ya no pide «¿por qué se tiró?». Las pendientes se recalculan antes de que las decida (`hcMermaAlDia`) y la recomendación avisa si trae hojas de puertas sin dirección o de otros días.
- **La recomendación nombra el pedazo más grande** que pudo quedar (`libreMax`): antes nombraba el de la primera hoja y a veces decía «es un pedazo chico» habiendo media hoja en otra.
- **Fijo o marco sacado de un retazo** (Hoja 2): ya no se descuenta dos veces cuando lo demás se tira.
- **Piezas sin explicar de menos de un cuarto de hoja:** no se preguntan ni le llegan a Dirección (`poco`; en diciembre fueron 47 de 83 y ninguna se cobró).
- **Quitar un color** de una hoja de corte ya guardada ahora sí lo quita (`ids0`).
- **🚪 Puertas**, pestaña nueva del coordinador (Dirección, 29-dic): cortadas que esperan instalarse, las que regresaron completas, las que se instalan otro día y los ♻️ retazos con su medida y de dónde salieron.
  Las ya cortadas abren la captura de siempre con los datos puestos; al capturar, la app reconoce la puerta por su dirección o su medida (`ptAlCapturar`, `apDe`).
  Dirección la consulta desde el módulo.
- **Apartado de puertas** (Dirección, 30-dic: «cuando no se instalan dan por hecho que van a retazo, o las cortan, suben las piezas y no quitan los retazos»; `ptQue`, `ptHaz`): cada puerta tiene «🔧 Instalarla» (a su casa
  o a otra, igual o con piezas nuevas; ya no pasa por la captura) y «Otra cosa» → hacerla piezas · pasarla a retazo · ya no está. No se agenda (Dirección, 31-dic: «se van a confundir con instalarla y agendarla… lo que quiero es que la puedan seleccionar para instalarla»).
- **Hacer piezas en un paso** (`ptPideSalio`, `ptGuardaPiezas`, doc `ptx_…` `acc:'piezas'`): de una puerta del apartado, de una ya cortada o de un retazo. En el mismo guardar se quita la puerta o el retazo, entran las piezas,
  se guarda el pedazo que quedó con su medida y lo tirado es merma (sola si es media hoja o menos). La Hoja 2 enseña lo que ya se anotó ahí y avisa si se intenta poner otra vez. «Lo último que se hizo» lo enseña y deja deshacerlo (`ptDeshacer`).
- **Al capturar una puerta** salen arriba las del apartado y las ya cortadas (`ptEnCaptura`), y si una mide lo mismo pregunta «¿Usas la del apartado o hojas nuevas?»: con la del apartado no se descuentan hojas otra vez.
- **Lo que quedó de un retazo se puede medir** (opcional, `retFilas[].queda`): sigue en la lista de retazos con su medida y lo demás cuenta como tirado. Antes el retazo usado desaparecía de la lista aunque quedara un pedazo.
- **🚚 Mandar las mismas puertas con piezas nuevas** (Dirección, 31-dic: «hay veces que se usan las mismas puertas pero iban con pared falsa… se van a mandar las mismas y se agregan piezas faltantes de hojas nuevas… y que elijan lo que sí se va a
  mandar y a dónde va el material que sobra»; sección «v399 · 🚚», `envLog`, `envReg`, `envPintar`, `envCrear`): una pantalla con lo de estas puertas, lo de hojas nuevas y los herrajes. La app propone la pared falsa y la extensión de fijo con su medida y manda a
  retazos el marco que ya no lleva (con pared falsa son 2 y no 3); todo se cambia con un toque (se manda, piezas, retazos, se dañó, no está). Solo descuenta lo nuevo. Antes se capturaba otra vez completa: descontaba ~2 hojas de más o la puerta de antes se quedaba en el aire.
- **Solo regresaron las puertas** (`actaParte`, destino `casa`): lo que se quedó instalado (marcos, fijo, herrajes) no regresa ni es merma, sigue descontado. Al mandarlas otra vez a esa casa no se descuenta de nuevo; a otra casa, lo que falta sale de hojas nuevas. Antes solo
  se podía decir «No está» y le llegaba a Dirección como merma.
- **🔩 Herrajes dos veces en una casa** (Dirección, 31-dic: «lo que me preocupa son los herrajes que se descuenten doble para una casa»; `herAntes`, `herPreguntar`, `herCalc`, `herAbrir`): si a esa casa ya se le descontaron herrajes otro día, al capturar pregunta «¿Usa los mismos herrajes?» (sí · no, es otro clóset · unos sí). Si dice que es otro clóset, a
  Dirección le sale en Hoy y en Verificar, y con «Son los mismos» regresan solos; si dice que usa los mismos, Verificar lo enseña. Dirección: «las puertas casi siempre van con un modelo, y hay veces que se capturan hasta 3 iguales en el mismo domicilio»: si van con su modelo es otro clóset y no pregunta, ni con varias iguales el mismo día. Lo sospechoso son puertas solas en una casa que ya tenía las suyas. Con las 946 capturas
  de diciembre habría salido 1, que ya contó una auditoría posterior.
- **🔒 Candado de herrajes por casa** (Dirección, 1-ene: «¿no hay un candado para eso?… que se quede un historial y diga: en esta casa ya dejaste los herrajes, ya no se van a descontar»). Si el coordinador contestaba mal, sí se
  descontaban otra vez por tres lados: «Cambiar → Se mandan otra vez» al instalar desde el apartado (y decía «no se descuentan»), «No, lleva los suyos» al capturar, y al cambiar el modelo de una que usó los de la casa. Ahora lo que el acta dijo
  que se quedó en la casa (`herDejo`, 180 días) no se pregunta: sale «🔒 Aquí ya dejaste los herrajes» y no se descuenta. Si dice «Mandé herrajes nuevos» o «Es otro clóset», se guarda como pedido (`herrPide`) y **solo Dirección** lo descuenta
  (`herPDir`, `herSuelta`). Historial en 🚪 Apartado (`herHistHtml`) y en la 📄 Ficha. El cambio de modelo respeta los de la casa (`herCambio`). Con los datos del
  30-dic no cambia ningún número de los 3 módulos. **Solo si escogió «Se quedaron en la casa»** (Dirección, 1-ene: «si no se selecciona esa opción todo sigue igual»): se quitó la pregunta «¿Usa los mismos herrajes?» al capturar; lo raro le sale solo a Dirección. **Solo puertas** («con los clósets no hemos tenido problemas»): un clóset se queda como estaba, sin pregunta ni candado; lo que no aparece va a Dirección con su motivo.
- **Puertas nuevas porque no eran las medidas** (Dirección, 31-dic: «van a mandar otras puertas nuevas porque no eran las medidas o si solo van a mandar los marcos»; `envReparteMed`, `envPideVano`, `ptPrevia`, `ptCasaDe`): se pone la medida correcta y la app corta solo lo que falta; las que no quedaron siguen en el apartado, y los
  marcos que sirven se usan. Si las capturan en la pantalla normal, reconoce la casa y pregunta «¿Es para cambiar la que regresó?»: antes se descontaban otra vez los marcos y los herrajes que ya estaban allá (una casa de Escobedo: 0.21 de hoja, riel, sistema, bastidor y 2 jaladeras de más).
- **Mandar solo los marcos:** «No van todas las piezas»; si no va ninguna puerta pregunta por los herrajes, y al mandar después las puertas nuevas sabe que los marcos ya están allá. Probado: 8 caminos de los dos casos dan el mismo resultado.
- **Herrajes que ya están en la casa** (Dirección, 31-dic: «eso ya salió y ya está en la casa, solo mandaría las puertas y piezas faltantes»; `envHerrPreg`, `envHerrHtml`, `envHSale`): al mandar las mismas puertas pregunta por ellos y se descuentan una sola vez: en la casa, van otra vez o se
  quedan en el inventario. Si el acta los había sumado y en realidad estaban allá, se quitan al mandarlas. A otra casa sí se descuentan. Probado por 8 caminos con una casa de Escobedo.
- **«↩️ Regreso» de una puerta:** si lo anota Dirección, pregunta quién dice qué pasa con ella («El coordinador» = le sale en Te toca); si lo anota el coordinador, le salen las mismas cuatro opciones (`ptRegresoPuerta`, `PT_NOINST`).
- **Una puerta del apartado que tampoco se instaló la segunda vez** ya no sale dos veces en la lista, y si le cambian el modelo no regresa sola al apartado (`ap`, `ptHereda`).
- **Acta de regreso** (`ptNoInstHtml`, `actaPintar`): en Te toca, cuatro botones: «Todo completo al apartado», «Solo se ajustan y salen hoy» (no mueve nada; si es otro día, va al apartado y ese día la escogen), «Van con algo nuevo» y «Solo regresó una parte», donde cada
  cosa dice a dónde va y se cambia con un toque (apartado, piezas, retazo, se dañó, no está), aunque sean solo algunas. Los herrajes regresan solos; «Falta alguno» abre la lista. El clóset, igual. Antes la puerta y el retazo eran la misma opción.
- **Auditoría:** cada puerta que regresó tiene su renglón («¿Está?») y no se mide; antes, la que nadie medía se borraba (8 casas en diciembre). Lo cortado para puertas va por corte y los retazos anotados se tocan.
  Las correderas ya no salen con «+4 hembras» por contar dos veces las de las cajoneras armadas.
- **Salió de un módulo y no llegó igual** (`salModCalc`): aviso en Hoy cuando un módulo anota una cantidad y el otro anota otra (Apodaca 400 juegos de bridas, Escobedo 200). Solo avisa.
- **La dirección se puede tocar** en la hoja de corte y al capturar (`dirHoyCargar`): salen las del reporte de salida; sin reporte (Escobedo no lo manda desde el 19-nov), las que ya se
  anotaron ese día o al cortar sus puertas. Escribirla sigue igual.
- **Hojas para puertas sin dirección:** al guardar la hoja de corte se pregunta una vez para qué casa son (`hcDirRevisar`; 10 de 185 cortes en diciembre, 36 hojas). «Todavía no sé» guarda igual: se quedan apartadas y en 🚪 Puertas se les
  pone la casa después. No detiene a nadie.
- **🔁 ¿Es la misma?** (Dirección, 30-dic: «guarda todos estos problemas que tenemos con los coordinadores y busca cómo arreglarlo, es mucho revolvedero»): lo que no se instaló ya está descontado, y si se volvía a
  capturar antes de regresarlo quedaba descontado dos veces (Saltillo, dos casas: 2.43 hojas de Blanco, 2.06 de Roble Santana y sus herrajes). Al capturar, la app reconoce la casa aunque esté escrita
  distinta y pregunta (`misPreguntar`); si ya la capturaron, sale en Te toca (`misCoordHtml`), y si de todos modos quedó doble, en Hoy de Dirección (`misCalc`, «Capturadas dos veces»). «Es la misma» anula la de
  antes completa y se queda la nueva (`misCerrarEn`). Con las 1,022 capturas de diciembre habría preguntado 14 veces, y las 14 eran la misma. Los avisos de «Aceptar / Cancelar» que salían por instalaciones de otras
  casas se quitaron, y dos muebles iguales en la misma casa ya no se preguntan dos veces (`instAvisos`).
- **¿Es otro igual?** (`avisoPospuesta`): varios modelos iguales en una casa es lo normal (en diciembre, 96 veces; 94 sí eran otro). El aviso «⚠️ YA CAPTURASTE ESTO» de Aceptar / Cancelar ahora es una pregunta corta: «Sí, es otro. Con este van 3» o «No, es el mismo».
- **🎨 Revisa el color** (`colorPregunta`): si para esa casa se cortó otro color, se pregunta antes de guardar la puerta o la garantía (Apodaca, una casa: se cortó Polar y se capturó Blanco). De 252 capturas
  de diciembre habría preguntado 2.
- **🔢 Bridas, ¿juegos o sueltas?** (`juegosPregunta`): Apodaca mandó 400 bridas (200 juegos) y anotó 400 juegos.
- **El MDF ya no pide «Hojas para PUERTAS»** en la hoja de corte: no hay puertas de MDF y ahí se anotaron los 12 fondos de cajón Max de una hoja (Apodaca, MDF 5 mm del 30-dic; salía en la auditoría como «puerta para sin calle»).
- **«Se va a quitar material cortado» compara con las piezas** (Dirección, 30-dic: «a veces no están los retazos porque ya los transformaron en piezas pero no registraron el movimiento»): antes de aplicar, la auditoría junta lo que quita de cortado con las piezas que contaste de más de ese color y solo pregunta por lo que de verdad cambia (Apodaca, 30-dic: de 6 colores quedan 2).
- **El ajuste de herrajes de un cierre ya no se mete si una auditoría posterior los contó** (`herrAudDespues`): en Apodaca, el 30-dic, se metió con la auditoría guardada y al aplicarla se sumaron dos veces (213 juegos de bridas y 16 tubos).
- **Aviso falso al abrir Hoy:** «Cambio de modelo sin terminar» de una captura de antes del conteo inicial (Cumbres de colina 225, 6-nov) salía al abrir y se quitaba al volver a entrar. Ahora Hoy espera la fecha del conteo inicial.
- **Hojas de más** (Dirección, 30-dic: «en los 3 módulos han salido hojas de más y no sé por qué»; sección «v399 · Hojas de más»). Regla: **las hojas completas son las que contaron en el montón; el papel nunca las baja.** Se arregló
  en dos lugares: «✂️ Corregir corte» subía el corte con el número del papel y bajaba un montón ya contado (Saltillo, Blanco del 21 y del 28-dic: 2 y 2), y la hoja de corte agregaba un corte que el cierre no tenía sin pedir contar
  (Apodaca, MDF 3 mm del 30-dic: 1). Ahora los dos preguntan cuántas quedaron (`hcColContar`, `montonContado`). Si un conteo da más hojas de las que dice la app, sale en Hoy «Hojas de más» con el día, la causa posible y una
  recomendación calculada con lo que se anotó que salió (`hmCausa`, `hmLibre`): corregir el corte (las regresa a completas y las quita del cortado), sumarlas, pedir que cuenten otra vez o quitar el aviso. Antes solo se podía
  sumar, y el cortado se quedaba inflado (Escobedo, Polar: contaron 26 y había 28; en la auditoría faltaron 2.3 de cortado).
- **🕐 Se confirma mañana** (Dirección, 30-dic; `confM`, `verifMananaPon`): en Verificar, por instalación o todas las del día. No mueve material, al módulo no le sale pendiente y regresa sola a la lista al siguiente día de trabajo
  (viernes → lunes; se salta vacaciones). En la auditoría no detiene y sale en su grupo: ese material NO debe estar en el taller.
- **Garantías: ¿ya regresó?** (Dirección, 31-dic: «sí, agrega lo de garantías»; `garPreguntar`): al terminar el cierre, ya guardado, pregunta una por una (máximo 3): Sí · Todavía no · No va a regresar. No detiene. Si ya regresó, «Todo sirve», «Nada sirve»
  o cuántas sirven. Antes se anotaban hasta que ella lo pedía, antes de la auditoría (8 de 20 garantías de diciembre siguen sin contestar). «Todavía no» queda anotado y ella lo ve en «📦 Por regresar».
- **Una garantía que salió antes de la auditoría y regresó después no sumaba nada** (`garAntesAud` la daba por contada): ahora pregunta cuándo regresó (`garCuandoReg`). Y lo que regresa suma lo que miden las piezas, no la receta: el cortado quedaba 0.03 de hoja de más por puerta.
- **Apartado de retazos** (Dirección, 31-dic: «que tengan un apartado de retazos y que igual se borren cuando los anoten en la hoja de corte»): la pestaña se llama 🚪 Apartado y tiene 🚪 Puertas y ♻️ Retazos. Al anotar un retazo en la Hoja 2 se borra solo; si
  escribieron otra medida, pregunta cuál de la lista fue (`hcRetCual`), y uno ya usado en esa hoja no sale otra vez para tocarlo (`hcRetLibres`). «➕ Agregar un retazo» (`retAgregar`): si la app ya contaba ese material solo entra a la lista (`acc:'retazoLista'`); si no,
  suma lo que falte cuando Dirección lo aprueba (`retEnc`). «Ya no está» pregunta qué pasó: le sacaron piezas, se tiró (media hoja o menos se aprueba sola) o no aparece.
- **Los viernes, revisar los retazos** (`retRevToca`, doc `retrev_<mod>_<día>`): tarjeta en Te toca, una vez por semana, sin detener nada. En 11 de 12 auditorías de diciembre sobraron frentes (680) mientras faltaba cortado: salían de retazos que nadie anotó.
- **Verificar ya no tiene «Se instala otro día»** en módulos del sistema nuevo: «No se instaló» y la puerta va al apartado. Las que ya estaban agendadas siguen igual.
- **✕ Borrar mensajes** a los módulos (`avisoBorrar`): si no lo han leído, pregunta antes. «Borrar los leídos» los quita juntos.
- **La app no preguntaba por piezas que sí faltaban** (`pzSxD`): las capturas «No se instaló» y repetidas se quitaban de la cuenta aunque su material ya hubiera regresado con el acta o ya lo hubiera contado una
  auditoría, y esas piezas se sumaban dos veces. En Escobedo la cuenta traía 94 piezas de cajón de más y no preguntó ni una vez en todo diciembre; hoy no vio que faltaban 25. Ahora, el día de la auditoría, da lo mismo
  que se contó en los 3 módulos. No mueve el inventario oficial.
- **«¿Los cajones son Max o normales?»** (`hcMaxRevisar`): al guardar la hoja de corte, solo si faltan piezas del otro cajón en ese color. Origen: Escobedo, 30-dic, 49 chicas y 35 grandes de cajón Max en Blanco que eran
  del normal. En diciembre habría preguntado esa sola vez.
- **Letras que no se veían en celulares con modo oscuro.** En «🧩 Antes de guardar» (piezas que se instalaron y no están en la hoja de corte) la calle salía en blanco sobre blanco. Se corrigió ahí y en otras 5 cajas claras (Alexis, Saltillo, 30-dic).
- **Guías para imprimir** (coordinador, auditor y Dirección) y, al hacerlas, textos que ya no eran ciertos: «📄 Auditorías pasadas y su PDF» abría la lista vieja (de antes del conteo inicial) y ahora abre
  Actas firmadas › 🔍 Auditoría; ya no se ofrece «Arrancar el sistema de piezas» desde una auditoría vieja en un módulo que ya tiene conteo inicial; y se corrigieron «¿Cómo se hace la auditoría?», el aviso al
  guardarla, «Me salen piezas sin explicar», «Piezas encontradas» y el candado del cierre (mandaban a Sobrantes, que ya no se usa).
- **Aviso «Dirección marcó como NO instalado…»** al capturar (`verifAvisoRecaptura`): salía con cualquier pendiente del módulo y mandaba a un botón que ya no existe. Ahora solo si es una igual (en puertas, de la misma medida) y con dos botones: «No, es otra» / «Sí, es esa».
- **🎨 Cambió de color** (Dirección, 31-dic: «se regresan unas puertas que ya no se van a instalar porque el cliente cambió de color, pero es la misma calle»). Antes la app solo dejaba decir «es la misma» (la de antes ya no salía
  en el apartado) o «es otra aparte» (quedaban las dos descontadas), «Puertas nuevas» las anotaba del color viejo y «Revisa el color» recomendaba regresar al de antes. Ahora: pregunta al capturar (`colPreguntar`), en Te toca
  (`colCoordHtml`), en «Capturadas dos veces» (`misDirColor`) y «Puertas nuevas» pide medida **y color** (`envPideVano`, `colEnv`). La de antes va completa al apartado con su acta, los herrajes quedan una sola vez y la nueva se descuenta de su color.
- **Herrajes compartidos**: si la nueva contestó «usa los que ya están allá» y luego regresa o se quita la de antes, esos herrajes ya no se suman (siguen en la casa) o se le pasan a la nueva. Antes esa casa se quedaba sin herrajes descontados.

## v398 — 29-dic-2026

Dirección, 29-dic: «no quiero esos errores que no son de nada». Dos avisos salían sin que hubiera nada que resolver. No cambia ningún inventario ya guardado.

- **Retazo de las puertas contado dos veces.** Al guardar la hoja de corte por segunda vez, lo que la app contestó sola en `puertasSobra` perdía la marca `auto`: la merma salía baja (Escobedo, Polar del
  28-dic: 0.39 en vez de 1.53), en Hoy salía «Material cortado sin explicar» y en la lista de retazos aparecía uno que no existe (139×244). Ahora la marca se conserva y se vuelve a calcular si
  corrigen el retazo; solo se respeta lo contestado a mano (`man`). `hcPsAuto` reconoce las hojas que ya la perdieron.
- **Lo que ya quedó así no se mueve solo:** «Material cortado sin explicar» lo resta como causa conocida (`dob` en `pzcConocido`) y la siguiente auditoría acomoda el cortado.
- **«Falta calcular lo que se tiró al cortar»** solo sale si de verdad falta: primero se hace la cuenta (`hcDesperdicioSync0` con `seco`) y si da cero no avisa (Apodaca, Cenizo del 28-dic). El texto
  de esa tarjeta quedó en dos renglones.

## v397 — 29-dic-2026

Dirección, 28-dic, con el aviso «Piezas que no cuadran con el cortado»: «¿por qué pasa, cómo se arregla y por qué sucede?» y «necesito hacer todo más sencillo y que tenga una
explicación del posible faltante». El aviso nació en la v341 para ver si las piezas y el cortado dicen lo mismo; solo daba un número por color y, con el respaldo del 28-dic, los 3 de
Escobedo eran falsa alarma (capturas de antes del cierre) y el de Apodaca, retazo de puertas sin instalar. No cambia ningún cálculo del inventario: solo cuándo avisa y qué explica.

- **Ya no se cuentan las 3 piezas en la mañana** (v394, `HDC_ON = false`). Dirección, 29-dic: «eso no me gusta, los está trabando, quita ese paso»: Alexis no pudo capturar hasta contarlas. Se
  puso porque la hoja del día se firmaba en segundos y no se veían los faltantes; eso sigue pendiente de resolver sin bloquear. «Piezas que debo tener» se abre a cualquier hora. A los
  coordinadores les sale un aviso corto.
- **iPhone:** las pantallas encimadas ya no quedan debajo de la hora (no se alcanzaba la ✕).
- **Material cortado sin explicar** (`pzcRevisar`, antes «Piezas que no cuadran con el cortado»): se compara hasta el último día cerrado (cierre y hoja de corte completa) y sale solo si hoy
  sigue sin cuadrar para el mismo lado. Así ya no sale en la tarde por instalaciones cuyo corte se anota en el cierre. Se resta lo que ya se sabe (`pzcConocido`): piezas que el coordinador
  explicó, retazo de puertas sin instalar y mermas del corte por aprobar. No sale si hay una auditoría por aplicar ni si ese color ya está en «Por decidir».
- **Puertas cortadas sin instalar** (`pzcPuertas`): hojas cortadas para una puerta hace 4 días o más sin que nadie capture que se instaló (en diciembre, 130 de 134 se capturaron en 3 días).
  Es la señal más clara de un posible faltante. Se mira al último día cerrado: en la tarde, una puerta capturada antes de su corte «usaba» lo apartado para otra casa.
- **Al tocar el aviso** (`pzcAbrir`): qué pasó, desde qué día, qué se cortó y anotó ese día, qué puede faltar y botones «Preguntar a …» (el mensaje ya va escrito), «Ver la hoja de corte de
  ese día» y «Ya lo revisé» (`config/revisadoDir`, se guarda 90 días).
- **Posible causa de cada faltante** (`faltPistas`) en Diferencias por decidir, en el 📒 Registro y en su PDF: corte que se subió, pieza parecida o de otro color que sobra, material que regresó, tira
  usada en un marco. Es una pista, no mueve nada; si no hay ninguna clara, no dice nada.
- **Cada aviso de Hoy dice en una frase qué es** (`DIR_EXP`). Se cambiaron palabras difíciles: «cuadre del cortado», «movimientos del cortado sin piezas», «quedó viejo».
- ✂️ Inventario de piezas: arriba, solo qué es y desde cuándo cuenta; lo demás, en ⚙️.

## v396 — 28-dic-2026

Textos y colores que quedaron viejos con la v394 y la v395 (Dirección, 28-dic: «corrige lo que tengas que corregir y súbelo»). No cambia ningún cálculo.

- ✂️ Inventario de piezas (Dirección): ya no dice «el coordinador no ve esto» (desde la v395 ve cuántas debe tener). La pestaña «✍️ Hoja del día» se llama «✂️ Hoja de corte», que es lo
  que abre. «Último conteo · sin conteos» dice «Conteo rápido · opcional, sin usar».
- Al guardar la auditoría, el aviso ya no habla de deuda del coordinador.
- Modo oscuro: se leen los botones «PDF de todos», «Bajar todas en PDF» y los de la pantalla del montón contra el papel.

## v395 — 28-dic-2026

Dirección, 28-dic: «ya no quiero que me quede ese faltante, me suma más cosas que hacer y no es muy necesario… que sí se queden los faltantes de auditoría pero solo como registro».

- **📒 Registro de faltantes** (`renderFaltReg`, `faltRegCalc`) en lugar de «💸 Faltantes (deuda)»: una línea por auditoría aplicada con lo que faltó (piezas, hojas y herrajes), su
  detalle por color y su PDF. Solo consulta. Sale de las auditorías mismas, cobradas o no: antes solo se guardaba lo cobrado y las 9 auditorías de diciembre, aplicadas
  SIN COBRAR, no estaban. Lo de antes del sistema nuevo sale de `deudasAuditoria`.
- **Ya no hay pendiente «Faltantes de auditoría sin saldar»** en Hoy, el módulo, 📋 Auditoría ni el Resumen semanal. Se quitan «Saldar» y «📥 Apareció: sumar» (sumar uno viejo
  duplicaba lo que ya contó una auditoría posterior).
- «💰 Deuda» ahora dice «💰 Cobrar» y solo es una marca en el registro. El inventario no cambia.
- El registro se baja en PDF, de un módulo o de todos (`faltRegPDF`): resumen por fecha y el detalle de cada auditoría.
- **🧩 Piezas que debo tener** (`mpAbrir`, pedido por Dirección: «que los coordinadores puedan checar sus piezas que deben de tener cuando ocupen»): en 📦 Inventario y ☰ Más del
  coordinador, por color y en PDF con columna para anotar lo contado. Es el mismo número de la Hoja del día. Antes el inventario de piezas era solo de Dirección. En la mañana se abre
  después de contar las 3 piezas del día: si viera el número antes, el conteo no serviría.
- El aviso corto de novedades solo enseña lo que esa persona no ha visto (`NOV`).

## v394 — 28-dic-2026

Dirección, 28-dic: «cheques el respaldo de Saltillo cuando se hizo auditoría y saber qué pudo ocasionar los faltantes, si hay algo que mejorar». Se revisó la auditoría del
lun 21-dic (73 piezas faltantes, 55 de más): la hoja del día se firmó en 43 segundos sin contar y la hoja de corte traía piezas de 2 hojas que no se cortaron.

- **Hoja del día: primero se cuentan 3 piezas sin ver el número** (`hdC*`). La app escoge la que más material movió (sin repetir la de ayer) y 2 que se van
  turnando; las de más de 150 iguales, una vez por semana. Eran 5; Dirección, 28-dic: «prefiero que sean 3 piezas diarias». Lo que no cuadra se cuenta otra vez (sin decir si falta o sobra) y, si sigue igual, lleva su porqué y sale en «Diferencias por decidir» ese día. No mueve inventario.
  Sustituye a las 3 al azar de la v298, que se quitaron porque iban a verificar todo. Dirección ve cuántas cuadraron y cuánto se tardó.
- **Hoja de corte: el montón contra el papel** (`hcPap*`). Si el papel trae otro número de hojas que el cierre, el coordinador cuenta otra vez el montón de ese color: si el cierre
  está bien, quita las piezas de más; si estaba mal contado, se corrige su corte (pasa de completas a cortado, el total no cambia); si no da ni uno ni otro, se guarda y le sale a
  Dirección ese mismo día (antes el «⛔ No cabe» no lo dejaba guardar y se pedía subir el corte). Solo si es el último corte de ese color.
  «Corregir corte» de Dirección avisa que solo se sube si en el montón faltan esas hojas.
- **Puertas: ¿los marcos salieron de tiras ya cortadas?** (`tirasPuerta`, `tirasMarco`). Pregunta de un toque, «No» de inicio, solo si hay tiras de ese color; baja la tira del
  inventario de piezas y no cambia el descuento de hojas. No se hizo automático: probado con las auditorías de diciembre, el error subía de 58 a 321 tiras.
- Aviso corto al coordinador la primera vez (`nov394`).

## v392 — 28-dic-2026

Dirección, 26 y 27-dic: «no han subido hoja de corte porque estamos en vacaciones»; «tenemos vacaciones el 1 de enero y regresamos el 4».

- **🎄 Vacaciones** (☰ Más → Vacaciones): primer día sin trabajar, día que regresan y qué módulos. Esos días no se pide ni se avisa hoja del día, reportes, cierre ni hoja
  de corte, y no cuentan como días sin cierre. No mueve inventario ni cambia lo pendiente.
- En **Hoy** sale «De vacaciones · regresan el…» y, abajo, «Al regresar» con lo que quedó pendiente de antes. Si un coordinador captura algo esos días, sale
  «Se movió material en vacaciones».
- El **coordinador** ve «Estamos de vacaciones», lo que sigue al regresar y sus 4 botones por si se movió material (no necesita firmar la hoja del día para capturar).
- **Corrige una falla de la v391:** al abrir la app, Hoy se armaba antes de que terminara de bajar lo nuevo y ya no se volvía a armar hasta 5 o 10 minutos después
  (una captura que ya estaba en la nube no salía; en un celular recién instalado decía «Hojas de corte al día» sin serlo). Ahora, si bajó algo después, la lista se arma
  otra vez sola (`dirOtraVez`, `datosBajados` en `db.js`) y lo pesado espera a la primera sincronización (`sync1Espera`). No mueve ningún número.

## v391 — 26-dic-2026

Dirección, 26-dic: «quiero que la app sea más rápida, tarda demasiado en cargar y sincronizar». Se midió con el respaldo real (21,766 movimientos), la base de datos
real de la app y un celular lento simulado (procesador 4 veces más lento). La nube solo mandaba 1 KB al abrir y dibujar la pantalla era menos del 2 %: el tiempo se
iba en copiar y releer documentos en el celular. **No cambia ningún número ni ninguna regla.**

- **`db.js`: copia directa de cada documento** (`copiaDe`, `clonar`) en vez de `structuredClone`. Cada consulta sigue recibiendo su propia copia.
- **`db.js`: un cambio se pone en la memoria** (`aplicar`, `poner`) en vez de releer toda la tabla del disco. Otra pestaña del mismo celular avisa por `BroadcastChannel`.
- **`db.js`: lo que baja de la nube se guarda por grupos de 250** (`guardarBajados`), con las mismas reglas de siempre (no pisa lo pendiente ni lo más nuevo).
- **`db.js`: los avisos de la nube se juntan** (`avisoNube`) y lo que se captura a media sincronización sube al terminar; antes esperaba hasta 30 segundos.
- **`sw.js`: la app abre con la copia guardada al instante** y revisa internet por detrás; antes cada archivo podía esperar hasta 3 segundos. La versión nueva se instala sola.
- **`app.js`:** Hoy usa una sola copia de los movimientos (`cargarPendDir`); el Inicio se dibuja una vez y no hasta 12 seguidas (`renderHomeLuego`); los movimientos van
  separados por artículo (`movsDe`); el coordinador lee solo las instalaciones de su módulo; ya no se esperan 3 s fijos en `dirHcCargar`.
- Medido (celular lento): abrir Hoy completo 25 s → 6 s; Inicio del coordinador completo 24 s → 3 s; primera descarga 127 s → 24 s; otro celular captura: 14 s ocupado → 1 s.

## v390 — 26-dic-2026

- **«Piezas que no cuadran» ya no da un aviso falso por un cambio de modelo sin verificar** (Saltillo, 23-dic: Castaños 214, Blanco salía -2.86). El inventario de
  piezas contaba dos veces: la captura de antes y la corregida. Ahora cuenta una, igual que el inventario de hojas (la de antes hasta que Dirección la
  verifica). La hoja del día, las piezas sin explicar y la merma del corte cuentan la corregida, que es la que de verdad salió. Hojas y herrajes no cambian.
- **«Beige (Chardonnay)»** (23-dic: llegaron 20 Chardonnay y se capturaron como Roble): así se ve la melamina Beige donde se escoge o se cuenta (Llegó material,
  instalaciones, garantías, cierre, hoja de corte, inventario, historial, Aprobaciones). Al buscar «chardonnay» también sale. Solo es el nombre que se ve:
  lo guardado sigue siendo «Melamina Beige».

## v389 — 22-dic-2026

- **Botones nuevos para Dirección** (escogió la 1 y la 5 de las 5 propuestas, 22-dic): con relieve y dibujo, y el color dice qué hace: verde sí ·
  rojo no · naranja corregir · azul abrir · gris dejarlo como está. Semáforo, pendientes, los 4 pasos, Verificar, Por decidir y los demás botones.
- **🏠 Hoy en una sola lista** («¿se puede hacer algo con los anuncios repetidos?»): cada pendiente sale una vez, con los módulos que lo tienen. Antes salía por
  módulo, otra vez en «Por decidir» y otra en «¿Todo fluye?» (22-dic: 9 pendientes en 33 renglones). Tres grupos: Por decidir · No va fluyendo · Sin prisa
  (cerrado). «Avisar» pregunta a qué coordinador. Abajo, Hacer un movimiento y ¿Cómo hago…? (Verificar y Aprobar solo si no están en la lista). Lo que sí está bien, en «Revisión completa».
- **El clóset de Hoy** («me gusta eso del clóset, ¿puede mejorar?»): arriba, un clóset con una parte por módulo; cada pendiente es un cajón abierto del color de su
  importancia (lo más urgente, más abierto). Al resolverlo, el cajón se cierra a la vista. **Al tocar un módulo, abajo sale solo lo suyo**, con «Entrar a …» y «Ver todos»
  (antes entraba directo). Cada pendiente de la lista es un cajón grande con su número y su botón blanco. Sin nada: «Todo está en su lugar».
- **🔍 Verificar:** sale la lista completa, como siempre («quiero que me salga toda la lista como está ahorita»); cada botón dice qué va a pasar y
  arriba sale cuánto llevas del día («Llevas 12 de 14»).
- **Puertas cortadas que quitó la auditoría:** los botones son «Sí estaba» y «Ya no estaba», cada uno con lo que mueve («baja 1.41»).
- Solo cambia cómo se ve: ninguna regla ni número cambia. A los coordinadores no les cambia nada.

## v388 — 22-dic-2026

- **Colores llenos por importancia** (Dirección, 22-dic: «se ve muy apagado»): semáforo, «¿Por qué no está en verde?» y «🔎 Antes de aplicar» con
  🔴 decides tú · 🟠 no fluye · 🟡 sin prisa (celular sin actualizar, faltantes sin saldar, piezas sin explicar de antes). Lo urgente sale primero.
- **Aviso falso de «el cuadre de la auditoría quedó viejo».** Escobedo, esmeralda 124: un cambio de modelo hecho después de contar quitó la captura vieja y
  puso la nueva; el cortado quedó igual, pero la app pedía corregir 3.02 hojas de Blanco y eso las descontaba otra vez. Ahora solo sale si corregir acerca
  el cortado a las piezas (también al aplicar una auditoría).
- **«✅ Estaba en el taller» ya no se pierde.** Apodaca, Terni 206: la app la volvía a tirar porque se instaló «Brimaria 206» (mismo número, otra calle).
  Solo aplica a las puertas que Dirección regresó con ese botón; ningún otro número cambia.

## v387 — 22-dic-2026

Dirección, 22-dic: «Quisiera poder resolver cosas yo para poder tomar decisiones».

- **🔎 Antes de aplicar la auditoría.** En «💰 Diferencias por decidir» la app enseña solo lo raro y pregunta: hojas completas que no cuadran, números
  muy distintos (otra unidad), lo que más falta y lo que más sobra, cortado que se va a quitar o sumar, herrajes que sobran y ya se habían dado de baja
  por rotos, y herrajes de un cierre anterior sin decidir (se moverían dos veces). Cada renglón se corrige ahí mismo. Los botones de aplicar salen
  cuando se contesta todo. Contestar no mueve inventario.
- **📐 Medir** un retazo o una puerta cortada que se pasó, con la auditoría ya guardada y sin aplicar: entra a los retazos, a las piezas y al cuadre.
- **El semáforo dice por qué.** En lugar de «algo no fluye» / «te toca decidir», cada módulo dice qué le falta («18 por verificar», «6 cosas») y abajo,
  «¿Por qué no está en verde?», cada razón con su › para resolverla. En las instalaciones por verificar avisa cuántas no salieron según la hoja del día.

## v386 — 22-dic-2026

- **Taquetes en bolsitas de 100.** Dirección, 22-dic: «si meten 10, son 10 bolsitas de 100». La unidad dice «bolsitas de 100» y la app ya no
  sugiere dividir entre 100: lo que se escribe es lo que se guarda. Desde 100 solo confirma «¿Son 113 BOLSITAS?»; en el cierre no pregunta si es
  lo que hay o menos. Origen: Saltillo, 10 y 15-dic, 123 y 119 bolsitas quedaron en 1.22 y 1.19 por aceptar la conversión de la v251.

## v385 — 21-dic-2026

- **Puertas: el alto otra vez hasta 3.20 m.** Dirección, 21-dic: con la puerta de 2.00 × 3.65 m se vio que el fijo de 202 × 138 no sale; «estaba bien el candado que tenía antes». Se deshace la v384 (`PUERTA_MED.alMax` 320).

## v384 — 21-dic-2026

- **Puertas de hasta 4 m de alto.** Saltillo, 21-dic: una puerta de 2.00 × 3.65 m no se dejaba capturar (el tope de v376 era 320 cm). Ahora el alto va de 100 a 400 cm (`PUERTA_MED`). La medida en metros (2.7 en vez de 270) se sigue frenando.

## v383 — 21-dic-2026

- **La auditoría aplicada es el nuevo punto de partida.** Dirección, 19-dic: «cuando yo aplico una auditoría debería empezar todo de ahí… aplicar
  la auditoría es un nuevo punto de partida en inventario e inventario de piezas». Los números ya salían de la auditoría (sus diferencias son
  movimientos); lo que no: avisos y pantallas seguían contando desde el conteo inicial. Ahora la última auditoría aplicada (todas sus diferencias
  decididas, `audAplicada`/`audPartida`) es el punto de partida y lo de ese día o antes (`audAbsorbe`) ya no sale:
  - ¿Todo fluye?: «movimientos del cortado sin piezas» (Escobedo 26-nov y 1-dic, Apodaca 27 y 29-nov) y «falta la hoja de corte».
  - «Antes de contar» y el candado de la hoja de corte del coordinador (`hcFaltantes`) tampoco cuentan días que ya contó la auditoría.
  - Inventario de piezas: «Empieza en la auditoría del …»; «📋 Debe haber» dice «Contaste X» (lo que movió esa auditoría, aunque se aplicara otro
    día, va dentro de lo contado: fuente `audAj`) y el día por día empieza ahí; «Cómo va», avisos, «sin capturar» y desperdicio, desde la auditoría
    (`R.partida`, `R.absorbido`, `R.des0`, `R.sinCap0`). Una pieza en 0 que no se movió después ya no sale.
  - Muebles armados: los contados en la auditoría (antes seguían los del conteo inicial) y nunca más piezas en armados que las que debe haber:
    se quitaron 34 avisos falsos «faltan N sueltas». Solo avisa cuando el total queda en negativo.
  - No cambia ningún número del inventario ni de piezas (revisado con el respaldo del 18-dic: total, retazo, apartado, desperdicio y piezas
    contra cortado iguales en los 3 módulos).
- **Por decidir: 🚪 lo que la última auditoría aplicada dejó sin terminar** (`audPendCalc`, `dirCorrPuerta`). Lo cortado para puertas que la auditoría
  quitó sin medirlo (`pendAj`) — Apodaca 18-dic: Terni 206 (Gris 1.97) y Valencia 203 (Cenizo 1.08); Saltillo 14-dic: Retorno de los osos #310
  (Choco 2.62) — y el cuadre del cortado que quedó en «Recontar» (no se movía nada y la app no daba cómo terminarlo). «✅ Estaba en el taller (no la
  medí)»: lo apartado regresa (como retazo si la puerta ya se instaló) y el cortado se mueve solo lo demás del cuadre (o sube lo que se descontó de la
  puerta si el cuadre ya se aplicó). «📏 La medí como retazo, o ya no estaba»: se aplica el cuadre como estaba. Un «Recontar» sin puertas: «Aplicar
  el cuadre» o «Dejarlo así». Solo la última auditoría aplicada del módulo, 14 días. Recomienda preguntarle al coordinador. Con PIN.
- **La auditoría ya no borra retazos ni puertas sin medirlos.** «✅ Lo demás de este grupo sí está» ya no dice «No hay retazos» de un color con
  retazos anotados (antes los borraba y bajaba el cortado: Escobedo y Saltillo nunca midieron un retazo en sus 5 auditorías; 13.7 y 5.9 hojas) ni
  contesta las puertas. Lo cortado para puertas que no se han instalado tiene su renglón 🚪 por color, con la calle (`ap_<color>`, «✅ Sí está» /
  «❌ No está»): si está, se queda apartado y cuenta en el cuadre; solo «No está» lo quita (`pendAj`). Antes de guardar, un aviso con lo que se va a
  borrar sin medir. El PDF de la auditoría enseña ese renglón. «Recontar» de un cuadre dice que te sale en «Por decidir».

## v382 — 18-dic-2026

- **Vehículos: kilometraje y qué se le hizo en cada mantenimiento, y los vehículos van en el respaldo.** Dirección, 18-dic (se lo pidieron: «reporte
  de mantenimiento de vehículos: placa, km, fecha y qué se le realizó»). «✅ Ya se hizo» pide fecha, kilometraje (obligatorio, no menor al último) y
  qué se le hizo (Cambio de aceite, Filtros, Afinación, Frenos, Llantas, Batería, Suspensión u Otro con texto; `VEH_TRABAJOS`). El vehículo guarda
  el último (`mantKm`, `mantTrabajo`); su ficha enseña km y trabajo y una lista «🔧 Mantenimientos» (de los `vehMovs` aprobados); el PDF de Vehículos
  también. El respaldo ahora incluye `vehiculos` y `vehMovs` (antes no venían). Los mantenimientos de antes no tienen km.

## v381 — 18-dic-2026

- **Enviar herramienta del almacén ya no enseña la prestada ni la que está en garantía.** Dirección, 18-dic: «por qué me salen tantos atornilladores
  Milwaukee». La pantalla de enviar decía «Disponible en almacén (32)» e incluía los 4 Milwaukee prestados a Don Max (14-nov); se podían mandar a un
  módulo sin tenerlos. Ahora usa la misma lista que «🟢 Buenas» del almacén (`herrAlmDisponibles`: sin `prestamo` ni `garantia`) y dice 28.

## v380 — 18-dic-2026

- **Piezas sin explicar: ya no hay «❓ No sé».** Dirección, 18-dic: «no es buena opción que respondan no sé». De 54 «no sé» (Saltillo 32,
  Apodaca 22), 12 eran capturas mal hechas (Independencia #2105, Jiquilpan #153, Marmol #305) y casi todas las demás no cabían en lo cortado ese día.
  Al guardar la hoja de corte, ahora primero se revisa cada instalación de la pregunta: «✅ Está bien» o «✏️ Está mal, corregir» (guarda el borrador
  de la hoja y abre el cambio de modelo; si ya está verificada o tiene más de 7 días, avisa). Hasta revisarla no se puede contestar.
  «❓ No sé» se cambió por «📦 Ya estaban cortadas (de otro día)» (`otroDia`): funciona igual (queda sin explicar, Dirección decide, la merma de ese
  color no se aprueba sola) y su recomendación dice que la merma del corte de ese color pudo cobrarlas ya. Las respuestas viejas «nose» se leen igual
  (`pzSxSinExp`). No mueve inventario.

## v379 — 18-dic-2026

- **Las piezas «sin explicar» de una captura que ya no cuenta ya no se suman al inventario de piezas.** Al contestar «❓ no sé» en la hoja de corte,
  la app suma esas piezas para que no queden en negativo; si después esa captura se borraba, se cambiaba de modelo o se quitaba como repetida, las
  piezas se quedaban sumadas y no existían. Saltillo, jue 17: Independencia #2105 (14 piezas Nogal, 1.73 hojas) y Jiquilpan #153 (27 Polar, 1.53),
  que se borraron y se capturaron otra vez con fondo Blanco; mar 15: Marmol #305 (5 entrepaños Cenizo, 0.36), cambiada de modelo. Ahora
  `pzpCalcular` las salta (`sxSinCaptura`: borrada = no está y no tiene movimientos; solo si todas sus capturas ya no cuentan) y las deja en
  `R.sxFuera`. No mueve el inventario oficial ni las decisiones de cobro. En Escobedo y Apodaca no cambia nada.

## v378 — 18-dic-2026

- **Garantía de mueble con dos colores** (Dirección, 18-dic: «la zapatera es igual que la cajonera»). En 🛡️ Garantías → 🗄️ Mueble, la zapatera,
  zapatera grande y entrepañera pedían un solo color y descontaban todo de ese color (una zapatera con puerta Gris bajaba paredes y entrepaños Gris).
  Ahora piden «Color de paredes y entrepaños» (Blanco de inicio) y «Color del frente» (zóclos y puerta), igual que el Extra; todo de un color = los dos
  iguales. La entrepañera lleva 1 zóclo del frente y 1 de su color (v344). Campo nuevo `colorCuerpo` (`GAR_CON_CUERPO`, `garCuerpoDe`); las garantías
  de antes (sin él) se leen como se capturaron. No se había capturado ninguna garantía de mueble. Entrepañera Max y modelo completo no cambian.
- **La jaladera es herraje: ya no lleva color.** En el despiece, instalaciones, extras, armados y garantías las jaladeras salían con el color del frente
  o de la cajonera (p. ej. la cajonera de Extra decía «Blanco»). Ahora salen «—» como los demás herrajes. No cambia ningún descuento: se probaron
  11,226 combinaciones (modelos, combinaciones, extras y garantías, 3 colores) y lo que descuentan es idéntico.

## v377 — 17-dic-2026

- **La merma del corte ya no cuenta dos veces el retazo de las hojas para puertas.** Con la hoja de corte de v346 (auto), el retazo que salió de lo que
  sobró de las hojas para puertas es parte del retazo anotado, que ya está en «salió»; la merma lo volvía a restar de lo que se tiró. Salía baja: en Escobedo,
  mar 15, Gris 1.91 en vez de 2.11, Nogal 0.22 en vez de 0.50 y Roble 0.13 en vez de 0.23; mié 16, Roble Santana +0.08 «a favor» en vez de 0.25 de merma
  (pasaba solo en las hojas que «no cabían», que la v376 empezó a calcular). Igual en «🔍 ¿Qué salió de las hojas?» (`hcMermaVer`). Una merma calculada con la
  v376 que sigue por aprobar sale otra vez en «Por decidir» para recalcularla.

## v376 — 17-dic-2026

Revisión completa del 17-dic (respaldo de las 12:26): sin descuentos de más; estos tres hacían que el material usado no se descontara bien.

- **Puertas con medida imposible.** En Saltillo, del 12 al 14-dic, se guardaron 3 puertas de 2 y 2.7 cm de ancho (Las Maravillas 439, Paloma 105, Insurgentes 795):
  descontaron de 0.33 a 0.87 hoja en vez de 2.6 a 3, y lo demás salió como merma o se quedó en el cortado. Ahora una puerta (instalación, cambio de modelo, regreso,
  garantía y sobrante) no se guarda si mide menos de 50 o más de 450 cm de ancho, o menos de 100 o más de 320 de alto (`PUERTA_MED`, `puertaMedidaMala`): sale
  «⛔ Revisa la medida» y, si parece en metros, «2.7 m son 270 cm». Las 586 puertas capturadas miden de 103 a 380 de ancho y de 130 a 300 de alto.
- **Hoja de corte que «no cabía» por poquito** (`hcNoCabe`). El retazo puede salir de lo que sobró de las hojas para puertas (v346), pero la regla de v276 no lo contaba:
  tomaba la hoja como error de captura y no calculaba la merma, sin avisar (18 veces desde el 1-dic; Escobedo, Gris del mar 15: 13.16 de 13 → 2 hojas de más en el cortado).
  Ahora solo es error si piezas y retazos solos no caben o si hay más hojas para puertas que cortadas. En «Por decidir»: las hojas de después de la última auditoría sin
  merma («✂️ Calcular la merma», solo esos colores, `hcDesperdicioSync(mod, f, solo)`, `hcCalc`) y las que de verdad no cuadran (`hcMal`); `noCabeRev` en la hoja.
- **Nunca se crea una merma del corte nueva para un día que ya contó una auditoría aplicada** (ese día o después, `audCubre`): la auditoría ya contó lo que había.
  Antes, volver a guardar la hoja de Saltillo del sáb 5 creaba una merma de 0.86 de MDF 3mm.
- **Cuadre de la auditoría que quedó viejo** (`audCuadreFilas`, `cortadoHastaMod`). El cuadre del cortado se calcula con lo que la app decía al contar; si después cambia algo
  de antes de contar, queda viejo (Saltillo, lun 14: se rechazaron las mermas del corte de Cenizo 2.57 y Roble Santana 2.27 después de contar; las puertas de 2 cm).
  Al aplicar una guardada se corrige antes (`audTardeAntes`, `audCuadreRecalcPend`). En una aplicada (la última del módulo, 14 días) sale en «Por decidir» con lo que
  cambió y «✅ Corregir el cuadre» (PIN, `dirCorrCuadre`, `cuadreRev`, `cuadreCorr`). El PDF sale con el cuadre nuevo y sin notas.

## v375 — 16-dic-2026

- **Cajonera de color = todo el fondo de ese color** (Dirección, 16-dic: «el maletero y el cargador siempre van del color del fondo de la cajonera… eso aplica en todos los modelos»). Si la cajonera no es Blanco (`fondoColor` en `buildDespiece`), van de ese color las paredes, maleteros, cargadores, todos los entrepaños (cajonera, entrepañera y espejo) y los cuadros de cajón; frentes, zóclos y jaladeras siguen del color del frente (la entrepañera ya no parte sus zóclos 1 y 1). Con cajonera Blanco, «todo de un color» y Max, nada cambia. En «por muebles» además los frentes de cajón, sus jaladeras y las puertitas salen del color del frente (antes salían del color de la cajonera; era la duda pendiente de Escobedo, 18-nov). Solo aplica a lo que se capture desde ahora (también garantías de mueble completo).

## v374 — 16-dic-2026

- **Lo apartado para puertas de otra dirección ya no se da por tirado.** Apodaca, mar 15: al guardar la hoja de corte, la app tomó como «sobró y se tiró» todo lo apartado de Cenizo, incluidas las 2 hojas de **Valencia 203** (cortadas el lun 14; la puerta no se ha instalado y están en el taller). Salió una merma de 2.17 hojas cuando lo tirado de Alamo 201 era 0.2. Ahora (`pzpApAbierta`, desde `V374_DESDE` 14-dic), lo apartado para una dirección cuya puerta no se ha instalado (ninguna puerta de ese color con el mismo número o la misma palabra de la calle, desde 7 días antes) sigue apartado. Lo de antes del 14-dic queda igual (comparado en los 3 módulos: solo cambia Apodaca Cenizo del 15).

## v373 — 15-dic-2026

- Modelo **Lateral (o Central) con zapatera con puerta**: en «por muebles», «Mueble 1: Zapatera con puerta (en vez de entrepañera)» (`zapatera_puerta`). Receta de la zapatera con puerta de Extras, pero **dentro del modelo lleva solo 7 entrepaños de 27×40** (sin el de 30×40; también la zapatera sin puerta dentro del modelo, `enModelo`): 2 paredes, 7 entrepaños de zapatera, 2 zóclos 27×10, 1 zóclo 12×27, puerta 172×30, 1.5 bisagras, 1 jaladera) más lo del Lateral. Colores como en la cajonera: paredes y entrepaños del «Color de la cajonera»; puerta, zóclos y jaladera del color del frente (todo Durango = «El cliente pidió todo del mismo color»).

## v372 — 15-dic-2026

- **La verificación ya no se pierde.** Saltillo, 15-dic: Isabel de Mallorca 212, Julia 264 y Silvestre revuelta 798 se aprobaron, pero su ✅ se perdió y volvieron a salir en Verificar. Pasaba cuando el celular subía o bajaba datos en el mismo instante en que se guardaba: la sincronización revisaba el documento y después lo escribía, y en medio la app guardaba la ✅, que quedaba debajo. En `db.js` (`enTx`), revisar y escribir un documento ahora es **una sola transacción**: en `set`, `update`, `delete`, `marcarLimpio`, el borrado de `prepararLote` y `pullRemote`. Prueba de carrera con tiempos forzados: antes se perdieron 34 de 60; ahora 0.
- 📄 Ficha de la instalación: si una captura se marcó «Captura repetida» (el material no regresa) y era la misma instalación, Dirección toca «↩️ Era la misma instalación: regresar el material» (`verifRepetidaRegresa`, anula sus descuentos como `verifRepetida(id, true)`). No se deja si una auditoría aplicada es de después de esa captura.

## v371 — 14-dic-2026

- «✏️ Me equivoqué al contar (ya aplicada)»: en «¿Un mueble armado se capturó con otro color?» ahora se cambia el **cuadro/mueble** y también el **frente** (Saltillo 14-dic: las cajoneras de 5 «cuadros Negro, frentes Bco Mármol» eran cuadro Blanco con frentes Negros). Solo cambia cómo sale en el PDF; las piezas se corrigen en sus renglones.

## v370 — 14-dic-2026

- Corregir lo contado en una auditoría **ya aplicada** («✏️ Me equivoqué al contar (ya aplicada)», en 📜 Actas firmadas → 🔍 Auditoría; solo Dirección, con PIN). Origen: Saltillo 14-dic, 2 cajoneras de 5 se capturaron con cuadros Negro y eran Blanco, y se aplicó antes de corregir. Por cada renglón se anula el movimiento que hizo al aplicar y se hace el de la nueva diferencia (mismo cálculo que al aplicar, `audMovDif`), así nunca se mueve dos veces. También se puede cambiar el color de un mueble armado mal capturado (solo cambia cómo sale en el PDF). El PDF sale con lo correcto, **sin notas de corrección** (pedido por Dirección: «solo anotar lo correcto y no perjudicar al coordinador»); lo que decía antes queda guardado en la auditoría (`corrAplic`, `corrArm`). No aplica al cuadre del cortado, al material separado, a correderas que separaron juegos ni a lo cobrado. Si algún renglón no encuentra exactamente su movimiento, no se cambia nada.
- `hdResolver`: los movimientos de cada renglón pasan a `audMovDif` (mismo resultado; probado re-aplicando la auditoría de Saltillo del 14-dic: 72 de 72 iguales).

## v369 — 14-dic-2026

- Velocidad («siento que la app está más lenta»): cada consulta leía del celular la tabla completa (movimientos: ~18 mil documentos, 8 MB); al abrir el Inicio de Dirección se leía ~370 veces y el del coordinador ~240, y cada 30 s y con cada cambio de otro celular se leían todas las tablas para contar lo pendiente. Ahora `db.js` lee cada tabla una vez y la reusa hasta que algo la cambia (escritura local o lo que baja de la nube) o pasan 2 minutos (`leerTabla`, `tocar`). Cada consulta sigue recibiendo su propia copia. Medido con el respaldo del 14-dic: Dirección 372 → 33 lecturas (754 mil → 23 mil documentos), coordinador 242 → 28. No cambia ninguna regla ni ningún número.

## v368 — 11-dic-2026

- Cambio de modelo: lo que sobró y va a merma o a Sobrantes ahora quita también las piezas a la medida que no son de puertas (p. ej. repisas) por su medida, igual que las descuenta la instalación. Antes se restaba del retazo y la pieza se quedaba en el inventario de piezas.
- Los guardados antes: si lo que se mandó al retazo es exactamente una pieza «otra» de la hoja de corte de ese color (3 días antes), se quita esa pieza. Escobedo: las 5 repisas 139×40 Cenizo de Lázaro Cárdenas 1126 ya no salen en la hoja del día y el retazo de Cenizo deja de estar en negativo. Solo inventario de piezas; las hojas no se mueven.

## v367 — 10-dic-2026

- Artículo nuevo (Thinner): la primera vez que el coordinador lo cuenta en su cierre, eso es con lo que empieza (ajuste aprobado, motivo `primerConteo`; «🆕 Primera vez: empieza con…»). Sale en el cierre aunque esté en 0. Desde el segundo cierre, lo que baje se descuenta como siempre. Solo suma; nunca descuenta.

## v366 — 10-dic-2026

- Artículo nuevo: **Thinner** (Herrajes, en litros). No lo lleva ningún mueble: entra y sale a mano y en el cierre del turno se cuenta lo que queda (como la pintura). Empieza en 0 en todos los módulos.

## v365 — 9-dic-2026

- Piezas sin explicar «de antes» que el coordinador nunca contestó: si después ya hubo auditoría, se cierran solas (la auditoría ya las contó y salen en su PDF). Ya no le salen al coordinador ni a Dirección en ¿Todo fluye? (Escobedo 75 hasta el 30-nov, auditoría 4-dic; Apodaca 17 hasta el 1-dic, auditoría 3-dic). No mueve nada.

## v364 — 9-dic-2026
Pedido por Dirección (9-dic): «que les salga todos los días que tienen pendiente contestar si regresó el material de la garantía y qué regresó,
y a mí que me salga ya regresó, de otro color». Lo de registrar lo que regresa ya existía (Garantías → ↩️ Regreso) pero no se pedía.
- Coordinador: tarjeta morada «🛠️ Garantías: ¿regresó el material? (N)» en «Te toca», todos los días, para cada garantía aprobada desde su conteo
  inicial que no tenga regreso anotado (`garRegCoordHtml`, `garRegPend`). En ↩️ Regreso, nuevo «❌ No regresó nada» con por qué obligatorio (`garNoRegreso`).
- Una garantía de antes de la última auditoría aplicada del módulo (`garAntesAud`) se contesta igual pero **solo se anota**: no crea devoluciones ni
  sobrantes (la auditoría ya contó lo que había).
- Dirección: en «Por decidir», en morado, «🛠️ N garantía(s) ya contestaron» (`garDirCargar`, `garDirAbrir`): lo que regresó y a dónde (inventario,
  sobrante, merma) o «No regresó» en rojo, con «👍 Enterado» (`retorno.dirVisto`). Lo que regresa al inventario se sigue aprobando en Aprobaciones.
  Salen los regresos anotados desde el 9-dic (`GAR_REG_DESDE`).
- **Mermas de herrajes** («que los guarden, en la auditoría se recogen; si no los tiene es faltante»): al anotar una merma de herrajes o cajones el
  coordinador escribe por qué (obligatorio) y le sale «📦 GUÁRDALAS: se recoge en la auditoría» (`recoger:true`). En «Te toca» ve «📦 Para entregar en tu
  auditoría» (`merRecCoordHtml`). Dirección, en 📋 Auditoría → «📦 Por recoger en la auditoría» (`merRecAbrir`): cada merma desde la última auditoría con
  ✅ Se recogió / ❌ No la tiene (`recogida`). Solo control: no mueve el inventario (la merma ya se descontó). No entran las de la auditoría, la hoja del día ni el corte.
- 📣 Avisos de Dirección: botón «📣 Avisar» en cada ⚠️ de ¿Todo fluye? y de «📍 Módulo hoy» (mensaje ya escrito, se puede cambiar) y «📣 Mandarle un mensaje» libre. Al coordinador le sale encima de todo y solo se quita con «✅ Entendido»; Dirección ve «✅ Lo leyó + hora» o «⏳ Todavía no lo lee» (docs `piezasPrueba` tipo `aviso`).
- 📦 Por regresar (pestaña 📋 Auditoría): garantías y mermas de herrajes desde la última auditoría, con ✅ Regresó · ❌ No regresó · ➖ No aplica (`garantiasLog.audRec`, `movimientos.recogida`). Solo control.
- PDF de la auditoría: al principio «Resumen de faltantes» (hojas por color: completas + piezas pasadas a hojas; qué piezas faltaron, por color; herrajes aparte) y «Lo que se fue y si regresó» (`audPdfResumen`).

## v363 — 9-dic-2026
Pedido por Dirección (9-dic): «¿hay manera de que yo pueda solucionarlo sin preguntarte?».
- **«💡 Te recomiendo»** (sección «v363 · Te recomiendo»): en cada cosa que decide Dirección la app dice qué haría y por qué. Solo enseña; los botones no cambian.
  - Mermas del corte en Aprobaciones (`recMerma`): ❌ si esas hojas ya están en la merma de otro día (la hoja de ese día dice más hojas de las que
    cortó su cierre: Escobedo, MDF del lun 7); 🔁 si ya la había rechazado; y el veredicto de «¿Qué salió?» (`hcMermaVer(…, soloVer)`):
    ✅ Aprobar · 🟠 pregunta por el pedazo / avisa del sobrante de puertas · ❌ no la apruebes.
  - Piezas sin explicar (`recSx`): No cobrar si la instalación «No se instaló», si una auditoría de ese día o de antes ya las dio de baja, o si es
    menos de 0.1 hoja; si no, a quién preguntarle (ante la duda no se cobra).
  - Herrajes (`recHerr`): Enterado si el cierre siguiente ya cuadró o si uno más nuevo trae lo mismo (no dos ajustes); Meter ajuste si solo suma;
    Enterado y que lo recuenten si falta (ante la duda no se descuenta).
  - Correcciones de Dirección: «No se cortó» dice cuántas completas hay hoy y cuántas debe haber para cada botón; el cierre y la auditoría, qué hacer.
- Una merma del corte que Dirección rechazó ya no regresa sola si el coordinador vuelve a guardar la hoja sin cambiarla (Saltillo, Blanco del lun 7).
- El aviso «el cierre descontó de más» ya no sale cuando la hoja de corte pasó hojas de ese corte a otro día (Escobedo, MDF del mar 8).
- «Hoy la app dice… · con ✅ quedarían…» se lee en modo oscuro.

## v362 — 8-dic-2026
Dirección no entendía «🔧 Se instaló ese día y no está en la hoja» en «¿Qué salió de las hojas?» (parecía que faltaban piezas).
- Ahora dice «📦 Ese día también usaron piezas que ya estaban cortadas» y, de cada pieza, cuántas tenían ya cortadas al empezar ese día
  (más las que sacaron de un retazo o un recorte): ✅ si alcanzaban; ⚠️ «Faltan N: se cortaron ese día y no las anotaron» si no.
- El cuadro rosa de la merma se leía mal con el celular en modo oscuro: el texto ya va oscuro.

## v361 — 8-dic-2026
Pedido por Dirección (8-dic): «ya saben que se puede sacar el PDF de cierre de turno sin meter la hoja de corte; quiero un bloqueo que no
deje descargar el PDF de cierre de turno si no han metido su hoja de corte».
- El coordinador ya no saca el PDF del cierre (`generarReporteDiarioPDF`, todas las formas de sacarlo) mientras falte o esté incompleta la
  hoja de corte de ese día o de uno anterior (`hcPdfBloqueo`, lee las hojas de la base en ese momento). Sale el aviso rojo «Antes del PDF del
  cierre» con lo que le falta y «Capturar la del …». Dirección sí lo saca; su PIN («el cortador no entregó la hoja») desbloquea.
- En «Tu día», con el cierre hecho y la hoja de corte pendiente, el botón dice «🔒 PDF del cierre: primero la hoja de corte» y lleva a capturarla.
- Visto en el respaldo del 8-dic, 10:07 pm: Escobedo guardó la hoja del lun 7 sin Roble Santana (2 hojas) y con MDF 3 mm (3 hojas, 42 fondos de
  cajón) que el cierre del lunes no cortó; la del mar 8 dice 6 hojas y 84 fondos y el cierre del martes cortó 6: parece el mismo MDF dos veces.

## v360 — 8-dic-2026
Pedido por Dirección (8-dic): «tengo que poder solucionar todo lo que pasa diario», «ocupo que anoten la hoja de corte diario» y «hay que
checar las mermas: aún no me sale que se cortó para saber si está bien la merma».
Visto en los respaldos del 8-dic: el cierre de Saltillo del lun 7 se hizo en un celular que no tenía el cierre del sábado y volvió a
descontar 661 pijas 2, 100 pijas 1, 127 PVC ébano, 42 PVC nogal, 2 taquetes y 2 emplayes. En MDF 3 mm Dirección contó 53 completas: hubo
dos cortes de 10 (el del sábado, 40 fondos, anotado; y otro después de la auditoría del lunes que nadie anotó). La hoja del sábado llegó a la
auditoría un minuto tarde: los 40 fondos quedaron dos veces en piezas. Al guardar la hoja del sábado (el lunes) su merma de MDF no se creó,
porque ese celular todavía no tenía el corte del sábado.
- **Antes del cierre y de la hoja del día, la app revisa que el celular tenga lo último** (`revisarAlDia` en `db.js`: sube lo pendiente,
  baja lo nuevo y le pregunta a la nube por los cierres, movimientos y hojas más recientes del módulo). Sin internet avisa; el cierre
  guarda cómo salió la revisión (`revision`).
- **«¿Hiciste el cierre del sáb 5?»** (`cierreSinLlegar`): si un día con trabajo no tiene cierre en ESE celular, el coordinador contesta.
  «Sí» = no sigue (ni el cierre ni la hoja del día) hasta que llegue: abre el otro celular con internet y «🔄 Revisar otra vez»;
  Dirección puede desbloquear con PIN. «No» = sigue normal.
- **Hoja de corte completa** (`hcColRevisar`): al guardarla, cada color que cortó el cierre lleva lo que salió; si no se cortó,
  «🚫 No se cortó» (lo decide Dirección). Un color con piezas que el cierre no cortó pregunta cuántas hojas se cortaron y anota ese corte
  (`motivo:'corteDeHoja'`); **si un cierre de después ya contó esas hojas, se pasan de ese corte a este día** (Escobedo: el lun 7 no contó
  MDF y el mar 8 cortó 6) y no se descuentan dos veces. También «🗑️ Me equivoqué: las anoté en otro día».
  Desde `V360_DESDE` (lun 7-dic) una hoja incompleta cuenta como hoja que falta: dice qué color le falta y no deja empezar la hoja del día
  siguiente (ni el cierre, como antes) hasta capturarla; Dirección desbloquea con PIN. Con esto sale la de Saltillo del lun 7 (MDF, 10 hojas)
  y la de Escobedo del lun 7 (Roble Santana, 2 hojas).
- **¿Todo fluye?**: la hoja de corte de un día anterior ya sale ⚠️ (antes esperaba un día más); la de hoy, ⏳ hasta las 7 pm.
- **Dirección corrige con un botón en «✅ Por decidir»** (`dirCorrCargar`, `dirCorrAbrir`):
  - 🔧 **Cierre que descontó de más** (`cierreViejoCalc`): lo que el celular creía que había contra lo que dicen hoy los movimientos de
    antes del cierre (solo lo que se descontó por creer que había MÁS). Dice la causa («no tenía el cierre del sáb 5»). **Cada renglón con
    su palomita** y lo que dice hoy la app contra lo que quedaría: lo que tiene ✅ queda como lo contó el coordinador ese día; lo que no, se queda
    como está y ya no sale. **Las hojas vienen sin palomita** («cuéntalas: ponle ✅ solo si en el taller hay 63»): ante la duda no se mueven
    (el MDF de Saltillo: Dirección contó 53, las otras 10 hojas sí se cortaron después de la auditoría).
  - ✂️ **«No se cortó»** que dijo el coordinador: «🗑️ Quitar ese corte» o «✂️ Sí se cortaron» (le vuelve a salir que anote qué salió).
  - 🔍 **Auditoría con datos que llegaron tarde** (`audTardeCalc`): si la hoja de corte de un día ANTERIOR llegó después de tomar lo que
    debía haber, se vuelve a sacar con ella; «✅ Corregir» deja las piezas como se contaron y el cuadre del cortado compensa lo mismo:
    **en hojas no cambia nada**. Lo cobrado (deuda) no se toca solo; las piezas a la medida (puertas, fijos, marcos) tampoco, porque salen
    de lo apartado y su cuenta todavía no es firme.
- **Hoja de corte de Dirección: «🔍 ¿Qué salió de las hojas?» de cada color que cortó el cierre** (`hcRevisarHtml`), aunque no haya merma
  que aprobar; en rojo si no dice qué salió. Si la merma no llegó a Aprobaciones, el «¿Qué salió?» enseña la que sale de la hoja.
- Auditoría: al guardar, si cambió lo que debe haber de piezas desde que empezaste, pide «🔄 Actualizar» (`audVRevisarTarde`); al decidir
  o aplicar una ya guardada, si llegó la hoja de un día anterior, primero corrige sus diferencias (`audTardeAntes`).
- Probado con el respaldo del 8-dic, 8:52 pm: corregido el cierre del lun 7 sin el MDF, Saltillo queda con 53 completas de MDF 3 mm (las que
  contó Dirección), Pijas 2 en 0, Pijas 1 en 1,500, PVC ébano en 362, PVC nogal en 135, taquetes 67 y emplaye 4 (lo contado el lunes);
  corregida la auditoría, los fondos de cajonera de 78 a 38 y sale lo que estaba tapado: ≈ 9.9 hojas de MDF cortadas sin piezas (el corte
  que no se anotó). El total de hojas no cambia.
- Decidido por Dirección (8-dic, Saltillo): el cierre del lun 7 se deja como está («No es error») y solo se corrige la auditoría (fondos de
  cajonera 78 → 38, las 53 hojas de MDF 3 mm igual). Lo que salió de las otras 10 hojas de MDF se lo pide la app a Alexis en la hoja de corte del lun 7.

## v359 — 8-dic-2026
- **«🔍 ¿Qué salió de las hojas?» en cada merma del corte** (pedido por Dirección: «quiero poder verificar si están tirando de más»).
  En ✅ Aprobaciones, cada merma de la hoja del cortador trae un botón que enseña (`hcMermaVer`, solo consulta, no mueve nada):
  - cuántas hojas se cortaron (cierre del turno) y qué salió: cada pieza con sus hojas según la receta y cuántas salen por hoja, lo
    hecho a la medida, las hojas para puertas (con su calle) y el retazo guardado; el total que salió y la merma (en hojas, % y tamaño);
  - lo demás de ese día: sobrante de las puertas que se tiró, retazos usados y recortes;
  - **lo que se instaló ese día de ese color y no está en la hoja** (sin puertas, marcos ni fijos, que salen de las hojas de puertas);
  - **¿La merma es correcta?** Las piezas anotadas se acomodan como en el taller (`hojasParaCortesCombinado`, sierra de 5 mm) para saber
    cuántas hojas de verdad necesitan: ✅ «La merma es correcta» si se cortaron esas · 🔴 «NO es correcta» si sobran ≈ 1 hoja o más
    (Apodaca Blanco 5-dic: caben en 26 y se cortaron 31) · 🟠 si quedó un pedazo útil (10×27 o más) sin guardar (Escobedo Nogal 5-dic).
    Con puertas que comparten hoja, se usa el porcentaje. Comparado con lo normal del módulo (MDF con MDF) en 30 días.
  - Por pieza, la receta y cuántas caben de verdad en una hoja (`hcRendTxt`). **Por qué el MDF siempre sale alto:** la receta supone que se
    usa toda la hoja; el fondo de cajón 49.4×33 cuenta 17.8 por hoja y caben 14 (Apodaca 4-dic: receta 33.99, se necesitan 40, se cortaron 40).
  - «✂️ Abrir la hoja de corte» para corregirla.
- Acta de regreso (sistema nuevo): «↩️ Se aprovecha» ahora dice **«📦 Regresa al inventario»** (Escobedo no encontraba la opción) y, en
  puertas, fijos y marcos, **«🧩 A retazos (sobrante)»** (pedido por Dirección: «se van a confundir»). Hacen lo mismo que en v356.
- Acta de regreso: si el coordinador dice que tiene **menos** de lo que regresa (herrajes o «❌ No la tengo»), tiene que escribir **por qué**
  (`porque`; sin eso no guarda). Le llega a Dirección en la merma pendiente con «Aprobar = entra solo lo que tiene · Rechazar = entra todo lo de
  la instalación y, si no aparece, queda como faltante». También queda en el acta firmada y en la ficha de la instalación.

## v358 — 8-dic-2026
- **Dirección, más limpia: 4 pestañas — 🏠 Hoy · 📋 Auditoría · 📊 Reportes · ☰ Más** (pedido por Dirección: «está muy revuelto…
  ocupo que me dejes todo lo que ocupo para auditoría y lo diario»). No se quitó nada: lo que casi no se usa queda cerrado en
  «🗄️ Casi no se usa». Inventario, Aprobaciones y Configuración ya no son pestañas: se abren desde el módulo, el paso 2 y ☰ Más.
  - 🏠 Hoy: el semáforo de los 3 módulos ahora **entra al módulo**; sale «Notificaciones» con lo por aprobar (ya está en «2 ✅ Por
    decidir»; los demás avisos siguen, `avisosCardHtml(true)`); salen «Entrar a un módulo» y el «☰ Más» de abajo; nuevo «🌙 Revisión de
    la noche · 💾 Descargar respaldo».
  - Dentro de un módulo del sistema nuevo (`renderHomeModDir`): «📍 Módulo hoy» (lo mismo que ¿Todo fluye? de ese módulo, `_dirChk`,
    y lo que te toca decidir, `_dirMS`), «💰 Diferencias por decidir» cerrada (se abre sola desde «Decidir», `irDifs`), «Ver»
    (Inventario, Piezas, Hoja de corte, Historial, Actas, Herramienta, Vehículos, Auditoría) y, cerrado, «✍️ Capturar como coordinador».
    Ya no salen ahí Gasolina, Por llegar, Sobrantes, Conteo inicial, Paso 0 ni el cuadro de conteo de piezas.
  - 📋 Auditoría (`audDirAbrir`): escoges el módulo → 🔍 Auditoría (▶ Empezar/Seguir), 💰 Diferencias, 📄 Auditorías pasadas, 💸 Faltantes,
    🧩 Conteos de piezas y, cerrado, «🧮 Arrancar desde cero»: 📌 Paso 0 y luego el conteo inicial. **El Paso 0 va solo con el conteo
    inicial**; la auditoría trae su «0 · Antes de contar».
  - ☰ Más (`renderMasDir`): Revisar (Aprobaciones, Los 5 módulos, Traspasos y deudas, Resumen semanal), Taller (Herramienta, Almacén,
    Vehículos), Configuración (Configuración, Respaldo, ¿Cómo hago…?) y «Casi no se usa» (Gasolina 0 usos, Pedidos 0 usos, Multas,
    Maquinaria, Abrir conteo, todas las notificaciones, Guadalajara y Tlaquepaque). En ⚙️ Configuración, Modo automático, Revisar
    duplicados, Material apartado y Simulador pasan a «Casi no se usa».
  - «❓ ¿Cómo hago…?» y «Qué quiere decir cada palabra» (nueva: Paso 0) con los caminos nuevos.
  - Probado con el respaldo del 8-dic: inventario, piezas, Verificar y las pantallas del coordinador quedan igual; sin errores.

## v357 — 8-dic-2026
- **Un celular que sube tarde ya no borra lo que otro hizo mientras** (Escobedo, 5-dic: Dirección verificó las instalaciones del
  viernes y se «des-verificaron»). Chino marcó «sí salió» sin señal a las 12 am; al subirlo, su celular mandaba la instalación completa
  como él la tenía (sin el ✅) y la nube se quedaba con lo último que llegó.
  - `db.js`: cada documento guarda qué campos cambió ese celular desde la última sincronización (`_campos`, por diferencia en
    `set`/`update`). Al subir, se trae lo que hay en la nube y solo esos campos se ponen encima (`prepararLote`); el celular se queda
    con la mezcla. Documentos nuevos, borrados o pendientes de una versión anterior se suben completos, como antes.
  - Si otro aparato **borró** el documento mientras, se respeta el borrado (antes revivía y podía volver a descontar material).
  - Probado con dos celulares simulados (Dirección con señal, Chino sin señal): con v356 se pierde la verificación y la instalación vuelve a
    «pendiente»; con v357 quedan la verificación y el «sí salió», en la nube y en los dos celulares. No cambia ninguna pantalla ni número.

## v356 — 8-dic-2026
- **Ya no hay Sobrantes nuevos en el sistema nuevo: lo que regresa se aprovecha como piezas o como retazo con su medida** (pedido por
  Dirección: «que el sobrante quede donde debe ir igual que el retazo»). Antes había dos caminos (Inventario o 🧩 Sobrantes) y las puertas
  que regresaban entraban al retazo sin medida: el cortador no las veía y Sobrantes no se contaba en la auditoría.
  - Acta de regreso: ↩️ Se aprovecha · 🗑️ Merma · ❌ No la tengo (sin «Sobrantes»). El regreso guarda sus piezas (`pzV356`, `piezasPz`,
    `extraRetA`; las de zapatera de 30×40 ya cuentan como pieza, `pzStdKey`/`pzpKeyDeDim`) y lo hecho a la medida con su medida (`retMed`,
    `calleRet`). La merma del acta también lleva sus piezas.
  - Garantía que regresa, cambio de modelo y regresos viejos del Historial: sin «Sobrantes» en módulos del sistema nuevo. «Regresó un modelo
    que no está en la app» ya trae sus piezas (antes «sin acomodar»).
  - Lista de retazos (`pzpRetLista`): además de auditoría, corte y puertas, lo que regresó (con su calle). Sale sola cuando esa misma puerta
    se vuelve a instalar (mismo color y medida) o cuando el cortador la toca en «Hoja 2»; lo de antes de una auditoría ya no sale.
  - Si la puerta que se captura tiene las mismas hojas que una que regresó, la app pregunta «¿Son las mismas?» (`puertaDeRegreso`): si sí,
    se descuenta solo lo que vale lo que regresó (no otra vez las tiras de los lados; `deRegreso` en la instalación); si no, normal y lo
    que regresó sigue en la lista (`noDeRegreso`).
  - Sobrantes de antes: Dirección los pasa a retazos si siguen en el taller (`sobARetazo`: devolución `deSobrante` con `aRetazo`, piezas y
    medidas) o los cierra. Aviso en «Tu día» (`_dirSobAnt`). La auditoría enseña en cada color los retazos que la app tiene anotados.
  - Novedades del coordinador (`am_nov356_`), ayudas y palabras actualizadas; «Sobrantes» sale del menú ➕ Otro.
  - Probado con el respaldo del 8-dic: el motor de piezas y el inventario quedan iguales en los 3 módulos; puerta que regresa (+1.78 hoja Gris,
    lista con su calle), se vuelve a instalar (cortado igual que antes, lista vacía, sin piezas sin explicar), se corta en frentes (−1 puerta de
    la lista, +12 frentes) y los 3 sobrantes de antes pasan a retazos.

## v355 — 2026-12-08
- **Piezas sin explicar de antes de una auditoría se cierran solas** (`pzSxPend`, `dec:'auditoria'`): la auditoría ya dejó las piezas como se
  contaron y las lista en su PDF. Dejan de salirle al coordinador («Tienes N piezas sin explicar») y a Dirección. Las de después siguen.
  Pedido por Dirección (Saltillo, 8-dic: a Alexis le seguían saliendo 7.76 después de aplicar la auditoría).

## v354 — 2026-12-08
- **PDF de la auditoría: el ajuste del cortado va aparte** (pedido por Dirección: confundía entre los faltantes). Los renglones de cuadre
  (`cuadre`) salen en su propia sección «Ajuste del cortado (no es faltante ni sobrante)» (Color · Cortado en la app · Piezas + retazos ·
  Ajuste) y ya no en «Lo que falta» ni en «Lo que sobra». La pantalla «Diferencias por decidir» queda igual.

## v353 — 2026-12-08
- **Puertas separadas en el conteo inicial** (Clavel 639, Saltillo, 5-dic): las piezas a la medida del conteo (puertas, fijos, marcos y
  paredes falsas ya cortadas) entraban como piezas sueltas que nada usaba; al instalar esas puertas la app pedía 5.76 hojas de «retazo sin
  anotar». Ahora son lo apartado del conteo (`pendIni` en `pzpCalcular`): la instalación de puertas lo usa después de lo apartado en la
  hoja de corte y antes del retazo; la auditoría lo pone en 0 en los colores medidos. Solo Saltillo tiene piezas a la medida en su conteo.
- «No sé» en lo «a la medida» solo regresa a 0 el retazo que quedó en negativo; ya no suma de más.
- **«✏️ Me equivoqué al contar: corregir lo que hay»** en cada diferencia de una auditoría guardada y sin aplicar (`hdCorregirConteo`):
  cambia el «Hay» en la auditoría y en su PDF; si cuadra, el renglón se quita. Pedido por Dirección (Saltillo, 7-dic: faltaron 64 entrepaños sueltos).
- Aviso al guardar la auditoría: menciona «✅ Aplicar toda SIN COBRAR» y que la merma del corte de ese día se rechaza.

## v352 — 2026-12-03
- **«✅ Aplicar toda SIN COBRAR»** en «💰 Diferencias por decidir» (pedido por Dirección en la auditoría de Apodaca: aceptar 27 faltantes uno
  por uno era confuso). Igual que «⚡ Aplicar toda», pero los faltantes se dan de baja sin deuda (`hdAplicarAud(id, true)`). Lo ya decidido
  no se repite.

## v351 — 2026-12-03
- **Aplicar la auditoría baja también los fondos de MDF y los fijos en piezas.** Esos renglones no traían clave de pieza (`pk`) y su
  merma o sobrante movía el cortado pero no el inventario de piezas (quedaba «sin acomodar»). `hdResolver` busca la clave por medida
  (`pzpKeyDeDim`); lo que no tiene clave (fijo 244×60, extensión) va por su medida (`piezasPz` con `dim`, el motor lo acepta).
  `audVGrupos` ya pone la clave a las piezas de MDF. Probado con la auditoría de Apodaca del 3-dic: piezas = contado, 0 deudas.

## v350 — 2026-12-03
- **Auditoría: salen todas las piezas de todos los colores** (pedido por Dirección tras la auditoría de Apodaca: los frentes Gris no
  salían porque la app decía 0). Las que la app dice 0 van en gris con «＋ Hay» dentro de su sección (`cero:true`); solo cuentan en
  «revisados» si encuentras alguna (`audVCta`: 11/12 → encuentras otra → 12/13). Se guardan solo los renglones revisados.
- Letras más grandes: títulos de sección en banda de color, la medida de cada pieza resaltada (`audVNomHtml`) y, en «Por pieza», cada
  renglón dice solo el color.
- **PDF de la auditoría sin «Decisión» ni «Por decidir»** (para los dueños): Artículo · Debe haber · Hay · Falta/Sobra. Lo mismo en
  «Piezas sin explicar».

## v349 — 2026-12-03
- **Garantías: 🗄️ Mueble** (pedido por Dirección: faltaban zapateras, entrepañeras y muebles completos). Zapatera (con o sin puerta),
  zapatera grande, entrepañera, entrepañera Max o un mueble completo de cualquier modelo, con su color y el de la cajonera. Usa la misma
  receta que la instalación (`garMueblePiezas`: `buildAdicionalPiezas` / `buildDespiece`), baja sus piezas en el inventario de piezas
  (`pzpKeyDeDim`) y funciona en ↩️ Regreso. «📦 Mueble armado» se llama ahora «Cajonera o cajón».
- La lista de «🧩 Pieza» viene por grupos (Estructura, Cajón, Max, Puertitas, Zapatera, Espejo, Marcos, MDF) para encontrarlas.

## v348 — 2026-12-03
- **Merma del corte repetida** (visto en el respaldo del 3-dic, Escobedo 2-dic): la hoja de corte y el cierre calcularon la merma al
  mismo tiempo y cada uno la creó: todas las del día quedaron dobles (Blanco 0.54 y Gris 0.19 aprobadas dos veces = 0.73 hoja de más).
  Ahora el cálculo va uno a la vez por módulo y día (`_hcSyncCola`) y al terminar anula las copias que no son la que guarda la hoja
  (`hcMermaDobleLimpiar`). Al abrir su Inicio, Dirección limpia las que ya existen (`hcMermaDobleRevisarTodo`). Revisado en los 3 módulos:
  solo pasó ese día en Escobedo.

## v347 — 2026-12-02
- **📐 Pieza a la medida que salió de un retazo** (pedido por Dirección, para que la hoja de corte en papel cuadre con la app): en
  «Piezas sacadas de un retazo» (Hoja 2) se puede anotar un fijo, marco, puerta o pieza de garantía con su medida (`hcRFMedHtml`,
  `retFilas[].med`). No suma piezas ni vuelve a restar el retazo (su instalación o garantía ya lo descontó): el retazo sale de la lista
  y, si lo que quedó fue basura, el resto se tira. También sale en el PDF de la hoja de corte.

## v346 — 2026-12-02
- **Lo que sobró de las hojas para puertas ya no se pregunta** (pedido por Dirección: confundía). Las puertas se cortan el mismo día
  que se instalan: al guardar la hoja de corte, el retazo anotado en «¿Sobró retazo útil?» que no cabe en las demás hojas se toma como
  lo que sobró de las puertas y lo demás se tiró (`puertasSobra` con `auto`). La tarjeta solo la ve Dirección. En papel, el cortador
  marca con P el retazo que salió de las hojas de puertas. Una puerta que se pasa a otro día se aparta desde Verificar, como siempre.

## v345 — 2026-12-02
- **Flujo correcto de piezas, A1 · garantías por renglón** (pedido por Dirección): una garantía que junta piezas o muebles armados con
  una puerta o pieza a la medida ya no manda todo al retazo. Las piezas de lista, los armados y los zóclos de las puertas bajan como
  piezas; solo la parte a la medida sale de lo apartado para puertas o del retazo (`porCortarQ`, `sobQ` en `pzpOtroAuto`).
- **A2 · lo que se usó de retazo sin anotar se pregunta** al guardar la hoja de corte (panel «Antes de guardar», `pzSxNuevas`):
  puertas, fijos, marcos y garantías a la medida que dejaron el retazo en negativo ese día salen como renglón «A la medida» con
  🔁 De otra pieza (se anota como recorte; lo que sobra queda de retazo) · ♻️ De un retazo que no se anotó · ❓ No sé (las dos
  últimas dejan el retazo en cero y van a Dirección como «sin explicar», `medA`). Las piezas de lista también tienen «🔁 Se cortaron
  de otra pieza». Lo que se cortó ese día ya se usaba primero para las puertas; solo se pregunta lo que no alcanzó.
- **A3 · retazos con medida** (pedido por Chino y Dirección): en la Hoja 2 («Piezas sacadas de un retazo») salen los retazos anotados
  de ese color para tocar el que usaron (`pzpRetLista`, `hcRetChips`; entran los «Sí» con medida del corte, lo guardado de las hojas
  para puertas y lo medido en la auditoría; salen al usarse o al tirar retazo). Si se tira más de 12 % y más de 0.75 hoja de un color,
  la hoja de corte no se guarda sin anotar el retazo o escribir por qué se tiró (`porqueTiro`, `HC_TIRO_PCT`, `HC_TIRO_H`).
- **Auditoría = nuevo punto de partida de piezas y cortado** (pedido por Dirección): en cada color se miden los retazos (ancho × alto ×
  cuántos, también lo apartado para puertas; `audVRetHtml`, `retMed`). Al guardar: el retazo del inventario de piezas queda como se
  midió, lo apartado para puertas pasa a ese retazo y las piezas que la app tenía en negativo quedan en 0 (`audVAjustePz`: `retAj`,
  `pendAj`, `negAj`; solo inventario de piezas). Además sale por color un renglón «Cortado: cuadre con las piezas y retazos contados»
  (`audVCuadre`, `cuadre:true`, motivo `audCortado`) que al aplicarse deja el cortado oficial igual a lo contado; nunca es deuda
  automática (al aplicar toda la auditoría se acepta; Dirección puede cobrarlo a mano). La lista de retazos arranca de lo medido.
  Probado con el respaldo del 2-dic (Apodaca): después de aplicar, piezas = cortado en todos los colores y 0 deudas de más.
- **Detalles:** botón «📄 PDF del cierre de hoy (para el grupo)» en el Inicio del coordinador al terminar su cierre (lo pidió Chino);
  aviso «📱 Tu app cambió» de la v345 (clave `am_nov345_`) con lo nuevo de la hoja de corte; el PDF de la auditoría trae «Retazos
  medidos»; la ayuda «Hacer la auditoría» explica los retazos y el cuadre; en «Diferencias por decidir» el texto de Aceptar ya dice
  «no se mueve nada» en material separado y lo que hace el cuadre.
- Probado contra v344 con el respaldo del 2-dic: inventario oficial, piezas, Verificar e Inicio de los coordinadores iguales; sin errores.

## v344 — 2026-12-02
- **Zóclos de la entrepañera** (confirmado por Dirección): la entrepañera lleva 1 zóclo del color del frente y 1 del color de la
  estructura; antes los 2 salían del frente. Ej.: Doble 3 Cajones Durango = 2 Durango de la cajonera + 1 Durango y 1 Blanco de la
  entrepañera (antes 4 Durango). Si todo es de un color, los 2 de ese color. También en combinaciones y en la entrepañera extra con frente.
  Solo cambia lo que se capture desde ahora. Antes de v344, desde su conteo, Apodaca y Escobedo descontaron 12 zóclos cada uno del color
  en lugar de blanco (0.22 hoja por módulo): si la auditoría da zóclos blancos de menos y de color de más, es por esto.
- **¿Todo fluye? · hoja del día:** firmar con objeción también es firmar. Si sus diferencias ya se decidieron sale ✅; si no, ⚠️
  «firmada con objeción: N diferencia(s) por decidir». Caso real: Saltillo 2-dic decía «Falta firmar» aunque Alexis firmó a las 9:03.
- **Etapa 1 · piezas y cortado van de la mano** (pedido por Dirección, 2-dic: «que se sumen las piezas y esas piezas pasen al cortado»):
  - En módulos del sistema nuevo, «✏️ Corregir un artículo» solo corrige **completas**; el cortado se corrige con «🧩 Piezas encontradas»
    (sube) o «✂️ Merma de piezas» (baja), que apuntan en los dos inventarios. Antes la corrección movía solo las hojas.
  - La garantía de puerta, fijo o pieza a la medida sale de lo apartado para puertas y del retazo (`pzpOtroAuto`, modo `puertaSob`);
    antes quedaba «sin acomodar» (Escobedo: Gris 0.73, Cenizo 0.50).
  - Lo que regresa de una garantía (↩️ Regreso, «Sirve») trae sus piezas (`garRetPiezas`) y entra solo al inventario de piezas; antes quedaba «sin acomodar».
  - El cambio de modelo guarda en su merma o sobrante las piezas que sobran (`piezasPz`/`extraRetA`, `pzSobra`); antes «sin acomodar».
  - Al corregir o borrar un corte se vuelve a calcular la merma de la hoja de corte de ese día (`hcDesperdicioSync`). Caso real:
    Apodaca MDF 3 mm 25-nov (se corrigió el corte 12→11 y la merma de 2.22 nunca se hizo; por eso «piezas contra cortado» −2.2).
  - ¿Todo fluye?: nueva línea «N movimientos del cortado sin piezas» con su lista (`dirSinPzAbrir`) para acomodarlos en su día.
- Probado con el respaldo del 2-dic (13:04) contra v343: el inventario oficial queda idéntico en los 3 módulos; en piezas solo cambian
  las 2 garantías de Escobedo (pasan de «sin acomodar» al retazo).

## v343 — 2026-12-02
- Verificar, **«❓ No coincide» que ya se cambió**: si la instalación ya tiene su cambio de modelo aplicado (`cambiadaPor`), el aviso
  se toma como resuelto aunque el cambio se haya hecho fuera de Verificar (`verifModeloAbierto`). Caso real (Apodaca, Montepeña 210):
  Dirección marcó «No coincide», luego hizo el cambio desde otra pantalla y la vieja quedó flotando en «Material apartado sin definir»,
  «Esperando al coordinador» y en el Inicio de Roberto con «✏️ Capturar el modelo real». Ahora a Roberto le sale «Ya se cambió el modelo.
  No tienes que hacer nada» con «👍 Enterado». Solo cambia qué avisos salen: no mueve inventario. Revisado en los 3 módulos: era el único caso.

## v342 — 2026-12-02
- Inventario de piezas, **fondos de MDF** (fondo de cajón, de cajonera y de cajón Max): los que regresaban con un acta se iban
  al «retazo» y no a fondos (solo se buscaban piezas de melamina), y los que aparecían en una auditoría u hoja del día se guardaban sin
  su lista de piezas y quedaban «sin acomodar». Ahora se acomodan como fondos (`pzpOtroAuto`; los viejos se leen de `piezasDetalle`).
  Caso real (Apodaca, 2-dic): la app decía −12 fondos Max; con el arreglo y la hoja de corte del 1-dic corregida (12 fondos) da 8,
  igual a lo físico (3 sueltos + 5 en cajones armados Neg Mármol y Negro). También quita un «Fondo de cajón Max» falso de las piezas sin
  explicar de antes de Apodaca. Solo cambian los fondos de MDF en el inventario de piezas; melamina e inventario oficial quedan igual.
- Inventario de piezas: lo que el acta de regreso manda a Sobrantes o a merma sin ser toda la instalación ahora se acomoda con las
  piezas que el coordinador eligió en el acta (`actaPz` en el movimiento nuevo, o el acta firmada `actaReg_<id>` para las de antes).
  El regreso de esa instalación también. Caso: 3 puertas de Apodaca (Pihamo 3932, Nuevo Esparta 230 ×2). Revisado con el respaldo
  del 1-dic: los totales de piezas, retazo y «sin capturar» de los 3 módulos quedan iguales (el regreso y la salida se cancelaban
  aunque no se acomodaran); solo dejan de salir como «sin acomodar». No toca el inventario oficial.

## v341 — 2026-12-02
- Etapa 1 de la reestructura (Dirección: «las instalaciones las tengo que verificar yo… la app es un espejo de lo que hay físico»).
  - Tarjeta de Verificar de 7 a 4 botones: «🔸 Una parte» (0 usos) se junta con «❓ No coincide o faltó algo»; los dos 🗂️ se juntan en
    «🗂️ Se capturó de más», que enseña las otras capturas de esa calle antes de quitarla. Puertas conservan «⏳ Otro día».
  - Nuevo **📄 Ficha completa** (`instFicha`): rastro de la instalación y cada movimiento. Solo consulta.
  - Acta de regreso: la **merma** y lo que el coordinador **no tiene** ya no se aplican solos: van a Aprobaciones (lote propio, `cuentaPendiente`).
    Probado con el respaldo del 30-nov: el inventario queda igual al guardar; si se rechaza, ese material vuelve a contar.
  - `verifGuardar` ya no borra quién verificó cuando el coordinador decide (pasaba en 95 de 117 «No se instaló»).
  - Modo automático bloqueado en módulos con sistema nuevo.
- Etapa 2 del rediseño (MODO REDISEÑO, 1-dic): el Inicio de Dirección son **sus 4 pasos** («🧭 Tu día», `pendDirHtml`):
  1 🔍 Verificar · 2 ✅ Por decidir (aprobaciones, diferencias, herrajes del cierre, cambios sin terminar, «no llegó completo», conteo de
  piezas, ajuste de valuación, herramienta y vehículos por aprobar, en una sola lista) · 3 🚦 ¿Todo fluye? (por módulo: hoja del día,
  reporte de salida, cierre, hoja de corte, piezas contra cortado ≥ 1 hoja (`dirPzcCalc`, cada 10 min; no se compara entre el cierre y la
  hoja de corte de hoy), apartados, faltantes y celulares) · 4 ✏️ Hacer un movimiento (`dirMovAbrir`: módulo → corregir, entrada, salida,
  piezas encontradas, garantía, traspaso, hoja de corte, auditoría, conteo inicial, Paso 0). El semáforo lleva al módulo en el paso 3.
  Los 12 cuadros, la tarjeta de Auditoría y la de conteo de piezas pasan a «☰ Más» (cerrado). Se quita del Inicio la lista de
  «Posibles duplicados» (decidido: se resuelven al verificar). No cambia ningún dato.
  - Revisión (1-dic, con el respaldo de las 4:51 pm y simulando mañana, tarde, noche y domingo), para que no salgan avisos falsos:
    lo que todavía está a tiempo sale ⏳ y no pinta el semáforo; pasa a ⚠️ a su hora real (`DIR_HORA`: hoja del día 12 pm, reporte de
    salida 12 pm, cierre 6 pm; antes eran 10 am y 4 pm y salía naranja casi diario). El reporte de salida solo se pide a los módulos
    que usan el reporte (igual que antes; Escobedo no lo manda desde el 16-nov). La hoja de corte de hoy y la del día anterior son ⏳.
    Domingo no se revisa. «Celular sin actualizar» por módulo solo cuenta coordinadores. En «Entrar a un módulo», «falta cierre»
    ya no sale en Guadalajara y Tlaquepaque (nunca han hecho cierre) ni antes de las 6 pm. Se agregó «Abrir conteo» a ☰ Más.
    Comprobado contra la v340 con el mismo respaldo: inventario de los 5 módulos (516 artículos) y pantallas de los 3 coordinadores
    iguales; el acta de regreso deja el inventario igual (la merma queda pendiente y, si se rechaza, vuelve a contar). Sin errores.
- **Etapa 3 · Piezas sin explicar** (pedido por Dirección, 1-dic: «las piezas no pueden quedar en negativo; que el coordinador explique
  de dónde salieron»). Revisado con el respaldo de las 8 pm: la auditoría salta las piezas en negativo (no salen en el reporte) y una
  pieza que se corta y no se anota se va como merma del corte y además la descuenta la instalación.
  - Al **guardar la hoja de corte**, si se instalaron piezas que no están (quedarían en negativo), sale «🧩 Antes de guardar» con 3
    respuestas por pieza: ✂️ se cortaron (se anotan en la hoja, solo si caben en las hojas cortadas ese día), ♻️ de un retazo (baja el
    retazo anotado, solo si alcanza) o ❓ no sé. «No sé» queda «sin explicar» a nombre del coordinador (`sinExplicar` en la hoja) con el
    aviso «Si no se aclaran, saldrán como FALTANTE en tu auditoría»; puede guardar y hacer su cierre. Se mide con el total de cada pieza
    (sueltas + armadas) y sin las capturas que Dirección marcó «Se capturó de más» o «No se instaló» (`pzSxD`).
  - Si un color tiene piezas sin explicar ese día, su **merma del corte no se aprueba sola** y su nota lo avisa (no se descuenta dos veces).
  - **Las de antes** (del conteo a la última hoja sin la pregunta): el coordinador las contesta **una sola vez** desde su Inicio
    (doc `pzantes_<módulo>`). Con el respaldo de las 8 pm: Escobedo 75 piezas, Apodaca 13, Saltillo 4.
  - **Dirección decide** en «✅ Por decidir» → «🧩 Piezas sin explicar»: 💰 Cobrar (deuda del coordinador **sin volver a descontar
    material**, `sinInventario`; no se puede «sumar» si aparece) o No cobrar (docs `pzDecide`). En «¿Todo fluye?» sale el módulo cuyo
    coordinador no ha contestado las de antes.
  - **Reporte de auditoría**: nueva sección «Piezas sin explicar» (lo que contestó el coordinador y tu decisión), después de «Lo que falta».
  - Lo contestado deja la pieza en cero (no en negativo) en el inventario de piezas; **nada de esto mueve el inventario oficial**
    (comprobado: 516 artículos iguales). Las capturas repetidas cuyo material regresó ya no descuentan piezas.
- Inventario de piezas: las instalaciones de un día **sin cierre** (p. ej. sábado) cuentan en el **siguiente cierre** (`pzpDiaCierre`,
  `pzpCargar` ahora lee `cierres`). Así sus puertas toman las «hojas para puertas» de ese cierre y la merma del corte no propone tirar
  hojas que sí se usaron (caso real 30-nov: Escobedo Cenizo 8.4 → 1.96, Beige 2.32 → 0.13; Apodaca Gris/Choco).
- **Etapa 3b · Inicio del coordinador** (MODO REDISEÑO, dibujo aprobado el 1-dic; solo módulos con sistema nuevo):
  - «TU DÍA» en 3 momentos: ☀️ 1 Hoja del día · 2 Reporte de salida; 🔨 4 botones grandes (🔧 Instalación · 📥 Entró material · 📤 Salió
    material · ➕ Otro movimiento, cada uno con su menú corto); 🌙 3 Reporte de cierre · 4 Cierre del turno y hoja de corte. Cada paso dice si ya
    está (✓), si toca ahora (naranja) o si ya se pasó (rojo, p. ej. «Falta la hoja de corte del mar 1 de dic»). Antes eran «Tus pasos de hoy»,
    la tarjeta del reporte de instalaciones, el aviso rojo de la hoja de corte, el recordatorio del cierre y 14 cuadros.
  - «⚠️ TE TOCA (N)»: debajo, las mismas tarjetas de antes que piden algo (piezas sin explicar, instalaciones que regresó Dirección, material
    apartado, debes material, cierre que faltó, herramienta…). Arriba sale «Te toca N ⬇️». «Corte sin anotar» ya no sale con el cierre hecho
    (se anota en el siguiente cierre; sigue en el Inventario).
  - Pestañas de 7 a 4: 🏠 Inicio · 📦 Inventario · 📜 Historial (movimientos, actas firmadas, pendientes de aprobar, hojas de corte, reportes de
    instalaciones y mis conteos) · ☰ Más (traspasos y deudas, vehículos, gasolina, reportes, despiece, ¿Cómo hago…?). Nada se quitó: probados los
    101 botones de los 3 coordinadores sin errores. El cierre ya hecho se puede volver a abrir para agregar algo.
  - Guadalajara y Tlaquepaque (sin sistema nuevo), supervisores y Dirección ven todo como antes.
  - **Mensaje de bienvenida** (pedido por Dirección, 2-dic): la primera vez que el coordinador abre la versión nueva le sale «📱 Tu app
    cambió» (su día en 3 partes, los 4 botones, «Te toca», la pregunta de las piezas y «¿Cómo hago…?»). Sale una sola vez por celular y
    usuario (`am_nov341_<correo>`) y solo se cierra con «Entendido». Dirección y los módulos sin sistema nuevo no lo ven.
  - Escobedo (no manda el reporte de instalaciones desde el 16-nov): decidido el 2-dic que en su «Tu día» le siga saliendo en rojo hasta
    que lo mande, y que a Dirección le avise: «🚦 ¿Todo fluye?» revisa el reporte de salida de **todos** los módulos con sistema nuevo
    (antes solo de los que lo usaron en 7 días). Apodaca y Saltillo quedan igual.
  - Pestañas de Dirección: decidido el 2-dic que se quedan en 6.
- **Etapa 4 · Limpieza:** «Corte del día» a mano e «Instalación manual» (0 usos) ya no salen en ✍️ Anotar; el acceso directo del ícono
  «Corte del día» ahora abre el cierre. «Poner en cero», «Borrar todo» y «Borrar reportes de instalaciones» pasan a ⚙️ Configuración →
  «⚠️ Zona peligrosa» (cerrada; todo sigue pidiendo PIN). Reportes de Dirección: de 35 a la vista a 12 en 4 grupos (del día, inventario,
  instalaciones y otros); los otros 22 en «➕ Más reportes» y el buscador busca en todos; «Instalaciones del día» ya no sale dos veces y el texto
  chico de cada reporte ya no se sale de la pantalla. El historial del coordinador es su pestaña 📜 (se quitó el botón repetido del Inventario).
- **Etapa 5 · «❓ ¿Cómo hago…?»** al final de «Tu día» (Dirección y coordinador) y en ☰ Más: las 10 dudas más comunes de cada uno con pasos
  cortos y «Llévame ahí» (todos probados), y «📖 Qué quiere decir cada palabra» (13 palabras de la app). Solo explica: no mueve nada.
- Revisión de las 6 etapas con el respaldo de las 8 pm del 1-dic: inventario de los 5 módulos igual a la v340 (516 artículos), sin errores
  en los 55 botones del Inicio de Dirección ni en los 101 de los coordinadores.

## v340 — 2026-12-01
- **En el sistema nuevo todo se descuenta por medida.** El celular de Saltillo seguía descontando las instalaciones con la receta
  (no le llegó la configuración de piezas); los de Apodaca y Escobedo ya iban por medida. Ahora `valPorMedida` también es «sí» en
  cualquier módulo del sistema nuevo cuando el celular no tiene esa configuración (`valCfgReal` guarda la pregunta de antes).
- **El ajuste de valuación resta solo lo que falta**: descuenta lo que ya bajaron las instalaciones (y sus regresos, merma o
  sobrantes) capturadas con la receta después del conteo (`valYaAbsorbido`). Con el respaldo de las 3:30 pm de Saltillo:
  −14.38 del conteo, +1.78 que ya bajaron 13 instalaciones de hoy. Se recalcula justo antes de aplicar y avisa si el
  coordinador del módulo no ha actualizado la app.
- **La configuración de piezas se busca en la nube si no está en el celular** (`hcCfgDe`): al de Saltillo no le llegó, por eso no
  le salía «Hoja de corte» (donde se anota el retazo y la merma de cada hoja). Si tampoco está en la nube, lo vuelve a intentar al minuto.

## v339 — 2026-12-01
- **Conteo inicial por medida (arreglo de raíz).** En el sistema nuevo, el conteo pasaba las piezas a hojas con la **receta**
  si el inventario de piezas todavía no estaba prendido (le pasó a Saltillo el 30-nov: se prendió 2 segundos después de aplicar).
  Las instalaciones y la hoja de corte descuentan por **medida**, así que el módulo nacía con más cortado del que valen sus piezas
  (983 frentes de cajón = 41 hojas por receta y 33.3 por medida; en total 14.38 hojas).
  - Al guardar un conteo de un módulo del sistema nuevo, las piezas se pasan a hojas por medida (`audValMedida`) y se marca `valorMedida`.
  - Al usar un conteo como inicial (o arrancar las piezas desde una auditoría) que se valuó con la receta, primero se revalúa
    por medida (`audRevaluarMedida`, como pedía la v276).
  - `audHojasPiezas` no reconocía el grupo «Melamina Blanco» de las piezas contadas (`audGrupoColor`).
- **🔧 Ajuste de valuación del conteo inicial** (una vez, solo Dirección): tarjeta en el Inicio de Dirección cuando un conteo ya
  aplicado salió con la receta (hoy solo Saltillo; Apodaca y Escobedo ya contaban por medida). Enseña color por color cuánto
  cambia el cortado y, con PIN, crea ajustes `motivo:'ajusteValuacion'` (`valuacionDe`, sin tocar completas). El inventario de
  piezas no los toma como material que entra o sale (`pzpEsOtro`). Avisa si ya se corrigió a mano el cortado de esos colores.

## v338 — 2026-12-01
- El aviso «⚠️ Este mueble ya está capturado» ya no salta por una instalación que Dirección marcó «No se instaló» y cuyo material
  ya regresó con el acta (regreso, sobrantes o merma): esa se tiene que volver a capturar. Caso real: Valle del Ródano 102, Apodaca.

## v337 — 2026-12-01
- Extras nuevos en la instalación (pedido por Dirección para Apodaca): **Puertita suelta (de cajonera)** (de 3, de 5/Emma o Max;
  cada puertita cuenta sola, con 1 bisagra y 1 jaladera; Max: 1 push por par) y **Puerta de zapatera suelta** (172×30, con 1.5 bisagras
  y 1 jaladera, igual que «zapatera con puerta»). Casilla «Lleva sus herrajes» para quitarlos. Solo descuentan material (`EXTRAS_SIN_VALOR`).

## v336 — 2026-11-30
- Aviso falso de «Cambio de modelo sin terminar» en Escobedo (Paseo del Gran Parque 100). Había dos capturas iguales: el coordinador cambió la que estaba pendiente y la app tomó como «vieja» la otra, que sí se instaló.
  - La tarjeta ahora muestra cuándo se capturó cada una y si la vieja ya estaba verificada.
  - Nuevo botón **«✅ No, está bien»** (`cambioRotoNo`) que quita el aviso sin mover material.
  - Desde ahora, el cambio de una instalación pendiente guarda `cambioOrigen`, para que no vuelva a salir este aviso falso.

## v335 — 2026-11-30
- Pedido por Dirección (va a capturar el conteo inicial de Saltillo como auditor): en el Inicio del módulo, Dirección tiene **«🧮 Conteo inicial (lo capturas tú)»**.
  - Abre el conteo inicial aunque el módulo ya esté en el sistema nuevo. Antes, la pestaña 📋 Auditoría lo mandaba siempre a la auditoría de verificación.
  - También deja usar el simulador. Variable `_audConteoDir`, función `audConteoDir()`.

## v334 — 2026-11-30
- Pedido por Dirección (muchas instalaciones rezagadas y capturadas dos veces en Apodaca): **los muebles ya no se pasan a otro día**.
  - Sin «⏳ Se instala otro día» en Verificar, sin «Se instala hoy / otro día» para el coordinador, sin «Sale / Otro día» en lo apartado y sin captura con fecha futura.
  - Si un mueble no se instaló, el coordinador solo elige a dónde va el material: inventario, sobrantes o merma. Sale un aviso rojo: si después sí sale, se captura de nuevo y no antes, para no descontar dos veces.
- **Puertas** sí se pueden reagendar. «Se instala hoy» deja todo apartado. «Otro día» aparta solo las puertas: los herrajes regresan al inventario y se vuelven a descontar en «🚚 Sale». Lleva aviso morado.
- Guardas en `verifOtroDia`, `verifCoordReprogramar`, `ayerOtro` y `apartGuardar` (función `reagendable(l)`).

## v333 — 2026-11-28
- puertitas sin push ni jaladeras al capturar instalación

## v332 — 2026-11-28
- abrir rápido con datos débiles (app shell con 3 s de espera máx., sesión y perfil del celular)

## v331 — 2026-11-27
- correderas en la auditoría con faltante real (juegos, hembras y machos por mitades; separa juegos al aplicar)
- (Se subió por error en esta versión; el 30-nov Dirección decidió dejarlo) Al capturar un mueble igual en la misma calle en los últimos 3 días sale el aviso «Ese mueble ya está capturado» (`avisoMismoMueble`). En Verificar se agrega el botón «🗂️ Se capturó dos veces (el material regresa)», que anula los descuentos de la captura repetida.

## v330 — 2026-11-27
- candado en «Antes de contar» para cambios de modelo sin terminar

## v329 — 2026-11-27
- terminar cambio de modelo sin terminar (instalación vieja seguía descontando) y confirmar con el servidor antes del cambio

## v328 — 2026-11-27
- el stock de herramienta del módulo funciona como fondo

## v327 — 2026-11-27
- las capturas repetidas se ven como «Repetida» en Verificar (búsqueda y ya revisadas)

## v326 — 2026-11-27
- auditoría por pasos, secciones y sin huecos

## v325 — 2026-11-26
- aplicar auditoría sin perder decisiones ni duplicar movimientos

## v324 — 2026-11-26
- aplicar toda la auditoría, captura repetida sin regresar material y decisión en el PDF

## v323 — 2026-11-26
- corregir pieza mal anotada (Dirección) y mejoras del conteo

## v322 — 2026-11-26
- PDF de la auditoría ordenado: diferencias, hojas completas (verde), herrajes (naranja) y al final el conteo de piezas

## v321 — 2026-11-26
- «Actualizar lo que debe haber» sin borrar lo contado; borrador de auditoría hasta 3 días

## v320 — 2026-11-26
- auditoría segura: «Antes de contar» con botones, grupo «Se instala hoy», piezas en negativo como 0 y borrador guardado

## v319 — 2026-11-26
- el coordinador elige qué apartó en las instalaciones capturadas para otro día

## v318 — 2026-11-26
- instalaciones para otro día en la auditoría, detalle de material separado y sw.js restaurado

## v317 — 2026-11-26
- «Antes de contar» en la auditoría: avisa lo pendiente del módulo (aprobaciones, verificar, no salió, apartadas, en camino, diferencias, hoja de corte)

## v316 — 2026-11-26
- Dirección puede corregir la merma de la hoja de corte ya aprobada

## v315 — 2026-11-26
- las demás piezas pueden salir de lo que sobró de las hojas para puertas (sin marcar «no cabe»)

## v314 — 2026-11-25
- entrepaño de zapatera 27 y 30×40 como la misma pieza; Dirección corrige las hojas cortadas de un cierre

## v313 — 2026-11-25
- hoja de corte con PDF, acceso de Dirección dentro del módulo y aviso para corregir días anteriores

## v312 — 2026-11-25
- en recapturas se puede quitar la nueva (la vieja queda instalada sin mover nada) y cambiar la decisión si ya se quitó la vieja

## v311 — 2026-11-25
- 'Se instala hoy' en sistema nuevo, aviso al capturar una casa con algo apartado o no instalado, y quitar la instalación vieja cuando se volvió a capturar

## v310 — 2026-11-25
- la barra de abajo también respeta el bloqueo del acta / hoja del día

## v309 — 2026-11-25
- auditoría práctica (armados primero, colores en cuadrícula, ver por pieza, PDF con faltantes al inicio) y conteo que conserva la pieza al cambiar de color

## v308 — 2026-11-25
- Dirección puede borrar deudas entre módulos (con motivo), sin mover inventario

## v307 — 2026-11-24
- verificar instalaciones agendadas para hoy o después

## v306 — 2026-11-24
- piezas encontradas, garantías y mermas de armado en el inventario de piezas

## v305 — 2026-11-23
- retazo en el complemento del conteo inicial

## v304 — 2026-11-23
- el conteo inicial deja el módulo exactamente con lo contado

## v303 — 2026-11-23
- el conteo completo también cuenta retazo y sobrante

## v302 — 2026-11-23
- garantía con cajonera de espejo, puerta de espejo y puerta de zapatera

## v301 — 2026-11-23
- el conteo del sistema nuevo arranca el inventario de piezas

## v300 — 2026-11-23
- PDF del conteo con las entradas del día antes del conteo

## v299 — 2026-11-22
- conteo y auditoría más prácticos (armados, piezas y hojas en botones)

## v298 — 2026-11-20
- Auditoría de verificación para Dirección (todo lo que debe haber, ✅/❌, sumar, teórico vs físico, PDF)
- las actas dicen quién firma (Apodaca Roberto, Escobedo Alexis, Saltillo Alexis)
- texto: lo apartado va aparte pero está registrado y se cuenta en la auditoría
- se quita el conteo de 3 al azar (pedido por el usuario)
- la Hoja del día muestra TODO con su cantidad (también lo que no se movió) y la firma dice que verificó en físico
- Hoja del día más rápida: lo que no se movió va junto y cada día 3 renglones al azar se cuentan a ciegas
- la Hoja del día se guarda con su propio nombre (hdia_) para no pisar la hoja de corte del mismo día
- aviso 'Sistema nuevo activo' antes del conteo (sirve para probar que llegó al teléfono)
- texto más claro cuando una instalación no salió
- Dirección ve en Verificar lo que dijo el coordinador (sí salió / no salió)
- al no instalarse, el coordinador aparta eligiendo qué se queda apartado y qué entra a su inventario
- Hoja del día dice por renglón con cuánto empezó y qué se movió (entró, cortó, instalaciones, mermas, garantías)
- Hoja del día cuenta lo capturado (aunque esté pendiente) y pregunta qué instalaciones sí salieron; hoja de corte revisa que las piezas quepan de verdad
- al guardar el Paso 0 se apaga el modo automático de ese módulo
- 'Tus pasos de hoy' en el inicio del coordinador (sistema nuevo)
- 'Regresó completo' con Acta de regreso en el sistema nuevo; piezas de más aceptadas suben al inventario de piezas

## v297 — 2026-11-20
- el modo automático llega al teléfono del coordinador (copia por módulo que sí puede leer)

## v296 — 2026-11-20
- botón temporal 'Instalaciones que se mandaron ayer' (modo automático)
- TEMPORAL botón 'Instalaciones que se mandaron ayer' para el coordinador (modo automático)
- acta al terminar de aplicar por color, tarjetas de firma arriba del inicio, nombres de PDF sin acentos
- Hoja del día firmada (bloquea captura) y diferencias para Dirección (aceptar/deuda/recontar)
- Acta de entrega del conteo, por grupos, firma bloqueante
- sistema nuevo por módulo; se prende al guardar su Paso 0
- día de lo separado (Sale / Otro día / Ya no va); separadas fuera de la verificación hasta que salen
- actas separadas por tipo y PDF de cada una
- registro de actas firmadas por día
- Paso 0 antes del conteo y Hoja de material separado firmada
- cuadro del cajón Emma cuenta como normal; solo el frente Emma 19×54 va aparte
- cajón Emma rinde igual que el normal (35 y 49 por hoja)
- piezas propias del cajón Emma (frente 19×54, cuadro 46.4×15 y 33×15)
- Acta de regreso firmada, herraje por herraje y pieza por pieza

## v295 — 2026-11-19
- modo automático por módulo

## v294 — 2026-11-19
- modo automático temporal (todo entra aprobado y el coordinador confirma sus instalaciones)

## v293 — 2026-11-19
- toma en cuenta transformaciones del sobrante desde el día de la instalación
- ligar una instalación de puertas con el sobrante del que salió

## v292 — 2026-11-19
- PDF de piezas por módulo desde Inicio
- acceso directo a las piezas de cada módulo desde el Inicio de Dirección

## v291 — 2026-11-18
- las piezas que salen de un sobrante se suman solas al inventario de piezas; explicación de retazo vs sobrante

## v290 — 2026-11-18
- lo que sobró de las Hojas para PUERTAS se cierra como retazo medido o merma del corte (la aprueba Dirección)

## v289 — 2026-11-18
- regreso de instalación que no está en la app con destino por material (inventario, sobrantes, merma); también para coordinadores

## v288 — 2026-11-17
- lo recibido de otro módulo ya no se marca como entrada repetida

## v287 — 2026-11-17
- las correcciones por mala captura ya no se muestran en la auditoría ni en su PDF

## v286 — 2026-11-17
- cancelar un envío mandado al módulo equivocado y mandarlo al correcto

## v285 — 2026-11-17
- Quitar/Agregar también en Una por una y dentro de cada grupo
- buscador de instalaciones en las últimas 6 semanas, incluidas las de hoy

## v284 — 2026-11-17
- almacén general — quitar/agregar herramienta igual con historial (no es merma); Taladro atornillador aparte

## v283 — 2026-11-17
- buscador en Verificar instalaciones con filtro verificadas / sin verificar

## v282 — 2026-11-17
- clavos en cajitas y corregir cantidad en la ferretería del almacén

## v281 — 2026-11-16
- aprobar/rechazar desde la lista con detalle, sonido y vibración
- notificaciones en una sola lista con color por tipo; Entendido igual en todos los aparatos y módulos

## v280 — 2026-11-16
- el cierre avisa lo pendiente — bloquea si hay instalaciones sin resolver (material o modelo) y avisa las del reporte sin registrar

## v279 — 2026-11-16
- traspasos simples — un envío por día, recibir contando, una cuenta por módulo, el cierre pide recibir primero, Dirección decide lo que no llegó

## v278 — 2026-11-14
- verificar instalaciones ordenadas por calle; las del mismo domicilio juntas

## v277 — 2026-11-13
- entregar herramienta del almacén a una persona (préstamo o se queda con ella)

## v276 — 2026-11-13
- en módulos REAL cada pieza vale medida + sierra; arranque revalúa la auditoría; candado de orden
- zóclo 10×52 se queda en 48 por hoja (tabla de corte del usuario, sierra 5 mm); 57×10 en 46
- zóclos ajustados a lo que cabe en una hoja (10×52: 50; 57×10: 46)
- hoja de corte en REAL con merma del corte y ajuste del corte a favor
- la merma del corte se calcula con el rendimiento de las recetas (sin descuentos de más)
- sistema de piezas en REAL al arrancar desde la auditoría
- (sistema de piezas, modo práctica): listo para arrancar por módulo desde la auditoría

## v275 — 2026-11-13
- almacén de herramienta, las iguales juntas con su cantidad
- (rama aparte): arranque del sistema de piezas desde una auditoría y comparación pieza por pieza

## v274 — 2026-11-13
- el cierre del turno guarda lo capturado si el coordinador se sale de la app
- corregir un cierre con conteo ya no pregunta aplicar y conserva las respuestas del sobrante
- la hoja del cortador sigue sola después del cierre; la merma ya no se captura en la hoja (va en «Salida o merma» como siempre)
- el inventario de piezas va aparte: la hoja de corte ya no manda mermas ni desperdicio al inventario oficial (la merma de la hoja solo baja piezas)
- arrancar el inventario de piezas y la hoja de corte desde un cierre con conteo SIN aplicarlo al inventario
- el sobrante del corte de puertas sale solo de lo apartado para puertas (ya no queda «sin aclarar»)
- la merma de una instalación que regresó pasa sola al inventario de piezas; la hoja del mismo día del cierre con conteo no se suma
- numeración (hoja de corte)

## v273 — 2026-11-11
- sobrante registrado en la app: ¿aún lo tienes? Sí/No (No = ya se convirtió, no se suma); y pueden agregar otro sobrante
- en el cierre con conteo, armados ya no pregunta herrajes (solo cuentan piezas de melamina y MDF)
- en el cierre con conteo solo se cuenta el sobrante registrado en la app (con su lista); en armados se avisa que abajo salen colores y herrajes
- «Mis conteos de piezas» siempre a la mano en el Inicio del coordinador
- la medida de cada pieza se lee bien (fondo del color de su grupo)
- ya no dice prueba: Inventario de piezas
- aviso de hoja de corte faltante (coordinador y Dirección) y retazo tirado como merma pendiente
- nombre claro del desperdicio del corte en pendientes
- el desperdicio del corte se manda como merma pendiente (para que el oficial no se infle)
- textos de Inventario de piezas; Dirección entra a Debe haber
- la prueba pasa a ser el Inventario de piezas; comparación incluye sobrante y piezas a medida
- ¿Sobró retazo útil? No / Sí con medida (obligatorio, igual que el papel)
- solo el retazo medido es retazo; lo demás es desperdicio del corte
- hoja de corte del cortador capturada por el coordinador
- la app vieja ya no ve el «Conteo del almacén» cuando se activa el cierre con conteo; Dirección ve quién no ha actualizado
- numeración (la v272 fue el arreglo de maquinaria)

## v272 — 2026-11-11
- «🧩 Conteo de piezas» aparte de Auditoría: activar, revisar e inventario de piezas en un solo lugar
- la prueba de piezas ahora se llama Inventario de piezas
- aplicar el cierre con conteo por color (aplicar, como base o no aplicar)
- cierre con conteo de piezas (7 pasos), armados por colores, retazo y sobrante
- maquinaria: desglose claro de piezas compradas en el PDF (cada pieza en su renglón, IVA aparte)
- maquinaria: IVA por separado para mano de obra y piezas (y se puede corregir en lo ya guardado)

## v271 — 2026-11-10
- compensar deudas entre módulos sin mover inventario

## v270 — 2026-11-10
- lista completa de carros en multas (también los que no deben)

## v269 — 2026-11-10
- sin plan inventado al importar; plan de descuento explicado
- pantalla de multas más clara con buscador y PDF compacto explicado
- pagos editables, recordatorios sin descuento automático y reimportar Excel comparando cambios
- PDF de multas con cada módulo en su hoja y botón por módulo
- PDF de multas y adeudos
- Multas y adeudos de carros (solo Dirección)

## v268 — 2026-11-10
- Auditoría de Melamina y MDF (solo mueve Melamina y MDF; herrajes y lo demás no se tocan)

## v267 — 2026-11-10
- Contar por color: eliges color y piezas, armados agrupados sin importar el frente

## v266 — 2026-11-10
- cambio de modelo guarda el detalle de piezas; la prueba entiende 'a 3 metros', 'sin tubos' y 'con puertitas'

## v265 — 2026-11-10
- color de la cajonera / paredes y entrepaños en extras, confirmar 'todo del mismo color', descarga sin saltarse documentos y repaso completo

## v264 — 2026-11-09
- en extras, cajonera completa o solo la cajonera (sin cajones); en Max maleteros y cargadores del color de la cajonera
- lo Max siempre de un solo color (cajonera, frentes y cajones), en modelos, por muebles, extras y armados
- Max por pieza (la estructura de la cajonera Max completa = 1 hoja; cajones aparte) y frentes en su propio color
- cajoneras de 6/8/10 solo dentro de modelos dobles/triples; ya no se capturan solas en extras, por muebles ni armados
- textos del cajón suelto
- incluye v263 (paso de retazo en verde)
- cajón suelto (normal, Emma o Max) como extra en instalaciones

## v263 — 2026-11-07
- el paso 'Piezas de retazo' se pone en verde cuando se anotaron piezas de retazo

## v262 — 2026-11-07
- la cuenta 'Solo reportes' no intenta escribir nada (sin cambio pendiente) y no muestra el botón de módulo arriba

## v261 — 2026-11-07
- rol 'Solo reportes' (solo ve los reportes de instalaciones) + regla para Supabase

## v260 — 2026-11-07
- el reporte de instalaciones se ve en la app (salida/cierre, un módulo o los 5) y acceso directo para cuentas de solo lectura

## v259 — 2026-11-06
- prueba más clara: encabezado compacto, 4 pestañas (Capturar, Debe haber, Contar, Cómo va), pasos del día, piezas con día por día; ignora renglón de hoja Max
- la prueba ignora el renglón 'Melamina (cajonera Max)' (es la hoja del inventario oficial, no una pieza)

## v258 — 2026-11-06
- prueba con 'Debe haber' por pieza (inició, cortadas, instaladas, otros) con PDF, y conteo rápido diario con armados

## v257 — 2026-11-06
- en la prueba, una instalación reprogramada cuenta el día original (cuando se cortó); el respaldo incluye prueba y maquinaria

## v256 — 2026-11-06
- en retazo, elegir si lo que queda sigue como retazo o ya es desperdicio

## v255 — 2026-11-06
- piezas de retazo de antes de la prueba (se suman sin restar de nada y se muestran aparte)
- prueba muestra si está guardada o con cambios sin guardar; retazo/desperdicio con ✓ y aviso

## v254 — 2026-11-06
- Dirección puede anotar un corte de otro día (sale en ese día y en la prueba), con aviso de doble corte

## v253 — 2026-11-05
- prueba de piezas por secciones desplegables y borrador que no se pierde
- marcos de puerta en piezas cortadas de la auditoría (tira completa y ya cortado, 11 por hoja)

## v252 — 2026-11-05
- montacargas, apilador semieléctrico y Almacén general en maquinaria
- maquinaria con IVA, datos de compra, lo que trae y reportes de piezas faltantes/dañadas

## v251 — 2026-11-05
- si escriben 100 o más taquetes, la app pregunta cuántas CAJAS son (entradas, pedidos, ferretería, cierre y auditoría)
- taquetes se cuentan en cajas de 100 (unidad), y la ferretería no los convierte a piezas

## v250 — 2026-11-05
- en la prueba, los regresos de instalación y lo mandado a sobrantes se llenan solos con las piezas de la instalación

## v249 — 2026-11-04
- cajón completo Emma (sin jaladera, corredera normal o extensión) en auditoría, garantías, merma de armados y prueba

## v248 — 2026-11-04
- zóclos 10×52 = 2 por cada mueble (sin contar el de espejo) en los modelos con nombre

## v247 — 2026-11-04
- totales del reporte ordenados (melamina por color, MDF aparte, completas vs piezas, qué significa)
- Reporte completo día por día (cómo empezó y cerró el inventario cada día; sin verificar = descontada; regresó al inventario)

## v246 — 2026-11-04
- reporte completo y revisión de herraje siguen las instalaciones cambiadas; garantías aprobadas por sus movimientos
- Reporte completo del módulo (instalaciones con calle, regresos, rechazadas, garantías y material hasta la auditoría) con PDF

## v245 — 2026-11-04
- arregla 'Volver a abrir para corregir' (redondeo al revisar los números) y avisa al tocarlo

## v244 — 2026-11-04
- volver a abrir una auditoría sin aplicar para corregirla (misma auditoría, mismo teórico)

## v243 — 2026-11-04
- el aviso de la auditoría ya no cuenta instalaciones sin verificar (ya están descontadas)

## v242 — 2026-11-04
- el cierre ya no suma entradas/regresos pendientes de aprobación; los muestra aparte

## v241 — 2026-11-04
- al tocar 'por sincronizar' se ve qué cambio falta y por qué (incluye v240)

## v240 — 2026-11-04
- Revisión de un herraje muestra lo descontado por instalación, separado en verificadas y pendientes

## v239 — 2026-11-04
- reporte Revisión de un herraje (desde el stock inicial, instalación por instalación)

## v238 — 2026-11-04
- reporte de bridas sin descontar por tubos extra (después de la última auditoría)

## v237 — 2026-11-04
- cada tubo extra descuenta su juego de bridas

## v236 — 2026-11-04
- Dirección puede recibir un envío de ferretería en nombre del módulo

## v235 — 2026-11-04
- envíos de ferretería también en Por llegar y en el Inicio de Dirección dentro del módulo

## v234 — 2026-11-03
- las puertas de hoy no usan la hoja apartada hoy para otro día; el apartado dice qué puertas lo usaron

## v233 — 2026-11-03
- el aviso de ferretería/herramienta se actualiza cuando llega el envío

## v232 — 2026-11-03
- Piezas (prueba) sobre v231

## v231 — 2026-11-03
- Recortar una pieza y merma 'se tiró completa' o 'se aprovechó lo bueno' en la prueba de piezas
- el resultado solo cuenta lo capturado antes de la hora del conteo final (conteos entre semana)
- Piezas (prueba) solo para Dirección, interruptor por módulo con PIN y confirmación, y resultado contra el conteo final
- Zapatera grande (extra y mueble de Lateral/Central), piezas en auditoría

## v230 — 2026-11-03
- en la corrección de una instalación, Dirección ve qué extras agregó o quitó el coordinador
- al rechazar una instalación, el coordinador puede decir que se instala hoy u otro día

## v229 — 2026-11-03
- traspaso ya confirmado deja de salir en camino y no se puede sumar dos veces

## v228 — 2026-10-31
- entrepaño 52×40 como pieza suelta extra en instalaciones (solo descuenta material)

## v227 — 2026-10-30
- aviso en Dirección de quién tiene la app sin actualizar
- puertas con el corte real (marcos y fijo en los sobrantes de las hojas de puertas, sierra de 5 mm)

## v226 — 2026-10-30
- Dirección (o el módulo que debe) recupera un envío de pago desde la salida que sí se subió
