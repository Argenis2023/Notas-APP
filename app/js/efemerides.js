// Efemérides y fechas especiales. Vienen precargadas (Venezuela) y la docente puede ocultarlas, cambiarles el texto o agregar las suyas.
// Los cambios se guardan en la configuración (campo "efemerides"): { ocultas: [id], cambios: { id: { titulo, nota } }, propias: [{ id, mes, dia, titulo, nota }] }.

export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const ORDINAL = ['', 'primer', 'segundo', 'tercer', 'cuarto'];

// "dia" es un día fijo del mes. "domingo" es el enésimo domingo del mes (fecha móvil).
export const BASE = [
  { id: 'e-01-01', mes: 1, dia: 1, titulo: 'Año Nuevo' },
  { id: 'e-01-06', mes: 1, dia: 6, titulo: 'Día de Reyes' },
  { id: 'e-01-15', mes: 1, dia: 15, titulo: 'Día del Maestro' },
  { id: 'e-01-30', mes: 1, dia: 30, titulo: 'Día Escolar de la Paz y la No Violencia' },
  { id: 'e-02-12', mes: 2, dia: 12, titulo: 'Día de la Juventud', nota: 'Batalla de La Victoria, 1814.' },
  { id: 'e-02-14', mes: 2, dia: 14, titulo: 'Día del Amor y la Amistad' },
  { id: 'e-03-08', mes: 3, dia: 8, titulo: 'Día Internacional de la Mujer' },
  { id: 'e-03-22', mes: 3, dia: 22, titulo: 'Día Mundial del Agua' },
  { id: 'e-04-19', mes: 4, dia: 19, titulo: 'Movimiento Precursor de la Independencia', nota: 'Feriado nacional.' },
  { id: 'e-04-22', mes: 4, dia: 22, titulo: 'Día de la Tierra' },
  { id: 'e-04-23', mes: 4, dia: 23, titulo: 'Día del Idioma y del Libro' },
  { id: 'e-05-01', mes: 5, dia: 1, titulo: 'Día del Trabajador', nota: 'Feriado nacional.' },
  { id: 'e-05-d2', mes: 5, domingo: 2, titulo: 'Día de la Madre' },
  { id: 'e-06-05', mes: 6, dia: 5, titulo: 'Día Mundial del Ambiente' },
  { id: 'e-06-24', mes: 6, dia: 24, titulo: 'Batalla de Carabobo', nota: 'Feriado nacional.' },
  { id: 'e-06-d3', mes: 6, domingo: 3, titulo: 'Día del Padre' },
  { id: 'e-07-05', mes: 7, dia: 5, titulo: 'Día de la Independencia', nota: 'Firma del Acta de la Independencia. Feriado nacional.' },
  { id: 'e-07-24', mes: 7, dia: 24, titulo: 'Natalicio del Libertador Simón Bolívar', nota: 'Feriado nacional.' },
  { id: 'e-07-d3', mes: 7, domingo: 3, titulo: 'Día del Niño' },
  { id: 'e-08-03', mes: 8, dia: 3, titulo: 'Día de la Bandera' },
  { id: 'e-09-21', mes: 9, dia: 21, titulo: 'Día Internacional de la Paz' },
  { id: 'e-10-12', mes: 10, dia: 12, titulo: 'Día de la Resistencia Indígena', nota: 'Feriado nacional.' },
  { id: 'e-10-26', mes: 10, dia: 26, titulo: 'Natalicio de José Gregorio Hernández' },
  { id: 'e-12-10', mes: 12, dia: 10, titulo: 'Día de los Derechos Humanos' },
  { id: 'e-12-17', mes: 12, dia: 17, titulo: 'Paso a la inmortalidad del Libertador Simón Bolívar' },
  { id: 'e-12-25', mes: 12, dia: 25, titulo: 'Navidad' },
];

const pad = n => String(n).padStart(2, '0');
const diasDelMes = (anio, mes) => new Date(Date.UTC(anio, mes, 0)).getUTCDate();

// Ajustes guardados, leídos con cuidado: lo que venga mal formado se ignora.
export function leerAjustes(raw) {
  let r = raw;
  if (typeof r === 'string') { try { r = JSON.parse(r); } catch { r = null; } }
  if (!r || typeof r !== 'object') r = {};
  const texto = v => (typeof v === 'string' ? v.trim() : '');
  const ocultas = Array.isArray(r.ocultas) ? r.ocultas.filter(x => typeof x === 'string') : [];
  const cambios = {};
  if (r.cambios && typeof r.cambios === 'object') {
    for (const [id, c] of Object.entries(r.cambios)) if (c && typeof c === 'object') cambios[id] = { titulo: texto(c.titulo), nota: texto(c.nota) };
  }
  const propias = (Array.isArray(r.propias) ? r.propias : []).filter(p => p && typeof p.id === 'string' && Number.isInteger(p.mes) && p.mes >= 1 && p.mes <= 12
    && Number.isInteger(p.dia) && p.dia >= 1 && p.dia <= diasDelMes(2024, p.mes) && texto(p.titulo))
    .map(p => ({ id: p.id, mes: p.mes, dia: p.dia, titulo: texto(p.titulo), nota: texto(p.nota) }));
  return { ocultas, cambios, propias };
}

// Lista completa (precargadas con los cambios aplicados, más las propias), ordenada por mes y día.
export function listaEfemerides(raw) {
  const a = leerAjustes(raw);
  const base = BASE.map(b => {
    const c = a.cambios[b.id];
    return { ...b, titulo: (c && c.titulo) || b.titulo, nota: c ? c.nota : (b.nota || ''), nota0: b.nota || '', titulo0: b.titulo, editada: !!(c && (c.titulo || c.nota !== (b.nota || ''))), propia: false, oculta: a.ocultas.includes(b.id) };
  });
  const propias = a.propias.map(p => ({ ...p, propia: true, oculta: false, editada: false }));
  const orden = e => e.mes * 100 + (e.dia || 40 + e.domingo);
  return [...base, ...propias].sort((x, y) => orden(x) - orden(y) || x.titulo.localeCompare(y.titulo, 'es'));
}

// Fecha ('AAAA-MM-DD') de una efeméride en un año dado.
export function fechaEn(e, anio) {
  if (e.domingo) {
    const primero = new Date(Date.UTC(anio, e.mes - 1, 1)).getUTCDay();
    const dia = 1 + ((7 - primero) % 7) + 7 * (e.domingo - 1);
    return dia <= diasDelMes(anio, e.mes) ? `${anio}-${pad(e.mes)}-${pad(dia)}` : null;
  }
  return e.dia <= diasDelMes(anio, e.mes) ? `${anio}-${pad(e.mes)}-${pad(e.dia)}` : null;
}

// Cómo se dice la fecha: "12 de febrero" o "segundo domingo de mayo".
export const textoFecha = e => (e.domingo ? `${ORDINAL[e.domingo]} domingo de ${MESES[e.mes - 1]}` : `${e.dia} de ${MESES[e.mes - 1]}`);

const utc = f => Date.parse(f + 'T00:00:00Z');
const DIA = 86400000;

// Efemérides visibles (no ocultas) que caen entre hoy y dentro de "dias" días, con su fecha y los días que faltan.
export function proximasEfemerides(lista, hoyIso, dias = 30) {
  const anio = +hoyIso.slice(0, 4);
  const salida = [];
  for (const e of lista.filter(x => !x.oculta)) {
    for (const a of [anio, anio + 1]) {
      const f = fechaEn(e, a);
      if (!f) continue;
      const falta = Math.round((utc(f) - utc(hoyIso)) / DIA);
      if (falta >= 0 && falta <= dias) salida.push({ ...e, fecha: f, falta });
    }
  }
  return salida.sort((x, y) => x.falta - y.falta || x.titulo.localeCompare(y.titulo, 'es'));
}

export const efemeridesDeHoy = (lista, hoyIso) => proximasEfemerides(lista, hoyIso, 0);

// Guardado: devuelve los ajustes nuevos (sin tocar los anteriores).
export function ajustesNuevos(raw, cambio) {
  const a = leerAjustes(raw);
  const r = { ocultas: [...a.ocultas], cambios: { ...a.cambios }, propias: [...a.propias] };
  if (cambio.ocultar) { if (!r.ocultas.includes(cambio.ocultar)) r.ocultas.push(cambio.ocultar); }
  if (cambio.mostrar) r.ocultas = r.ocultas.filter(x => x !== cambio.mostrar);
  if (cambio.editar) {
    const { id, titulo, nota } = cambio.editar;
    const b = BASE.find(x => x.id === id);
    if (b) {
      const t = String(titulo || '').trim(), n = String(nota || '').trim();
      if ((!t || t === b.titulo) && n === (b.nota || '')) delete r.cambios[id];
      else r.cambios[id] = { titulo: t === b.titulo ? '' : t, nota: n };
    } else {
      r.propias = r.propias.map(p => (p.id === id ? { ...p, titulo: String(titulo || '').trim() || p.titulo, nota: String(nota || '').trim() } : p));
    }
  }
  if (cambio.restablecer) delete r.cambios[cambio.restablecer];
  if (cambio.agregar) r.propias.push(cambio.agregar);
  if (cambio.quitar) r.propias = r.propias.filter(p => p.id !== cambio.quitar);
  return r;
}
