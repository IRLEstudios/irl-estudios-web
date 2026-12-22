/* Capa de edición de la web nueva dentro del editor visual del /admin.
   Solo se carga con ?editar (lo hace irl-imagenes.js) y habla con el admin
   (ventana padre, mismo dominio) a través de window.parent.IRLEd:
   - textos con data-ed="ruta" (o data-txt): se editan en el sitio;
   - imágenes con data-im / data-img-slot: el admin abre sus opciones;
   - elementos de lista (data-li): subir, bajar, añadir debajo y quitar;
   - enlaces con data-eh: cambiar la dirección.
   Con el modo «Navegar» del admin la página se comporta como la web normal. */
(function () {
  var A = window.parent && window.parent !== window && window.parent.IRLEd;
  if (!A) return;
  var html = document.documentElement, activo = null, PARAMS = 'editar=1&imgdraft=1&txtdraft=1';

  var LINE = /(_h|_n|_role|_small|^[ce]_ask|^c_blog_s|^direccion)$/, BLOCK = /^(e_intro2?|e_tb_bio)$/;
  function marcar() {
    document.querySelectorAll('[data-txt]:not([data-ed])').forEach(function (el) {
      var k = el.getAttribute('data-txt'); el.setAttribute('data-ed', 'html.' + k); el.setAttribute('data-et', LINE.test(k) ? 'line' : BLOCK.test(k) ? 'block' : 'rich');
    });
    document.querySelectorAll('img[data-img-slot]:not([data-im])').forEach(function (el) { el.setAttribute('data-im', el.getAttribute('data-img-slot')); });
  }
  marcar(); document.addEventListener('DOMContentLoaded', marcar);
  new MutationObserver(marcar).observe(html, { childList: true, subtree: true });

  var st = document.createElement('style');
  st.textContent = [
    'html.irl-ed-on [data-ed]{outline:1.5px dashed transparent;outline-offset:3px;border-radius:2px;cursor:text;transition:outline-color .12s}',
    'html.irl-ed-on [data-ed]:hover{outline-color:rgba(58,91,217,.75)}',
    'html.irl-ed-on [data-ed][contenteditable]{outline:2px solid #3a5bd9!important;background:rgba(58,91,217,.06)}',
    'html.irl-ed-on [data-im]{pointer-events:auto!important;cursor:pointer;transition:filter .15s,outline-color .15s;outline:3px solid transparent;outline-offset:-3px}',
    'html.irl-ed-on [data-im]:hover{filter:brightness(.82);outline-color:#3a5bd9}',
    'html.irl-ed-on [data-eh]{outline:1.5px dashed rgba(58,91,217,.6);outline-offset:2px}',
    '#irl-ed-bar{position:fixed;z-index:2147483646;display:none;gap:2px;background:#232323;border-radius:8px;padding:4px;box-shadow:0 8px 24px rgba(0,0,0,.35);font:600 12px/1 ui-monospace,Menlo,monospace}',
    '#irl-ed-bar button{all:unset;cursor:pointer;color:#eaeaea;padding:6px 8px;border-radius:5px;white-space:nowrap}',
    '#irl-ed-bar button:hover{background:rgba(255,255,255,.16)}', '#irl-ed-bar i.s{width:1px;background:rgba(255,255,255,.25);margin:2px 3px}',
    'x-e{display:inline}',
    'html.irl-ed-on [data-drag]{cursor:grab}',
    '[data-drag].irl-ed-src{opacity:.3!important}',
    '#irl-ed-ghost,#irl-ed-ghost *{pointer-events:none!important}',
    '#irl-ed-ghost{position:fixed;z-index:2147483647;pointer-events:none;opacity:.9;box-shadow:0 18px 40px rgba(0,0,0,.35);transform:rotate(-2deg) scale(.92);transform-origin:0 0}',
    '[data-drag].irl-ed-antes{box-shadow:inset 5px 0 0 #3a5bd9!important}',
    '[data-drag].irl-ed-despues{box-shadow:inset -5px 0 0 #3a5bd9!important}',
    'html.irl-ed-arrastrando,html.irl-ed-arrastrando *{cursor:grabbing!important;user-select:none!important}'
  ].join('\n');
  (document.head || html).appendChild(st);
  function modo() { html.classList.toggle('irl-ed-on', A.modo() === 'editar'); if (A.modo() !== 'editar') terminar(); }
  modo(); A.alCambiarModo(modo);

  // ---------- Barra flotante: formato y lista ----------
  var bar = document.createElement('div'); bar.id = 'irl-ed-bar';
  function pintarBarra() {
    if (!activo) { bar.style.display = 'none'; return; }
    var t = activo.getAttribute('data-et') || 'rich', li = activo.closest('[data-li]'), h = '';
    if (t !== 'line') h += '<button data-c="bold" title="Negrita"><b>N</b></button><button data-c="italic" title="Cursiva"><i>C</i></button><button data-c="link" title="Enlace">🔗</button>';
    if (t === 'block') h += '<button data-c="insertUnorderedList" title="Lista">• Lista</button>';
    var lk = activo.closest('[data-lk]');
    if (lk) lk.getAttribute('data-lk').split('|').forEach(function (x) { var k = x.indexOf(':'); h += (h ? '<i class="s"></i>' : '') + '<button data-k="' + x.slice(0, k) + '" title="Cambiar la dirección">' + x.slice(k + 1) + '</button>'; });
    if (li) h += (h ? '<i class="s"></i>' : '') + '<button data-l="up" title="Mover antes">↑</button><button data-l="down" title="Mover después">↓</button><button data-l="pos" title="Mover a una posición concreta">⇢ Nº</button><button data-l="add" title="Añadir otro debajo">＋</button><button data-l="del" title="Quitar">✕</button>';
    h += '<i class="s"></i><button data-c="fin" title="Terminar (Esc)">Listo</button>';
    bar.innerHTML = h; if (!bar.parentNode) document.body.appendChild(bar);
    bar.style.display = 'flex';
    var r = activo.getBoundingClientRect(), bw = bar.offsetWidth, top = r.top - bar.offsetHeight - 8;
    if (top < 6) top = r.bottom + 8;
    bar.style.top = top + 'px'; bar.style.left = Math.max(6, Math.min(innerWidth - bw - 6, r.left)) + 'px';
  }
  bar.addEventListener('mousedown', function (e) { e.preventDefault(); });
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !activo) return; e.stopPropagation();
    if (b.dataset.k) {
      var u = prompt(b.textContent.replace(/^\S+\s/, '') + ': pega la dirección (https://…). Déjalo vacío para quitarla.', A.valor(b.dataset.k) || '');
      if (u !== null) { terminar(); A.enlace(b.dataset.k, u.trim()); }
      return;
    }
    if (b.dataset.l) { var li = activo.closest('[data-li]').getAttribute('data-li'); terminar(); A.lista(li, b.dataset.l); return; }
    var c = b.dataset.c;
    if (c === 'fin') { terminar(); return; }
    if (c === 'link') { var u = prompt('Dirección del enlace (https://…). Déjalo vacío para quitarlo.'); if (u === null) return; document.execCommand(u ? 'createLink' : 'unlink', false, u); }
    else document.execCommand(c);
    leer();
  });
  addEventListener('scroll', function () { if (activo) pintarBarra(); }, true);

  // ---------- Edición de textos ----------
  function leer() {
    if (!activo) return;
    var t = activo.getAttribute('data-et') || 'rich', v;
    if (t === 'line') v = activo.textContent.replace(/\s+/g, ' ').trim();
    else { v = A.limpiar(activo, t === 'block'); v = t === 'block' ? A.normalBloque(v) : v.replace(/^(<br>)+|(<br>)+$/g, ''); }
    A.texto(activo.getAttribute('data-ed'), v);
    modelo(activo.getAttribute('data-ed'), v);
  }
  function empezar(el, ev) {
    if (activo === el) return;
    terminar(); activo = el;
    el.setAttribute('contenteditable', (el.getAttribute('data-et') === 'line') ? 'plaintext-only' : 'true');
    el.focus();
    var r = ev && document.caretRangeFromPoint && document.caretRangeFromPoint(ev.clientX, ev.clientY);
    if (r && el.contains(r.startContainer)) { var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    el.addEventListener('input', leer);
    pintarBarra();
  }
  function terminar() {
    if (!activo) return;
    var el = activo; activo = null;
    el.removeEventListener('input', leer); el.removeAttribute('contenteditable');
    pintarBarra();
  }
  document.addEventListener('keydown', function (e) {
    if (!activo) return;
    var t = activo.getAttribute('data-et');
    if (e.key === 'Escape') { e.preventDefault(); terminar(); return; }
    if ((e.metaKey || e.ctrlKey) && (e.key === 'a' || e.key === 'A')) { e.preventDefault(); var rg = document.createRange(); rg.selectNodeContents(activo); var sl = getSelection(); sl.removeAllRanges(); sl.addRange(rg); return; }
    if (e.key === 'Enter' && t === 'line') { e.preventDefault(); terminar(); return; }
    if (e.key === 'Enter' && t !== 'block') { e.preventDefault(); document.execCommand('insertLineBreak'); }
    e.stopPropagation();
  }, true);
  // Dentro de un desplegable o de un botón, el espacio solo escribe (no abre, cierra ni pulsa).
  document.addEventListener('keyup', function (e) { if (activo && e.key === ' ' && activo.closest('summary,button')) e.preventDefault(); }, true);
  document.addEventListener('paste', function (e) {
    if (!activo) return; e.preventDefault();
    document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
  }, true);

  // Un mismo texto puede salir dos veces (p. ej. el botón de la ficha y el de la barra del móvil).
  function repetidos(path, v) { document.querySelectorAll('x-e[data-ed="' + path + '"][data-et="line"]').forEach(function (e) { if (e !== activo) e.textContent = v; }); }

  // Mantiene al día los datos de la página (para lo que se vuelve a pintar sin recargar, p. ej. otra ficha).
  function modelo(path, v) {
    var P = window.IRLP, D = P && P.D; if (!D) return;
    var p = path.split('.'), raiz;
    if (p[0] === 'cursos') {
      var c = P.course(p[1]); if (!c) return;
      if (p[2] === 'tags') { P.TAGS[p[1]][+p[3]] = v; return; }
      if (p[2] === 'nivel') { P.LEVEL[p[1]] = v; return; }
      raiz = c; p = p.slice(2);
    } else if (p[0] === 'faq') { raiz = D.FAQ; p = p.slice(1); }
    else if (p[0] === 'opiniones') { raiz = D.OPINIONES; p = p.slice(1); }
    else if (p[0] === 'equipo') { raiz = D.EQUIP; p = p.slice(1); }
    else if (p[0] === 'html') { var T = window.IRLTXT = window.IRLTXT || {}; (T.html = T.html || {})[p[1]] = v; repetidos(path, v); return; }
    else if (path === 'general.conv') { P.CONV = v; return; }
    else return;
    for (var i = 0; i < p.length - 1; i++) { raiz = raiz[/^\d+$/.test(p[i]) ? +p[i] : p[i]]; if (raiz == null) return; }
    raiz[/^\d+$/.test(p[p.length - 1]) ? +p[p.length - 1] : p[p.length - 1]] = v;
  }

  // ---------- Clics ----------
  function conParams(href) {
    var u = new URL(href, location.href);
    if (u.origin !== location.origin || !/\.html$|\/$/.test(u.pathname)) return null;
    PARAMS.split('&').forEach(function (kv) { var a = kv.split('='); u.searchParams.set(a[0], a[1]); });
    u.searchParams.delete('embed');
    return u.toString();
  }
  // La portada pasa a Cursos/Estudio con una ventana interna: aquí se navega de verdad para poder editar.
  function irA(href) { var u = conParams(href); if (u) location.href = u; }
  var esperaIRL = setInterval(function () { if (window.IRL && window.IRL.toOther) { window.IRL.toOther = irA; clearInterval(esperaIRL); } }, 50);
  setTimeout(function () { clearInterval(esperaIRL); }, 8000);

  function parar(e) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); }
  window.addEventListener('click', function (e) {
    if (bar.contains(e.target)) return;
    if (tragarClic) { parar(e); tragarClic = false; return; } // clic que llega al soltar un arrastre
    var ed = A.modo() === 'editar';
    if (ed) {
      if (activo && activo.contains(e.target)) { e.stopPropagation(); e.stopImmediatePropagation(); if (e.target.closest('a')) e.preventDefault(); return; }
      var t = e.target.closest('[data-ed]');
      if (t) { parar(e); empezar(t, e); return; }
      var im = e.target.closest('[data-im]');
      if (im) { parar(e); terminar(); var r = im.getBoundingClientRect(); A.imagen(im.getAttribute('data-im'), { x: r.left, y: r.top, w: r.width, h: r.height }); return; }
      var lk = e.target.closest('[data-eh]');
      if (lk) {
        parar(e); terminar();
        var u = prompt('Dirección del enlace «' + lk.textContent.trim() + '»:', lk.getAttribute('href') || '');
        if (u !== null && u.trim()) { lk.setAttribute('href', u.trim()); A.texto(lk.getAttribute('data-eh'), u.trim()); modelo(lk.getAttribute('data-eh'), u.trim()); }
        return;
      }
      if (activo) terminar();
      if (e.target.closest('[data-song],[data-spot],[data-drag]')) { parar(e); return; }
    }
    // En los dos modos: los enlaces a otras páginas de la web siguen dentro del editor.
    var a = e.target.closest('a[href]');
    if (a && !a.hasAttribute('data-contact') && a.target !== '_blank') {
      var href = a.getAttribute('href');
      if (href && href.charAt(0) !== '#' && !/^(mailto|tel|javascript):/.test(href)) { var u2 = conParams(a.href); if (u2) { parar(e); location.href = u2; } }
    }
  }, true);
  // El menú del admin (fotos, portadas) se cierra al pulsar en la página, con Esc o al hacer scroll.
  window.addEventListener('pointerdown', function (e) { if (!bar.contains(e.target)) A.cerrarMenu(); }, true);
  window.addEventListener('scroll', function () { A.cerrarMenu(); }, { passive: true }); // solo la página (la galería se mueve sola)
  window.addEventListener('wheel', function () { A.cerrarMenu(); }, { passive: true, capture: true });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') A.cerrarMenu(); }, true);

  // ---------- Arrastrar tarjetas para ordenarlas (canciones, spots, blog) ----------
  var dr = null, tragarClic = false;
  function listaDe(el) { return el.getAttribute('data-li').replace(/\.\d+$/, ''); }
  function indice(el) { return +el.getAttribute('data-li').match(/\d+$/)[0]; }
  function limpiarMarcas() { document.querySelectorAll('.irl-ed-antes,.irl-ed-despues').forEach(function (x) { x.classList.remove('irl-ed-antes', 'irl-ed-despues'); }); }
  window.addEventListener('pointerdown', function (e) {
    if (A.modo() !== 'editar' || e.button !== 0) return;
    var c = e.target.closest('[data-drag]'); if (!c || (activo && c.contains(activo))) return;
    dr = { el: c, x: e.clientX, y: e.clientY, on: false, cont: c.parentElement };
    e.stopPropagation();
  }, true);
  function auto() {
    if (!dr || !dr.on) return;
    var r = dr.cont.getBoundingClientRect(), v = 0;
    if (dr.cx < r.left + 70) v = -Math.max(4, (r.left + 70 - dr.cx) / 3); else if (dr.cx > r.right - 70) v = Math.max(4, (dr.cx - r.right + 70) / 3);
    if (v) { dr.cont.scrollLeft += v; marcarDestino(dr.cx, dr.cy); }
    requestAnimationFrame(auto);
  }
  function marcarDestino(x, y) {
    limpiarMarcas(); dr.dest = null;
    var t = document.elementFromPoint(x, y); t = t && t.closest('[data-drag]');
    if (!t || listaDe(t) !== listaDe(dr.el)) return;
    var r = t.getBoundingClientRect(), despues = x > r.left + r.width / 2;
    if (t !== dr.el) t.classList.add(despues ? 'irl-ed-despues' : 'irl-ed-antes');
    dr.dest = { i: indice(t), despues: despues };
  }
  window.addEventListener('pointermove', function (e) {
    if (!dr) return;
    dr.cx = e.clientX; dr.cy = e.clientY;
    if (!dr.on) {
      if (Math.abs(e.clientX - dr.x) + Math.abs(e.clientY - dr.y) < 8) return;
      dr.on = true; terminar(); A.cerrarMenu();
      var r = dr.el.getBoundingClientRect(), g = dr.el.cloneNode(true);
      g.id = 'irl-ed-ghost'; g.removeAttribute('data-li'); g.removeAttribute('data-drag'); g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
      dr.dx = e.clientX - r.left; dr.dy = e.clientY - r.top; dr.g = g; document.body.appendChild(g);
      dr.el.classList.add('irl-ed-src'); html.classList.add('irl-ed-arrastrando');
      dr.snap = dr.cont.style.scrollSnapType; dr.cont.style.scrollSnapType = 'none'; // si no, el desplazamiento automático vuelve a encajar
      requestAnimationFrame(auto);
    }
    dr.g.style.left = (e.clientX - dr.dx * .92) + 'px'; dr.g.style.top = (e.clientY - dr.dy * .92) + 'px';
    marcarDestino(e.clientX, e.clientY);
    e.preventDefault();
  }, true);
  function soltar() {
    if (!dr) return;
    var d = dr; dr = null;
    if (!d.on) return;
    tragarClic = true; setTimeout(function () { tragarClic = false; }, 50);
    d.cont.style.scrollSnapType = d.snap || '';
    d.g.remove(); d.el.classList.remove('irl-ed-src'); html.classList.remove('irl-ed-arrastrando'); limpiarMarcas();
    if (!d.dest) return;
    var de = indice(d.el), a = d.dest.i + (d.dest.despues ? 1 : 0);
    if (de < a) a--;
    if (a !== de) A.mover(d.el.getAttribute('data-li'), a);
  }
  window.addEventListener('pointerup', soltar, true);
  window.addEventListener('pointercancel', soltar, true);
  window.addEventListener('dragstart', function (e) { if (A.modo() === 'editar') e.preventDefault(); }, true);

  // Que arrastrar o pulsar sobre textos en edición no active los gestos de la página.
  ['pointerdown', 'mousedown'].forEach(function (ev) {
    window.addEventListener(ev, function (e) { if (A.modo() === 'editar' && (bar.contains(e.target) || e.target.closest('[data-ed],[data-im]'))) e.stopPropagation(); }, true);
  });
  // En modo editar, canciones y spots no suenan al pasar el ratón ni se abren al pulsar.
  window.addEventListener('mouseenter', function (e) { if (A.modo() === 'editar' && e.target.closest && e.target.closest('[data-song],[data-spot]')) e.stopPropagation(); }, true);
  A.listo(location.pathname + location.search + location.hash);
})();
