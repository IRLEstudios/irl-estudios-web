/* Aplica las imágenes elegidas en el /admin (window.IRLIMG, de /api/imagenes)
   a la web nueva: fotos de cada hueco, orden de la galería y encuadre.
   Con ?imgdraft se usa el borrador que el admin guarda en localStorage
   (vista previa en vivo mientras se edita, antes de guardar). */
(function(){
  var C=window.IRLIMG||{};
  if(/[?&]imgdraft/.test(location.search)){ try{ var d=JSON.parse(localStorage.getItem('irl-img-draft')||'null'); if(d) C=d; }catch(e){} }
  window.IRLIMG=C;
  var P=window.IRLP, D=P&&P.D;
  if(D){
    if(D.COURSES) D.COURSES.forEach(function(c){ if(C['curso_'+c.id]) c.img=C['curso_'+c.id]; });
    if(C.opiniones_fotos&&C.opiniones_fotos.length) P.OPFOTOS=C.opiniones_fotos.slice();
    if(C.galeria_estudio&&C.galeria_estudio.length){
      var old=D.GALLERY.slice();
      D.GALLERY=C.galeria_estudio.slice();
      // Las fichas de curso piden fotos de la galería por número: se toman de la galería actual.
      P.shot=function(n){ var G=D.GALLERY; return G[(n-1)%G.length]; };
      if(D.BLOG) D.BLOG.forEach(function(b){ var i=old.indexOf(b.img); if(i>-1&&D.GALLERY[i]) b.img=D.GALLERY[i]; });
    }
  }
  // Canciones guardadas antes de revisar las portadas (20/12/2026): se completan con los datos revisados
  // sin tocar lo cambiado a mano. Sin portada (null) o sin audio → los de fábrica; portadas de álbum
  // sustituidas por la del single; las de Apple a 600 px. Una portada quitada a propósito se guarda como ''.
  var FIX={"https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/08/4b/da/084bda59-fbda-b2c1-8169-901aa1e2221b/artwork.jpg/400x400bb.jpg": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/c2/0e/1e/c20e1ea8-8c61-db10-9dec-fc7e0eeb8ccc/artwork.jpg/600x600bb.jpg", "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/ee/52/51/ee5251dd-b25f-a4e2-7e54-53e293b66ecb/0.jpg/400x400bb.jpg": "https://cdn-images.dzcdn.net/images/cover/e4d7ae7a3243e82f1647e926caa46705/600x600-000000-80-0-0.jpg", "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/a7/aa/77/a7aa7714-b488-b3db-59c8-58becf18c060/artwork.jpg/400x400bb.jpg": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/f9/2f/71/f92f7111-6e00-f500-e4a4-6141d2962931/artwork.jpg/600x600bb.jpg"};
  function nrm(s){ return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim(); }
  function arreglarCanciones(L,base){ return L.map(function(s){ s=Object.assign({},s);
    if(s.img&&FIX[s.img]) s.img=FIX[s.img];
    else if(s.img&&/mzstatic\.com.*\/400x400bb\.jpg$/.test(s.img)) s.img=s.img.replace(/\/400x400bb\.jpg$/,'/600x600bb.jpg');
    var t=nrm(s.t), a=nrm((s.a||'').split(',')[0]);
    var d=(base||[]).filter(function(x){ var xt=nrm(x.t); return a&&nrm((x.a||'').split(',')[0])===a&&t&&(xt===t||xt.indexOf(t)>-1||t.indexOf(xt)>-1); })[0];
    if(d){ if(s.img==null) s.img=d.img; if(!s.p&&d.p) s.p=d.p; }
    return s; }); }
  // ---- Textos (window.IRLTXT, página "textos" del admin; ?txtdraft = borrador del admin) ----
  var T=window.IRLTXT||{};
  // sin la dirección de la calle (aunque siga en textos guardados antes)
  var ETQ_VIEJAS={"iniciacion": ["Desde cero", "Ableton", "Composición", "MIDI", "Síntesis"], "avanzada": ["Mezcla", "Mastering", "Sound selection", "Procesado avanzado"], "diseno": ["Cine y publicidad", "Efectos de sonido", "Audio branding", "Ableton"], "directo": ["Ableton Live", "Controladores MIDI", "Hardware", "Racks y presets"]},ETQ_NUEVAS={"iniciacion": ["Práctico", "Sound selection", "MIDI", "Efectos"], "avanzada": ["Mezcla", "Mastering", "Procesamientos avanzados"], "diseno": ["Cine y publicidad", "Efectos de sonido", "Audio branding"], "directo": ["Ableton Live", "Controladores MIDI", "Racks y presets"]};
  if(T.cursos&&T.cursos.avanzada&&T.cursos.avanzada.price_full==='500€') T.cursos.avanzada.price_full='500 € IVA incluido';
  // reseña de Google (dic. 2026): se suma a lo guardado antes; al guardar en el admin ya queda fija
  if(T&&T.html&&T.opiniones&&T.html.c_op_p==='★★★★★ 5,0 en Google<br>7 reseñas'){ T.html.c_op_p='★★★★★ 5,0 en Google<br>8 reseñas'; T.opiniones.unshift({"name": "Meng", "curso": "Producción Musical Iniciación y Avanzada", "text": ["He podido cursar ambos cursos de producción musical, el de iniciación y avanzado y nunca he estado tan agradecida de haberme topado con IRL Estudios y con un profesor como Alex.", "Es un sitio en donde podrás aprender desde conceptos básicos hasta aspectos mucho más avanzados, de la mano de un profesor que te ayudará en todo el proceso. La oportunidad de poder trabajar en tus proyectos propios y ver también el de tus compañeros, es una experiencia que te ayudará mucho en el aprendizaje, tanto teóricamente como creativamente!", "Si alguien está dudando de si este es el sitio correcto en donde aprender, la respuesta definitivamente sería un sí !!"]}); }
  // horario antiguo guardado en el admin -> el nuevo, igual en los cuatro cursos (si se escribe otro, se respeta)
  if(T.cursos) Object.keys(T.cursos).forEach(function(k){ var x=T.cursos[k]; if(x&&x.horario==='Un día fijo por semana: tardes de lunes a viernes (17 a 21 h) o sábados por la mañana (10:30 a 15 h). Lo cerramos entre todos cuando el grupo está completo.') x.horario='Un día fijo por semana: mañanas o tardes de lunes a viernes o sábados por la mañana. <br>Lo cerramos entre todos cuando el grupo está completo.'; });
  if(T.cursos) Object.keys(ETQ_VIEJAS).forEach(function(k){ var x=T.cursos[k]; if(x&&x.tags&&JSON.stringify(x.tags)===JSON.stringify(ETQ_VIEJAS[k])) x.tags=ETQ_NUEVAS[k].slice(); });
  try{ T=JSON.parse(JSON.stringify(T).replace(/Calle Lenguas 14, en el barrio de /g,'el barrio de ').replace(/Calle Lenguas 14 · /g,'').split('entre semana por las tardes (17h-21h) o los sábados por la mañana (10:30h-15h)').join('entre semana, por la mañana o por la tarde, o los sábados por la mañana').replace(/,? ?(en )?Calle Lenguas 14,? ?(28021 )?/g,' ')); }catch(e){}
  if(/[?&]txtdraft/.test(location.search)){ try{ var dt=JSON.parse(localStorage.getItem('irl-txt-draft')||'null'); if(dt) T=dt; }catch(e){} }
  window.IRLTXT=T;
  if(P&&D){
    var g=T.general||{};
    if(g.conv) P.CONV=g.conv;
    P.BIG='<b>'+P.X('general.boton_cursos_t',g.boton_cursos_t||'Inscríbete','line')+' <i>→</i></b><span>'+P.X('general.boton_cursos_s',g.boton_cursos_s||'Próxima convocatoria · febrero 2027','line')+'</span>';
    P.BIGE='<b>'+P.X('general.boton_estudio_t',g.boton_estudio_t||'Produce tus canciones con turian boy','line')+' <i>→</i></b><span>'+P.X('general.boton_estudio_s',g.boton_estudio_s||'Escríbenos y hablamos','line')+'</span>';
    if(T.cursos&&D.COURSES) D.COURSES.forEach(function(c){
      var x=T.cursos[c.id]; if(!x) return;
      ['title','frase','price','dur','formato','plazas','sesiones','lede','incluye','temario','metodologia','teacher','price_full','note','dossier','faq','grupo','lema','para','op_texto','op_autor','aprende','lleva','clases','necesitas','horario','quien'].forEach(function(k){ if(x[k]!=null) c[k]=x[k]; });
      if(x.cta_label&&c.cta) c.cta.label=x.cta_label;
      if(x.tags&&P.TAGS) P.TAGS[c.id]=x.tags;
      if(x.nivel&&P.LEVEL) P.LEVEL[c.id]=x.nivel;
    });
    if(T.faq&&T.faq.length) D.FAQ=T.faq;
    if(T.opiniones&&T.opiniones.length) D.OPINIONES=T.opiniones;
    if(T.equipo&&T.equipo.length) D.EQUIP=T.equipo;
    if(T.canciones&&T.canciones.length) D.SONGS=arreglarCanciones(T.canciones,D.SONGS);
    if(T.spots&&T.spots.length) D.WORKS=T.spots;
    if(T.blog&&T.blog.length) D.BLOG=T.blog;
  }
  var H=T.html||{}, EDITAR=/[?&]editar/.test(location.search);
  function textos(root){
    (root.querySelectorAll?root:document).querySelectorAll('[data-txt]').forEach(function(el){
      var v=H[el.getAttribute('data-txt')];
      // junto a los subtítulos (Producción musical, Publicidad) el texto gris va en una sola línea (en el editor se ve tal cual se escribió)
      if(v!=null&&!EDITAR&&el.matches('.sub p')) v=v.replace(/\s*(<br\s*\/?>\s*)+/gi,' · ');
      if(v!=null&&el.innerHTML!==v) el.innerHTML=v;
    });
  }
  // Huecos fijos en el HTML: <img data-img-slot="clave">
  function slots(root){
    (root.querySelectorAll?root:document).querySelectorAll('img[data-img-slot]').forEach(function(im){
      var v=C[im.getAttribute('data-img-slot')]||im.getAttribute('data-default'); if(v&&im.getAttribute('src')!==v) im.setAttribute('src',v);
    });
  }
  // Encuadre por foto: punto de interés (x,y en %) y zoom; se aplica allí donde salga esa foto.
  var E=C.encuadres||{};
  function frame(im){
    var e=E[im.getAttribute('src')]; if(!e) return;
    var x=(e.x==null?50:e.x), y=(e.y==null?50:e.y), z=e.z||1;
    im.style.objectPosition=x+'% '+y+'%';
    if(z>1.001){ im.style.scale=z; im.style.transformOrigin=x+'% '+y+'%'; var p=im.parentNode; if(p&&p.style&&getComputedStyle(p).overflow==='visible') p.style.overflow='hidden'; }
    else { im.style.scale=''; }
  }
  function scan(root){ textos(root); slots(root); (root.querySelectorAll?root:document).querySelectorAll('img').forEach(frame); if(root.tagName==='IMG') frame(root); }
  window.IRLIMGapply=function(){ scan(document); };
  // Dentro del editor visual del admin (?editar) se carga la capa de edición.
  if(/[?&]editar/.test(location.search)&&!document.getElementById('irl-editor')){ var s=document.createElement('script'); s.id='irl-editor'; s.src='/irl-editor.js?v=12'; (document.head||document.documentElement).appendChild(s); }
  scan(document);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ scan(document); });
  new MutationObserver(function(ms){ ms.forEach(function(m){
    if(m.type==='attributes'){ frame(m.target); return; }
    m.addedNodes.forEach(function(n){ if(n.nodeType===1) scan(n); });
  }); }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
})();
