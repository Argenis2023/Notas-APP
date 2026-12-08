// Estadística mensual de asistencia por sexo (dentro de Reportes). Se puede imprimir.
import { getSeccion } from './data.js';
import { cargarSnapshot } from './analisis.js';
import { html, raw, icon } from './ui.js';
import { $ } from './form.js';
import { banda, botonImprimir, firmas } from './views-reportes.js';
import { asistenciaMensual, asistenciaPorMes, mesesConLista, mesValido } from './estadistica.js';
import { hoyLocal } from './edad.js';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const nombreMes = m => `${MESES[+m.slice(5) - 1]} ${m.slice(0, 4)}`;
const nombreCorto = m => `${MESES[+m.slice(5) - 1].slice(0, 3)} ${m.slice(2, 4)}`;
const textoPct = p => (p === null ? '–' : `${p}%`);
const clasePct = p => (p !== null && p < 80 ? 'nota-baja' : '');

export async function asistenciaMensualVista(ctx, q) {
  const seccion = await getSeccion();
  if (!seccion) return { title: 'Asistencia por mes', html: html`<div class="vacio"><p>Primero crea tu sección.</p><a class="btn primary" href="#/">Ir a Inicio</a></div>` };
  const s = await cargarSnapshot(seccion);
  const meses = mesesConLista(s);
  const pedido = new URLSearchParams(q || '').get('m');
  const hoy = hoyLocal().slice(0, 7);
  const mes = mesValido(pedido) ? pedido : meses.length ? meses[meses.length - 1] : hoy;
  const i = meses.indexOf(mes);
  const ant = i > 0 ? meses[i - 1] : null, sig = i >= 0 && i < meses.length - 1 ? meses[i + 1] : null;
  const r = asistenciaMensual(s, mes);
  const todos = asistenciaPorMes(s);
  const fila = g => html`<tr class="${g.id === 'G' ? 'total' : ''}">
    <th scope="row">${g.nombre}</th><td>${g.estudiantes}</td><td>${g.presentes}</td><td>${g.ausentes}</td><td>${g.justificadas}</td><td class="${clasePct(g.pct)}"><strong>${textoPct(g.pct)}</strong></td></tr>`;

  return {
    title: 'Asistencia por mes',
    live: true,
    html: html`
      <p class="no-print"><a class="volver" href="#/reportes">${icon('atras', 18)} Reportes</a></p>
      <nav class="pager pager-dia no-print" aria-label="Mes">
        ${ant ? html`<a class="btn secondary chico" href="#/reportes/asistencia?m=${ant}">${icon('atras', 18)} Anterior</a>` : html`<span></span>`}
        <span class="pager-n cal-mes" id="mes-actual">${nombreMes(mes)}</span>
        ${sig ? html`<a class="btn secondary chico" href="#/reportes/asistencia?m=${sig}">Siguiente <span class="gira">${icon('atras', 18)}</span></a>` : html`<span></span>`}
      </nav>
      ${r.dias ? botonImprimir() : ''}
      <article class="informe informe-asis">
        ${banda(s, null, 'Asistencia por mes', nombreMes(mes))}
        <div class="informe-cuerpo">
          <section class="informe-ident" aria-label="Datos del informe">
            <h2 class="informe-titulo">Asistencia de ${nombreMes(mes)}</h2>
            <dl class="ident-datos">${[['Grado', s.seccion.grado], ['Sección', s.seccion.nombre], ['Año escolar', s.seccion.anio_escolar], ['Docente', s.inst && s.inst.docente]].filter(([, v]) => v).map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
          </section>
          ${r.dias ? html`
            <p class="lapso-linea" id="dias-lista">${r.dias === 1 ? '1 día con lista' : `${r.dias} días con lista`} en ${nombreMes(mes)}.</p>
            <div class="tabla-wrap"><table class="tabla tabla-asis" id="t-mes">
              <caption class="solo-lectores">Asistencia de ${nombreMes(mes)} por sexo</caption>
              <thead><tr><th scope="col">Grupo</th><th scope="col"><span class="largo">Estudiantes</span><span class="corto">Estud.</span></th><th scope="col"><span class="largo">Presentes</span><span class="corto">Pres.</span></th><th scope="col">Faltas</th><th scope="col">Justif.</th><th scope="col"><span class="largo">Asistencia</span><span class="corto">%</span></th></tr></thead>
              <tbody>${r.grupos.map(fila)}${fila(r.general)}</tbody>
            </table></div>
            <p class="hint">Asistencia es el porcentaje de asistencias sobre el total de marcas (asistió, faltó o justificó) de los días con lista. Se marca en rojo por debajo de 80%.</p>
            ${r.sinSexo ? html`<p class="hint aviso-sexo" id="sin-sexo">${r.sinSexo === 1 ? '1 estudiante no tiene' : `${r.sinSexo} estudiantes no tienen`} el sexo indicado: cuentan en el general, pero no en hembras ni varones. <a class="no-print" href="#/estudiantes">Completarlo en la lista</a></p>` : ''}
          ` : html`<div class="vacio"><p><strong>No hay lista pasada en ${nombreMes(mes)}.</strong></p><p>Cuando pases lista en este mes, la estadística aparece aquí.</p><a class="btn primary no-print" href="#/asistencia">Pasar lista</a></div>`}
          ${todos.length > 1 ? html`
            <section>
              <h3 class="informe-h">Mes a mes</h3>
              <div class="tabla-wrap"><table class="tabla tabla-asis" id="t-meses">
                <caption class="solo-lectores">Asistencia de cada mes por sexo</caption>
                <thead><tr><th scope="col">Mes</th><th scope="col">Días</th><th scope="col">Hembras</th><th scope="col">Varones</th><th scope="col">General</th></tr></thead>
                <tbody>${todos.map(m => html`<tr><th scope="row"><a href="#/reportes/asistencia?m=${m.mes}"><span class="largo">${nombreMes(m.mes)}</span><span class="corto">${nombreCorto(m.mes)}</span></a></th><td>${m.dias}</td><td class="${clasePct(m.grupos[0].pct)}">${textoPct(m.grupos[0].pct)}</td><td class="${clasePct(m.grupos[1].pct)}">${textoPct(m.grupos[1].pct)}</td><td class="${clasePct(m.general.pct)}"><strong>${textoPct(m.general.pct)}</strong></td></tr>`)}</tbody>
              </table></div>
            </section>` : ''}
          ${firmas(s)}
        </div>
      </article>`,
    mount(root) {
      const imp = $('#b-imprimir', root);
      if (imp) imp.addEventListener('click', () => window.print());
    },
  };
}
