// ===== Capa de datos local-first =====
// Expone la MISMA api tipo-Firestore que ya usaba el Artifact original
// (db.collection(x).doc(id).set(...), .where(...).onSnapshot(...), etc.)
// pero respaldada por IndexedDB (Dexie) como fuente de verdad local, con una
// cola de sincronización hacia Supabase. Así la pantalla SIEMPRE lee/escribe
// contra el disco local (funciona sin internet) y, cuando hay conexión, los
// cambios (propios y de otros usuarios/módulos) se sincronizan en segundo plano.
import { getSupabase, supabaseReady } from './supabase.js';

const COLLECTIONS_V1 = ['inicial','movimientos','resets','auditorias','instalacionesLog','instalacionesPuertas','prestamos','config'];
// v2: tablas nuevas (faltantes/deuda, garantías, conteo del almacén, historial del stock inicial).
const COLLECTIONS_V2 = [...COLLECTIONS_V1, 'deudasAuditoria','garantiasLog','conteoAbierto','inicialHist'];
// v3: pedidos de material en camino (Administración los sube; el módulo marca lo que llegó).
const COLLECTIONS_V3 = [...COLLECTIONS_V2, 'pedidos'];
// v4: fotos de evidencia (garantías, mermas, pedidos). No se descargan solas a todos los celulares:
// se piden a la nube solo cuando alguien las abre (ver buscarFotosRemotas).
const COLLECTIONS_V4 = [...COLLECTIONS_V3, 'fotos'];
// v5: sobrantes (material que regresó sin instalarse y se aparta hasta transformarse).
const COLLECTIONS_V5 = [...COLLECTIONS_V4, 'sobrantes'];
// v6: versiones (qué versión de la app trae cada usuario).
const COLLECTIONS_V6 = [...COLLECTIONS_V5, 'versiones'];
// v7: gasolina (cargas de gasolina por módulo).
const COLLECTIONS_V7 = [...COLLECTIONS_V6, 'gasolina'];
const COLLECTIONS_V8 = [...COLLECTIONS_V7, 'cierres'];
// v9: herramienta (herramientas, movimientos de herramienta e instaladores).
const COLLECTIONS_V9 = [...COLLECTIONS_V8, 'herramientas', 'herrMovs', 'herrInstaladores'];
// v10: vehículos por módulo y sus cambios (con aprobación de Dirección).
const COLLECTIONS_V10 = [...COLLECTIONS_V9, 'vehiculos', 'vehMovs'];
// v11: avance de auditoría guardado en internet, para seguir en otro aparato (confirmado por el usuario).
const COLLECTIONS_V11 = [...COLLECTIONS_V10, 'borradores'];
// v12: reporte de instalaciones del coordinador (agenda, salida y cierre). Solo es un reporte (confirmado por el usuario).
const COLLECTIONS_V12 = [...COLLECTIONS_V11, 'reportesInst'];
// v13: maquinaria por módulo con mantenimientos y reparaciones (solo Dirección, confirmado por el usuario).
const COLLECTIONS_V13 = [...COLLECTIONS_V12, 'maquinas'];
// v14: prueba del inventario por piezas (solo guarda lo de la prueba; no toca las demás colecciones).
const COLLECTIONS_V14 = [...COLLECTIONS_V13, 'piezasPrueba'];
// v15: multas y adeudos de los carros (solo Dirección; se guardan con modulo '_direccion').
const COLLECTIONS = [...COLLECTIONS_V14, 'multas'];
const NO_DESCARGAR = new Set(['fotos']);

const ddb = new Dexie('auditoriamodulos');
const storesDe = list => { const st = {}; list.forEach(c => { st[c] = 'id, modulo, _dirty, _updatedAt'; }); st['_meta'] = 'key'; return st; };
ddb.version(1).stores(storesDe(COLLECTIONS_V1));
ddb.version(2).stores(storesDe(COLLECTIONS_V2));
ddb.version(3).stores(storesDe(COLLECTIONS_V3));
ddb.version(4).stores(storesDe(COLLECTIONS_V4));
ddb.version(5).stores(storesDe(COLLECTIONS_V5));
ddb.version(6).stores(storesDe(COLLECTIONS_V6));
ddb.version(7).stores(storesDe(COLLECTIONS_V7));
ddb.version(8).stores(storesDe(COLLECTIONS_V8));
ddb.version(9).stores(storesDe(COLLECTIONS_V9));
ddb.version(10).stores(storesDe(COLLECTIONS_V10));
ddb.version(11).stores(storesDe(COLLECTIONS_V11));
ddb.version(12).stores(storesDe(COLLECTIONS_V12));
ddb.version(13).stores(storesDe(COLLECTIONS_V13));
ddb.version(14).stores(storesDe(COLLECTIONS_V14));
ddb.version(15).stores(storesDe(COLLECTIONS));

const listeners = {}; // collection -> [{where:[field,op,val]|null, cb}]

// v369 (Dirección, 14-dic: «siento que la app está más lenta»): cada consulta leía la tabla COMPLETA del disco
// (movimientos: ~18 mil documentos, 8 MB) y al abrir el Inicio de Dirección se leía ~30 veces; además, cada 30 s y con
// cada cambio de otro celular se leían TODAS las tablas para contar lo pendiente. Ahora cada tabla se lee del disco una
// vez y se reusa hasta que algo la cambia (escritura en este celular o lo que baja de la nube) o pasan 2 minutos.
// Cada consulta sigue recibiendo su propia copia (structuredClone), igual que antes: nadie comparte objetos.
// v391 (Dirección, 26-dic: «tarda demasiado en cargar y sincronizar»): medido con el respaldo real (21 mil movimientos), abrir
// la app tenía ocupado al celular ~20 s y casi todo era COPIAR documentos y volver a leer la tabla completa por cada cambio.
// 1) La copia de cada documento es directa (copiaDe) y no con structuredClone; cada quien sigue recibiendo la suya.
// 2) Cuando algo cambia, se cambia ese documento en la memoria (aplicar) en vez de volver a leer toda la tabla del disco.
// 3) Otra pestaña de la app en el mismo celular avisa por BroadcastChannel; si el celular no lo tiene, se relee cada 2 min.
const _tabla = {};            // name -> { ver, en, p: Promise<filas crudas (incluye borradas)>, rows: ya leídas }
const _ver = {};              // name -> contador de cambios
let _canal = null;
try { _canal = new BroadcastChannel('am_tablas'); _canal.onmessage = e => { const n = e && e.data; if (typeof n === 'string') { soltar(n); notify(n); } }; } catch (e) { _canal = null; }
const TABLA_TTL = _canal ? 1800000 : 120000;
function soltar(name){ _ver[name] = (_ver[name] || 0) + 1; delete _tabla[name]; }
let _avisar = null; // junta los avisos a otras pestañas
function avisarPestanas(name){ if (!_canal) return; if (!_avisar) { _avisar = new Set(); setTimeout(() => { const s = _avisar; _avisar = null; s.forEach(n => { try { _canal.postMessage(n); } catch (e) {} }); }, 300); } _avisar.add(name); }
function tocar(name){ soltar(name); avisarPestanas(name); }
function leerTabla(name){
  const v = _ver[name] || 0, c = _tabla[name];
  if (c && c.ver === v && Date.now() - c.en < TABLA_TTL) return c.p;
  const p = ddb.table(name).toArray();
  const t = _tabla[name] = { ver: v, en: Date.now(), p, rows: null };
  p.then(rows => { t.rows = rows; }, () => { if (_tabla[name] === t) delete _tabla[name]; });
  return p;
}
// Lo que ya quedó guardado en el disco se pone también en la memoria, en su lugar (las filas van en orden de id, igual que en
// el disco). «sec» se toma DENTRO de la transacción: si dos guardados del mismo documento terminan juntos, gana el último.
let _sec = 0;
const _secDe = new WeakMap();
function aplicar(name, filas){ // filas: [{row, sec}]
  if (!filas.length) return;
  const t = _tabla[name];
  if (!t || t.ver !== (_ver[name] || 0) || !t.rows || filas.some(f => typeof f.row.id !== 'string')) return tocar(name);
  const rows = t.rows;
  for (const f of filas) {
    let a = 0, b = rows.length;
    while (a < b) { const m = (a + b) >> 1; if (rows[m].id < f.row.id) a = m + 1; else b = m; }
    const copia = clonar(f.row); _secDe.set(copia, f.sec);
    if (a < rows.length && rows[a].id === f.row.id) { if ((_secDe.get(rows[a]) || 0) < f.sec) rows[a] = copia; }
    else rows.splice(a, 0, copia);
  }
  avisarPestanas(name);
}
// Guarda una fila (se usa dentro de enTx) y dice en qué orden quedó.
async function poner(name, row){ const f = { row, sec: ++_sec }; await ddb.table(name).put(row); return f; }
// v372 (Saltillo 15-dic: 3 verificaciones se perdieron): leer y escribir un documento en UNA transacción, para que
// la subida a la nube (marcarLimpio) o la bajada (pullRemote) no escriban encima de lo que la app guardó en ese instante.
function enTx(name, fn){ return ddb.transaction('rw', ddb.table(name), fn); }
const copiar = typeof structuredClone === 'function' ? structuredClone : (x => JSON.parse(JSON.stringify(x)));
// Copia completa de un dato sencillo (texto, números, listas y objetos); algo raro (fechas, etc.) va con structuredClone.
function clonar(v){
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) { const n = v.length, o = new Array(n); for (let i = 0; i < n; i++) { const x = v[i]; o[i] = (x === null || typeof x !== 'object') ? x : clonar(x); } return o; }
  const pr = Object.getPrototypeOf(v);
  if (pr !== Object.prototype && pr !== null) return copiar(v);
  const o = {}; for (const k of Object.keys(v)) { const x = v[k]; o[k] = (x === null || typeof x !== 'object') ? x : clonar(x); } return o;
}
const META = new Set(['_dirty', '_updatedAt', '_deleted', '_synced', '_campos']);
const _limpia = new WeakMap(); // fila -> { c: sin los datos internos, n: campos que son listas u objetos }
function copiaDe(row){
  let l = _limpia.get(row);
  if (!l) { const c = {}; let n = null; for (const k of Object.keys(row)) { if (META.has(k)) continue; const x = row[k]; c[k] = x; if (x !== null && typeof x === 'object') (n || (n = [])).push(k); } l = { c, n }; _limpia.set(row, l); }
  const o = { ...l.c };
  if (l.n) for (const k of l.n) o[k] = clonar(l.c[k]);
  return o;
}
function aDocs(rows){ return { docs: rows.map(r => ({ id: r.id, data: () => copiaDe(r) })) }; }

function stripMeta(row){
  const { _dirty, _updatedAt, _deleted, _synced, _campos, ...rest } = row;
  return rest;
}

// v357: qué campos cambió ESTE celular desde la última vez que el documento quedó sincronizado.
// Al subir, solo esos campos se ponen encima de lo que ya hay en la nube; así un celular que sube tarde
// (sin señal) no borra lo que otro hizo mientras (p. ej. la verificación de Dirección, Escobedo 5-dic).
// '*' = se sube completo, como antes (documento nuevo, borrado o pendiente de una versión anterior).
const mismoValor = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function camposCambiados(existing, nuevo, soloEstos){
  if (!existing || existing._deleted) return soloEstos ? Object.keys(soloEstos).filter(k => k !== 'id') : '*';
  let prev = [];
  if (existing._dirty) { if (!Array.isArray(existing._campos)) return '*'; prev = existing._campos; }
  const s = new Set(prev);
  const ks = new Set([...Object.keys(stripMeta(existing)), ...Object.keys(stripMeta(nuevo))]);
  for (const k of ks) { if (k !== 'id' && !mismoValor(existing[k], nuevo[k])) s.add(k); }
  return [...s];
}

async function emit(name, listener){
  let rows = (await leerTabla(name)).filter(r => !r._deleted);
  if (listener.where) { const [field, , val] = listener.where; rows = rows.filter(r => r[field] === val); }
  listener.cb(aDocs(rows));
}

function notify(name){
  (listeners[name] || []).forEach(l => emit(name, l));
}

function makeDocRef(name, id){
  return {
    id,
    async set(data, opts){
      const f = await enTx(name, async () => {
        const existing = await ddb.table(name).get(id);
        const merged = (opts && opts.merge) ? { ...(existing || {}), ...data } : { ...data };
        const row = { ...merged, id, modulo: merged.modulo ?? existing?.modulo ?? null, _dirty: true, _updatedAt: new Date().toISOString(), _deleted: false };
        row._campos = camposCambiados(existing, row, (opts && opts.merge) ? data : null);
        return poner(name, row);
      }); aplicar(name, [f]);
      notify(name);
      kickSync();
    },
    async update(data){
      const f = await enTx(name, async () => {
        const ex = await ddb.table(name).get(id);
        const existing = ex || {};
        const row = { ...existing, ...data, id, _dirty: true, _updatedAt: new Date().toISOString() };
        row._campos = camposCambiados(ex, row, data);
        return poner(name, row);
      }); aplicar(name, [f]);
      notify(name);
      kickSync();
    },
    async get(){
      // OJO: si el documento no existe se regresa { id, exists:false } SIN propiedad `data`
      // (a propósito) — el código de la app usa el patrón `if(r && r.data) r.data()...`,
      // igual que el wrapper original, así que `data` debe faltar por completo cuando no hay doc.
      const row = await ddb.table(name).get(id);
      if (!row || row._deleted) return { id, exists: false };
      return { id, exists: true, data: () => stripMeta(row) };
    },
    async delete(){
      const f = await enTx(name, async () => {
        const existing = await ddb.table(name).get(id);
        return existing ? poner(name, { ...existing, _deleted: true, _dirty: true, _updatedAt: new Date().toISOString(), _campos: '*' }) : null;
      });
      if (f) {
        aplicar(name, [f]);
        notify(name);
        kickSync();
      }
    }
  };
}

function makeCollectionRef(name){
  return {
    doc(id){ return makeDocRef(name, id); },
    where(field, op, val){
      return {
        async get(){
          const rows = (await leerTabla(name)).filter(r => !r._deleted && r[field] === val);
          return aDocs(rows);
        },
        onSnapshot(cb){
          listeners[name] = listeners[name] || [];
          const l = { where: [field, op, val], cb };
          listeners[name].push(l);
          emit(name, l);
          return () => { listeners[name] = listeners[name].filter(x => x !== l); };
        }
      };
    },
    async get(){
      const rows = (await leerTabla(name)).filter(r => !r._deleted);
      return aDocs(rows);
    },
    onSnapshot(cb){
      listeners[name] = listeners[name] || [];
      const l = { where: null, cb };
      listeners[name].push(l);
      emit(name, l);
      return () => { listeners[name] = listeners[name].filter(x => x !== l); };
    }
  };
}

export const db = {
  // Nota: las colecciones deben estar en COLLECTIONS (arriba) para tener tabla local en
  // IndexedDB. Si agregas una colección nueva en app.js, agrégala también a esa lista.
  collection(name){
    return makeCollectionRef(name);
  }
};

// ===== Estado de sincronización (para mostrar en la UI) =====
export const syncState = { pendientes: 0, enLinea: navigator.onLine, sincronizando: false, ultimaSync: null };
const syncListeners = new Set();
export function onSyncStateChange(cb){ syncListeners.add(cb); cb(syncState); return () => syncListeners.delete(cb); }
function touchSyncState(patch){ Object.assign(syncState, patch); syncListeners.forEach(cb => cb(syncState)); }

// v241: último error de subida por documento, para poder ver por qué algo se queda "por sincronizar".
const syncErrores = {};
export async function pendientesDetalle(){
  const out = [];
  for (const c of COLLECTIONS) {
    if (!ddb.tables.some(t => t.name === c)) continue;
    const rows = (await leerTabla(c)).filter(r => r._dirty);
    rows.forEach(r => out.push({ collection: c, id: r.id, modulo: r.modulo ?? null, cuando: r._updatedAt || '', borrado: !!r._deleted,
      error: syncErrores[c + '/' + r.id] || '',
      resumen: [r.tipo, r.itemNombre, r.cantidad, r.descripcion, r.calle, r.nota, r.nombre].filter(x => x !== undefined && x !== null && x !== '').join(' · ').slice(0, 160) }));
  }
  return out;
}
async function countPendingSafe(){
  let n = 0;
  for (const c of COLLECTIONS) {
    if (!ddb.tables.some(t => t.name === c)) continue;
    const rows = await leerTabla(c);
    n += rows.filter(r => r._dirty).length;
  }
  return n;
}

let syncTimer = null;
let contarTimer = null;
function kickSync(){
  if (contarTimer) clearTimeout(contarTimer); // v369: varias escrituras seguidas se cuentan una sola vez
  contarTimer = setTimeout(() => countPendingSafe().then(n => touchSyncState({ pendientes: n })), 400);
  if (!supabaseReady) return;
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(syncAll, 600); // agrupa varias escrituras seguidas en una sola sincronización
}

// Sube lo capturado en este teléfono. La hora que se guarda en la nube es la hora de SUBIDA (no la
// de captura): así, lo que se anotó sin internet y se sube horas después sí les llega a los demás
// teléfonos (antes podía quedar "atrás" de su última sincronización y nunca descargarse).
// x = { row, payload, modulo }: lo que se subió. Queda en el celular tal como quedó en la nube (con la mezcla).
async function marcarLimpio(name, x, ts){
  const row = x.row;
  const f = await enTx(name, async () => {
    const actual = await ddb.table(name).get(row.id);
    // Si mientras se subía alguien volvió a cambiar el documento, se deja pendiente para la próxima vuelta.
    if (actual && actual._updatedAt !== row._updatedAt) return null;
    return poner(name, { ...x.payload, id: row.id, modulo: x.modulo, _dirty: false, _synced: true, _deleted: !!row._deleted, _updatedAt: ts });
  });
  if (f) aplicar(name, [f]);
}
// v357: para cada documento con campos cambiados, se trae lo que hay en la nube y solo se ponen encima esos campos.
// Si otro aparato lo borró mientras, se respeta el borrado (no se revive: podría volver a descontar material).
async function prepararLote(sb, name, lote){
  const conCampos = lote.filter(r => Array.isArray(r._campos) && !r._deleted);
  const remotos = new Map();
  if (conCampos.length) {
    const { data, error } = await sb.from('docs').select('id,payload,updated_at,deleted,modulo').eq('collection', name).in('id', conCampos.map(r => r.id));
    if (error) throw error;
    (data || []).forEach(d => remotos.set(d.id, d));
  }
  const subir = [];
  let cambioLocal = false;
  for (const row of lote) {
    const r = Array.isArray(row._campos) && !row._deleted ? remotos.get(row.id) : null;
    if (r && r.deleted) {
      const f = await enTx(name, async () => {
        const actual = await ddb.table(name).get(row.id);
        return actual && actual._updatedAt === row._updatedAt ? poner(name, { ...(r.payload || {}), id: r.id, modulo: r.modulo ?? null, _dirty: false, _synced: true, _deleted: true, _updatedAt: r.updated_at }) : null;
      });
      if (f) { aplicar(name, [f]); cambioLocal = true; }
      continue;
    }
    if (r) {
      const loc = stripMeta(row), m = { ...(r.payload || {}) };
      for (const k of row._campos) { if (k in loc) m[k] = loc[k]; else delete m[k]; }
      m.id = row.id;
      if (!mismoValor(m, loc)) cambioLocal = true;
      subir.push({ row, payload: m, modulo: m.modulo ?? row.modulo ?? r.modulo ?? null });
    } else subir.push({ row, payload: stripMeta(row), modulo: row.modulo ?? null });
  }
  return { subir, cambioLocal };
}
async function pushDirty(){
  const sb = getSupabase();
  if (!sb) return;
  for (const name of COLLECTIONS) {
    if (!ddb.tables.some(t => t.name === name)) continue;
    const rows = await leerTabla(name);
    const dirty = rows.filter(r => r._dirty);
    for (let k = 0; k < dirty.length; k += 200) {
      const lote = dirty.slice(k, k + 200);
      let prep;
      try { prep = await prepararLote(sb, name, lote); }
      catch (e) { console.warn('No se pudo revisar la nube antes de subir', name, e.message); continue; } // se reintenta en la próxima vuelta
      const { subir, cambioLocal } = prep;
      if (!subir.length) { if (cambioLocal) notify(name); continue; }
      const ts = new Date().toISOString();
      const aFila = x => ({ collection: name, id: x.row.id, modulo: x.modulo, payload: x.payload, updated_at: ts, deleted: !!x.row._deleted });
      const { error } = await sb.from('docs').upsert(subir.map(aFila), { onConflict: 'collection,id' });
      if (!error) { for (const x of subir){ delete syncErrores[name + '/' + x.row.id]; await marcarLimpio(name, x, ts); } if (cambioLocal) notify(name); continue; }
      // Si el lote falla (p. ej. un documento sin permiso), se sube uno por uno para no atorar a los demás.
      for (const x of subir) {
        const row = x.row;
        const t1 = new Date().toISOString();
        const r = await sb.from('docs').upsert({ ...aFila(x), updated_at: t1 }, { onConflict: 'collection,id' });
        if (!r.error){ delete syncErrores[name + '/' + row.id]; await marcarLimpio(name, x, t1); }
        // v225: un cambio de un coordinador a un préstamo ajeno la nube lo rechaza siempre (no es de su módulo);
        // la app ya lo vuelve a mandar como evento, así que se deja de reintentar para que no quede "por sincronizar".
        else if (name === 'prestamos' && /row-level security|permission|policy/i.test(r.error.message || '')) await marcarLimpio(name, x, t1);
        else { syncErrores[name + '/' + row.id] = r.error.message || String(r.error); console.warn('No se pudo subir', name, row.id, r.error.message); }
      }
      if (cambioLocal) notify(name);
    }
  }
}

// v391: guarda un grupo de documentos que bajaron de la nube en UNA transacción (v372: la revisión y la escritura juntas, ver
// enTx). Mismas reglas de siempre, documento por documento: no se toca lo que ya está igual, lo que este celular tiene más
// nuevo ni lo que tiene pendiente por subir.
// v392: cuántas veces ha bajado algo nuevo (el Hoy de Dirección lo usa para saber si su lista ya quedó vieja).
let _bajadas = 0;
export const datosBajados = () => _bajadas;
async function guardarBajados(col, lista){
  const filas = await enTx(col, async () => {
    const T = ddb.table(col), locales = await T.bulkGet(lista.map(r => r.id)), out = [], poneYa = [];
    lista.forEach((remote, i) => {
      const local = locales[i], tRemoto = new Date(remote.updated_at).getTime(), tLocal = local ? new Date(local._updatedAt || 0).getTime() : 0;
      if (local && (local._dirty || tLocal === tRemoto || tRemoto < tLocal)) return;
      const row = { ...remote.payload, id: remote.id, modulo: remote.modulo, _dirty: false, _synced: true, _deleted: !!remote.deleted, _updatedAt: remote.updated_at };
      out.push({ row, sec: ++_sec }); poneYa.push(row);
    });
    if (poneYa.length) await T.bulkPut(poneYa);
    return out;
  });
  if (!filas.length) return false;
  aplicar(col, filas);
  _bajadas++;
  return true;
}

// Descarga lo nuevo de la nube, por páginas (Supabase entrega máx. 1000 por consulta) y con un
// margen de 5 minutos hacia atrás para no perder nada por diferencias de hora entre teléfonos.
async function pullRemote(){
  const sb = getSupabase();
  if (!sb) return;
  const metaKey = 'lastSync';
  const meta = await ddb.table('_meta').get(metaKey);
  // Una sola vez tras esta actualización: descarga TODO de nuevo, para recuperar capturas hechas sin
  // internet que la versión anterior pudo haberse saltado.
  // v265: se repite el repaso completo (resyncV3) porque la descarga por páginas se saltaba documentos
  // que tenían la misma hora de subida justo en el corte de página (se suben en lotes con la misma hora).
  const repaso = await ddb.table('_meta').get('resyncV3');
  const ultima = (meta && repaso) ? meta.value : null;
  let cursor = ultima ? new Date(new Date(ultima).getTime() - 5 * 60 * 1000).toISOString() : '1970-01-01T00:00:00.000Z';
  let maxVisto = ultima;
  const touched = new Set();
  for (let pagina = 0; pagina < 200; pagina++) {
    const { data, error } = await sb.from('docs').select('*').gt('updated_at', cursor).order('updated_at', { ascending: true }).limit(1000);
    if (error || !data) break;
    // v391: lo que llega se guarda por grupos (antes, una transacción por documento: la primera vez tardaba minutos).
    const grupos = new Map();
    for (const remote of data) {
      if (!COLLECTIONS.includes(remote.collection)) COLLECTIONS.push(remote.collection);
      if (!ddb.tables.some(t => t.name === remote.collection)) continue; // colección desconocida en el schema local, se ignora
      if (NO_DESCARGAR.has(remote.collection)) continue; // las fotos se bajan solo al abrirlas
      if (!grupos.has(remote.collection)) grupos.set(remote.collection, []);
      grupos.get(remote.collection).push(remote);
    }
    for (const [col, lista] of grupos) {
      for (let k = 0; k < lista.length; k += 250) { if (await guardarBajados(col, lista.slice(k, k + 250))) touched.add(col); }
    }
    if (data.length) {
      const ultimo = data[data.length - 1].updated_at;
      if (!maxVisto || new Date(ultimo) > new Date(maxVisto)) maxVisto = ultimo;
      // v265: la siguiente página empieza 1 ms ANTES de la última hora vista, para no saltarse los
      // documentos del mismo lote (misma hora) que quedaron del otro lado del corte de página.
      // Los que ya se bajaron se brincan solos ("ya lo tenemos igual").
      const atras = new Date(new Date(ultimo).getTime() - 1).toISOString();
      if (data.length === 1000 && new Date(data[0].updated_at).getTime() === new Date(ultimo).getTime()) {
        // Página completa con una sola hora (no debería pasar: los lotes son de 200): se avanza por posición.
        const { data: resto } = await sb.from('docs').select('*').eq('updated_at', ultimo).range(1000, 5999);
        for (const remote of (resto || [])) {
          if (!ddb.tables.some(t => t.name === remote.collection) || NO_DESCARGAR.has(remote.collection)) continue;
          let bajo = false;
          await enTx(remote.collection, async () => {
            const local = await ddb.table(remote.collection).get(remote.id);
            if (local && (local._dirty || new Date(local._updatedAt || 0).getTime() > new Date(remote.updated_at).getTime())) return;
            await ddb.table(remote.collection).put({ ...remote.payload, id: remote.id, modulo: remote.modulo, _dirty: false, _synced: true, _deleted: !!remote.deleted, _updatedAt: remote.updated_at }); bajo = true;
          });
          if (bajo) { tocar(remote.collection); touched.add(remote.collection); }
        }
        cursor = ultimo;
      } else cursor = atras;
    }
    if (data.length < 1000) break;
  }
  if (maxVisto && maxVisto !== ultima) await ddb.table('_meta').put({ key: metaKey, value: maxVisto });
  if (!repaso) await ddb.table('_meta').put({ key: 'resyncV3', value: new Date().toISOString() });
  touched.forEach(notify);
}

// Trae de la nube documentos por id (p. ej. fotos que se tomaron en otro celular).
export async function buscarRemotos(collection, ids){
  const locales = [];
  for (const id of ids) { const r = await ddb.table(collection).get(id); if (r && !r._deleted) locales.push(stripMeta(r)); }
  if (locales.length === ids.length) return locales;
  const sb = getSupabase();
  if (!sb) return locales;
  const { data, error } = await sb.from('docs').select('*').eq('collection', collection).in('id', ids);
  if (error || !data) return locales;
  return data.filter(d => !d.deleted).map(d => ({ ...d.payload, id: d.id }));
}

// v360 (Saltillo, cierre del lun 7: el celular no tenía el cierre del sábado y descontó dos veces): antes del cierre
// y de la hoja del día, ¿este celular tiene lo último de su módulo? Sube lo pendiente, baja lo nuevo y le pregunta a
// la nube por los cierres, movimientos y hojas (de corte y del día) más recientes del módulo: si alguno no está en el
// celular (o está más viejo), vuelve a bajar y revisa otra vez. Sin internet no se puede saber: {sinSenal:true}.
async function esperarSync(ms){ const t0 = Date.now(); while (syncing && Date.now() - t0 < ms) await new Promise(r => setTimeout(r, 250)); }
export async function revisarAlDia(modulo){
  const sb = getSupabase();
  if (!sb || !supabaseReady || !navigator.onLine) return { ok: false, sinSenal: true };
  const revisar = async () => { let n = 0;
    for (const [c, lim] of [['cierres', 20], ['movimientos', 300], ['piezasPrueba', 40]]) {
      if (!ddb.tables.some(t => t.name === c)) continue;
      const { data, error } = await sb.from('docs').select('id,updated_at,deleted').eq('collection', c).eq('modulo', modulo).order('updated_at', { ascending: false }).limit(lim);
      if (error || !data) throw new Error(error ? error.message : 'sin respuesta');
      for (const d of data) {
        const l = await ddb.table(c).get(d.id);
        if (!l) { if (!d.deleted) n++; continue; }
        if (!l._dirty && new Date(l._updatedAt || 0).getTime() < new Date(d.updated_at).getTime()) n++;
      }
    }
    return n; };
  try {
    await esperarSync(20000); await syncAll();
    let n = await revisar();
    if (n) { await esperarSync(20000); await syncAll(); n = await revisar(); }
    return { ok: !n, faltan: n };
  } catch (e) { return { ok: false, sinSenal: true, error: e.message }; }
}

let syncing = false;
// v391: la nube avisa por CADA documento que alguien sube (una captura son 10 o 30 avisos). Se juntan en una sola bajada, y si
// el aviso llega a media sincronización se vuelve a bajar al terminar (antes ese aviso se perdía hasta 30 s después).
let avisoTimer = null, otraVuelta = false;
function avisoNube(){
  if (syncing) { otraVuelta = true; return; }
  if (avisoTimer) return;
  avisoTimer = setTimeout(() => { avisoTimer = null; syncAll(); }, 1200);
}
export async function syncAll(){
  if (!supabaseReady) return;
  if (syncing) { otraVuelta = true; return; } // lo que se captura a media sincronización sube al terminar (antes esperaba hasta 30 s)
  syncing = true; otraVuelta = false;
  touchSyncState({ sincronizando: true });
  try{
    await pushDirty();
    await pullRemote();
    touchSyncState({ ultimaSync: new Date().toISOString() });
  } catch (e) {
    console.warn('Fallo de sincronización (se reintentará):', e.message);
  } finally {
    syncing = false;
    const n = await countPendingSafe();
    touchSyncState({ sincronizando: false, pendientes: n });
    if (otraVuelta) { otraVuelta = false; avisoNube(); }
  }
}

export function initSync(){
  window.addEventListener('online', () => { touchSyncState({ enLinea: true }); syncAll(); });
  window.addEventListener('offline', () => touchSyncState({ enLinea: false }));
  countPendingSafe().then(n => touchSyncState({ pendientes: n }));
  if (supabaseReady) {
    syncAll();
    setInterval(syncAll, 30000); // respaldo por si se pierde el evento 'online' o el realtime
    try {
      const sb = getSupabase();
      sb.channel('docs-changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, avisoNube)
        .subscribe();
    } catch (e) { /* realtime es un extra; si falla, el polling de 30s sigue funcionando */ }
  }
}
