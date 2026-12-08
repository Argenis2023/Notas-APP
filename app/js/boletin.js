// Boletín informativo: cálculos para la guía de copia de cada estudiante. Funciones puras sobre el snapshot.
// La docente pasa a mano estos datos a las hojas impresas del colegio; la app solo los junta y los calcula.
import { promedioGeneral, resumenAsistencia, logroEstudiante, esDebil, notaAsignatura } from './analisis.js';
import { calcularEdad, textoEdad, nombreSexo } from './edad.js';

// Escala de estimación del colegio: igual para todos los grados y lapsos.
export const ESCALA = [
  { letra: 'A', desde: 19, hasta: 20, nombre: 'Excelente' },
  { letra: 'B', desde: 16, hasta: 18, nombre: 'Muy bueno' },
  { letra: 'C', desde: 12, hasta: 15, nombre: 'Bueno' },
  { letra: 'D', desde: 10, hasta: 11, nombre: 'En proceso' },
  { letra: 'E', desde: 0, hasta: 9, nombre: 'No consolidado' },
];
export const literalDe = nota => (typeof nota !== 'number' ? null : (ESCALA.find(x => nota >= x.desde) || ESCALA[ESCALA.length - 1]).letra);
export const NOTA_MINIMA_PROMOCION = 10; // 9 o menos (letra E) es no promovido

const ROMANOS = ['', 'I', 'II', 'III', 'IV', 'V'];
export const romano = n => ROMANOS[n] || String(n);

// ---------- nota final del año ----------
// Promedio de los promedios generales de los tres lapsos, redondeado. Si falta algún lapso, no hay nota final todavía.
export function notaFinal(s, estId) {
  const lapsos = s.lapsos.map(l => ({ lapso: l, prom: promedioGeneral(s, l.id, estId) }));
  const con = lapsos.filter(x => x.prom !== null);
  const faltan = lapsos.filter(x => x.prom === null).map(x => x.lapso.numero);
  const media = con.length ? con.reduce((a, x) => a + x.prom, 0) / con.length : null;
  const final = media !== null && !faltan.length ? Math.round(media) : null;
  return { lapsos, faltan, media, final, parcial: media === null ? null : Math.round(media), literal: literalDe(final), promovido: final === null ? null : final >= NOTA_MINIMA_PROMOCION };
}

// ---------- grado siguiente ----------
const PALABRAS = { primer: 1, primero: 1, segundo: 2, tercer: 3, tercero: 3, cuarto: 4, quinto: 5, sexto: 6 };
const sinAcentos = t => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export function gradoNumero(texto) {
  const t = sinAcentos(texto);
  const d = t.match(/\d+/);
  if (d) return parseInt(d[0], 10);
  for (const [w, n] of Object.entries(PALABRAS)) if (new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(t)) return n;
  return null;
}
// De 1.º a 5.º grado hay siguiente grado de primaria. De 6.º en adelante, o si no se entiende, queda para escribirlo.
export function gradoSiguiente(texto) {
  const n = gradoNumero(texto);
  return n && n >= 1 && n <= 5 ? n + 1 : null;
}
export const textoGrado = n => `${n}° grado`;

// ---------- asistencia del lapso para el boletín ----------
// Días hábiles: los del calendario escolar (los escribe la docente en Ajustes). Inasistencias: faltas y justificadas.
export function asistenciaBoletin(s, lapso, estId) {
  const habiles = typeof lapso.dias_habiles === 'number' && lapso.dias_habiles > 0 ? lapso.dias_habiles : null;
  const r = resumenAsistencia(s, lapso, estId);
  const inasistencias = r.faltas + r.justificadas;
  const asistencias = habiles === null ? null : Math.max(0, habiles - inasistencias);
  const avisos = [];
  if (habiles !== null && r.dias > habiles) avisos.push(`Hay lista en ${r.dias} días y los días hábiles son ${habiles}. Revisa el número de días hábiles en Ajustes.`);
  else if (habiles !== null && r.dias < habiles) avisos.push(`Solo hay lista en ${r.dias} de los ${habiles} días hábiles. Los días sin lista cuentan como asistencia.`);
  if (habiles === null) avisos.push('Falta escribir los días hábiles de este lapso en Ajustes.');
  return { habiles, asistencias, inasistencias, diasConLista: r.dias, avisos };
}

// ---------- proyecto de aprendizaje ----------
const enRango = (l, f) => !l.fecha_inicio || !l.fecha_fin || (f >= l.fecha_inicio && f <= l.fecha_fin);
// Proyectos escritos en las planificaciones de ese lapso, sin repetir, en el orden en que se dieron.
export function proyectosDelLapso(planificaciones, seccionId, lapso) {
  const vistos = new Set(), out = [];
  const filas = planificaciones.filter(p => p.seccion_id === seccionId && p.proyecto && p.proyecto.trim() && (!p.fecha || enRango(lapso, p.fecha)))
    .sort((a, b) => String(a.fecha || '').localeCompare(String(b.fecha || '')));
  for (const p of filas) {
    const t = p.proyecto.trim(), k = sinAcentos(t).replace(/\s+/g, ' ');
    if (!vistos.has(k)) { vistos.add(k); out.push(t); }
  }
  return out;
}

// ---------- recomendación del docente (borrador sin IA) ----------
const lista = arr => (arr.length <= 1 ? arr.join('') : `${arr.slice(0, -1).join(', ')} y ${arr[arr.length - 1]}`);
const minus = t => (t ? t.charAt(0).toLowerCase() + t.slice(1) : t);
export function borradorRecomendacion(s, estudiante, lapsoId) {
  const debiles = [];
  let hayNotas = false;
  for (const a of s.asignaturas) {
    if (notaAsignatura(s, a.id, lapsoId, estudiante.id) === null) continue;
    hayNotas = true;
    for (const l of logroEstudiante(s, a.id, lapsoId, estudiante.id)) if (esDebil(l.pct, s)) debiles.push({ pct: l.pct, texto: `${minus(l.clave)} (${a.nombre})` });
  }
  if (!hayNotas) return '';
  if (!debiles.length) return 'Continuar fortaleciendo lo aprendido con lectura diaria y práctica en casa, con el acompañamiento del representante.';
  const top = debiles.sort((a, b) => a.pct - b.pct).slice(0, 3).map(x => x.texto);
  return `Se recomienda reforzar en casa: ${lista(top)}. Practicar un poco cada día, con ejercicios cortos y el acompañamiento del representante.`;
}

// ---------- datos de la portada ----------
const AJUSTES = '#/ajustes?c=colegio';
export const fechaNumerica = iso => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.split('-').reverse().join('/') : '');

// Cada campo: { etiqueta, valor, donde } donde "donde" es la dirección para completarlo si falta.
export function portada(s, e, hoyIso) {
  const ficha = `#/estudiantes/${e.id}`;
  const inst = s.inst || {};
  const campo = (etiqueta, valor, donde) => ({ etiqueta, valor: valor === null || valor === undefined ? '' : String(valor).trim(), donde });
  const edad = e.fecha_nacimiento && calcularEdad(e.fecha_nacimiento, hoyIso) ? textoEdad(e.fecha_nacimiento, hoyIso) : '';
  return {
    periodoEscolar: campo('Periodo escolar', s.seccion.anio_escolar, AJUSTES),
    grupos: [
      { titulo: 'Datos de identificación del estudiante', campos: [
        campo('Nombres y apellidos', e.nombre_completo, ficha),
        campo('Cédula escolar', e.cedula_escolar, ficha),
        campo('Cédula de identidad', e.cedula, ficha),
        campo('Fecha de nacimiento', fechaNumerica(e.fecha_nacimiento), ficha),
        campo('Lugar de nacimiento', e.lugar_nacimiento, ficha),
        campo('Grado', s.seccion.grado, AJUSTES),
        campo('Sección', s.seccion.nombre, AJUSTES),
        campo('Edad', edad, ficha),
        campo('Género', nombreSexo(e.sexo), ficha),
      ] },
      { titulo: 'Datos de identificación del representante', campos: [
        campo('Nombres y apellidos', e.representante_nombre, ficha),
        campo('Cédula', e.representante_cedula, ficha),
        campo('Teléfono', e.representante_contacto, ficha),
        campo('Edad', e.representante_edad, ficha),
        campo('Dirección', e.representante_direccion, ficha),
      ] },
      { titulo: 'Datos del docente de aula', campos: [
        campo('Nombre y apellido', inst.docente, AJUSTES),
        campo('Cédula', inst.docenteCedula, AJUSTES),
      ] },
      { titulo: 'Datos del docente de Educación Física', campos: [
        campo('Nombre y apellido', inst.efNombre, AJUSTES),
        campo('Cédula', inst.efCedula, AJUSTES),
      ] },
      { titulo: 'Datos de director (a)', campos: [
        campo('Nombre y apellido', inst.directorNombre, AJUSTES),
        campo('Cédula', inst.directorCedula, AJUSTES),
      ] },
    ],
  };
}
export const faltantesPortada = p => [p.periodoEscolar, ...p.grupos.flatMap(g => g.campos)].filter(c => !c.valor).length;

// ---------- informe final ----------
export function informeFinal(s, estId) {
  const nf = notaFinal(s, estId);
  const n = gradoNumero(s.seccion.grado);
  const sig = gradoSiguiente(s.seccion.grado);
  const promovido = nf.promovido;
  return {
    ...nf,
    anioEscolar: s.seccion.anio_escolar || '',
    gradoActual: n,
    gradoSiguiente: sig,
    estado: promovido === null ? '' : promovido ? 'Promovido (a)' : 'No promovido (a)',
    frase: promovido === null || !sig ? '' : `Siendo ${promovido ? 'Promovido (a)' : 'No promovido (a)'} al ${textoGrado(sig)} de Educación Primaria.`,
  };
}
