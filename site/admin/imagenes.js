/* Admin · Imágenes de la web nueva (portada, Cursos y Estudio)
   - Biblioteca: tus fotos (assets/galeria/fotos.json) + las que subas desde aquí
     (se guardan en Blob y su lista en la página de contenido "galeria").
   - Huecos de cada página: elegir foto, cambiar el orden de la galería y
     ajustar el encuadre (punto de interés + zoom) de cada foto.
   - Lo elegido se guarda en la página de contenido "imagenes", que la web lee
     con /api/imagenes. Mientras editas, la vista previa usa un borrador en
     localStorage (?imgdraft). */
(function () {
  var SECCIONES = [
    { id: 'portada', titulo: 'Portada', pagina: '/propuesta-9.html', huecos: [
      { k: 'portada_cursos', t: 'Franja «Cursos»', d: 'La foto grande de la izquierda de la portada.' },
      { k: 'portada_estudio', t: 'Franja «Estudio»', d: 'La foto grande de la derecha de la portada.' }
    ]},
    { id: 'cursos', titulo: 'Cursos', pagina: '/cursos.html', huecos: [
      { k: 'curso_iniciacion', t: 'Producción Musical Iniciación', d: 'Tarjeta del curso y cabecera de su ficha.' },
      { k: 'curso_avanzada', t: 'Producción Musical Avanzada', d: 'Tarjeta del curso y cabecera de su ficha.' },
      { k: 'curso_diseno', t: 'Diseño Sonoro para audiovisual', d: 'Tarjeta del curso y cabecera de su ficha.' },
      { k: 'curso_directo', t: 'Directo en Ableton', d: 'Tarjeta del curso y cabecera de su ficha.' },
      { k: 'galeria_estudio', lista: true, t: 'Galería del Estudio A', d: 'La misma lista sale en Estudio y en la tira de fotos de Cursos. Arrastra para cambiar el orden.' },
      { k: 'opiniones_fotos', lista: true, t: 'Fotos entre las opiniones', d: 'Una foto cada dos opiniones, en este orden (con 8 opiniones, 4 fotos). Si faltan, se completan con fotos de la galería.' }
    ]},
    { id: 'estudio', titulo: 'Estudio', pagina: '/estudio.html', huecos: [
      { k: 'galeria_estudio', lista: true, t: 'Galería del Estudio A', d: 'Arrastra para cambiar el orden. La primera es la que se ve más grande.' },
      { k: 'equipo_turian', t: 'Foto de turian boy', d: 'En «Equipo humano».' }
    ]},
    { id: 'blog', titulo: 'Blog', pagina: '/blog.html', huecos: [
      { k: 'blog_foto', t: 'Foto del blog', d: 'La foto fija junto a la lista de artículos.' }
    ]},
    { id: 'biblioteca', titulo: 'Biblioteca de fotos' }
  ];

  var cfg = null, original = '', fotos = [], subidas = [], seccion = 'portada', recargaT = null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function todas() { return fotos.concat(subidas); }
  function info(src) { var f = todas().filter(function (x) { return x.src === src; })[0]; return f || { src: src, min: src, nombre: src.split('/').pop(), carpeta: '' }; }
  function abs(src) { return /^https?:/.test(src) ? src : '/' + src.replace(/^\//, ''); }
  function mini(src) { return abs(info(src).min || src); }
  function enc(src) { var e = (cfg.encuadres || {})[src] || {}; return { x: e.x == null ? 50 : e.x, y: e.y == null ? 50 : e.y, z: e.z || 1 }; }
  function estiloEnc(src) { var e = enc(src); return 'object-position:' + e.x + '% ' + e.y + '%;' + (e.z > 1.001 ? 'scale:' + e.z + ';transform-origin:' + e.x + '% ' + e.y + '%;' : ''); }
  function sucio() { return cfg && JSON.stringify(cfg) !== original; }
  window.IRLImgSucio = sucio;

  // ---------- Estilos ----------
  var css = document.createElement('style');
  css.textContent = [
    '.iv{flex:1;display:flex;flex-direction:column;min-width:0;min-height:0;background:#000}',
    '.iv-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px 20px;background:var(--paper);border-bottom:1px solid var(--line-light)}',
    '.iv-tab{background:transparent!important;color:var(--ink)!important;border:1.6px solid rgba(0,0,0,.25)!important;font-weight:400!important}',
    '.iv-tab.on{background:var(--ink)!important;color:var(--paper)!important;border-color:var(--ink)!important}',
    '.iv-bar .sp{flex:1}',
    '.iv-body{flex:1;display:flex;min-height:0}',
    '.iv-left{width:min(560px,48%);flex-shrink:0;overflow-y:auto;background:#f5f5f0;padding:20px;font-size:12.5px}',
    '.iv-left.full{width:100%}',
    '.iv-right{flex:1;position:relative;min-width:0}',
    '.iv-right iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}',
    '.iv-help{color:rgba(0,0,0,.6);line-height:1.5;margin:0 0 16px}',
    '.iv-slot{background:#fff;border:1.3px solid rgba(0,0,0,.12);border-radius:10px;padding:14px;margin-bottom:14px}',
    '.iv-slot h3{font-size:13px;margin:0 0 3px}',
    '.iv-slot p{margin:0 0 10px;color:rgba(0,0,0,.55)}',
    '.iv-one{display:flex;gap:14px;align-items:flex-start}',
    '.iv-one .th{width:220px;aspect-ratio:3/2;border-radius:6px;overflow:hidden;background:#ddd;flex-shrink:0}',
    '.iv-one .th img,.iv-item img,.iv-lib img,.iv-fr img{width:100%;height:100%;object-fit:cover;display:block}',
    '.iv-acts{display:flex;flex-direction:column;gap:6px;align-items:flex-start}',
    '.iv-acts small{color:rgba(0,0,0,.5);word-break:break-all}',
    '.iv-btn{font-size:11.5px!important;padding:7px 11px!important}',
    '.iv-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px}',
    '.iv-item{position:relative;border-radius:6px;overflow:hidden;background:#ddd;aspect-ratio:3/2;cursor:grab;outline:2px solid transparent}',
    '.iv-item.drag{opacity:.35}', '.iv-item.over{outline-color:#3a5bd9}',
    '.iv-item .n{position:absolute;left:5px;top:5px;background:rgba(0,0,0,.65);color:#fff;font-size:10px;padding:2px 6px;border-radius:9px}',
    '.iv-item .ops{position:absolute;right:4px;bottom:4px;display:flex;gap:3px;opacity:0;transition:opacity .15s}',
    '.iv-item:hover .ops{opacity:1}',
    '.iv-item .ops button,.iv-lib .ops button{padding:4px 7px!important;font-size:11px!important;border-radius:5px!important;background:rgba(255,255,255,.92)!important;color:#232323!important}',
    '.iv-add{display:flex;align-items:center;justify-content:center;border:1.6px dashed rgba(0,0,0,.3);border-radius:6px;aspect-ratio:3/2;cursor:pointer;color:rgba(0,0,0,.55);background:transparent}',
    '.iv-add:hover{border-color:#232323;color:#232323}',
    '.iv-group{margin:18px 0 8px;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:rgba(0,0,0,.5)}',
    '.iv-libg{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}',
    '.iv-lib{position:relative;border-radius:6px;overflow:hidden;background:#ddd;aspect-ratio:3/2;cursor:pointer;outline:3px solid transparent;outline-offset:-3px}',
    '.iv-lib:hover{outline-color:rgba(58,91,217,.5)}', '.iv-lib.sel{outline-color:#3a5bd9}',
    '.iv-lib .nm{position:absolute;left:0;right:0;bottom:0;padding:14px 6px 4px;font-size:10px;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.6));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.iv-lib .ops{position:absolute;right:4px;top:4px;display:flex;gap:3px;opacity:0}', '.iv-lib:hover .ops{opacity:1}',
    '.iv-lib .ck{position:absolute;left:6px;top:6px;width:22px;height:22px;border-radius:50%;background:#3a5bd9;color:#fff;font-size:12px;display:none;align-items:center;justify-content:center}',
    '.iv-lib.sel .ck{display:flex}',
    '.iv-lib .uso{position:absolute;left:6px;top:6px;background:rgba(255,255,255,.9);color:#232323;font-size:9.5px;padding:2px 6px;border-radius:8px}',
    '.iv-modal{position:fixed;inset:0;z-index:200000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:24px}',
    '.iv-box{background:#f5f5f0;border-radius:12px;width:min(1100px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden;font-size:12.5px}',
    '.iv-box header{display:flex;align-items:center;gap:10px;padding:14px 18px;background:var(--paper);border-bottom:1px solid var(--line-light)}',
    '.iv-box header strong{flex:1}',
    '.iv-box .bd{padding:18px;overflow-y:auto}',
    '.iv-box footer{display:flex;gap:8px;justify-content:flex-end;align-items:center;padding:12px 18px;background:var(--paper);border-top:1px solid var(--line-light)}',
    '.iv-box footer .st{flex:1;color:rgba(0,0,0,.6)}',
    '.iv-crop{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:22px;align-items:start}',
    '.iv-src{position:relative;cursor:crosshair;user-select:none;border-radius:6px;overflow:hidden;background:#ddd}',
    '.iv-src img{width:100%;display:block;pointer-events:none}',
    '.iv-dot{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1.5px rgba(0,0,0,.5),0 2px 8px rgba(0,0,0,.4);pointer-events:none}',
    '.iv-frs{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '.iv-fr{border-radius:6px;overflow:hidden;background:#ddd}',
    '.iv-fr.w{grid-column:1/-1;aspect-ratio:16/9}', '.iv-fr.v{aspect-ratio:3/4}', '.iv-fr.s{aspect-ratio:1}',
    '.iv-cap{font-size:10.5px;color:rgba(0,0,0,.55);margin:4px 0 0}',
    '.iv-zoom{display:flex;align-items:center;gap:10px;margin:14px 0 4px}', '.iv-zoom input{flex:1}',
    '@media (max-width:900px){.iv-body{flex-direction:column}.iv-left{width:100%}.iv-right{min-height:60vh}.iv-crop{grid-template-columns:1fr}}'
  ].join('\n');
  document.head.appendChild(css);

  // ---------- Vista ----------
  var view = document.createElement('div');
  view.className = 'iv'; view.id = 'imgView'; view.style.display = 'none';
  view.innerHTML =
    '<div class="iv-bar"><span id="ivTabs" style="display:flex;gap:6px;flex-wrap:wrap"></span><span class="sp"></span>' +
    '<span class="status" id="ivStatus"></span>' +
    '<button class="secondary" id="ivDiscard">Descartar</button><button id="ivSave">Guardar cambios</button></div>' +
    '<div class="iv-body"><div class="iv-left" id="ivLeft"></div><div class="iv-right" id="ivRight"><iframe id="ivFrame" title="Vista previa"></iframe></div></div>';
  $('.layout').appendChild(view);

  var nav = document.createElement('div');
  nav.innerHTML = '<div class="sidebar-section-label">Web nueva</div><button id="imgNavButton">🖼 Imágenes (portada, Cursos, Estudio)</button><div class="sidebar-sep"></div>';
  $('.sidebar').insertBefore(nav, $('.sidebar').firstChild);

  function mostrar() {
    if (typeof hasUnsavedChanges === 'function' && hasUnsavedChanges() && !confirm('Tienes cambios sin guardar en esta página. ¿Seguro que quieres salir sin guardarlos?')) return;
    ['pageEditorContent', 'leadsView', 'cookiesView'].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.display = 'none'; });
    document.querySelectorAll('.sidebar button').forEach(function (b) { b.classList.remove('active'); });
    $('#imgNavButton').classList.add('active');
    view.style.display = 'flex';
    if (!cfg) cargar(); else pintar();
  }
  $('#imgNavButton').onclick = mostrar;
  // (Al entrar al admin se abre el editor visual: ver admin/visual.js.)
  // Al ir a otra sección del admin, se oculta esta (avisando si hay cambios).
  $('.sidebar').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.id === 'imgNavButton' || view.style.display === 'none') return;
    if (sucio() && !confirm('Tienes cambios sin guardar en las imágenes. ¿Salir sin guardarlos?')) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (sucio()) { cfg = JSON.parse(original); }
    view.style.display = 'none';
  }, true);
  window.addEventListener('beforeunload', function (e) { if (sucio()) { e.preventDefault(); e.returnValue = ''; } });

  function estado(t) { $('#ivStatus').textContent = t || ''; }

  function cargar() {
    $('#ivLeft').innerHTML = '<p class="iv-help">Cargando…</p>'; estado('');
    return Promise.all([
      fetch('/api/content?page=imagenes&_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }),
      fetch('/assets/galeria/fotos.json?_=' + Date.now()).then(function (r) { return r.json(); }),
      fetch('/api/content?page=galeria&_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
    ]).then(function (res) {
      cfg = res[0] || {}; if (!cfg.encuadres) cfg.encuadres = {}; if (!cfg.galeria_estudio) cfg.galeria_estudio = []; if (!cfg.opiniones_fotos) cfg.opiniones_fotos = [];
      original = JSON.stringify(cfg);
      fotos = res[1] || []; subidas = (res[2] && res[2].subidas) || [];
      if (view.style.display !== 'none') pintar();
    }).catch(function () { $('#ivLeft').innerHTML = '<p class="iv-help">No se pudieron cargar las imágenes. Recarga la página.</p>'; });
  }

  function pintar() {
    $('#ivTabs').innerHTML = SECCIONES.map(function (s) { return '<button class="iv-tab iv-btn' + (s.id === seccion ? ' on' : '') + '" data-sec="' + s.id + '">' + s.titulo + '</button>'; }).join('');
    $('#ivTabs').querySelectorAll('button').forEach(function (b) { b.onclick = function () { seccion = b.dataset.sec; pintar(); }; });
    $('#ivSave').disabled = !sucio(); $('#ivDiscard').disabled = !sucio();
    var s = SECCIONES.filter(function (x) { return x.id === seccion; })[0];
    var left = $('#ivLeft');
    if (s.id === 'biblioteca') { left.classList.add('full'); $('#ivRight').style.display = 'none'; pintarBiblioteca(left); return; }
    left.classList.remove('full'); $('#ivRight').style.display = '';
    left.innerHTML = '<p class="iv-help">Elige la foto de cada sitio, ordena la galería arrastrando y pulsa <b>Encuadre</b> para decidir qué parte de la foto se ve. A la derecha ves la página con tus cambios antes de guardarlos.</p>' +
      s.huecos.map(function (h) { return '<div class="iv-slot" data-k="' + h.k + '"><h3>' + esc(h.t) + '</h3><p>' + esc(h.d) + '</p><div class="cont"></div></div>'; }).join('');
    s.huecos.forEach(function (h) {
      var box = left.querySelector('[data-k="' + h.k + '"] .cont');
      if (h.lista) pintarLista(box, h.k); else pintarUno(box, h.k);
    });
    previa(s.pagina, true);
  }

  function pintarUno(box, k) {
    var src = cfg[k] || '';
    box.innerHTML = '<div class="iv-one"><div class="th">' + (src ? '<img src="' + esc(mini(src)) + '" style="' + estiloEnc(src) + '" alt="">' : '') + '</div>' +
      '<div class="iv-acts"><button class="iv-btn" data-a="cambiar">Cambiar foto</button>' + (src ? '<button class="iv-btn secondary" data-a="enc">Encuadre</button>' : '') +
      '<small>' + esc(src ? info(src).nombre : 'Sin foto') + '</small></div></div>';
    box.querySelector('[data-a="cambiar"]').onclick = function () { elegir({ multiple: false, actual: [src] }, function (sel) { cfg[k] = sel[0]; cambio(); }); };
    var be = box.querySelector('[data-a="enc"]'); if (be) be.onclick = function () { encuadre(src); };
  }

  function pintarLista(box, k) {
    var L = cfg[k];
    box.innerHTML = '<div class="iv-list">' + L.map(function (src, i) {
      return '<div class="iv-item" draggable="true" data-i="' + i + '"><img src="' + esc(mini(src)) + '" style="' + estiloEnc(src) + '" alt=""><span class="n">' + (i + 1) + '</span>' +
        '<div class="ops"><button data-a="enc" title="Encuadre">⌖</button><button data-a="cambiar" title="Cambiar foto">⇄</button><button data-a="quitar" title="Quitar de la galería">✕</button></div></div>';
    }).join('') + '<button class="iv-add" data-a="añadir">+ Añadir fotos</button></div>';
    box.querySelectorAll('.iv-item').forEach(function (el) {
      var i = +el.dataset.i;
      el.querySelector('[data-a="enc"]').onclick = function (e) { e.stopPropagation(); encuadre(L[i]); };
      el.querySelector('[data-a="cambiar"]').onclick = function (e) { e.stopPropagation(); elegir({ multiple: false, actual: [L[i]] }, function (sel) { L[i] = sel[0]; cambio(); }); };
      el.querySelector('[data-a="quitar"]').onclick = function (e) {
        e.stopPropagation();
        if (L.length <= 1) { alert('La galería necesita al menos una foto.'); return; }
        L.splice(i, 1); cambio();
      };
      el.addEventListener('dragstart', function (e) { el.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i)); });
      el.addEventListener('dragend', function () { el.classList.remove('drag'); });
      el.addEventListener('dragover', function (e) { e.preventDefault(); el.classList.add('over'); });
      el.addEventListener('dragleave', function () { el.classList.remove('over'); });
      el.addEventListener('drop', function (e) {
        e.preventDefault(); el.classList.remove('over');
        var from = +e.dataTransfer.getData('text/plain'); if (isNaN(from) || from === i) return;
        var it = L.splice(from, 1)[0]; L.splice(i, 0, it); cambio();
      });
    });
    box.querySelector('[data-a="añadir"]').onclick = function () {
      elegir({ multiple: true, actual: [] }, function (sel) { sel.forEach(function (s) { L.push(s); }); cambio(); });
    };
  }

  function usos(src) {
    var u = [];
    SECCIONES.forEach(function (s) { (s.huecos || []).forEach(function (h) {
      var v = cfg[h.k]; if ((h.lista ? v.indexOf(src) > -1 : v === src) && u.indexOf(h.t) < 0) u.push(h.t);
    }); });
    return u;
  }

  function tarjetaLib(f, opts) {
    var u = usos(f.src);
    return '<div class="iv-lib' + (opts.sel && opts.sel.indexOf(f.src) > -1 ? ' sel' : '') + '" data-src="' + esc(f.src) + '" title="' + esc(f.nombre + (u.length ? ' · en uso: ' + u.join(', ') : '')) + '">' +
      '<img src="' + esc(abs(f.min || f.src)) + '" loading="lazy" alt="">' + (opts.pick ? '<span class="ck">✓</span>' : (u.length ? '<span class="uso">En uso</span>' : '')) +
      '<span class="nm">' + esc(f.nombre) + '</span>' +
      (opts.pick ? '' : '<div class="ops"><button data-a="enc" title="Encuadre">⌖</button>' + (f.subida ? '<button data-a="borrar" title="Quitar de la biblioteca">✕</button>' : '') + '</div>') + '</div>';
  }

  function gruposLib(opts) {
    var g = {}, orden = [];
    todas().forEach(function (f) { var c = f.subida ? 'Subidas desde el admin' : (f.carpeta || 'Otras'); if (!g[c]) { g[c] = []; orden.push(c); } g[c].push(f); });
    orden.sort(function (a, b) { return (a === 'Subidas desde el admin' ? -1 : 0) - (b === 'Subidas desde el admin' ? -1 : 0); });
    return orden.map(function (c) { return '<div class="iv-group">' + esc(c) + ' · ' + g[c].length + '</div><div class="iv-libg">' + g[c].map(function (f) { return tarjetaLib(f, opts); }).join('') + '</div>'; }).join('');
  }

  function pintarBiblioteca(left) {
    left.innerHTML = '<p class="iv-help">Todas las fotos disponibles para la web: las que nos pasaste y las que subas aquí. Pulsa <b>⌖</b> para ajustar el encuadre de una foto (se aplica en todos los sitios donde salga). Las fotos que subas se reducen a 2000 px para que la web vaya rápida.</p>' +
      '<p><button id="ivUpload">+ Subir fotos</button> <span class="status" id="ivUpSt"></span></p>' + gruposLib({});
    $('#ivUpload').onclick = function () { subir(function (n) { pintar(); $('#ivUpSt').textContent = n.length + (n.length > 1 ? ' fotos subidas.' : ' foto subida.'); }, $('#ivUpSt')); };
    left.querySelectorAll('.iv-lib').forEach(function (el) {
      var src = el.dataset.src;
      el.onclick = function () { encuadre(src); };
      var b = el.querySelector('[data-a="borrar"]');
      if (b) b.onclick = function (e) {
        e.stopPropagation();
        var u = usos(src);
        if (u.length) { alert('Esta foto está en uso (' + u.join(', ') + '). Cámbiala allí antes de quitarla.'); return; }
        if (!confirm('¿Quitar esta foto de la biblioteca?')) return;
        subidas = subidas.filter(function (f) { return f.src !== src; });
        guardarSubidas().then(function () { pintar(); });
      };
    });
  }

  // ---------- Selector de fotos ----------
  function modal(html) {
    var m = document.createElement('div'); m.className = 'iv-modal'; m.innerHTML = '<div class="iv-box">' + html + '</div>';
    document.body.appendChild(m);
    m.addEventListener('mousedown', function (e) { if (e.target === m) cerrar(); });
    function key(e) { if (e.key === 'Escape') cerrar(); }
    document.addEventListener('keydown', key);
    function cerrar() { document.removeEventListener('keydown', key); m.remove(); }
    m.cerrar = cerrar; return m;
  }

  function elegir(opts, listo) {
    var sel = (opts.actual || []).filter(Boolean).slice();
    var m = modal('<header><strong>' + (opts.multiple ? 'Elige una o varias fotos' : 'Elige una foto') + '</strong><button class="secondary iv-btn" data-a="subir">+ Subir fotos</button></header>' +
      '<div class="bd" id="ivPick"></div><footer><span class="st" id="ivPickSt"></span><button class="secondary" data-a="no">Cancelar</button><button data-a="si">Usar ' + (opts.multiple ? 'las fotos elegidas' : 'esta foto') + '</button></footer>');
    function dibujar() {
      var bd = m.querySelector('#ivPick'); bd.innerHTML = gruposLib({ pick: true, sel: sel });
      bd.querySelectorAll('.iv-lib').forEach(function (el) {
        el.onclick = function () {
          var s = el.dataset.src;
          if (opts.multiple) { var i = sel.indexOf(s); if (i > -1) sel.splice(i, 1); else sel.push(s); }
          else sel = [s];
          dibujar();
        };
        el.ondblclick = function () { if (!opts.multiple) { sel = [el.dataset.src]; ok(); } };
      });
      m.querySelector('[data-a="si"]').disabled = !sel.length;
      m.querySelector('#ivPickSt').textContent = opts.multiple && sel.length ? sel.length + ' elegida' + (sel.length > 1 ? 's' : '') : '';
    }
    function ok() { if (!sel.length) return; m.cerrar(); listo(sel); }
    m.querySelector('[data-a="no"]').onclick = m.cerrar;
    m.querySelector('[data-a="si"]').onclick = ok;
    m.querySelector('[data-a="subir"]').onclick = function () {
      subir(function (nuevas) { nuevas.forEach(function (f) { if (opts.multiple) sel.push(f.src); else sel = [f.src]; }); dibujar(); }, m.querySelector('#ivPickSt'));
    };
    dibujar();
  }

  // ---------- Subir fotos (se reducen en el navegador antes de subir) ----------
  function reducir(file) {
    return new Promise(function (ok, ko) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var w = im.naturalWidth, h = im.naturalHeight, M = 2000;
        if (w > M) { h = Math.round(h * M / w); w = M; }
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(im, 0, 0, w, h); URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? ok({ blob: b, w: w, h: h }) : ko(); }, 'image/jpeg', 0.85);
      };
      im.onerror = function () { URL.revokeObjectURL(url); ko(); };
      im.src = url;
    });
  }
  function subir(listo, st) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
    inp.onchange = function () {
      var files = Array.prototype.slice.call(inp.files || []); if (!files.length) return;
      var nuevas = [], n = 0;
      (function sig() {
        if (n >= files.length) {
          if (!nuevas.length) { st.textContent = 'No se pudo subir ninguna foto.'; return; }
          subidas = nuevas.concat(subidas);
          guardarSubidas().then(function () { st.textContent = nuevas.length + ' foto' + (nuevas.length > 1 ? 's subidas' : ' subida') + '.'; listo(nuevas); })
            .catch(function () { st.textContent = 'Las fotos se subieron pero no se pudo guardar la lista. Inténtalo otra vez.'; });
          return;
        }
        var f = files[n++]; st.textContent = 'Subiendo ' + n + ' de ' + files.length + '…';
        var nombre = f.name.replace(/\.[^.]+$/, '');
        reducir(f).then(function (r) {
          return fetch('/api/upload-image', { method: 'POST', headers: { 'Content-Type': 'image/jpeg', 'X-Filename': encodeURIComponent(nombre.replace(/[^\w.-]+/g, '-')) + '.jpg' }, body: r.blob })
            .then(function (res) { return res.json().then(function (d) { if (!res.ok) throw new Error(d.error || 'error'); nuevas.push({ src: d.url, min: d.url, nombre: nombre, carpeta: 'Subidas desde el admin', w: r.w, h: r.h, subida: true }); }); });
        }).catch(function () { st.textContent = 'Error subiendo «' + f.name + '».'; }).then(sig);
      })();
    };
    inp.click();
  }
  function guardarSubidas() {
    return fetch('/api/content?page=galeria', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subidas: subidas }) })
      .then(function (r) { if (!r.ok) throw new Error(); });
  }

  // ---------- Encuadre ----------
  function encuadre(src, alAplicar) {
    var e = enc(src), x = e.x, y = e.y, z = e.z;
    var m = modal('<header><strong>Encuadre · ' + esc(info(src).nombre) + '</strong></header>' +
      '<div class="bd"><div class="iv-crop"><div><div class="iv-src" id="ivSrc"><img src="' + esc(abs(src)) + '" alt=""><span class="iv-dot" id="ivDot"></span></div>' +
      '<div class="iv-zoom"><span>Zoom</span><input type="range" min="1" max="2.5" step="0.05" id="ivZ"><b id="ivZv"></b></div>' +
      '<p class="iv-help">Pulsa o arrastra sobre la foto para marcar lo importante: la web recorta la foto alrededor de ese punto en cada tamaño de pantalla. Con el zoom te acercas más.</p></div>' +
      '<div><div class="iv-frs"><div><div class="iv-fr w"><img alt=""></div><p class="iv-cap">Horizontal (ordenador)</p></div>' +
      '<div><div class="iv-fr v"><img alt=""></div><p class="iv-cap">Vertical (móvil)</p></div><div><div class="iv-fr s"><img alt=""></div><p class="iv-cap">Cuadrado</p></div></div></div></div></div>' +
      '<footer><span class="st">' + (usos(src).length ? 'Se aplica en: ' + esc(usos(src).join(', ')) : 'Esta foto no está en uso ahora mismo.') + '</span>' +
      '<button class="secondary" data-a="reset">Centrar</button><button class="secondary" data-a="no">Cancelar</button><button data-a="si">Aplicar</button></footer>');
    var box = m.querySelector('#ivSrc'), dot = m.querySelector('#ivDot'), zr = m.querySelector('#ivZ');
    m.querySelectorAll('.iv-fr img').forEach(function (i) { i.src = abs(src); });
    function upd() {
      dot.style.left = x + '%'; dot.style.top = y + '%'; zr.value = z; m.querySelector('#ivZv').textContent = (+z).toFixed(2) + '×';
      m.querySelectorAll('.iv-fr img').forEach(function (i) { i.style.objectPosition = x + '% ' + y + '%'; i.style.scale = z; i.style.transformOrigin = x + '% ' + y + '%'; });
    }
    function punto(ev) { var r = box.getBoundingClientRect(); x = Math.round(Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100))); y = Math.round(Math.max(0, Math.min(100, (ev.clientY - r.top) / r.height * 100))); upd(); }
    var arr = false;
    box.addEventListener('pointerdown', function (ev) { arr = true; box.setPointerCapture(ev.pointerId); punto(ev); });
    box.addEventListener('pointermove', function (ev) { if (arr) punto(ev); });
    box.addEventListener('pointerup', function () { arr = false; });
    zr.oninput = function () { z = +zr.value; upd(); };
    m.querySelector('[data-a="reset"]').onclick = function () { x = 50; y = 50; z = 1; upd(); };
    m.querySelector('[data-a="no"]').onclick = m.cerrar;
    m.querySelector('[data-a="si"]').onclick = function () {
      if (x === 50 && y === 50 && z <= 1.001) delete cfg.encuadres[src]; else cfg.encuadres[src] = { x: x, y: y, z: Math.round(z * 100) / 100 };
      m.cerrar(); cambio(); if (alAplicar) alAplicar();
    };
    upd();
  }

  // ---------- Cambios, vista previa y guardado ----------
  function cambio() { if (view.style.display !== 'none') pintar(); else previa(); }
  function previa(pagina, inmediata) {
    try { localStorage.setItem('irl-img-draft', JSON.stringify(cfg)); } catch (e) {}
    if (view.style.display === 'none') return;
    clearTimeout(recargaT);
    recargaT = setTimeout(function () {
      var fr = $('#ivFrame'), url = pagina + '?imgdraft=1';
      var y = 0; try { y = fr.contentWindow.scrollY || 0; } catch (e) {}
      var mismo = fr.dataset.p === pagina;
      fr.dataset.p = pagina;
      fr.onload = function () { if (mismo && y) try { fr.contentWindow.scrollTo(0, y); } catch (e) {} };
      fr.src = url + '&_=' + Date.now();
    }, inmediata ? 0 : 400);
  }

  function guardar() {
    return fetch('/api/content?page=imagenes', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cfg) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error((d && d.error) || 'No se pudo guardar.'); original = JSON.stringify(cfg); }); });
  }
  $('#ivSave').onclick = function () {
    var b = this; b.disabled = true; estado('Guardando…');
    guardar().then(function () { pintar(); estado('Guardado. En la web se verá en menos de un minuto.'); })
      .catch(function (e) { estado(e.message || 'Error de conexión al guardar.'); b.disabled = false; });
  };
  // Para el editor visual (admin/visual.js): mismos datos y mismas ventanas.
  window.IRLImgUI = {
    cargar: function () { return cfg ? Promise.resolve() : cargar(); },
    cfg: function () { return cfg; }, sucio: sucio, guardar: guardar,
    descartar: function () { cfg = JSON.parse(original); try { localStorage.setItem('irl-img-draft', original); } catch (e) {} },
    elegir: elegir, encuadre: encuadre, nombre: function (s) { return info(s).nombre; }
  };
  $('#ivDiscard').onclick = function () {
    if (!sucio() || !confirm('¿Descartar los cambios sin guardar en las imágenes?')) return;
    cfg = JSON.parse(original); estado(''); pintar();
  };
})();
