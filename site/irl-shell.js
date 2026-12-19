// IRL Estudios · la portada y Cursos se comportan como una sola página.
// Cada una precarga la otra oculta en un marco; al pasar de una a otra se desliza
// sin recargar (sin corte a blanco), se cambia la dirección de la barra del navegador
// y el botón Atrás deshace el desplazamiento.
// En el <body>: data-page="home|cursos" y data-slide="selectores de lo que se mueve".
(function(){
  var body=document.body, html=document.documentElement;
  var page=body.dataset.page;
  var EMBED=window.top!==window.self && /[?&]embed/.test(location.search);
  var other = page==='home'
    ? {url:'cursos.html', state:'cursos', dir:1}       // Cursos está debajo de la portada
    : {url:'propuesta-9.html', state:'home', dir:-1};  // la portada está encima de Cursos
  var SLIDE={duration:900, easing:'cubic-bezier(.65,0,.25,1)', fill:'forwards'};
  var IRL=window.IRL={embed:EMBED, active:!EMBED, toOther:toOther, reset:function(){}};
  var frame=null, shown=false, busy=false, ownTitle=document.title;

  var st=document.createElement('style');
  st.textContent='.irl-frame{position:fixed;z-index:80;left:0;top:0;width:100%;height:100%;border:0;visibility:hidden;background:#fafaf7;transform:translateY('+(other.dir*100)+'%);}';
  document.head.appendChild(st);

  function parts(){ return document.querySelectorAll(body.dataset.slide); }
  function ready(){ try{ return frame && frame.contentDocument && frame.contentDocument.readyState==='complete'; }catch(e){ return false; } }

  function preload(){
    if(EMBED||frame) return;
    frame=document.createElement('iframe'); frame.className='irl-frame'; frame.src=other.url+'?embed';
    frame.setAttribute('aria-hidden','true'); frame.tabIndex=-1; frame.title=' ';
    body.appendChild(frame);
  }
  addEventListener('load',function(){ setTimeout(preload,300); });

  function slide(open, push){
    busy=true; frame.style.visibility='visible';
    var a=open?0:-other.dir*100, b=open?-other.dir*100:0;           // esta página
    var fa=open?other.dir*100:0, fb=open?0:other.dir*100;           // la otra
    parts().forEach(function(el){ el.getAnimations().forEach(function(x){x.cancel();}); el.animate([{transform:'translateY('+a+'vh)'},{transform:'translateY('+b+'vh)'}],SLIDE); });
    frame.getAnimations().forEach(function(x){x.cancel();});
    frame.animate([{transform:'translateY('+fa+'%)'},{transform:'translateY('+fb+'%)'}],SLIDE).finished.then(function(){
      busy=false; shown=open;
      var w=frame.contentWindow;
      if(open){
        if(push) history.pushState({irl:other.state},'',other.url);
        try{ document.title=frame.contentDocument.title; }catch(e){}
        frame.removeAttribute('aria-hidden'); frame.tabIndex=0; w.postMessage('irl:on','*'); frame.focus();
      }else{
        document.title=ownTitle; frame.setAttribute('aria-hidden','true'); frame.tabIndex=-1; frame.style.visibility='hidden';
        parts().forEach(function(el){ el.getAnimations().forEach(function(x){x.cancel();}); });
        w.postMessage('irl:off','*'); IRL.reset();
      }
    });
  }

  function toOther(){
    if(EMBED){ if(IRL.active) parent.postMessage('irl:back','*'); return; }
    if(shown||busy) return;
    if(!ready()){ try{sessionStorage.setItem('irlSlide','1');}catch(e){} location.href=other.url; return; }
    slide(true,true);
  }

  addEventListener('popstate',function(e){
    if(EMBED||!frame) return;
    var wantOther=!!(e.state&&e.state.irl===other.state);
    if(wantOther&&!shown) slide(true,false); else if(!wantOther&&shown) slide(false);
  });
  addEventListener('message',function(e){
    if(e.origin!==location.origin) return;
    if(e.data==='irl:back' && shown && !busy) history.back();
    if(EMBED && e.data==='irl:on'){ IRL.active=true; html.classList.remove('embed'); IRL.reset(); }
    if(EMBED && e.data==='irl:off'){ IRL.active=false; }
  });

  // Enlaces: el que apunta a la otra página desliza; dentro del marco, el resto abre en la ventana principal
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]'); if(!a||e.defaultPrevented&&!EMBED) return;
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank') return;
    var href=a.getAttribute('href');
    if(href.charAt(0)==='#') return;
    if(href===other.url){ e.preventDefault(); toOther(); return; }
    if(EMBED){ e.preventDefault(); top.location.href=a.href; }
  });
})();
