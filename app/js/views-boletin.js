// Boletín informativo: una guía de copia por estudiante, con las mismas páginas y el mismo orden que las hojas del colegio.
// La docente llena a mano las hojas impresas; aquí tiene cada dato listo para copiar. No se imprime la hoja del colegio.
import { getSeccion, list, guardarConId, idPar } from './data.js';
import { cargarSnapshot, borradorDescriptivo } from './analisis.js';
import { html, raw, icon, toast } from './ui.js';
import { $, $$, errorBox } from './form.js';
import { hoyLocal } from './edad.js';
import { banda, botonImprimir } from './views-reportes.js';
import { portada, faltantesPortada, informeFinal, asistenciaBoletin, proyectosDelLapso, borradorRecomendacion, romano, ESCALA } from './boletin.js';

const sinSeccion = titulo => ({ title: titulo, html: html`<div class="vacio"><p>Primero crea tu sección.</p><a class="btn primary" href="#/">Ir a Inicio</a></div>` });
const AJUSTES = '#/ajustes?c=colegio';
const coma = n => String(Math.round(n * 100) / 100).replace('.', ',');

// =====================================================================
// Lista: un boletín por estudiante
// =====================================================================
export async function boletines(ctx) {
  const seccion = await getSeccion();
  if (!seccion) return sinSeccion('Boletines');
  const s = await cargarSnapshot(seccion);
  const hoy = hoyLocal();
  const filas = s.estudiantes.map(e => {
    const p = portada(s, e, hoy);
    const todos = [p.periodoEscolar, ...p.grupos.flatMap(g => g.campos)];
    return { e, fichaFalta: todos.filter(c => !c.valor && c.donde.startsWith('#/estudiantes')).length, fin: informeFinal(s, e.id), p };
  });
  const ajustesFalta = filas.length ? [filas[0].p.periodoEscolar, ...filas[0].p.grupos.flatMap(g => g.campos)].filter(c => !c.valor && c.donde === AJUSTES).length : 0;
  const diasFalta = s.lapsos.filter(l => !(l.dias_habiles > 0)).length;
  return {
    title: 'Boletines',
    live: true,
    html: html`
      <p class="no-print"><a class="volver" href="#/reportes">${icon('atras', 18)} Reportes</a></p>
      <p class="hint">Una guía por estudiante, con las mismas páginas y el mismo orden que las hojas del colegio. Sirve para copiar a mano: no se imprime la hoja.</p>
      ${ajustesFalta || diasFalta ? html`
        <section class="aviso-sexo" role="note">
          <p><strong>Faltan datos del colegio que se escriben una sola vez.</strong> ${ajustesFalta ? `${ajustesFalta} ${ajustesFalta === 1 ? 'dato' : 'datos'} de docentes, director o sección` : ''}${ajustesFalta && diasFalta ? ' y ' : ''}${diasFalta ? `los días hábiles de ${diasFalta === 1 ? '1 lapso' : `${diasFalta} lapsos`}` : ''}.</p>
          <div class="acciones"><a class="btn secondary chico" href="${AJUSTES}">Completar en Ajustes</a></div>
        </section>` : ''}
      ${filas.length ? html`
        <ol class="hoja">${filas.map(({ e, fichaFalta, fin }) => html`
          <li><a class="fila" href="#/reportes/boletin/${e.id}">
            <span class="margen ${fin.literal === 'E' ? 'nota-baja' : fin.literal ? 'nota-ok' : ''}">${fin.literal || '–'}</span>
            <span class="fila-texto">
              <span class="fila-nombre">${e.numero_lista ? `${e.numero_lista}. ` : ''}${e.nombre_completo}</span>
              <span class="fila-sub">${[
                fin.final !== null ? `Nota final ${fin.final}, ${fin.promovido ? 'promovido (a)' : 'no promovido (a)'}` : fin.parcial === null ? 'Sin notas todavía' : `Falta el ${fin.faltan.length === 1 ? 'lapso' : 'lapsos'} ${fin.faltan.join(' y ')} para la nota final`,
                fichaFalta ? `${fichaFalta} ${fichaFalta === 1 ? 'dato' : 'datos'} por completar en su ficha` : 'Ficha completa',
              ].join(', ')}</span>
            </span>
          </a></li>`)}</ol>
        <p class="hint">La letra del margen es la evaluación final literal: A de 19 a 20, B de 16 a 18, C de 12 a 15, D de 10 a 11 y E de 9 o menos. Aparece cuando los tres lapsos tienen notas.</p>`
        : html`<div class="vacio"><p>Todavía no hay estudiantes.</p><a class="btn primary" href="#/estudiantes/nuevo">Agregar estudiante</a></div>`}`,
  };
}

// =====================================================================
// Guía de un estudiante
// =====================================================================
const fila = c => html`<div class="bol-fila">
  <dt>${c.etiqueta}</dt>
  <dd>${c.valor ? c.valor : html`<span class="bol-falta">Sin dato</span>${c.donde ? html` <a class="btn secondary chico no-print" href="${c.donde}">Completar</a>` : ''}`}</dd>
</div>`;
const campoVal = (etiqueta, valor, donde) => ({ etiqueta, valor: valor === null || valor === undefined ? '' : String(valor), donde });

function paginaPortada(p) {
  return html`
    <h2 class="bol-tit">Portada</h2>
    <p class="bol-nota">Hoja "Boletín informativo". El encabezado y el escudo ya vienen impresos.</p>
    <dl class="bol-lista">${fila(p.periodoEscolar)}</dl>
    ${p.grupos.map(g => html`
      <section class="bol-bloque">
        <h3>${g.titulo}</h3>
        <dl class="bol-lista">${g.campos.map(fila)}</dl>
      </section>`)}`;
}

function paginaLapso(s, e, l, plan, seccionId) {
  const n = l.numero;
  const as = asistenciaBoletin(s, l, e.id);
  const proys = proyectosDelLapso(plan, seccionId, l);
  const guardadoD = s.reportes.find(r => r.id === idPar(`boletin:${l.id}`, e.id));
  const textoD = guardadoD && guardadoD.texto != null ? guardadoD.texto : borradorDescriptivo(s, e, l.id);
  const guardadoR = s.reportes.find(r => r.id === idPar(`recomendacion:${l.id}`, e.id));
  const borR = borradorRecomendacion(s, e, l.id);
  const textoR = guardadoR && guardadoR.texto != null ? guardadoR.texto : borR;
  return html`
    <h2 class="bol-tit">${romano(n)} Periodo de evaluación</h2>
    <dl class="bol-lista">
      ${fila(campoVal('Días hábiles', as.habiles, AJUSTES))}
      ${fila(campoVal('Asistencia', as.asistencias, AJUSTES))}
      ${fila(campoVal('Inasistencia', as.inasistencias, ''))}
      ${fila(campoVal('Proyecto de aprendizaje', proys.join('; '), '#/planificacion'))}
    </dl>
    ${as.avisos.map(a => html`<p class="bol-nota">${a}</p>`)}

    <section class="bol-bloque">
      <h3>Evaluación integral descriptiva del estudiante</h3>
      ${textoD ? html`
        <p class="bol-nota">${guardadoD && guardadoD.texto != null ? 'Texto guardado por ti.' : 'Borrador automático: aún no lo has guardado.'}</p>
        <div class="bol-texto" id="txt-d-${n}">${textoD}</div>`
        : html`<p class="bol-vacio">Todavía no hay texto, porque no hay notas en este lapso. Cuando pases la lista de cotejo, aparece un borrador.</p>`}
      <div class="acciones no-print">
        ${textoD ? html`<button type="button" class="btn secondary chico" data-copiar="txt-d-${n}">Copiar texto</button>` : ''}
        <a class="btn secondary chico" href="#/reportes/e/${e.id}?l=${n}">Editar en el informe</a>
      </div>
    </section>

    <section class="bol-bloque">
      <h3>Evaluación descriptiva del estudiante en Educación Física</h3>
      <p class="bol-mano">Se escribe a mano. No se guarda en la app.</p>
    </section>

    <section class="bol-bloque" data-lapso="${n}" data-borrador="${borR}">
      <h3>Recomendación del docente</h3>
      <label class="oculto-visual" for="rec-${n}">Recomendación del docente, ${romano(n)} periodo</label>
      <textarea id="rec-${n}" class="no-print" rows="4" placeholder="Escribe la recomendación o usa el borrador.">${textoR}</textarea>
      <div id="rec-impresa-${n}" class="solo-impresion bol-texto">${textoR}</div>
      <p class="bol-nota no-print" id="rec-estado-${n}">${guardadoR && guardadoR.texto != null ? 'Texto guardado por ti.' : textoR ? 'Borrador automático: guárdalo si lo dejas así.' : 'Todavía no hay borrador, porque no hay notas en este lapso.'}</p>
      <div class="acciones no-print">
        <button type="button" class="btn primary chico" data-guardar-rec="${n}">Guardar</button>
        <button type="button" class="btn secondary chico" data-copiar-rec="${n}">Copiar texto</button>
        <button type="button" class="btn borrar chico" data-borrador-rec="${n}">Volver al borrador</button>
      </div>
    </section>
    <p class="bol-nota">Al final de la hoja van las firmas del docente, del director (a) y del representante, y el sello.</p>`;
}

function paginaFinal(s, fin) {
  const sig = fin.gradoSiguiente;
  const motivoSig = fin.gradoActual === null ? `No entendí el grado de la sección (${s.seccion.grado ? `"${s.seccion.grado}"` : 'sin escribir'}). Revísalo en Ajustes.` : 'Después de 6.º grado el colegio indica cómo se escribe: complétalo tú.';
  const proms = fin.lapsos.map(x => x.prom);
  return html`
    <h2 class="bol-tit">Informe final del rendimiento estudiantil</h2>
    <dl class="bol-lista">${fila(campoVal('Año escolar', fin.anioEscolar, AJUSTES))}</dl>

    <section class="bol-bloque">
      <h3>Evaluación final literal (el recuadro)</h3>
      ${fin.literal
        ? html`<p class="bol-literal" role="img" aria-label="Letra ${fin.literal}">${fin.literal}</p>`
        : html`<p class="bol-vacio">${fin.parcial === null ? 'Todavía no hay notas.' : `Falta el ${fin.faltan.length === 1 ? 'lapso' : 'lapsos'} ${fin.faltan.join(' y ')} para calcular la nota final. Con lo que hay hasta ahora el promedio es ${fin.parcial} (${(ESCALA.find(x => fin.parcial >= x.desde) || {}).letra}), pero todavía no es la nota final.`}</p>`}
      <table class="tabla bol-tabla">
        <thead><tr><th scope="col">Lapso</th><th scope="col">Promedio general</th></tr></thead>
        <tbody>${fin.lapsos.map(x => html`<tr><th scope="row">${romano(x.lapso.numero)} Periodo</th><td>${x.prom === null ? '–' : x.prom}</td></tr>`)}</tbody>
        <tfoot><tr><th scope="row">Nota final</th><td>${fin.final === null ? '–' : `${fin.final} (${fin.literal})`}</td></tr></tfoot>
      </table>
      ${fin.final !== null ? html`<p class="bol-nota">(${proms.join(' + ')}) ÷ ${proms.length} = ${coma(fin.media)}, redondeado a ${fin.final}.</p>` : ''}
    </section>

    <section class="bol-bloque">
      <h3>Frase final</h3>
      ${fin.frase ? html`<p class="bol-frase">${fin.frase}</p>` : ''}
      <dl class="bol-lista">
        ${fila(campoVal('Siendo', fin.estado, ''))}
        ${fin.gradoSiguiente ? fila(campoVal('Al (grado)', `${sig}°`, '')) : html`<div class="bol-fila"><dt>Al (grado)</dt><dd><span class="bol-falta">Sin dato</span></dd></div>`}
        ${fila(campoVal('Grado de educación', 'Primaria', ''))}
      </dl>
      ${fin.promovido !== null && !sig ? html`<p class="bol-nota">${motivoSig}</p>` : ''}
      ${fin.promovido === null ? html`<p class="bol-nota">Se completa cuando la nota final está calculada.</p>` : ''}
    </section>
    <p class="bol-nota">Debajo van la normativa legal impresa y las firmas del docente y del representante, y el sello.</p>`;
}

export async function boletinEstudiante(ctx, estId, q) {
  const seccion = await getSeccion();
  if (!seccion) return sinSeccion('Boletín');
  const s = await cargarSnapshot(seccion);
  const e = s.estudiantes.find(x => x.id === estId);
  if (!e) return { title: 'Boletín', html: html`<div class="vacio"><p>No encontré a este estudiante.</p><a class="btn primary" href="#/reportes/boletin">Volver</a></div>` };
  const plan = await list('planificaciones');
  const p = portada(s, e, hoyLocal());
  const fin = informeFinal(s, e.id);
  const paginas = [{ tab: 'Portada', nombre: 'Portada' }, ...s.lapsos.map(l => ({ tab: romano(l.numero), nombre: `${romano(l.numero)} Periodo` })), { tab: 'Final', nombre: 'Informe final' }];
  const pedida = parseInt(new URLSearchParams(q || '').get('p'), 10);
  const activa = Number.isInteger(pedida) && pedida >= 0 && pedida < paginas.length ? pedida : 0;
  const idx = s.estudiantes.findIndex(x => x.id === e.id);
  const prev = s.estudiantes[idx - 1], sig = s.estudiantes[idx + 1];
  const falta = faltantesPortada(p);

  return {
    title: 'Boletín',
    html: html`
      <p class="no-print"><a class="volver" href="#/reportes/boletin">${icon('atras', 18)} Boletines</a></p>
      <div class="bol-cab no-print">
        <p class="ficha-nombre">${e.nombre_completo}</p>
        <p class="ficha-sub">${[e.numero_lista ? `N.º ${e.numero_lista} de lista` : '', falta ? `${falta} ${falta === 1 ? 'dato por completar' : 'datos por completar'} en la portada` : 'Portada completa'].filter(Boolean).join(' · ')}</p>
      </div>
      <nav class="pager no-print" aria-label="Estudiante">
        ${prev ? html`<a class="btn secondary chico" data-pager href="#/reportes/boletin/${prev.id}?p=${activa}">${icon('atras', 18)} Anterior</a>` : html`<span></span>`}
        <span class="pager-n">${idx + 1} de ${s.estudiantes.length}</span>
        ${sig ? html`<a class="btn secondary chico" data-pager href="#/reportes/boletin/${sig.id}?p=${activa}">Siguiente <span class="gira">${icon('atras', 18)}</span></a>` : html`<span></span>`}
      </nav>
      <div class="seg no-print" role="tablist" aria-label="Página del boletín">
        ${paginas.map((pg, i) => html`<button type="button" role="tab" id="bt-${i}" data-i="${i}" aria-controls="bp-${i}" aria-label="${pg.nombre}" aria-selected="${i === activa}" ${i === activa ? '' : raw('tabindex="-1"')}>${pg.tab}</button>`)}
      </div>

      <article class="informe bol" aria-label="Guía del boletín de ${e.nombre_completo}">
        <div class="solo-impresion">${banda(s, null, 'Boletín informativo', 'Guía de copia')}<p class="bol-print-nombre">${e.nombre_completo}</p></div>
        ${paginas.map((pg, i) => html`
          <section class="bol-pag" id="bp-${i}" role="tabpanel" aria-labelledby="bt-${i}" ${i === activa ? '' : raw('hidden')}>
            ${i === 0 ? paginaPortada(p) : i === paginas.length - 1 ? paginaFinal(s, fin) : paginaLapso(s, e, s.lapsos[i - 1], plan, seccion.id)}
          </section>`)}
      </article>
      ${errorBox('e-bol')}
      ${botonImprimir()}`,
    mount(root) {
      const tabs = $$('.seg [role=tab]', root);
      const ver = i => {
        tabs.forEach(t => {
          const on = Number(t.dataset.i) === i;
          t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
        });
        $$('.bol-pag', root).forEach((pg, k) => { pg.hidden = k !== i; });
        $$('a[data-pager]', root).forEach(a => { a.href = a.getAttribute('href').replace(/\?p=\d+$/, `?p=${i}`); });
        history.replaceState(null, '', `#/reportes/boletin/${e.id}?p=${i}`);
      };
      tabs.forEach(t => t.addEventListener('click', () => ver(Number(t.dataset.i))));
      const imp = $('#b-imprimir', root);
      if (imp) imp.addEventListener('click', () => window.print());

      const copiar = async texto => {
        try { await navigator.clipboard.writeText(texto); toast('Texto copiado'); return; } catch { /* sin permiso: se prueba el método antiguo */ }
        const ta = document.createElement('textarea');
        ta.value = texto; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        let hecho = false;
        try { hecho = document.execCommand('copy'); } catch { hecho = false; }
        ta.remove();
        toast(hecho ? 'Texto copiado' : 'No se pudo copiar. Selecciona el texto y cópialo.', hecho ? 'ok' : 'error');
      };
      $$('[data-copiar]', root).forEach(b => b.addEventListener('click', () => copiar($('#' + b.dataset.copiar, root).textContent.trim())));
      $$('[data-copiar-rec]', root).forEach(b => b.addEventListener('click', () => { const t = $('#rec-' + b.dataset.copiarRec, root).value.trim(); if (t) copiar(t); else toast('No hay texto para copiar', 'error'); }));

      const ahora = () => new Date().toISOString();
      const lapsoDe = n => s.lapsos.find(l => l.numero === Number(n));
      const estado = (n, t) => { $('#rec-estado-' + n, root).textContent = t; };
      $$('[data-guardar-rec]', root).forEach(b => b.addEventListener('click', async () => {
        const n = b.dataset.guardarRec, l = lapsoDe(n);
        const area = $('#rec-' + n, root);
        await guardarConId('reportes', idPar(`recomendacion:${l.id}`, e.id), { tipo: 'recomendacion', estudiante_id: e.id, seccion_id: seccion.id, lapso_id: l.id, texto: area.value, generado_con_ia: false, revisado_en: ahora() });
        estado(n, 'Texto guardado por ti.');
        toast('Recomendación guardada');
      }));
      $$('[data-borrador-rec]', root).forEach(b => b.addEventListener('click', async () => {
        const n = b.dataset.borradorRec, l = lapsoDe(n);
        const area = $('#rec-' + n, root);
        area.value = $(`[data-lapso="${n}"]`, root).dataset.borrador;
        $('#rec-impresa-' + n, root).textContent = area.value;
        await guardarConId('reportes', idPar(`recomendacion:${l.id}`, e.id), { tipo: 'recomendacion', estudiante_id: e.id, seccion_id: seccion.id, lapso_id: l.id, texto: null, generado_con_ia: false, revisado_en: null });
        estado(n, area.value ? 'Borrador automático: guárdalo si lo dejas así.' : 'Todavía no hay borrador, porque no hay notas en este lapso.');
        toast('Se restauró el borrador automático');
      }));
      $$('textarea[id^="rec-"]', root).forEach(a => a.addEventListener('input', () => { $('#rec-impresa-' + a.id.slice(4), root).textContent = a.value; }));
    },
  };
}
