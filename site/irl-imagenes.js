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
  // ---- Textos (window.IRLTXT, página "textos" del admin; ?txtdraft = borrador del admin) ----
  var T=window.IRLTXT||{};
  if(/[?&]txtdraft/.test(location.search)){ try{ var dt=JSON.parse(localStorage.getItem('irl-txt-draft')||'null'); if(dt) T=dt; }catch(e){} }
  window.IRLTXT=T;
  if(P&&D){
    var g=T.general||{};
    if(g.conv) P.CONV=g.conv;
    P.BIG='<b>'+P.X('general.boton_cursos_t',g.boton_cursos_t||'Inscríbete','line')+' <i>→</i></b><span>'+P.X('general.boton_cursos_s',g.boton_cursos_s||'Próxima convocatoria · febrero 2027','line')+'</span>';
    P.BIGE='<b>'+P.X('general.boton_estudio_t',g.boton_estudio_t||'Produce tus canciones con turian boy','line')+' <i>→</i></b><span>'+P.X('general.boton_estudio_s',g.boton_estudio_s||'Escríbenos y hablamos','line')+'</span>';
    if(T.cursos&&D.COURSES) D.COURSES.forEach(function(c){
      var x=T.cursos[c.id]; if(!x) return;
      ['title','frase','price','dur','formato','plazas','sesiones','lede','incluye','temario','metodologia','teacher','price_full','note','dossier','faq','grupo'].forEach(function(k){ if(x[k]!=null) c[k]=x[k]; });
      if(x.cta_label&&c.cta) c.cta.label=x.cta_label;
      if(x.tags&&P.TAGS) P.TAGS[c.id]=x.tags;
      if(x.nivel&&P.LEVEL) P.LEVEL[c.id]=x.nivel;
    });
    if(T.faq&&T.faq.length) D.FAQ=T.faq;
    if(T.opiniones&&T.opiniones.length) D.OPINIONES=T.opiniones;
    if(T.equipo&&T.equipo.length) D.EQUIP=T.equipo;
    if(T.canciones&&T.canciones.length) D.SONGS=T.canciones;
    if(T.spots&&T.spots.length) D.WORKS=T.spots;
    if(T.blog&&T.blog.length) D.BLOG=T.blog;
  }
  var H=T.html||{};
  function textos(root){
    (root.querySelectorAll?root:document).querySelectorAll('[data-txt]').forEach(function(el){
      var v=H[el.getAttribute('data-txt')]; if(v!=null&&el.innerHTML!==v) el.innerHTML=v;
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
  if(/[?&]editar/.test(location.search)&&!document.getElementById('irl-editor')){ var s=document.createElement('script'); s.id='irl-editor'; s.src='/irl-editor.js?v=9'; (document.head||document.documentElement).appendChild(s); }
  scan(document);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ scan(document); });
  new MutationObserver(function(ms){ ms.forEach(function(m){
    if(m.type==='attributes'){ frame(m.target); return; }
    m.addedNodes.forEach(function(n){ if(n.nodeType===1) scan(n); });
  }); }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
})();
