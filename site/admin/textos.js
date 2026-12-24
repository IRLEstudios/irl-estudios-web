/* Admin · Textos de la web nueva (Cursos, Estudio y botones)
   Formularios sobre la página de contenido "textos" (content/textos.json =
   valores de fábrica). La web los lee con /api/imagenes (window.IRLTXT) y
   irl-imagenes.js los aplica. Vista previa en vivo con ?txtdraft (borrador en
   localStorage). Reutiliza los estilos .iv-* de admin/imagenes.js. */
(function () {
  var PESTANAS = [
    { id: 'general', t: 'General', pag: '/cursos.html' },
    { id: 'cursos', t: 'Cursos', pag: '/cursos.html' },
    { id: 'faq', t: 'Preguntas frecuentes', pag: '/cursos.html#preguntas' },
    { id: 'opiniones', t: 'Opiniones', pag: '/cursos.html#opiniones' },
    { id: 'estudio', t: 'Estudio', pag: '/estudio.html' },
    { id: 'equipo', t: 'Equipo disponible', pag: '/estudio.html' }
  ];
  var CURSOS = [['iniciacion', 'Producción Musical Iniciación'], ['avanzada', 'Producción Musical Avanzada'], ['diseno', 'Diseño Sonoro para audiovisual'], ['directo', 'Directo en Ableton']];
  var HTML_CURSOS = [
    ['c_cursos_h', 'Título de la sección de cursos', 'line'], ['c_cursos_p', 'Texto junto al título (gris)', 'rich'],
    ['c_op_h', 'Título de opiniones', 'line'], ['c_op_p', 'Texto junto a opiniones (valoración)', 'rich'],
    ['c_faq_h', 'Título de preguntas frecuentes', 'line'], ['c_faq_p', 'Texto junto a preguntas', 'rich'],
    ['c_ask', 'Frase antes del botón «Escríbenos»', 'line'], ['c_blog_s', 'Frase junto a «Blog»', 'line'], ['direccion', 'Dirección (pie de página, también en Estudio)', 'line']
  ];
  // Textos fijos de la ficha: los mismos en los cuatro cursos
  var HTML_FICHA = [
    ['f_aprende', 'Título del desplegable 1', 'line'],
    ['f_clases', 'Título de «Cómo son las clases»', 'line'],
    ['f_temario', 'Título del desplegable 2', 'line'],
    ['f_incluye', 'Título del desplegable 3', 'line'],
    ['f_necesitas', 'Título del desplegable 4', 'line'],
    ['f_horarios', 'Título del desplegable 5', 'line'],
    ['f_quien', 'Título del desplegable 6', 'line'],
    ['f_mas', 'Frase antes del dossier', 'line'],
    ['f_dossier', 'Enlace al dossier (texto)', 'line'],
    ['f_inicio', 'Antes de la fecha de inicio', 'line'],
    ['f_dos_h', 'Después del número de sesiones', 'line'],
    ['f_grupo', 'Antes de «4 personas»', 'line'],
    ['f_lugar', 'Después de «4 personas»', 'line'],
    ['f_boton', 'Botón de inscripción', 'line'],
    ['f_av_h', 'Aviso: título', 'line'],
    ['f_av_t', 'Aviso: texto', 'line'],
    ['f_av_b', 'Aviso: botón', 'line'],
    ['f_ok_h', 'Aviso enviado: título', 'line'],
    ['f_ok_t', 'Aviso enviado: texto', 'line']
  ];
  var HTML_ESTUDIO = [
    ['e_a_h', 'Título «Estudio A»', 'line'], ['e_a_p', 'Texto junto al título (gris)', 'rich'], ['e_intro2', 'Presentación del estudio', 'block'],
    ['e_eq_p', 'Texto junto a «Equipo disponible»', 'rich'],
    ['e_tr_h', 'Título «Nuestros trabajos»', 'line'], ['e_prod_h', 'Subtítulo de producción musical', 'line'], ['e_prod_p2', 'Texto de producción musical', 'rich'],
    ['e_pub_h', 'Subtítulo de publicidad y audiovisual', 'line'], ['e_pub_p2', 'Texto de publicidad y audiovisual', 'rich'],
    ['e_eqh_h', 'Título «Equipo humano»', 'line'], ['e_eqh_p', 'Texto junto al título', 'rich'],
    ['e_tb_n', 'Nombre', 'line'], ['e_tb_role', 'Cargo', 'line'], ['e_tb_bio', 'Biografía de turian boy', 'block'], ['e_ask', 'Frase final, antes del botón «Escríbenos»', 'line'],
  ];

  var cfg = null, original = '', pest = 'general', curso = 'iniciacion', previaT = null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sucio() { return cfg && JSON.stringify(cfg) !== original; }

  // ---------- Limpieza del HTML que sale de los campos con formato ----------
  var INLINE = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', A: 'a', BR: 'br' };
  function limpiar(nodo, bloque) {
    var out = '';
    nodo.childNodes.forEach(function (n) {
      if (n.nodeType === 3) { out += esc(n.nodeValue).replace(/&quot;/g, '"'); return; }
      if (n.nodeType !== 1) return;
      var t = n.tagName, dentro = limpiar(n, bloque);
      if (INLINE[t] === 'br') out += '<br>';
      else if (INLINE[t] === 'a') { var h = n.getAttribute('href') || ''; out += h ? '<a href="' + esc(h) + '"' + (/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : '') + '>' + dentro + '</a>' : dentro; }
      else if (INLINE[t]) out += dentro ? '<' + INLINE[t] + '>' + dentro + '</' + INLINE[t] + '>' : '';
      else if (bloque && (t === 'UL' || t === 'OL')) out += '<' + t.toLowerCase() + '>' + dentro + '</' + t.toLowerCase() + '>';
      else if (bloque && t === 'LI') out += '<li>' + dentro + '</li>';
      else if (bloque && (t === 'P' || t === 'DIV')) out += '<p>' + dentro + '</p>';
      else if (t === 'DIV' || t === 'P') out += (out ? '<br>' : '') + dentro;
      else out += dentro;
    });
    return out;
  }
  function normalBloque(html) {
    // Lo suelto al nivel de arriba se agrupa en párrafos.
    var d = document.createElement('div'); d.innerHTML = html; var res = '', suelto = '';
    d.childNodes.forEach(function (n) {
      var tg = n.nodeType === 1 ? n.tagName : '';
      if (tg === 'P' || tg === 'UL' || tg === 'OL') { if (suelto.trim()) res += '<p>' + suelto.trim() + '</p>'; suelto = ''; res += n.outerHTML; }
      else suelto += n.nodeType === 1 ? n.outerHTML : esc(n.nodeValue);
    });
    if (suelto.replace(/<br>/g, '').trim()) res += '<p>' + suelto.trim() + '</p>';
    return res.replace(/<p>(<br>)*<\/p>/g, '');
  }

  // ---------- Campos ----------
  // tipo: line (texto), rich (negrita/cursiva/enlace en una línea), block (párrafos y listas)
  function campo(etq, valor, tipo, alCambiar, ayuda) {
    var w = document.createElement('label'); w.className = 'tx-f';
    w.innerHTML = '<span class="tx-l">' + esc(etq) + '</span>' + (ayuda ? '<span class="tx-h">' + esc(ayuda) + '</span>' : '');
    if (tipo === 'line') {
      var i = document.createElement('input'); i.type = 'text'; i.value = valor == null ? '' : valor;
      i.oninput = function () { alCambiar(i.value); };
      w.appendChild(i); return w;
    }
    var bar = document.createElement('div'); bar.className = 'tx-bar';
    bar.innerHTML = '<button type="button" data-c="bold" title="Negrita"><b>N</b></button><button type="button" data-c="italic" title="Cursiva"><i>C</i></button><button type="button" data-c="link" title="Enlace">🔗</button>' +
      (tipo === 'block' ? '<button type="button" data-c="insertUnorderedList" title="Lista">• Lista</button>' : '') + '<button type="button" data-c="removeFormat" title="Quitar formato">✕ formato</button>';
    var ed = document.createElement('div'); ed.className = 'tx-ed' + (tipo === 'block' ? ' blk' : ''); ed.contentEditable = 'true'; ed.innerHTML = valor || '';
    function leer() { var h = limpiar(ed, tipo === 'block'); alCambiar(tipo === 'block' ? normalBloque(h) : h.replace(/^(<br>)+|(<br>)+$/g, '')); }
    ed.addEventListener('input', leer);
    ed.addEventListener('paste', function (e) { e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); });
    if (tipo !== 'block') ed.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak'); } });
    bar.addEventListener('mousedown', function (e) { e.preventDefault(); });
    bar.querySelectorAll('button').forEach(function (b) {
      b.onclick = function (e) {
        e.preventDefault(); ed.focus(); var c = b.dataset.c;
        if (c === 'link') { var u = prompt('Dirección del enlace (https://…). Déjalo vacío para quitarlo.'); if (u === null) return; document.execCommand(u ? 'createLink' : 'unlink', false, u); }
        else document.execCommand(c);
        leer();
      };
    });
    w.appendChild(bar); w.appendChild(ed); return w;
  }

  // Lista de campos con añadir, quitar y mover.
  function lista(etq, arr, tipo, ayuda, nuevo) {
    var w = document.createElement('div'); w.className = 'tx-list';
    w.innerHTML = '<span class="tx-l">' + esc(etq) + '</span>' + (ayuda ? '<span class="tx-h">' + esc(ayuda) + '</span>' : '');
    arr.forEach(function (v, i) {
      var row = document.createElement('div'); row.className = 'tx-row';
      var f = campo('', v, tipo, function (nv) { arr[i] = nv; cambio(); });
      var ops = document.createElement('div'); ops.className = 'tx-ops';
      ops.innerHTML = '<button type="button" title="Subir">↑</button><button type="button" title="Bajar">↓</button><button type="button" title="Quitar">✕</button>';
      var bs = ops.querySelectorAll('button');
      bs[0].onclick = function () { if (i > 0) { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); cambio(true); } };
      bs[1].onclick = function () { if (i < arr.length - 1) { arr.splice(i + 1, 0, arr.splice(i, 1)[0]); cambio(true); } };
      bs[2].onclick = function () { if (confirm('¿Quitar este elemento?')) { arr.splice(i, 1); cambio(true); } };
      row.appendChild(f); row.appendChild(ops); w.appendChild(row);
    });
    var add = document.createElement('button'); add.type = 'button'; add.className = 'secondary iv-btn'; add.textContent = '+ Añadir';
    add.onclick = function () { arr.push(nuevo == null ? '' : JSON.parse(JSON.stringify(nuevo))); cambio(true); };
    w.appendChild(add); return w;
  }

  function caja(titulo, ayuda) {
    var b = document.createElement('div'); b.className = 'iv-slot';
    b.innerHTML = '<h3>' + esc(titulo) + '</h3>' + (ayuda ? '<p>' + esc(ayuda) + '</p>' : '');
    return b;
  }

  // ---------- Estilos y vista ----------
  var css = document.createElement('style');
  css.textContent = [
    '.tx-f{display:block;margin:0 0 12px}', '.tx-l{display:block;font-weight:700;font-size:11.5px;margin-bottom:4px}', '.tx-h{display:block;color:rgba(0,0,0,.5);font-size:11px;margin:-2px 0 5px}',
    '.tx-f input{width:100%;font:13px/1.4 -apple-system,system-ui,sans-serif;padding:8px 10px;border:1.3px solid rgba(0,0,0,.2);border-radius:6px;background:#fff;box-sizing:border-box}',
    '.tx-ed{font:13px/1.5 -apple-system,system-ui,sans-serif;padding:8px 10px;border:1.3px solid rgba(0,0,0,.2);border-radius:0 0 6px 6px;background:#fff;min-height:20px;outline:none}',
    '.tx-ed.blk{min-height:70px}', '.tx-ed p{margin:0 0 .6em}', '.tx-ed ul{margin:0 0 .6em;padding-left:20px}', '.tx-ed a{color:#3a5bd9}',
    '.tx-ed:focus,.tx-f input:focus{border-color:#3a5bd9}',
    '.tx-bar{display:flex;gap:2px;background:#ecece6;border:1.3px solid rgba(0,0,0,.2);border-bottom:0;border-radius:6px 6px 0 0;padding:3px}',
    '.tx-bar button{background:transparent!important;color:#232323!important;padding:3px 8px!important;font-size:11px!important;font-weight:400!important;border-radius:4px!important}',
    '.tx-bar button:hover{background:rgba(0,0,0,.08)!important}',
    '.tx-list{margin:0 0 14px}', '.tx-row{display:flex;gap:6px;align-items:flex-start}', '.tx-row .tx-f{flex:1;margin-bottom:8px}', '.tx-row .tx-f .tx-l{display:none}',
    '.tx-ops{display:flex;gap:2px;padding-top:4px}', '.tx-ops button{background:#fff!important;color:#232323!important;border:1px solid rgba(0,0,0,.2)!important;padding:4px 7px!important;font-size:11px!important;font-weight:400!important}',
    '.tx-sub{border-top:1px solid rgba(0,0,0,.1);padding-top:12px;margin-top:6px}',
    '.tx-cur{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}',
    '.tx-2{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}'
  ].join('\n');
  document.head.appendChild(css);

  var view = document.createElement('div');
  view.className = 'iv'; view.id = 'txtView'; view.style.display = 'none';
  view.innerHTML = '<div class="iv-bar"><span id="txTabs" style="display:flex;gap:6px;flex-wrap:wrap"></span><span class="sp"></span><span class="status" id="txStatus"></span>' +
    '<button class="secondary" id="txDiscard">Descartar</button><button id="txSave">Guardar cambios</button></div>' +
    '<div class="iv-body"><div class="iv-left" id="txLeft"></div><div class="iv-right"><iframe id="txFrame" title="Vista previa"></iframe></div></div>';
  $('.layout').appendChild(view);
  var btn = document.createElement('button'); btn.id = 'txtNavButton'; btn.textContent = '✏️ Textos (Cursos, Estudio)';
  var imgBtn = document.getElementById('imgNavButton');
  imgBtn.parentNode.insertBefore(btn, imgBtn);

  function mostrar() {
    if (typeof hasUnsavedChanges === 'function' && hasUnsavedChanges() && !confirm('Tienes cambios sin guardar en esta página. ¿Seguro que quieres salir sin guardarlos?')) return;
    ['pageEditorContent', 'leadsView', 'cookiesView', 'imgView'].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.display = 'none'; });
    document.querySelectorAll('.sidebar button').forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active'); view.style.display = 'flex';
    if (!cfg) cargar(); else pintar(true);
  }
  btn.onclick = mostrar;
  $('.sidebar').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b === btn || view.style.display === 'none') return;
    if (sucio() && !confirm('Tienes cambios sin guardar en los textos. ¿Salir sin guardarlos?')) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (sucio()) cfg = JSON.parse(original);
    view.style.display = 'none';
  }, true);
  window.addEventListener('beforeunload', function (e) { if (sucio()) { e.preventDefault(); e.returnValue = ''; } });

  function estado(t) { $('#txStatus').textContent = t || ''; }
  function cargar() {
    $('#txLeft').innerHTML = '<p class="iv-help">Cargando…</p>';
    return fetch('/api/content?page=textos&_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      try { d = JSON.parse(JSON.stringify(d || {}).replace(/Calle Lenguas 14, en el barrio de /g,'el barrio de ').replace(/Calle Lenguas 14 · /g,'').split('entre semana por las tardes (17h-21h) o los sábados por la mañana (10:30h-15h)').join('entre semana, por la mañana o por la tarde, o los sábados por la mañana').replace(/,? ?(en )?Calle Lenguas 14,? ?(28021 )?/g,' ')); } catch (e) {}
      (function () { var ETQ_VIEJAS={"iniciacion": ["Desde cero", "Ableton", "Composición", "MIDI", "Síntesis"], "avanzada": ["Mezcla", "Mastering", "Sound selection", "Procesado avanzado"], "diseno": ["Cine y publicidad", "Efectos de sonido", "Audio branding", "Ableton"], "directo": ["Ableton Live", "Controladores MIDI", "Hardware", "Racks y presets"]},ETQ_NUEVAS={"iniciacion": ["Práctico", "Sound selection", "MIDI", "Efectos"], "avanzada": ["Mezcla", "Mastering", "Procesamientos avanzados"], "diseno": ["Cine y publicidad", "Efectos de sonido", "Audio branding"], "directo": ["Ableton Live", "Controladores MIDI", "Racks y presets"]}; if (d && d.cursos) Object.keys(ETQ_VIEJAS).forEach(function (k) { var x = d.cursos[k]; if (x && x.tags && JSON.stringify(x.tags) === JSON.stringify(ETQ_VIEJAS[k])) x.tags = ETQ_NUEVAS[k].slice(); }); })();
      if (d && d.cursos && d.cursos.avanzada && d.cursos.avanzada.price_full === '500€') d.cursos.avanzada.price_full = '500 € IVA incluido';
      // reseña de Google (dic. 2026): se suma a lo guardado antes; al guardar en el admin ya queda fija
      if(d&&d.html&&d.opiniones&&d.html.c_op_p==='★★★★★ 5,0 en Google<br>7 reseñas'){ d.html.c_op_p='★★★★★ 5,0 en Google<br>8 reseñas'; d.opiniones.unshift({"name": "Meng", "curso": "Producción Musical Iniciación y Avanzada", "text": ["He podido cursar ambos cursos de producción musical, el de iniciación y avanzado y nunca he estado tan agradecida de haberme topado con IRL Estudios y con un profesor como Alex.", "Es un sitio en donde podrás aprender desde conceptos básicos hasta aspectos mucho más avanzados, de la mano de un profesor que te ayudará en todo el proceso. La oportunidad de poder trabajar en tus proyectos propios y ver también el de tus compañeros, es una experiencia que te ayudará mucho en el aprendizaje, tanto teóricamente como creativamente!", "Si alguien está dudando de si este es el sitio correcto en donde aprender, la respuesta definitivamente sería un sí !!"]}); }
      if (d && d.cursos) Object.keys(d.cursos).forEach(function(k){ var x=d.cursos[k]; if(x&&x.horario==='Un día fijo por semana: tardes de lunes a viernes (17 a 21 h) o sábados por la mañana (10:30 a 15 h). Lo cerramos entre todos cuando el grupo está completo.') x.horario='Un día fijo por semana: mañanas o tardes de lunes a viernes o sábados por la mañana. <br>Lo cerramos entre todos cuando el grupo está completo.'; });
      cfg = d || {}; ['general', 'html', 'cursos'].forEach(function (k) { if (!cfg[k]) cfg[k] = {}; }); ['faq', 'opiniones', 'equipo'].forEach(function (k) { if (!cfg[k]) cfg[k] = []; });
      original = JSON.stringify(cfg); if (view.style.display !== 'none') pintar(true);
    }).catch(function () { $('#txLeft').innerHTML = '<p class="iv-help">No se pudieron cargar los textos. Recarga la página.</p>'; });
  }

  // re = repintar el formulario (al añadir/quitar/mover); si no, solo se actualiza la vista previa
  function cambio(re) { $('#txSave').disabled = !sucio(); $('#txDiscard').disabled = !sucio(); if (re) pintar(); previa(); }

  function pintar(nuevaPestana) {
    $('#txTabs').innerHTML = PESTANAS.map(function (p) { return '<button class="iv-tab iv-btn' + (p.id === pest ? ' on' : '') + '" data-p="' + p.id + '">' + p.t + '</button>'; }).join('');
    $('#txTabs').querySelectorAll('button').forEach(function (b) { b.onclick = function () { pest = b.dataset.p; pintar(true); }; });
    $('#txSave').disabled = !sucio(); $('#txDiscard').disabled = !sucio();
    var L = $('#txLeft'), y = L.scrollTop; L.innerHTML = '';
    var help = document.createElement('p'); help.className = 'iv-help';
    help.innerHTML = 'Escribe directamente en cada campo: a la derecha ves la página con tus cambios antes de guardarlos. Selecciona texto para ponerlo en <b>negrita</b>, <i>cursiva</i> o como enlace.';
    L.appendChild(help);
    ({ general: fGeneral, cursos: fCursos, faq: fFaq, opiniones: fOpiniones, estudio: fEstudio, equipo: fEquipo })[pest](L);
    if (!nuevaPestana) L.scrollTop = y;
    if (nuevaPestana) previa(true);
  }

  function htmlCampos(box, lista_) {
    lista_.forEach(function (c) { box.appendChild(campo(c[1], cfg.html[c[0]], c[2], function (v) { cfg.html[c[0]] = v; cambio(); })); });
  }

  function fGeneral(L) {
    var g = cfg.general, b = caja('Botón azul de Cursos', 'El botón «Inscríbete» de arriba y el que flota abajo.');
    b.appendChild(campo('Texto grande', g.boton_cursos_t, 'line', function (v) { g.boton_cursos_t = v; cambio(); }));
    b.appendChild(campo('Texto pequeño', g.boton_cursos_s, 'line', function (v) { g.boton_cursos_s = v; cambio(); }));
    L.appendChild(b);
    b = caja('Próxima convocatoria', 'Sale como «Inicio» en los datos de cada curso.');
    b.appendChild(campo('Fecha de inicio', g.conv, 'line', function (v) { g.conv = v; cambio(); }));
    L.appendChild(b);
    b = caja('Botón azul de Estudio', 'El botón de arriba y el que acompaña al bajar en Estudio. Abre el formulario de contacto.');
    b.appendChild(campo('Texto grande', g.boton_estudio_t, 'line', function (v) { g.boton_estudio_t = v; cambio(); }));
    b.appendChild(campo('Texto pequeño', g.boton_estudio_s, 'line', function (v) { g.boton_estudio_s = v; cambio(); }));
    L.appendChild(b);
    b = caja('Textos de la página de Cursos'); htmlCampos(b, HTML_CURSOS); L.appendChild(b);
  }

  function fCursos(L) {
    var sel = document.createElement('div'); sel.className = 'tx-cur';
    sel.innerHTML = CURSOS.map(function (c) { return '<button class="iv-tab iv-btn' + (c[0] === curso ? ' on' : '') + '" data-c="' + c[0] + '">' + c[1] + '</button>'; }).join('');
    sel.querySelectorAll('button').forEach(function (b) { b.onclick = function () { curso = b.dataset.c; pintar(true); }; });
    L.appendChild(sel);
    var x = cfg.cursos[curso]; if (!x) { L.appendChild(document.createTextNode('Sin datos para este curso.')); return; }
    function f(k, etq, tipo, ayuda) { return campo(etq, x[k], tipo, function (v) { x[k] = v; cambio(); }, ayuda); }
    var b = caja('Tarjeta y cabecera');
    b.appendChild(f('title', 'Nombre del curso', 'line'));
    b.appendChild(f('frase', 'Frase de la tarjeta', 'line'));
    b.appendChild(campo('Etiquetas', (x.tags || []).join(', '), 'line', function (v) { x.tags = v.split(',').map(function (s) { return s.trim(); }).filter(Boolean); cambio(); }, 'Separadas por comas.'));
    L.appendChild(b);
    b = caja('Datos del curso');
    var g2 = document.createElement('div'); g2.className = 'tx-2';
    [['price', 'Precio (tarjeta)'], ['price_full', 'Precio (ficha)'], ['dur', 'Duración'], ['sesiones', 'Sesiones'], ['formato', 'Formato'], ['grupo', 'Grupo (ficha)'], ['nivel', 'Nivel']].forEach(function (p) { g2.appendChild(f(p[0], p[1], 'line')); });
    b.appendChild(g2);
    b.appendChild(f('cta_label', 'Texto del botón de inscripción', 'line'));
    b.appendChild(f('dossier', 'Enlace al dossier', 'line'));
    L.appendChild(b);
    b = caja('Ficha del curso');
    b.appendChild(f('lema', 'Frase principal', 'line'));
    b.appendChild(f('para', 'Para quién es', 'rich'));
    b.appendChild(f('op_texto', 'Opinión destacada', 'line', 'Sin comillas: se ponen solas.'));
    b.appendChild(f('op_autor', 'Quién la firma', 'line'));
    b.appendChild(lista('Qué vas a aprender', x.aprende || (x.aprende = []), 'rich', 'El resumen, en pocas líneas.'));
    b.appendChild(f('clases', 'Cómo son las clases', 'rich', 'Si lo dejas vacío, el desplegable no sale en este curso.'));
    b.appendChild(lista('Temario', x.temario || (x.temario = []), 'rich', 'Completo, dentro de su desplegable.'));
    b.appendChild(lista('Qué incluye', x.lleva || (x.lleva = []), 'rich'));
    b.appendChild(f('necesitas', 'Qué necesitas', 'rich'));
    b.appendChild(f('horario', 'Horarios', 'rich'));
    b.appendChild(f('quien', 'Quién lo da', 'rich'));
    L.appendChild(b);
    b = caja('Textos fijos de la ficha', 'Los mismos en los cuatro cursos: si cambias uno aquí, cambia en todos.'); htmlCampos(b, HTML_FICHA); L.appendChild(b);
    b = caja('Preguntas de este curso', 'Salen dentro de la ficha del curso.');
    var faq = x.faq || (x.faq = []);
    faq.forEach(function (p, i) {
      var s = document.createElement('div'); s.className = 'tx-sub';
      s.appendChild(campo('Pregunta ' + (i + 1), p[0], 'line', function (v) { p[0] = v; cambio(); }));
      s.appendChild(campo('Respuesta', p[1], 'block', function (v) { p[1] = v; cambio(); }));
      s.appendChild(opsItem(faq, i)); b.appendChild(s);
    });
    b.appendChild(btnAdd(faq, ['', '']));
    L.appendChild(b);
  }

  function opsItem(arr, i) {
    var ops = document.createElement('div'); ops.className = 'tx-ops'; ops.style.marginBottom = '10px';
    ops.innerHTML = '<button type="button">↑ Subir</button><button type="button">↓ Bajar</button><button type="button">✕ Quitar</button>';
    var bs = ops.querySelectorAll('button');
    bs[0].onclick = function () { if (i > 0) { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); cambio(true); } };
    bs[1].onclick = function () { if (i < arr.length - 1) { arr.splice(i + 1, 0, arr.splice(i, 1)[0]); cambio(true); } };
    bs[2].onclick = function () { if (confirm('¿Quitar este elemento?')) { arr.splice(i, 1); cambio(true); } };
    return ops;
  }
  function btnAdd(arr, nuevo, txt) {
    var a = document.createElement('button'); a.type = 'button'; a.className = 'secondary iv-btn'; a.textContent = txt || '+ Añadir';
    a.onclick = function () { arr.push(JSON.parse(JSON.stringify(nuevo))); cambio(true); }; return a;
  }

  function fFaq(L) {
    var b = caja('Preguntas frecuentes', 'La lista general de preguntas de la página de Cursos.');
    cfg.faq.forEach(function (p, i) {
      var s = document.createElement('div'); s.className = 'tx-sub';
      s.appendChild(campo('Pregunta ' + (i + 1), p.q, 'line', function (v) { p.q = v; cambio(); }));
      s.appendChild(campo('Respuesta', p.a, 'block', function (v) { p.a = v; cambio(); }));
      s.appendChild(opsItem(cfg.faq, i)); b.appendChild(s);
    });
    b.appendChild(btnAdd(cfg.faq, { q: '', a: '' }, '+ Añadir pregunta'));
    L.appendChild(b);
  }

  function fOpiniones(L) {
    var b = caja('Opiniones de alumn@s');
    cfg.opiniones.forEach(function (o, i) {
      var s = document.createElement('div'); s.className = 'tx-sub';
      var g2 = document.createElement('div'); g2.className = 'tx-2';
      g2.appendChild(campo('Nombre', o.name, 'line', function (v) { o.name = v; cambio(); }));
      g2.appendChild(campo('Curso', o.curso, 'line', function (v) { o.curso = v; cambio(); }));
      s.appendChild(g2);
      s.appendChild(campo('Opinión', (o.text || []).map(function (p) { return '<p>' + p + '</p>'; }).join(''), 'block', function (v) {
        var d = document.createElement('div'); d.innerHTML = v;
        o.text = Array.prototype.map.call(d.querySelectorAll('p'), function (p) { return p.innerHTML; }).filter(function (t) { return t.trim(); });
        cambio();
      }));
      s.appendChild(opsItem(cfg.opiniones, i)); b.appendChild(s);
    });
    b.appendChild(btnAdd(cfg.opiniones, { name: '', curso: '', text: [] }, '+ Añadir opinión'));
    L.appendChild(b);
  }

  function fEstudio(L) { var b = caja('Textos de la página de Estudio'); htmlCampos(b, HTML_ESTUDIO); L.appendChild(b); }

  function fEquipo(L) {
    var b = caja('Equipo disponible', 'El desplegable «Equipo disponible +» de Estudio. Cada grupo tiene un título y sus aparatos (con un detalle opcional).');
    cfg.equipo.forEach(function (gr, i) {
      var s = document.createElement('div'); s.className = 'tx-sub';
      s.appendChild(campo('Grupo', gr.h, 'line', function (v) { gr.h = v; cambio(); }));
      gr.items.forEach(function (it, j) {
        var r = document.createElement('div'); r.className = 'tx-row';
        var g2 = document.createElement('div'); g2.className = 'tx-2'; g2.style.flex = '1';
        g2.appendChild(campo('', it[0], 'line', function (v) { it[0] = v; cambio(); }));
        g2.appendChild(campo('', it[1], 'line', function (v) { it[1] = v; cambio(); }));
        g2.querySelectorAll('input')[0].placeholder = 'Aparato'; g2.querySelectorAll('input')[1].placeholder = 'Detalle (opcional)';
        r.appendChild(g2);
        var ops = document.createElement('div'); ops.className = 'tx-ops';
        ops.innerHTML = '<button type="button" title="Subir">↑</button><button type="button" title="Quitar">✕</button>';
        ops.children[0].onclick = function () { if (j > 0) { gr.items.splice(j - 1, 0, gr.items.splice(j, 1)[0]); cambio(true); } };
        ops.children[1].onclick = function () { gr.items.splice(j, 1); cambio(true); };
        r.appendChild(ops); s.appendChild(r);
      });
      s.appendChild(btnAdd(gr.items, ['', ''], '+ Aparato'));
      s.appendChild(opsItem(cfg.equipo, i)); b.appendChild(s);
    });
    b.appendChild(btnAdd(cfg.equipo, { h: '', items: [['', '']] }, '+ Añadir grupo'));
    L.appendChild(b);
  }

  // ---------- Vista previa y guardado ----------
  function previa(inmediata) {
    try { localStorage.setItem('irl-txt-draft', JSON.stringify(cfg)); } catch (e) {}
    if (view.style.display === 'none') return;
    clearTimeout(previaT);
    previaT = setTimeout(function () {
      var p = PESTANAS.filter(function (x) { return x.id === pest; })[0].pag;
      if (pest === 'cursos') p = '/cursos.html#curso-' + curso;
      if (pest === 'equipo') p = '/estudio.html#equipo-disponible';
      var fr = $('#txFrame'), base = p.split('#')[0], hash = p.split('#')[1] || '';
      var y = 0; try { y = fr.contentWindow.scrollY || 0; } catch (e) {}
      var mismo = fr.dataset.p === p; fr.dataset.p = p;
      fr.onload = function () {
        try {
          var w = fr.contentWindow;
          if (hash === 'equipo-disponible') { var eb = w.document.getElementById('eqBtn'); if (eb) { eb.click(); setTimeout(function () { eb.scrollIntoView({ block: 'center' }); }, 300); } }
          else if (mismo && y && !/^curso-/.test(hash)) w.scrollTo(0, y);
          else if (hash && !/^curso-/.test(hash)) { var t = w.document.getElementById(hash); if (t) t.scrollIntoView(); }
        } catch (e) {}
      };
      fr.src = base + '?txtdraft=1&_=' + Date.now() + (hash && hash !== 'equipo-disponible' ? '#' + hash : '');
    }, inmediata ? 0 : 700);
  }

  function guardar() {
    return fetch('/api/content?page=textos', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cfg) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error((d && d.error) || 'No se pudo guardar.'); original = JSON.stringify(cfg); }); });
  }
  $('#txSave').onclick = function () {
    var b = this; b.disabled = true; estado('Guardando…');
    guardar().then(function () { $('#txDiscard').disabled = true; estado('Guardado. En la web se verá en menos de un minuto.'); })
      .catch(function (e) { estado(e.message || 'Error de conexión al guardar.'); b.disabled = false; });
  };
  window.IRLTxtUI = {
    cargar: function () { return cfg ? Promise.resolve() : cargar(); },
    cfg: function () { return cfg; }, sucio: sucio, guardar: guardar, limpiar: limpiar, normalBloque: normalBloque,
    descartar: function () { cfg = JSON.parse(original); try { localStorage.setItem('irl-txt-draft', original); } catch (e) {} }
  };
  $('#txDiscard').onclick = function () {
    if (!sucio() || !confirm('¿Descartar los cambios sin guardar en los textos?')) return;
    cfg = JSON.parse(original); estado(''); pintar(true);
  };
})();
