// IRL Estudios · formulario de contacto sencillo que llega al correo del estudio (/api/contact).
// Se abre desde cualquier enlace o botón con data-contact; el valor (opcional) preselecciona el tema,
// p. ej. <a data-contact="Producir mis canciones">. Panel lateral con el lenguaje de la web nueva.
(function(){
  if(window.IRLContact) return;
  var TEMAS=['Producir mis canciones','Cursos','Grabación','Otra cosa'];
  var MAIL='irlestudiosmadrid'+'@'+'gmail.com';
  var el=null, opened=0, lastFocus=null;

  var CSS=
  '.irlc{position:fixed;inset:0;z-index:200;pointer-events:none;font-family:"Inter Tight",Helvetica,Arial,sans-serif;color:#111;-webkit-font-smoothing:antialiased}'+
  '.irlc .sh{position:absolute;inset:0;background:rgba(17,17,17,.28);opacity:0;transition:opacity .45s}'+
  '.irlc .pn{position:absolute;top:6px;right:6px;bottom:6px;width:min(560px,calc(100% - 12px));background:#fafaf7;border-radius:16px;box-shadow:0 30px 80px -30px rgba(0,0,0,.5);transform:translateX(calc(100% + 12px));transition:transform .7s cubic-bezier(.22,1,.36,1);overflow:auto;overscroll-behavior:contain;padding:18px 22px 26px;display:flex;flex-direction:column}'+
  '.irlc.on{pointer-events:auto}.irlc.on .sh{opacity:1}.irlc.on .pn{transform:none}'+
  '.irlc .top{display:flex;justify-content:space-between;align-items:center;color:#9a9a96;font-size:14px}'+
  '.irlc .x{font-size:28px;line-height:1;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#111;transition:background .25s}.irlc .x:hover{background:#efeee8}'+
  '.irlc h2{font-weight:500;font-size:clamp(44px,5vw,72px);line-height:.92;letter-spacing:-.045em;margin:26px 0 10px}'+
  '.irlc .lead{color:#55544f;font-size:16px;line-height:1.4;max-width:420px;margin:0 0 18px}'+
  '.irlc form{display:flex;flex-direction:column}'+
  '.irlc .f{padding:14px 0 16px;border-top:1px solid rgba(0,0,0,.12)}'+
  '.irlc .f>span{display:block;font-weight:500;font-size:16px;letter-spacing:-.01em}'+
  '.irlc input[type=text],.irlc input[type=email],.irlc textarea{display:block;width:100%;margin-top:8px;font:inherit;font-size:17px;padding:8px 0;border:0;border-bottom:1px solid #111;background:transparent;color:#111;border-radius:0;outline:none;transition:border-color .25s}'+
  '.irlc input:focus,.irlc textarea:focus{border-color:#1c3566}'+
  '.irlc textarea{min-height:120px;resize:vertical}'+
  '.irlc .pills{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}'+
  '.irlc .pills label{display:inline-flex;align-items:center;padding:9px 15px;border-radius:999px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14);cursor:pointer;font-size:15px;transition:background .25s,color .25s,box-shadow .25s}'+
  '.irlc .pills label:hover{box-shadow:inset 0 0 0 1px #111}'+
  '.irlc .pills input{position:absolute;opacity:0;pointer-events:none}'+
  '.irlc .pills label:has(input:checked){background:#1c3566;color:#fff;box-shadow:none}'+
  '.irlc .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}'+
  '.irlc .send{margin-top:20px;align-self:flex-start;display:inline-flex;align-items:center;gap:14px;padding:14px 16px 14px 20px;border-radius:16px;background:#1c3566;color:#fff;font:inherit;font-weight:500;font-size:20px;letter-spacing:-.02em;cursor:pointer;border:0;box-shadow:0 14px 34px -14px rgba(28,53,102,.7);transition:background .3s,transform .5s cubic-bezier(.22,1,.36,1)}'+
  '.irlc .send i{font-style:normal;display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#fff;color:#1c3566;font-size:16px;transition:transform .6s cubic-bezier(.22,1,.36,1)}'+
  '.irlc .send:hover{background:#111;transform:translateY(-1px)}.irlc .send:hover i{transform:rotate(-45deg)}'+
  '.irlc .send:disabled{opacity:.6;cursor:default;transform:none}'+
  '.irlc .err{display:none;margin-top:14px;padding:12px 14px;background:#fbe9e7;color:#8c1d12;font-size:14px}.irlc .err a{text-decoration:underline}'+
  '.irlc .note{margin-top:auto;padding-top:26px;color:#9a9a96;font-size:13.5px}.irlc .note a{color:#111;border-bottom:1px solid rgba(0,0,0,.2)}'+
  '.irlc .ok{display:none}.irlc.done form,.irlc.done .lead{display:none}.irlc.done .ok{display:block}'+
  '.irlc .ok p{font-size:18px;line-height:1.45;color:#44433f;max-width:420px}.irlc .ok .send{margin-top:26px}'+
  '@media (max-width:600px){.irlc .pn{top:auto;height:auto;max-height:calc(100% - 12px);width:calc(100% - 12px);transform:translateY(calc(100% + 12px));padding:10px 16px 16px}.irlc .send{align-self:stretch;justify-content:space-between}'+
    '.irlc .x{width:34px;height:34px;font-size:24px}.irlc h2{font-size:34px;margin:4px 0 4px}.irlc .lead{font-size:14px;margin:0 0 8px}'+
    '.irlc .f{padding:8px 0 9px}.irlc .f>span{font-size:14px}.irlc input[type=text],.irlc input[type=email],.irlc textarea{margin-top:2px;padding:5px 0;font-size:16px}'+
    '.irlc textarea{min-height:54px;height:54px}.irlc .pills{gap:6px;margin-top:6px}.irlc .pills label{padding:6px 11px;font-size:13.5px}'+
    '.irlc .send{margin-top:12px;padding:11px 14px 11px 18px;font-size:18px}.irlc .note{padding-top:12px;font-size:12.5px}}'+
  '@media (prefers-reduced-motion:reduce){.irlc .sh,.irlc .pn{transition:none}}';

  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function build(){
    var st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
    el=document.createElement('div'); el.className='irlc'; el.setAttribute('data-own-scroll','');
    el.innerHTML='<div class="sh"></div><div class="pn" role="dialog" aria-modal="true" aria-labelledby="irlc-t">'+
      '<div class="top"><span>IRL Estudios · Madrid</span><button type="button" class="x" aria-label="Cerrar">×</button></div>'+
      '<h2 id="irlc-t">Escríbenos</h2><p class="lead">Cuéntanos qué tienes en mente y te respondemos en uno o dos días.</p>'+
      '<form novalidate>'+
        '<label class="f"><span>Nombre</span><input type="text" name="nombre" autocomplete="name" required></label>'+
        '<label class="f"><span>Email</span><input type="email" name="email" autocomplete="email" required></label>'+
        '<div class="f"><span>¿Sobre qué?</span><div class="pills">'+TEMAS.map(function(t){return '<label><input type="radio" name="tema" value="'+esc(t)+'">'+esc(t)+'</label>';}).join('')+'</div></div>'+
        '<label class="f"><span>Mensaje</span><textarea name="mensaje" required></textarea></label>'+
        '<label class="hp" aria-hidden="true">Web<input type="text" name="web" tabindex="-1" autocomplete="off"></label>'+
        '<button class="send" type="submit">Enviar mensaje <i>→</i></button>'+
        '<div class="err" role="alert"></div>'+
      '</form>'+
      '<div class="ok" role="status"><h3 style="font-weight:500;font-size:28px;letter-spacing:-.03em;margin:4px 0 10px">¡Mensaje enviado!</h3><p>Gracias. Lo hemos recibido en el correo del estudio y te contestamos a <b class="who"></b> en uno o dos días.</p><button class="send" type="button" data-close>Cerrar <i>×</i></button></div>'+
      '<p class="note">También puedes escribirnos directamente a <a href="mailto:'+MAIL+'">'+MAIL+'</a></p>'+
    '</div>';
    document.body.appendChild(el);
    el.querySelector('.sh').onclick=close; el.querySelector('.x').onclick=close;
    el.querySelector('[data-close]').onclick=close;
    el.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
    el.querySelector('form').addEventListener('submit',send);
  }
  function open(tema){
    if(!el) build();
    var f=el.querySelector('form');
    if(el.classList.contains('done')){ el.classList.remove('done'); f.reset(); }
    if(tema){ f.querySelectorAll('input[name=tema]').forEach(function(r){ r.checked=(r.value===tema); }); }
    el.querySelector('.err').style.display='none';
    lastFocus=document.activeElement; opened=Date.now();
    document.documentElement.classList.add('irl-lock');
    requestAnimationFrame(function(){ el.classList.add('on'); if(matchMedia('(hover:hover)').matches) setTimeout(function(){ f.nombre.focus({preventScroll:true}); },350); });
  }
  function close(){
    if(!el) return; el.classList.remove('on');
    if(!document.querySelector('.lb.on')) document.documentElement.classList.remove('irl-lock');
    if(lastFocus&&lastFocus.focus) lastFocus.focus({preventScroll:true});
  }
  function send(e){
    e.preventDefault();
    var f=e.target, err=el.querySelector('.err'), b=f.querySelector('.send');
    var tema=f.querySelector('input[name=tema]:checked');
    var d={ nombre:f.nombre.value.trim(), email:f.email.value.trim(), mensaje:f.mensaje.value.trim(), tema:tema?tema.value:'', web:f.web.value, origen:(function(){ try{ return top.location.pathname; }catch(x){ return location.pathname; } })() };
    function bad(m){ err.innerHTML=m; err.style.display='block'; }
    if(!d.nombre){ bad('Escribe tu nombre.'); f.nombre.focus(); return; }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)){ bad('Revisa el email: así no podemos contestarte.'); f.email.focus(); return; }
    if(d.mensaje.length<2){ bad('Cuéntanos algo en el mensaje.'); f.mensaje.focus(); return; }
    if(Date.now()-opened<1500){ d.web=d.web||'rapido'; } // demasiado rápido para una persona
    err.style.display='none'; b.disabled=true; var lbl=b.innerHTML; b.innerHTML='Enviando…';
    fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})
      .then(function(r){ return r.json().catch(function(){return {};}).then(function(j){ if(!r.ok) throw new Error(j.error||'error'); }); })
      .then(function(){
        el.querySelector('.who').textContent=d.email; el.classList.add('done');
        var ev={event:'contacto_enviado',tema:d.tema};
        // dentro de un marco (Estudio abierto desde la portada) el aviso va a la ventana principal, donde está Tag Manager
        if(window.IRLA) IRLA.push(ev); else { window.dataLayer=window.dataLayer||[]; window.dataLayer.push(ev); }
      })
      .catch(function(){ bad('No se ha podido enviar. Inténtalo de nuevo o escríbenos a <a href="mailto:'+MAIL+'">'+MAIL+'</a>.'); })
      .then(function(){ b.disabled=false; b.innerHTML=lbl; });
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('[data-contact]'); if(!a) return;
    if(e.metaKey||e.ctrlKey||e.shiftKey) return;
    e.preventDefault(); e.stopPropagation(); open(a.getAttribute('data-contact'));
  },true);
  window.IRLContact={open:open,close:close};
})();
