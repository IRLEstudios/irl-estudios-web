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
    if(C.galeria_estudio&&C.galeria_estudio.length){
      var old=D.GALLERY.slice();
      D.GALLERY=C.galeria_estudio.slice();
      // Las fichas de curso piden fotos de la galería por número: se toman de la galería actual.
      P.shot=function(n){ var G=D.GALLERY; return G[(n-1)%G.length]; };
      if(D.BLOG) D.BLOG.forEach(function(b){ var i=old.indexOf(b.img); if(i>-1&&D.GALLERY[i]) b.img=D.GALLERY[i]; });
    }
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
  function scan(root){ slots(root); (root.querySelectorAll?root:document).querySelectorAll('img').forEach(frame); if(root.tagName==='IMG') frame(root); }
  window.IRLIMGapply=function(){ scan(document); };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ scan(document); });
  new MutationObserver(function(ms){ ms.forEach(function(m){
    if(m.type==='attributes'){ frame(m.target); return; }
    m.addedNodes.forEach(function(n){ if(n.nodeType===1) scan(n); });
  }); }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
})();
