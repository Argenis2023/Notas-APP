// Edad y sexo de los estudiantes. Funciones puras, sin acceso a la base de datos.

const FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;

// Edad cumplida a una fecha ('AAAA-MM-DD'). Devuelve { anios, meses } o null si falta la fecha o no tiene sentido.
export function calcularEdad(nacimiento, hoyIso) {
  const n = FECHA.exec(nacimiento || ''), h = FECHA.exec(hoyIso || '');
  if (!n || !h) return null;
  const ny = +n[1], nm = +n[2], nd = +n[3], hy = +h[1], hm = +h[2], hd = +h[3];
  const f = new Date(Date.UTC(ny, nm - 1, nd));
  if (f.getUTCFullYear() !== ny || f.getUTCMonth() !== nm - 1 || f.getUTCDate() !== nd) return null;
  let meses = (hy - ny) * 12 + (hm - nm);
  if (hd < nd) meses -= 1;
  if (meses < 0 || meses > 12 * 120) return null;
  return { anios: Math.floor(meses / 12), meses: meses % 12 };
}

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// "9 años" o, con detalle, "9 años y 4 meses". Menores de un año: "7 meses".
export function textoEdad(nacimiento, hoyIso, { detalle = false } = {}) {
  const e = calcularEdad(nacimiento, hoyIso);
  if (!e) return '';
  if (e.anios === 0) return plural(e.meses, 'mes', 'meses');
  const a = plural(e.anios, 'año', 'años');
  return detalle && e.meses ? `${a} y ${plural(e.meses, 'mes', 'meses')}` : a;
}

export const SEXOS = [['F', 'Femenino'], ['M', 'Masculino']];
export const nombreSexo = s => (SEXOS.find(x => x[0] === s) || [, ''])[1];
export const sexoValido = s => (s === 'F' || s === 'M' ? s : null);

const sinAcentos = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const FEM = new Set(['f', 'fem', 'femenino', 'femenina', 'hembra', 'h', 'nina', 'mujer', 'female']);
const MAS = new Set(['m', 'masc', 'masculino', 'varon', 'v', 'nino', 'hombre', 'male']);

// Lo que viene de un Excel o de texto libre: devuelve 'F', 'M' o null si no se entiende.
export function sexoDeTexto(v) {
  const k = sinAcentos(v);
  if (FEM.has(k)) return 'F';
  if (MAS.has(k)) return 'M';
  return null;
}

// Fecha de hoy en la zona del dispositivo, como 'AAAA-MM-DD'.
export const hoyLocal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
