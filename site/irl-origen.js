// IRL Estudios · de dónde viene cada visita (código de la publicación y web de procedencia).
// Enlaces a publicar:  https://irlestudios.com/?utm_source=instagram&utm_campaign=IRL01   (o, en corto, ?c=IRL01)
// El código acompaña al enlace de inscripción (?c=IRL01) y se guarda con la inscripción o el «avísame».
// En el navegador solo se recuerda entre visitas (90 días) si la persona ha aceptado las cookies.
(function(){
  if(window.IRLOrigen) return;
  var KEY='irl_origen', DIAS=90;

  // dentro de un marco (portada ↔ Cursos ↔ Estudio) manda la ventana principal, que es la que recibe el enlace
  try{ if(window.top!==window.self && window.top.location.origin===location.origin && window.top.IRLOrigen){ window.IRLOrigen=window.top.IRLOrigen; enlaces(); return; } }catch(e){}

  function limpio(v){ v=String(v||'').trim(); return /^[\w.-]{1,60}$/.test(v)?v:''; }
  function externa(){
    try{ var h=new URL(document.referrer).hostname.replace(/^www\./,''); return h&&h!==location.hostname.replace(/^www\./,'')?h:''; }catch(e){ return ''; }
  }
  function acepta(){ try{ return localStorage.getItem('irl_consent')==='granted'; }catch(e){ return false; } }

  var q=new URLSearchParams(location.search), previo={};
  try{
    if(acepta()){ previo=JSON.parse(localStorage.getItem(KEY)||'{}')||{}; if(!(Date.now()-previo.t<DIAS*864e5)) previo={}; }
    else localStorage.removeItem(KEY);
  }catch(e){ previo={}; }

  var codigo=limpio(q.get('c'))||limpio(q.get('utm_campaign')), web=externa(), nuevo=!!(codigo||web);
  var dato={ c:codigo||limpio(previo.c), w:web||previo.w||'', t:nuevo?Date.now():previo.t };

  // el permiso puede llegar después de cargar la página: se guarda al salir de ella
  function guardar(){ try{ if(acepta()&&(dato.c||dato.w)) localStorage.setItem(KEY,JSON.stringify(dato)); }catch(e){} }
  guardar(); addEventListener('pagehide',guardar);

  window.IRLOrigen={ campana:function(){ return dato.c; }, web:function(){ return dato.w; } };
  enlaces();

  // añade el código al enlace de inscripción justo al pulsarlo
  function enlaces(){
    function pon(e){
      var a=e.target.closest&&e.target.closest('a[href*="inscripcion.html"]'), c=window.IRLOrigen.campana();
      if(!a||!c) return;
      var u=new URL(a.href,location.href); u.searchParams.set('c',c); a.href=u.href;
    }
    window.addEventListener('click',pon,true); window.addEventListener('auxclick',pon,true);
  }
})();
