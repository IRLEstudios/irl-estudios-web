// IRL Estudios · analítica, cookies, «avísame» y datos para Google en la web nueva (portada, Cursos, Estudio).
// Lo mismo que hacía assets/content-loader.js en la web antigua, con los mismos nombres de evento para que
// Google Tag Manager (GTM-PVMVVMH4) siga funcionando sin tocar nada allí:
//   ver_curso · click_inscripciones · lead_suave_completado · marketing_consent_granted
// Las páginas se cargan unas dentro de otras (marcos) para deslizar entre ellas: la analítica y el aviso de
// cookies solo viven en la ventana principal, y los marcos le mandan sus eventos a ella.
(function(){
  var TOP=(function(){ try{ return window.top===window.self ? window : (window.top.location.origin===location.origin ? window.top : null); }catch(e){ return null; } })();
  var MAIN=window.top===window.self;
  var ADMIN=/[?&](editar|imgdraft|txtdraft)/.test(location.search);
  var page=document.body.dataset.page||'';

  function push(o){ if(ADMIN) return; var w=TOP||window; w.dataLayer=w.dataLayer||[]; w.dataLayer.push(o); }
  var A=window.IRLA={ push:push };

  // ---- Cursos: nombre fijo de cada uno (el correo del «avísame» y los informes van por este nombre) ----
  var NOMBRES={iniciacion:'Producción Musical Iniciación',avanzada:'Producción Musical Avanzada',diseno:'Diseño Sonoro para audiovisual',directo:'Directo en Ableton'};
  A.nombre=function(id){ return NOMBRES[id]||id; };
  A.verCurso=function(id){ push({event:'ver_curso',curso_nombre:A.nombre(id)}); };

  // ---- Clic en cualquier enlace de inscripción ----
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href*="inscripcion.html"]'); if(!a) return;
    push({event:'click_inscripciones',link_text:(a.textContent||'').trim().replace(/\s+/g,' ').slice(0,80),origen_pagina:page});
  },true);

  // ---- «Avísame»: nombre + email bajo el botón de inscripción de cada ficha ----
  A.avisameHTML=function(id){
    return '<form class="irl-avisame" data-curso="'+id+'" novalidate>'+
      '<p class="h">¿No lo tienes claro todavía?</p>'+
      '<p class="t">Déjanos tu nombre y email y te avisamos antes de que se acaben las plazas. También te mandamos la newsletter con tips de producción y novedades.</p>'+
      '<div class="f"><input name="nombre" type="text" placeholder="Nombre" autocomplete="name" required><input name="email" type="email" placeholder="Email" autocomplete="email" required></div>'+
      '<button class="btn g" type="submit">Avisadme</button><p class="e" hidden></p></form>';
  };
  document.addEventListener('submit',function(e){
    var f=e.target; if(!f.classList||!f.classList.contains('irl-avisame')) return;
    e.preventDefault();
    var err=f.querySelector('.e'), btn=f.querySelector('button'), id=f.dataset.curso, nom=f.nombre.value.trim(), em=f.email.value.trim();
    function fallo(t){ err.textContent=t; err.hidden=false; btn.disabled=false; btn.textContent='Avisadme'; }
    err.hidden=true;
    if(!nom) return fallo('Escribe tu nombre.');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return fallo('Revisa el email.');
    if(ADMIN) return fallo('En el editor no se envía.');
    btn.disabled=true; btn.textContent='Enviando…';
    fetch('/api/soft-lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:nom,email:em,curso:A.nombre(id),origen:(TOP||window).location.href})})
      .then(function(r){ return r.json().catch(function(){return {};}).then(function(d){ if(!r.ok) throw new Error(d.error||'Error'); }); })
      .then(function(){
        push({event:'lead_suave_completado',curso_nombre:A.nombre(id)});
        var prod=id==='iniciacion'||id==='avanzada';
        f.innerHTML='<p class="h">¡Gracias!</p><p class="t">Te avisaremos antes de que se llenen las plazas. Mientras tanto, aquí tienes un adelanto (también te lo hemos enviado por email):</p><div class="f">'+
          (prod?'<a class="btn" href="https://youtu.be/zmW5EDQQwds" target="_blank" rel="noopener">Ver clase de muestra</a>':'')+
          '<a class="btn g" href="assets/blog/guia-detectar-tonalidad.pdf" target="_blank" rel="noopener">Guía en PDF</a></div>';
      })
      .catch(function(){ fallo('No se pudo enviar. Inténtalo de nuevo.'); });
  });
  var st=document.createElement('style');
  st.textContent='.irl-avisame{margin-top:26px;padding-top:18px;border-top:1px solid var(--line,rgba(0,0,0,.15))}'+
    '.irl-avisame .h{font-weight:500;font-size:14px;margin:0 0 4px}.irl-avisame .t{color:var(--soft,#8a8a86);font-size:13px;line-height:1.4;margin:0 0 12px}'+
    '.irl-avisame .f{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}'+
    '.irl-avisame .btn{border-radius:14px;padding:12px 18px;cursor:pointer;font:inherit;font-size:14px;border:0}.irl-avisame .btn:not(.g){background:var(--accent,#1c3566);color:#fff;box-shadow:none}.irl-avisame .btn:disabled{opacity:.5}'+
    '.irl-avisame input{flex:1 1 130px;min-width:0;font:inherit;font-size:14px;padding:12px 16px;border:0;border-radius:14px;background:none;color:inherit;box-shadow:inset 0 0 0 1px var(--line,rgba(0,0,0,.25));outline:0}'+
    '.irl-avisame input:focus{box-shadow:inset 0 0 0 1px var(--ink,#111)}'+
    '.irl-avisame .e{color:#b3261e;font-size:12.5px;margin:8px 0 0}'+
    '#irl-cookies{position:fixed;z-index:200;left:16px;bottom:16px;width:min(360px,calc(100vw - 32px));background:#fafaf7;color:#111;'+
      'box-shadow:0 0 0 1px rgba(0,0,0,.12),0 18px 50px rgba(0,0,0,.18);padding:18px 18px 16px;font:14px/1.35 "Inter Tight",sans-serif;'+
      'animation:irlck .5s cubic-bezier(.2,.7,.2,1) both}'+
    '@keyframes irlck{from{opacity:0;transform:translateY(12px)}}'+
    '#irl-cookies b{display:block;font-weight:500;margin-bottom:4px}#irl-cookies p{color:#6f6f6b;font-size:13px;margin:0 0 14px}'+
    '#irl-cookies div{display:flex;gap:8px}#irl-cookies button{flex:1;font:inherit;font-weight:500;padding:10px 14px;border:0;border-radius:999px;cursor:pointer;'+
      'background:none;color:#111;box-shadow:inset 0 0 0 1px #111;transition:background .3s,color .3s}'+
    '#irl-cookies button.si{background:#111;color:#fff}#irl-cookies button:hover{background:#1c3566;color:#fff;box-shadow:inset 0 0 0 1px #1c3566}';
  document.head.appendChild(st);

  if(!MAIN||ADMIN) return;   // lo de abajo, solo en la ventana principal

  // ---- Cookies (Consent Mode v2: el <head> ya lo deja en «denegado» antes de cargar GTM) ----
  function consentir(si){
    var v=si?'granted':'denied';
    if(window.gtag) gtag('consent','update',{ad_storage:v,ad_user_data:v,ad_personalization:v,analytics_storage:v});
    try{ localStorage.setItem('irl_consent',v); }catch(e){}
    if(si) push({event:'marketing_consent_granted'});
    try{ fetch('/api/consent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({choice:v,pagina:page}),keepalive:true}).catch(function(){}); }catch(e){}
  }
  function aviso(){
    if(document.getElementById('irl-cookies')) return;
    var d=document.createElement('div'); d.id='irl-cookies'; d.setAttribute('role','dialog'); d.setAttribute('aria-label','Cookies');
    d.innerHTML='<b>Usamos cookies</b><p>Para saber cómo nos encontráis y mejorar la web. No vendemos tus datos.</p><div><button class="si" type="button">Aceptar</button><button class="no" type="button">Rechazar</button></div>';
    d.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; consentir(b.classList.contains('si')); d.remove(); });
    document.body.appendChild(d);
  }
  try{
    var c=localStorage.getItem('irl_consent');
    if(!c) setTimeout(aviso,700);
    else if(c==='granted') push({event:'marketing_consent_granted'});
  }catch(e){}

  // ---- Datos estructurados para Google (se generan con los textos reales de la página) ----
  var SITE='https://irlestudios.com/';
  var DIR={'@type':'PostalAddress',postalCode:'28021',addressLocality:'Madrid',addressCountry:'ES'};
  function ld(o){ var s=document.createElement('script'); s.type='application/ld+json'; s.textContent=JSON.stringify(o); document.head.appendChild(s); }
  function txt(h){ var d=document.createElement('div'); d.innerHTML=h||''; return (d.textContent||'').replace(/\s+/g,' ').trim(); }
  ld({'@context':'https://schema.org','@type':'LocalBusiness',name:'IRL Estudios',
    description:'Estudio de grabación y escuela de producción musical 100% presencial en Madrid, con grupos reducidos de 4 alumnos. Fundada por turian boy.',
    url:SITE,email:'irlestudiosmadrid'+'@'+'gmail.com',image:SITE+'assets/og/portada.jpg',address:DIR,
    founder:{'@type':'Person',name:'turian boy'},sameAs:['https://instagram.com/irl_estudios/']});
  var P=window.IRLP, D=P&&P.D;
  if(page==='cursos'&&D&&D.COURSES){
    // en la dirección propia de un curso, solo los datos de ese curso; en Cursos, los de todos
    var propio=D.COURSES.filter(function(c){ return c.page===location.pathname.split('/').pop().replace(/\.html$/,''); });
    (propio.length?propio:D.COURSES).forEach(function(c){
      var precio=String(c.price||'').replace(/[^\d]/g,'');
      var o={'@context':'https://schema.org','@type':'Course',name:A.nombre(c.id),description:txt(c.frase)||txt(c.lede&&c.lede[0]),
        provider:{'@type':'Organization',name:'IRL Estudios',sameAs:SITE},url:SITE+c.page,inLanguage:'es',
        hasCourseInstance:{'@type':'CourseInstance',courseMode:'Onsite',location:{'@type':'Place',name:'IRL Estudios',address:DIR}}};
      if(precio) o.offers={'@type':'Offer',category:'Paid',priceCurrency:'EUR',price:precio,url:SITE+(c.cta&&c.cta.href||'inscripcion.html')};
      ld(o);
    });
    if(!propio.length&&D.FAQ&&D.FAQ.length) ld({'@context':'https://schema.org','@type':'FAQPage',mainEntity:D.FAQ.map(function(f){
      return {'@type':'Question',name:txt(f.q),acceptedAnswer:{'@type':'Answer',text:txt(f.a)}}; })});
  }
})();
