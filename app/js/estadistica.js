// Estadística de asistencia por mes y por sexo. Funciones puras: reciben la "foto" de los datos (ver analisis.js).

const MES = /^\d{4}-\d{2}$/;
export const GRUPOS = [['F', 'Hembras'], ['M', 'Varones']];

const pct = (p, m) => (m ? Math.round((100 * p) / m) : null);

function resumir(estudiantes, marcas) {
  const ids = new Set(estudiantes.map(e => e.id));
  const mias = marcas.filter(a => ids.has(a.estudiante_id));
  const presentes = mias.filter(a => a.estado === 'presente').length;
  const ausentes = mias.filter(a => a.estado === 'ausente').length;
  const justificadas = mias.filter(a => a.estado === 'justificado').length;
  const marcados = presentes + ausentes + justificadas;
  return { estudiantes: estudiantes.length, presentes, ausentes, justificadas, marcados, pct: pct(presentes, marcados) };
}

// Meses ('AAAA-MM') en los que se pasó lista, del más antiguo al más reciente.
export function mesesConLista(s) {
  return [...new Set((s.asistencia || []).map(a => String(a.fecha || '').slice(0, 7)).filter(m => MES.test(m)))].sort();
}

// Asistencia de un mes: hembras, varones y general. El porcentaje es el de la app: asistió / (asistió + faltó + justificó).
export function asistenciaMensual(s, mes) {
  const marcas = (s.asistencia || []).filter(a => String(a.fecha || '').startsWith(mes) && a.estado);
  const dias = new Set(marcas.map(a => a.fecha)).size;
  const grupos = GRUPOS.map(([id, nombre]) => ({ id, nombre, ...resumir(s.estudiantes.filter(e => e.sexo === id), marcas) }));
  const general = { id: 'G', nombre: 'General', ...resumir(s.estudiantes, marcas) };
  const sinSexo = s.estudiantes.filter(e => e.sexo !== 'F' && e.sexo !== 'M');
  return { mes, dias, grupos, general, sinSexo: sinSexo.length };
}

// Todos los meses con lista, para la tabla de mes a mes.
export const asistenciaPorMes = s => mesesConLista(s).map(m => asistenciaMensual(s, m));

export const mesValido = m => MES.test(m || '') && +m.slice(5) >= 1 && +m.slice(5) <= 12;
