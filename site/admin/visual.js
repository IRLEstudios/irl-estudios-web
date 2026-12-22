/* Admin · Editor visual de la web nueva.
   La web se navega dentro del admin (iframe con ?editar) y cada texto o imagen
   se cambia pulsándolo. Usa los mismos datos que «Textos» e «Imágenes»
   (window.IRLTxtUI / window.IRLImgUI) y la capa /irl-editor.js de la página. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var PAGS = [['Portada', '/'], ['Cursos', '/cursos.html'], ['Estudio', '/estudio.html']];
  var modoAct = 'editar', oyentes = [], ancho = 'pc', urlAct = PAGS[1][1], listoCargado = false;

  var css = document.createElement('style');
  css.textContent = [
    '.vx-frame{flex:1;position:relative;min-height:0;background:#2a2a2a;display:flex;justify-content:center}',
    '.vx-frame iframe{border:0;background:#fff;width:100%;height:100%}',
    '.vx-frame.movil iframe{width:390px;border-left:1px solid #000;border-right:1px solid #000}',
    '.vx-seg{display:inline-flex;border:1.6px solid rgba(0,0,0,.25);border-radius:8px;overflow:hidden}',
    '.vx-seg button{border-radius:0!important;background:transparent!important;color:var(--ink)!important;font-weight:400!important;padding:7px 11px!important;font-size:11.5px!important}',
    '.vx-seg button.on{background:var(--ink)!important;color:var(--paper)!important}',
    '.vx-tip{padding:8px 20px;font-size:11.5px;color:rgba(0,0,0,.65);background:#f5f5f0;border-bottom:1px solid var(--line-light)}',
    '.vx-pop{position:fixed;z-index:150000;background:#232323;border-radius:10px;padding:6px;display:flex;flex-direction:column;gap:2px;box-shadow:0 10px 30px rgba(0,0,0,.45);min-width:190px}',
    '.vx-pop b{color:rgba(255,255,255,.55);font-size:10.5px;font-weight:600;padding:6px 10px 4px;text-transform:uppercase;letter-spacing:.04em}',
    '.vx-pop button{background:transparent!important;color:#eaeaea!important;text-align:left;font-weight:400!important;padding:8px 10px!important;border-radius:6px!important;font-size:12px!important}',
    '.vx-pop button:hover{background:rgba(255,255,255,.14)!important}'
  ].join('\n');
  document.head.appendChild(css);

  var view = document.createElement('div');
  view.className = 'iv'; view.id = 'visView'; view.style.display = 'none';
  view.innerHTML =
    '<div class="iv-bar"><span class="vx-seg" id="vxPags"></span>' +
    '<span class="vx-seg" id="vxModo"><button data-m="editar">✏️ Editar</button><button data-m="navegar">👆 Navegar</button></span>' +
    '<span class="vx-seg" id="vxAncho"><button data-w="pc">🖥 Ordenador</button><button data-w="movil">📱 Móvil</button></span>' +
    '<span class="sp"></span><span class="status" id="vxStatus"></span><button class="secondary" id="vxDiscard">Descartar</button><button id="vxSave">Guardar cambios</button></div>' +
    '<div class="vx-tip" id="vxTip"></div>' +
    '<div class="vx-frame" id="vxWrap"><iframe id="vxFrame" title="Web nueva"></iframe></div>';
  $('.layout').appendChild(view);

  var btn = document.createElement('button'); btn.id = 'visNavButton'; btn.textContent = '👁 Editor visual (web nueva)';
  var ref = document.getElementById('txtNavButton') || document.getElementById('imgNavButton');
  ref.parentNode.insertBefore(btn, ref);

  function sucio() { return (window.IRLTxtUI && IRLTxtUI.sucio()) || (window.IRLImgUI && IRLImgUI.sucio()); }
  function estado(t) { $('#vxStatus').textContent = t || ''; }
  function botones() { var s = !!sucio(); $('#vxSave').disabled = !s; $('#vxDiscard').disabled = !s; if (s && !/Guardando/.test($('#vxStatus').textContent)) estado('Cambios sin guardar'); }
  function tip() {
    $('#vxTip').innerHTML = modoAct === 'editar'
      ? 'Pulsa cualquier texto para escribir (Esc o «Listo» para terminar) o una foto para cambiarla o encuadrarla. En las listas aparecen ↑ ↓ ＋ ✕ y las tarjetas (canciones, spots, blog) se pueden <b>arrastrar</b> para ordenarlas; en canciones y spots, al pulsar el título salen también los botones del audio o del vídeo. Para abrir una ficha o un desplegable pulsa fuera del texto, o cambia a <b>Navegar</b>.'
      : 'Modo navegar: la web funciona como la verán los visitantes. Vuelve a <b>Editar</b> para cambiar textos y fotos.';
  }
  function pintarBarra() {
    $('#vxPags').innerHTML = PAGS.map(function (p) { return '<button data-u="' + p[1] + '"' + ((p[1] === '/' ? /^\/([?#]|$)/.test(urlAct) : urlAct.indexOf(p[1]) === 0) ? ' class="on"' : '') + '>' + p[0] + '</button>'; }).join('');
    $('#vxPags').querySelectorAll('button').forEach(function (b) { b.onclick = function () { cargarPagina(b.dataset.u); }; });
    $('#vxModo').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.m === modoAct); b.onclick = function () { modoAct = b.dataset.m; pintarBarra(); oyentes.forEach(function (f) { try { f(); } catch (e) {} }); }; });
    $('#vxAncho').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.w === ancho); b.onclick = function () { ancho = b.dataset.w; $('#vxWrap').classList.toggle('movil', ancho === 'movil'); pintarBarra(); }; });
    tip(); botones();
  }

  function borradores() {
    try {
      localStorage.setItem('irl-txt-draft', JSON.stringify(IRLTxtUI.cfg()));
      localStorage.setItem('irl-img-draft', JSON.stringify(IRLImgUI.cfg()));
    } catch (e) {}
  }
  // Quita de una dirección los parámetros del editor.
  function limpia(u) {
    var x = new URL(u, location.origin); ['editar', 'imgdraft', 'txtdraft', '_', 'embed'].forEach(function (k) { x.searchParams.delete(k); });
    return x.pathname + x.search + x.hash;
  }
  function conParams(u) {
    var h = u.split('#'), base = h[0], hash = h[1] ? '#' + h[1] : '';
    return base + (base.indexOf('?') > -1 ? '&' : '?') + 'editar=1&imgdraft=1&txtdraft=1&_=' + Date.now() + hash;
  }
  function cargarPagina(u) { cerrarMenu(); urlAct = u; borradores(); oyentes = []; $('#vxFrame').src = conParams(u); pintarBarra(); }

  // Recarga la página manteniendo dónde estabas (scroll, ficha abierta, desplegable).
  function recargar() {
    var fr = $('#vxFrame'), w = fr.contentWindow, y = 0, sc = 0, eq = false, url, filas = {}, FILAS = ['rs', 'rp', 'bk2', 'optrack'];
    try {
      y = w.scrollY; var s = w.document.querySelector('.page .sc'); sc = s ? s.scrollTop : 0;
      FILAS.forEach(function (id) { var f = w.document.getElementById(id); if (f) filas[id] = f.scrollLeft; });
      var e = w.document.getElementById('eqBtn'); eq = !!(e && e.getAttribute('aria-expanded') === 'true');
      var hash = w.location.hash;
      if (/^#curso-/.test(hash) && !w.document.body.classList.contains('pg')) hash = ''; // ficha ya cerrada
      url = w.location.pathname + w.location.search + hash;
    } catch (err) { url = urlAct; }
    borradores(); oyentes = []; cerrarMenu();
    fr.onload = function () {
      fr.onload = null;
      setTimeout(function () {
        try {
          var w2 = fr.contentWindow;
          if (eq) { var b = w2.document.getElementById('eqBtn'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); }
          w2.scrollTo({ top: y, behavior: 'instant' }); var s2 = w2.document.querySelector('.page .sc'); if (s2) s2.scrollTop = sc;
          Object.keys(filas).forEach(function (id) { var f = w2.document.getElementById(id); if (f) { var sn = f.style.scrollSnapType; f.style.scrollSnapType = 'none'; f.scrollLeft = filas[id]; setTimeout(function () { f.style.scrollSnapType = sn; }, 50); } });
        } catch (err) {}
      }, 350);
    };
    fr.src = conParams(limpia(url));
  }

  // ---------- Rutas de datos ----------
  function partes(path) { return path.split('.').map(function (x) { return /^\d+$/.test(x) ? +x : x; }); }
  function poner(raiz, path, v) { var p = partes(path), o = raiz; for (var i = 0; i < p.length - 1; i++) { if (o[p[i]] == null) o[p[i]] = typeof p[i + 1] === 'number' ? [] : {}; o = o[p[i]]; } o[p[p.length - 1]] = v; }
  function coger(raiz, path) { var p = partes(path), o = raiz; for (var i = 0; i < p.length; i++) { if (o == null) return undefined; o = o[p[i]]; } return o; }
  function vacio(m) {
    if (typeof m === 'string') return 'Nuevo texto';
    if (m && typeof m === 'object' && !Array.isArray(m)) {
      var o = {}; Object.keys(m).forEach(function (k) { o[k] = /^(p|src|v|img|href|h|d)$/.test(k) ? null : vacio(m[k]); }); return o;
    }
    if (Array.isArray(m)) return m.length ? [vacio(m[0])].concat(m.length > 1 && typeof m[1] === 'string' ? [''] : []) : [];
    if (m && typeof m === 'object') { var o = {}; Object.keys(m).forEach(function (k) { o[k] = vacio(m[k]); }); return o; }
    return m;
  }

  // ---------- Menú flotante (uno solo a la vez) ----------
  // Se cierra al pulsar fuera (en el admin o dentro de la página), con Esc, al hacer scroll o al abrir otro.
  var menuAct = null;
  function cerrarMenu() { if (menuAct) { menuAct.remove(); menuAct = null; } }
  function menu(titulo, ops, r, alElegir) {
    cerrarMenu();
    var fr = $('#vxFrame').getBoundingClientRect();
    var pop = document.createElement('div'); pop.className = 'vx-pop';
    pop.innerHTML = '<b>' + titulo + '</b>' + ops.map(function (o) { return '<button data-o="' + o[0] + '">' + o[1] + '</button>'; }).join('');
    document.body.appendChild(pop); menuAct = pop;
    pop.style.left = Math.min(innerWidth - pop.offsetWidth - 8, Math.max(8, fr.left + r.x + Math.min(r.w / 2, 40))) + 'px';
    pop.style.top = Math.min(innerHeight - pop.offsetHeight - 8, Math.max(8, fr.top + r.y + Math.min(r.h / 2, 40))) + 'px';
    pop.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    pop.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; cerrarMenu(); alElegir(b.dataset.o); };
  }
  document.addEventListener('mousedown', cerrarMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarMenu(); });
  addEventListener('resize', cerrarMenu);
  addEventListener('wheel', cerrarMenu, { passive: true });
  function moverEn(arr, i, j) { j = Math.max(0, Math.min(arr.length - 1, j)); if (i === j) return false; arr.splice(j, 0, arr.splice(i, 1)[0]); return true; }

  // Copia de una lista de fotos. En la de opiniones la página puede tener más huecos que fotos elegidas
  // (los completa con la galería): se añaden aquí para que cada hueco se cambie por separado.
  function completa(k) {
    var L = (IRLImgUI.cfg()[k] || []).slice(), w = $('#vxFrame').contentWindow, W = k === 'opiniones_fotos' && w && w.IRLP && w.IRLP.OPFOTOS || [];
    for (var j = L.length; j < W.length; j++) L.push(W[j]);
    return L;
  }

  // ---------- API para la capa de la página (/irl-editor.js) ----------
  window.IRLEd = {
    modo: function () { return modoAct; },
    alCambiarModo: function (f) { oyentes.push(f); },
    limpiar: function (n, b) { return IRLTxtUI.limpiar(n, b); },
    normalBloque: function (h) { return IRLTxtUI.normalBloque(h); },
    listo: function (u) { urlAct = limpia(u); pintarBarra(); },
    texto: function (path, v) { poner(IRLTxtUI.cfg(), path, v); borradores(); botones(); },
    valor: function (path) { return coger(IRLTxtUI.cfg(), path); },
    enlace: function (path, v) { poner(IRLTxtUI.cfg(), path, v || null); botones(); recargar(); },
    cerrarMenu: cerrarMenu,
    // Arrastrar y soltar: mueve el elemento liPath a la posición «a» de su lista (textos o imágenes).
    mover: function (liPath, a) {
      var img = liPath.indexOf('img:') === 0, p = partes(img ? liPath.slice(4) : liPath), i = p.pop();
      if (img) IRLImgUI.cfg()[p[0]] = completa(p[0]);
      var arr = img ? IRLImgUI.cfg()[p[0]] : coger(IRLTxtUI.cfg(), p.join('.'));
      if (!Array.isArray(arr) || !moverEn(arr, i, a)) return;
      botones(); recargar();
    },
    lista: function (liPath, op) {
      var p = partes(liPath), i = p.pop(), arr = coger(IRLTxtUI.cfg(), p.join('.'));
      if (!Array.isArray(arr)) return;
      if (op === 'up' && i > 0) arr.splice(i - 1, 0, arr.splice(i, 1)[0]);
      else if (op === 'down' && i < arr.length - 1) arr.splice(i + 1, 0, arr.splice(i, 1)[0]);
      else if (op === 'add') arr.splice(i + 1, 0, vacio(arr[i]));
      else if (op === 'pos') { var n = prompt('¿A qué posición lo mueves? (1 a ' + arr.length + ')', i + 1); if (n === null || !(+n > 0)) return; if (!moverEn(arr, i, Math.round(+n) - 1)) return; }
      else if (op === 'del') { if (!confirm('¿Quitar este elemento?')) return; arr.splice(i, 1); }
      else return;
      botones(); recargar();
    },
    imagen: function (slot, r) {
      if (slot.indexOf('txt:') === 0) return imagenTxt(slot.slice(4), r);
      var cfg = IRLImgUI.cfg(), p = slot.split('.'), lista = p.length > 1, i = lista ? +p[1] : -1;
      var L = lista ? completa(p[0]) : null, src = lista ? L[i] : cfg[slot];
      var ops = [['cambiar', 'Cambiar foto…'], ['enc', 'Encuadre…']];
      if (lista) ops = ops.concat([['antes', '← Moverla antes'], ['despues', 'Moverla después →'], ['pos', '⇢ Moverla a la posición…'], ['anadir', '＋ Añadir fotos después'], ['quitar', '✕ Quitarla']]);
      function hecho() { if (lista) cfg[p[0]] = L; botones(); recargar(); }
      menu((lista ? (p[0] === 'opiniones_fotos' ? 'Opiniones' : 'Galería') + ' · foto ' + (i + 1) : 'Foto'), ops, r, function (o) {
        switch (o) {
          case 'cambiar': IRLImgUI.elegir({ multiple: false, actual: [src] }, function (sel) { if (lista) L[i] = sel[0]; else cfg[slot] = sel[0]; hecho(); }); break;
          case 'enc': IRLImgUI.encuadre(src, hecho); break;
          case 'antes': if (moverEn(L, i, i - 1)) hecho(); break;
          case 'despues': if (moverEn(L, i, i + 1)) hecho(); break;
          case 'pos': var n = prompt('¿A qué posición la mueves? (1 a ' + L.length + ')', i + 1); if (n !== null && +n > 0 && moverEn(L, i, Math.round(+n) - 1)) hecho(); break;
          case 'anadir': IRLImgUI.elegir({ multiple: true, actual: [] }, function (sel) { L.splice.apply(L, [i + 1, 0].concat(sel)); hecho(); }); break;
          case 'quitar': if (L.length <= 1) { alert('Tiene que quedar al menos una foto.'); return; } if (confirm('¿Quitar esta foto?')) { L.splice(i, 1); hecho(); } break;
        }
      });
    }
  };

  // Portadas de canciones y spots: se guardan con los textos (canciones.N.img / spots.N.p).
  function imagenTxt(path, r) {
    var actual = coger(IRLTxtUI.cfg(), path);
    var ops = [['cambiar', 'Elegir de la biblioteca…'], ['url', 'Pegar dirección de imagen…']];
    if (actual) ops.push(['enc', 'Encuadre…'], ['quitar', '✕ Quitar portada']);
    function poner2(v) { poner(IRLTxtUI.cfg(), path, v); botones(); recargar(); }
    menu('Portada', ops, r, function (o) {
      if (o === 'cambiar') IRLImgUI.elegir({ multiple: false, actual: actual ? [actual] : [] }, function (sel) { poner2(sel[0]); });
      else if (o === 'url') { var u = prompt('Dirección de la imagen (https://…):', actual || ''); if (u !== null && u.trim()) poner2(u.trim()); }
      else if (o === 'enc') IRLImgUI.encuadre(actual, function () { botones(); recargar(); });
      else if (o === 'quitar') { if (confirm('¿Quitar la portada? Se verá el título en su lugar.')) poner2(''); }
    });
  }

  // ---------- Mostrar / ocultar ----------
  function mostrar() {
    if (typeof hasUnsavedChanges === 'function' && hasUnsavedChanges() && !confirm('Tienes cambios sin guardar en esta página. ¿Seguro que quieres salir sin guardarlos?')) return;
    ['pageEditorContent', 'leadsView', 'cookiesView', 'imgView', 'txtView'].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.display = 'none'; });
    document.querySelectorAll('.sidebar button').forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active'); view.style.display = 'flex';
    estado('Cargando…');
    Promise.all([IRLTxtUI.cargar(), IRLImgUI.cargar()]).then(function () {
      estado(''); pintarBarra();
      if (!listoCargado) { listoCargado = true; cargarPagina(urlAct); } else recargar();
    }).catch(function () { estado('No se pudieron cargar los datos. Recarga la página.'); });
  }
  btn.onclick = mostrar;
  $('.sidebar').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b === btn || view.style.display === 'none') return;
    view.style.display = 'none'; // los cambios siguen en memoria: «Textos» e «Imágenes» muestran lo mismo
  }, true);
  // Al entrar al admin se abre el editor visual.
  var showApp0 = window.showApp;
  window.showApp = function () { showApp0(); setTimeout(mostrar, 0); };
  // Si la sesión ya se comprobó antes de cargar este archivo, se abre ahora.
  if (document.getElementById('app').style.display === 'flex') setTimeout(mostrar, 0);

  $('#vxSave').onclick = function () {
    var b = this; b.disabled = true; estado('Guardando…');
    var tareas = [];
    if (IRLTxtUI.sucio()) tareas.push(IRLTxtUI.guardar());
    if (IRLImgUI.sucio()) tareas.push(IRLImgUI.guardar());
    Promise.all(tareas).then(function () { estado('Guardado. En la web se verá en menos de un minuto.'); botones(); })
      .catch(function (e) { estado((e && e.message) || 'Error al guardar.'); b.disabled = false; });
  };
  $('#vxDiscard').onclick = function () {
    if (!sucio() || !confirm('¿Descartar todos los cambios sin guardar (textos e imágenes)?')) return;
    if (IRLTxtUI.sucio()) IRLTxtUI.descartar();
    if (IRLImgUI.sucio()) IRLImgUI.descartar();
    estado(''); recargar(); botones();
  };
})();
