// IRL Estudios · la portada, Cursos y Estudio se comportan como una sola página.
// La portada precarga Cursos y Estudio ocultas debajo, en marcos; Cursos y Estudio precargan la
// portada encima. Al pasar de una a otra se desliza sin recargar (sin corte a blanco), cambia la
// dirección de la barra del navegador y el botón Atrás deshace el desplazamiento.
// En el <body>: data-page="home|cursos|estudio" y data-slide="selectores de lo que se mueve".
(function(){
  var body=document.body, html=document.documentElement;
  var page=body.dataset.page, HOME='propuesta-9.html';
  var EMBED=window.top!==window.self && /[?&]embed/.test(location.search);
  if(EMBED) html.classList.add('embed');
  // dir 1: la otra página está debajo; -1: está encima
  // Pruebas de diseño: propuesta-9.html?cursos=cursos-pN.html usa esa propuesta como página de Cursos
  var me=location.pathname.split('/').pop(), alt=(location.search.match(/[?&]cursos=(cursos-p\d+\.html)/)||[])[1];
  var CUR = page==='home' ? (alt||'cursos.html') : 'cursos.html';
  if(page!=='home' && /^cursos-p\d+\.html$/.test(me)) HOME='propuesta-9.html?cursos='+me;
  var OTHERS = {}; if(page==='home'){ OTHERS[CUR]=1; OTHERS['estudio.html']=1; } else OTHERS[HOME]=-1;
  var SLIDE={duration:900, easing:'cubic-bezier(.65,0,.25,1)', fill:'forwards'};
  var IRL=window.IRL={embed:EMBED, active:!EMBED, toOther:toOther, reset:function(){}};
  var frames={}, shown=null, busy=false, ownTitle=document.title;

  // ---- Pantallas táctiles ----
  // Sin cursor, el navegador deja «pegado» el efecto de pasar el ratón en lo último que se tocó (una canción
  // se queda azul, una columna agrandada…). En esos aparatos se quitan de las hojas de estilo las reglas
  // que solo dependen de :hover; las que también sirven para otro estado (p. ej. «.card.playing») se quedan.
  var TACTIL=matchMedia('(hover:none)').matches;
  function sinHover(){
    if(!TACTIL) return;
    function limpiar(lista){
      for(var i=lista.length-1;i>=0;i--){ var r=lista[i];
        if(r.cssRules&&!r.selectorText){ limpiar(r.cssRules); continue; }
        if(!r.selectorText||r.selectorText.indexOf(':hover')<0) continue;
        var partes=r.selectorText.split(/,(?![^(]*\))/).filter(function(x){ return x.indexOf(':hover')<0; });
        if(partes.length) r.selectorText=partes.join(','); else (r.parentRule||r.parentStyleSheet).deleteRule(i);
      } }
    [].forEach.call(document.styleSheets,function(sh){ try{ if(sh._irlTactil) return; limpiar(sh.cssRules); sh._irlTactil=1; }catch(e){} });
  }
  IRL.sinHover=sinHover; sinHover();
  addEventListener('DOMContentLoaded',sinHover); addEventListener('load',function(){ sinHover(); setTimeout(sinHover,1500); });
  // Foto ampliada (.lb): deslizar el dedo a los lados pasa de foto
  var sx=null, sy=0;
  document.addEventListener('touchstart',function(e){ var lb=document.querySelector('.lb.on'); sx=lb&&e.touches.length===1?e.touches[0].clientX:null; sy=sx===null?0:e.touches[0].clientY; },{passive:true});
  document.addEventListener('touchend',function(e){ if(sx===null) return; var t=e.changedTouches[0], dx=t.clientX-sx, dy=t.clientY-sy, lb=document.querySelector('.lb.on'); sx=null;
    if(lb&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){ var b=lb.querySelector(dx<0?'.ln':'.lp'); if(b){ b.click(); if(e.cancelable) e.preventDefault(); } } },{passive:false});

  var st=document.createElement('style');
  st.textContent='.irl-frame{position:fixed;z-index:80;left:0;top:0;width:100%;height:100%;border:0;pointer-events:none;background:#fafaf7;will-change:transform}';
  document.head.appendChild(st);

  function parts(){ return document.querySelectorAll(body.dataset.slide); }
  function ready(url){ try{ var d=frames[url]&&frames[url].contentDocument; return !!d && d.URL.indexOf(url)>-1 && d.readyState!=='loading' && !!d.body; }catch(e){ return false; } }

  // se precargan en cuanto se abre la página, para que estén listas aunque se baje enseguida
  if(!EMBED) Object.keys(OTHERS).forEach(function(url){
    var f=document.createElement('iframe'); f.className='irl-frame'; f.src=url+(url.indexOf('?')>-1?'&':'?')+'embed';
    f.style.transform='translateY('+(OTHERS[url]*100)+'%)';
    f.setAttribute('aria-hidden','true'); f.tabIndex=-1; f.title=' ';
    body.appendChild(f); frames[url]=f;
  });

  function slide(url, open, push){
    var frame=frames[url], dir=OTHERS[url];
    busy=true; frame.style.opacity=''; frame.style.pointerEvents='auto'; frame.style.zIndex=81;
    if(open){ ownTitle=document.title; try{ frame.contentWindow.scrollTo(0,0); }catch(e){} frame.contentWindow.postMessage('irl:coming','*'); }
    else { hold(); }
    var a=open?0:-dir*100, b=open?-dir*100:0;           // esta página
    var fa=open?dir*100:0, fb=open?0:dir*100;           // la otra
    parts().forEach(function(el){ el.getAnimations().forEach(function(x){x.cancel();}); el.animate([{transform:'translateY('+a+'vh)'},{transform:'translateY('+b+'vh)'}],SLIDE); });
    frame.getAnimations().forEach(function(x){x.cancel();});
    frame.animate([{transform:'translateY('+fa+'%)'},{transform:'translateY('+fb+'%)'}],SLIDE).finished.then(function(){
      busy=false; var w=frame.contentWindow;
      if(open){
        shown=url;
        // primero el título: Google Analytics cuenta la visita al cambiar la dirección y lee el título en ese momento
        try{ document.title=frame.contentDocument.title; }catch(e){}
        if(push) history.pushState({irl:url},'',url);
        frame.removeAttribute('aria-hidden'); frame.tabIndex=0; w.postMessage('irl:on','*'); frame.focus();
      }else{
        shown=null; document.title=ownTitle; frame.setAttribute('aria-hidden','true'); frame.tabIndex=-1;
        frame.style.pointerEvents='none'; frame.style.zIndex='';
        parts().forEach(function(el){ el.getAnimations().forEach(function(x){x.cancel();}); });
        w.postMessage('irl:off','*'); IRL.reset();
      }
    });
  }

  // Calentar: Chrome no pinta los marcos que esperan fuera de la pantalla, así que el primer deslizamiento
  // tenía que pintarlo todo de golpe (tirones de medio segundo). Con la página en reposo, cada marco se
  // pinta una vez en su sitio, invisible, y vuelve a esperar fuera; luego el deslizamiento va fluido.
  var warmed={};
  function warm(){
    var todo=Object.keys(frames).filter(function(u){ return !warmed[u]; });
    if(!todo.length) return;
    var url=todo[0], f=frames[url];
    if(shown||busy||!ready(url)||document.hidden){ setTimeout(warm,500); return; }
    warmed[url]=1;
    f.style.opacity='0.002'; f.style.transform='translateY(0)';
    var d=f.contentDocument, imgs=[].slice.call(d.images).filter(function(i){ var b=i.getBoundingClientRect(); return b.top<innerHeight&&b.bottom>0&&i.complete&&i.naturalWidth; });
    Promise.all(imgs.map(function(i){ return i.decode().catch(function(){}); })).then(function(){
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ setTimeout(function(){
        if(!busy&&shown!==url) f.style.transform='translateY('+(OTHERS[url]*100)+'%)';
        f.style.opacity=''; idle(warm);
      },120); }); });
    });
  }
  function idle(fn){ (window.requestIdleCallback||function(c){ setTimeout(c,300); })(fn,{timeout:1500}); }
  if(!EMBED) addEventListener('load',function(){ setTimeout(function(){ idle(warm); },400); });

  function parentUrl(){ try{ return parent.document.body.dataset.page==='home'?HOME:parent.location.pathname.split('/').pop(); }catch(e){ return HOME; } }
  function toOther(url){
    url=url||Object.keys(OTHERS)[0]; if(url==='cursos.html') url=CUR;
    if(EMBED){ if(IRL.active) parent.postMessage(url===parentUrl()?'irl:back':'irl:go:'+url,'*'); return; }
    if(shown||busy||!frames[url]) return;
    if(ready(url)){ slide(url,true,true); return; }
    // aún cargando: se espera un poco antes de recurrir a cambiar de página
    busy=true; var t0=Date.now();
    (function wait(){
      if(ready(url)){ busy=false; slide(url,true,true); return; }
      if(Date.now()-t0>4000){ location.href=url; return; }
      setTimeout(wait,60);
    })();
  }

  addEventListener('popstate',function(e){
    if(EMBED) return;
    var want=e.state&&e.state.irl;
    // un cambio de #ancla sobre la página mostrada (p. ej. escribir estudio.html#trabajos): se carga la página de verdad
    if(!want && shown && location.pathname.split('/').pop()===shown){ location.reload(); return; }
    if(shown && shown!==want) slide(shown,false);
    else if(!shown && want && frames[want]) slide(want,true,false);
  });
  addEventListener('message',function(e){
    if(e.origin!==location.origin||typeof e.data!=='string') return;
    if(e.data==='irl:back' && shown && !busy) history.back();
    if(e.data.indexOf('irl:go:')===0 && shown && !busy) location.href=e.data.slice(7);
    if(EMBED && e.data==='irl:on'){ IRL.active=true; html.classList.remove('embed'); scrollTo(0,0); hold(); IRL.reset(); }
    if(EMBED && e.data==='irl:coming'){ scrollTo(0,0); hold(); }
    if(EMBED && e.data==='irl:off'){ IRL.active=false; }
  });

  // Al llegar a una página, la inercia del scroll que provocó el cambio no debe desplazarla: llega siempre
  // arriba del todo. Se bloquea la rueda y el dedo mientras dura el deslizamiento y mientras sigan llegando
  // eventos de inercia (se libera tras 250 ms sin ninguno, o a los 8 s como mucho).
  var holdT=0, holdEnd=0;
  function hold(){ holdEnd=Date.now()+8000; holdT=Date.now()+400; }
  function held(){ return Date.now()<holdT && Date.now()<holdEnd; }
  function block(e){ if(held()||(EMBED&&!IRL.active)){ if(e.type==='wheel') holdT=Math.max(holdT,Date.now()+250); if(e.cancelable) e.preventDefault(); } }
  addEventListener('wheel',block,{passive:false});
  addEventListener('touchmove',block,{passive:false});
  addEventListener('keydown',function(e){ if(held()&&/^(ArrowDown|PageDown|Space| )$/.test(e.key)) e.preventDefault(); });

  // Enlaces: el que apunta a una página vecina desliza; dentro del marco, el resto abre en la ventana principal
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]'); if(!a||e.defaultPrevented&&!EMBED) return;
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank') return;
    var href=a.getAttribute('href');
    if(href.charAt(0)==='#'||href.indexOf('mailto:')===0) return;
    if(OTHERS.hasOwnProperty(href)||(href==='cursos.html'&&OTHERS[CUR])){ e.preventDefault(); toOther(href); return; }
    if(EMBED){ e.preventDefault(); if(page==='home'&&(href==='cursos.html'||href==='estudio.html')) toOther(href); else top.location.href=a.href; }
  });

  // Páginas interiores: subir estando arriba del todo devuelve a la portada, como un único scroll
  if(page!=='home'){
    var topSince=scrollY<=0?Date.now():0, acc=0, accT=0, ty=null;
    IRL.reset=function(){ acc=0; topSince=scrollY<=0?Date.now():0; };
    addEventListener('scroll',function(){ topSince = scrollY<=0 ? (topSince||Date.now()) : 0; },{passive:true});
    // con una ficha o panel abierto (html.irl-lock) o haciendo scroll dentro de un panel con scroll propio, no se vuelve a la portada
    function own(e){ return html.classList.contains('irl-lock') || (e.target&&e.target.closest&&e.target.closest('[data-own-scroll]')); }
    addEventListener('wheel',function(e){
      // espera un instante arriba del todo para que la inercia del scroll no te saque sin querer
      if(own(e)){ acc=0; return; }
      if(!IRL.active||scrollY>0||e.deltaY>=0||!topSince||Date.now()-topSince<300) return;
      var now=Date.now(); if(now-accT>300) acc=0; accT=now; acc+=-e.deltaY;
      if(acc>60){ acc=-1e9; toOther(HOME); }
    },{passive:true});
    addEventListener('touchstart',function(e){ty=(scrollY<=0&&!own(e))?e.touches[0].clientY:null;},{passive:true});
    addEventListener('touchmove',function(e){ if(IRL.active&&ty!==null&&scrollY<=0&&e.touches[0].clientY-ty>70){ty=null;toOther(HOME);} },{passive:true});
  }
})();
