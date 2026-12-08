// Pantalla "Efemérides": las fechas especiales precargadas, que la docente puede ocultar, editar o ampliar con las suyas.
import { getConfig, update, uid } from './data.js';
import { html, icon, toast } from './ui.js';
import { $, $$, errorBox, mostrarError } from './form.js';
import { MESES, listaEfemerides, textoFecha, fechaEn, ajustesNuevos } from './efemerides.js';
import { hoyLocal } from './edad.js';

export async function efemeridesVista(ctx) {
  const cfg = await getConfig();
  const lista = listaEfemerides(cfg.efemerides);
  const anio = +hoyLocal().slice(0, 4);
  const ocultas = lista.filter(e => e.oculta).length;
  const meses = MESES.map((n, i) => ({ n, mes: i + 1, items: lista.filter(e => e.mes === i + 1) })).filter(m => m.items.length);

  const fila = e => {
    const f = fechaEn(e, anio);
    const cuando = e.domingo && f ? `${textoFecha(e)} (este año, el ${+f.slice(8)})` : textoFecha(e);
    return html`
    <li class="ag-item ef-item ${e.oculta ? 'ag-hecho' : ''}" data-id="${e.id}">
      <p class="ag-cab"><strong>${e.titulo}</strong>${e.propia ? html` <span class="etiqueta">Propia</span>` : ''}${e.editada ? html` <span class="etiqueta">Editada</span>` : ''}</p>
      <p class="hint">${cuando}${e.oculta ? ' · Oculta' : ''}</p>
      ${e.nota ? html`<p class="ag-nota">${e.nota}</p>` : ''}
      <div class="stack ef-form" hidden>
        <div class="field"><label for="t-${e.id}">Nombre</label><input id="t-${e.id}" class="ef-t" type="text" value="${e.titulo}" autocomplete="off"></div>
        <div class="field"><label for="n-${e.id}">Detalle (opcional)</label><textarea id="n-${e.id}" class="ef-n" rows="2">${e.nota}</textarea></div>
        <div class="ef-acc">
          <button type="button" class="btn primary chico ef-guardar" data-id="${e.id}">Guardar cambios</button>
          ${e.editada ? html`<button type="button" class="btn secondary chico ef-restablecer" data-id="${e.id}">Volver al original</button>` : ''}
        </div>
      </div>
      <div class="ef-acc">
        <button type="button" class="btn secondary chico ef-abrir" aria-expanded="false">Editar</button>
        ${e.propia
          ? html`<button type="button" class="btn secondary chico ef-quitar" data-id="${e.id}">Eliminar</button>`
          : html`<button type="button" class="btn secondary chico ef-visible" data-id="${e.id}" data-oculta="${e.oculta ? '0' : '1'}">${e.oculta ? 'Volver a mostrar' : 'Ocultar'}</button>`}
      </div>
    </li>`;
  };

  return {
    title: 'Efemérides',
    html: html`
      <p><a class="volver" href="#/agenda">${icon('atras', 18)} Agenda</a></p>
      <p class="lead">Fechas especiales de Venezuela. Aparecen en Hoy y en la Agenda cuando se acercan. Oculta las que no uses, cámbiales el texto o agrega las tuyas.</p>
      <details class="ag-mas" id="ef-nueva">
        <summary>Agregar una efeméride propia</summary>
        <form id="f-ef" class="stack" novalidate>
          <div class="field"><label for="ef-titulo">¿Qué se conmemora?</label><input id="ef-titulo" name="titulo" type="text" autocomplete="off" placeholder="Por ejemplo: Aniversario del colegio"></div>
          <div class="field"><label for="ef-mes">Mes</label>
            <select id="ef-mes" name="mes">${MESES.map((n, i) => html`<option value="${i + 1}">${n}</option>`)}</select></div>
          <div class="field"><label for="ef-dia">Día</label><input id="ef-dia" name="dia" type="number" min="1" max="31" inputmode="numeric" placeholder="Por ejemplo: 15"></div>
          <div class="field"><label for="ef-nota">Detalle (opcional)</label><textarea id="ef-nota" name="nota" rows="2"></textarea></div>
          <p class="hint">Se repite todos los años en esa fecha.</p>
          ${errorBox('e-ef')}
          <div class="acciones"><button class="btn primary" type="submit">Guardar efeméride</button></div>
        </form>
      </details>
      ${ocultas ? html`<p class="hint" id="ef-ocultas">${ocultas === 1 ? '1 efeméride oculta' : `${ocultas} efemérides ocultas`}.</p>` : ''}
      ${meses.map(m => html`<section aria-label="${m.n}"><h2 class="ef-mes">${m.n}</h2><ul class="ag-lista">${m.items.map(fila)}</ul></section>`)}`,
    mount(root) {
      const guardar = async cambio => {
        const c = await getConfig();
        await update('configuracion', c.id, { efemerides: ajustesNuevos(c.efemerides, cambio) });
        ctx.refresh();
      };
      $('#f-ef', root).addEventListener('submit', async ev => {
        ev.preventDefault();
        const d = Object.fromEntries(new FormData(ev.target));
        const titulo = String(d.titulo || '').trim(), mes = parseInt(d.mes, 10), dia = parseInt(d.dia, 10);
        if (!titulo) { mostrarError(root, 'e-ef', 'Escribe qué se conmemora.'); $('#ef-titulo', root).focus(); return; }
        if (Number.isNaN(dia) || dia < 1 || !fechaEn({ mes, dia }, 2024)) { mostrarError(root, 'e-ef', `Ese día no existe en ${MESES[mes - 1]}. Revisa el número.`); $('#ef-dia', root).focus(); return; }
        await guardar({ agregar: { id: `p-${uid()}`, mes, dia, titulo, nota: String(d.nota || '').trim() } });
        toast('Efeméride guardada.');
      });
      $$('.ef-abrir', root).forEach(b => b.addEventListener('click', () => {
        const f = $('.ef-form', b.closest('li')), abre = f.hidden;
        f.hidden = !abre; b.setAttribute('aria-expanded', String(abre));
        if (abre) $('.ef-t', f).focus();
      }));
      $$('.ef-visible', root).forEach(b => b.addEventListener('click', () => guardar(b.dataset.oculta === '1' ? { ocultar: b.dataset.id } : { mostrar: b.dataset.id })));
      $$('.ef-quitar', root).forEach(b => b.addEventListener('click', async () => { await guardar({ quitar: b.dataset.id }); toast('Efeméride eliminada.'); }));
      $$('.ef-restablecer', root).forEach(b => b.addEventListener('click', () => guardar({ restablecer: b.dataset.id })));
      $$('.ef-guardar', root).forEach(b => b.addEventListener('click', async () => {
        const li = b.closest('li');
        await guardar({ editar: { id: b.dataset.id, titulo: $('.ef-t', li).value, nota: $('.ef-n', li).value } });
        toast('Cambios guardados.');
      }));
    },
  };
}
