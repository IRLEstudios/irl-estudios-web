/* Propuestas de la página de Estudio. El <body> lleva data-p="1…5"; este archivo monta la barra, los tres módulos
   (Estudio A → Trabajos: Producción musical / Publicidad y audiovisual → Equipo humano), el pie y el selector. */
(function(){
  var P=IRLP, D=P.D, esc=P.esc, N=+document.body.dataset.p||1;
  document.body.classList.add('p'+N);
  var TIDAL='https://tidal.com/playlist/def703b0-90fd-4611-9196-e24e978cde64';
  var G=D.GALLERY, PROD_IMG='assets/estudio/estudio-a-07.jpg';
  var COVERS=D.WORKS.filter(function(w){return w.p;}).map(function(w){return w.p;});
  var BIG='<b>Reserva el estudio <i>→</i></b><span>Estudio A · Villaverde Alto</span>';

  // ---------- piezas comunes ----------
  var T={
    estLede:'<div class="lede"><p>Estudio de grabación y producción musical en Villaverde Alto, Madrid. Aquí se imparten los cursos de la Escuela de Sonido y nacen los proyectos del estudio.</p><p>Mezcla equipo analógico y digital: piano de pared, Korg Polysix, guitarras, pedales, cinta y cajas de ritmo, listos para grabar y producir.</p></div>',
    estData:P.dataHTML([['Dirección','Calle Lenguas 14'],['Zona','Villaverde Alto · Madrid'],['Para','Grabación, producción, mezcla y clases'],['Reserva','Por horas o por proyecto']]),
    prodTxt:'Producción y composición para artistas: pop, indie y electrónica, siempre con lo orgánico en el centro.',
    pubTxt:'Música y sonido para marcas, spots, cortometrajes y fashion films: composición original, diseño sonoro y edición.',
    brands:'Nissan · CaixaBank · Baleària · Singularu · Ecovidrio',
    bio:'<div class="small"><p>Compositor, productor musical, docente y artista multidisciplinar. En su música navega entre el pop, el indie y la electrónica, siempre con lo orgánico en el centro.</p><p>Es docente de Diseño Sonoro en IED Madrid y trabaja como compositor, diseñador sonoro y productor para marcas como Nissan, CaixaBank, Baleària o Singularu.</p><p>Con más de 10 años en producción musical y más de 5 como docente, fundó IRL Estudios como un espacio para la creación y el aprendizaje.</p></div>',
    bioData:P.dataHTML([['Nombre','Alex Vidal'],['Rol','Fundador, productor y docente'],['Docencia','Diseño Sonoro · IED Madrid'],['Experiencia','+10 años produciendo · +5 enseñando']]),
    links:'<div class="links"><a href="'+TIDAL+'" target="_blank" rel="noopener">Prod by turian boy ↗</a><a href="https://alexvidal4c.wixsite.com/home" target="_blank" rel="noopener">Audiovisual ↗</a><a href="https://www.instagram.com/turianboy/" target="_blank" rel="noopener">Instagram ↗</a></div>',
    tidal:'<a href="'+TIDAL+'" target="_blank" rel="noopener">Playlist completa en Tidal ↗</a>',
    hint:'<span class="on-hover">Pasa el cursor para escuchar</span><span class="on-touch">Toca para escuchar</span>'
  };
  function eq(){ return '<div class="eq">'+D.EQUIP.map(function(c){ return '<div><h4>'+esc(c.h)+'</h4><ul>'+c.items.map(function(i){ return '<li>'+esc(i[0])+(i[1]?' <span>· '+esc(i[1])+'</span>':'')+'</li>'; }).join('')+'</ul></div>'; }).join('')+'</div>'; }
  function eqRows(){ return D.EQUIP.map(function(c){ return '<div class="er"><h4>'+esc(c.h)+'</h4><ul>'+c.items.map(function(i){ return '<li>'+esc(i[0])+(i[1]?' <span>· '+esc(i[1])+'</span>':'')+'</li>'; }).join('')+'</ul></div>'; }).join(''); }
  function img(src,gi,cls){ return '<div class="ph-img'+(cls?' '+cls:'')+'"'+(gi!=null?' data-g="'+gi+'"':'')+'><img src="'+src+'" alt="" loading="lazy"></div>'; }
  function song(s,i){ return '<div class="card song" data-song data-i="'+i+'" role="button" tabindex="0"><div class="ph">'+(s.img?'<img src="'+esc(s.img)+'" alt="" loading="lazy">':'<span class="noimg">'+esc(s.t)+'</span>')+'</div><div class="cap"><span><b>'+esc(s.t)+'</b><small>'+esc(s.a)+'</small></span>'+P.eq+'</div></div>'; }
  function spot(w,i){ return '<div class="card spot" data-spot data-i="'+i+'" role="button" tabindex="0"><div class="ph">'+(w.p?'<img src="'+esc(w.p)+'" alt="" loading="lazy">':'<span class="noimg">'+esc(w.t)+'</span>')+'</div><div class="cap"><span><b>'+esc(w.t)+'</b><small>'+esc(w.g)+(P.kind(w.src)==='link'?' · Instagram ↗':'')+'</small></span>'+P.eq+'</div></div>'; }
  function songRow(s,i){ return '<div class="lrow songr" data-song data-i="'+i+'" role="button" tabindex="0"><span class="n">'+P.pad(i+1)+'</span><span class="th">'+(s.img?'<img src="'+esc(s.img)+'" alt="" loading="lazy">':'')+'</span><span><b>'+esc(s.t)+'</b><small>'+esc(s.a)+'</small></span><span class="d">'+esc(s.d||'')+'</span>'+P.eq+'</div>'; }
  function spotRow(w,i){ return '<div class="lrow spotr" data-spot data-i="'+i+'" role="button" tabindex="0"><span class="n">'+P.pad(i+1)+'</span><span class="th">'+(w.p?'<img src="'+esc(w.p)+'" alt="" loading="lazy">':'')+'</span><span><b>'+esc(w.t)+'</b><small>'+esc(w.g)+'</small></span><span class="d">'+(P.kind(w.src)==='link'?'Instagram ↗':'Ver')+'</span>'+P.eq+'</div>'; }
  function songs(from,to){ return D.SONGS.slice(from||0,to).map(function(s,k){return song(s,k+(from||0));}).join(''); }
  function spots(from,to){ return D.WORKS.slice(from||0,to).map(function(w,k){return spot(w,k+(from||0));}).join(''); }
  function wire(root,spotTarget){ root.querySelectorAll('[data-song]').forEach(function(el){ if(!el._w){ el._w=1; P.song(el); } });
    root.querySelectorAll('[data-spot]').forEach(function(el){ if(!el._w){ el._w=1; P.spot(el,spotTarget?spotTarget(el):'.ph'); } }); }
  // lista larga: muestra n y un «Ver todas»
  function more(box,n,label){ var k=box.children.length; if(k<=n) return; for(var i=n;i<k;i++) box.children[i].hidden=true;
    var b=document.createElement('button'); b.className='morebtn'; b.textContent=label.replace('%',k); box.after(b);
    b.onclick=function(){ for(var i=n;i<k;i++) box.children[i].hidden=false; b.remove(); }; }
  // portadas de spots que se van fundiendo en una foto
  function cycle(el){ var a=el.querySelector('img'), i=0; if(!a) return; var b=a.cloneNode(); b.style.opacity=0; a.after(b);
    setInterval(function(){ i=(i+1)%COVERS.length; var on=+getComputedStyle(b).opacity>.5, top=on?a:b, bot=on?b:a; top.src=COVERS[i]; top.style.opacity=1; bot.style.opacity=0; },2800); }
  function rowCtl(id){ return '<div class="ctl"><span id="'+id+'C"></span><span><button id="'+id+'P">← Anterior</button> &nbsp; <button id="'+id+'N">Siguiente →</button></span></div>'; }
  function row(id){ P.row(document.getElementById(id),document.getElementById(id+'P'),document.getElementById(id+'N'),document.getElementById(id+'C'),6); }
  function reel(){ return '<div class="reel" id="reelBox" data-own-scroll><div class="tr" id="reel"></div></div>'; }
  function head(h,p,first,extra){ return '<div class="head'+(first?' first':'')+'"><h2>'+h+'</h2>'+(extra?'<div class="hr"><p>'+p+'</p>'+extra+'</div>':'<p>'+p+'</p>')+'</div>'; }
  var bigTop='<a class="big" id="bigTop" data-mail href="#"></a>';

  // ---------- cada propuesta ----------
  var B={};
  B[1]=function(){ return ''+
    '<section id="estudio-a">'+head('Estudio A','Grabación, producción y clases<br>Villaverde Alto · Madrid',1,bigTop)+
      '<div class="shots3">'+img(G[0],0)+img(G[3],3)+img(G[8],8)+'</div>'+
      '<div class="intro">'+T.estLede+'<div class="side">'+T.estData+'<div class="acts"><button class="btn g" id="eqBtn" aria-expanded="false">Equipo disponible +</button><button class="btn g" data-g="0">Ver las '+G.length+' fotos</button></div></div></div>'+
      '<div class="unfold" id="eqF"><div><div class="eqbox">'+eq()+'</div></div></div></section>'+
    '<section id="trabajos">'+head('Trabajos','Música y sonido para artistas y marcas<br>Abre una categoría para escuchar y ver')+
      '<div class="works" id="works">'+
        '<button class="wt" data-w="musica"><img src="'+PROD_IMG+'" alt=""><span class="lab">Producción musical</span><span class="bot"><span><span class="tags glass"><i>Pop</i><i>Indie</i><i>Electrónica</i><i>Composición</i></span><p>'+T.prodTxt+'</p></span><span class="go">'+D.SONGS.length+' canciones +</span></span></button>'+
        '<button class="wt" data-w="pub" id="pubTile"><img src="'+COVERS[0]+'" alt=""><span class="lab">Publicidad y audiovisual</span><span class="bot"><span><span class="tags glass"><i>Spots</i><i>Cortometrajes</i><i>Moda</i><i>Diseño sonoro</i></span><p>'+T.brands+'</p></span><span class="go">'+D.WORKS.length+' trabajos +</span></span></button>'+
      '</div><div class="unfold" id="wF"><div><div class="wpanel" id="wP"></div></div></div></section>'+
    '<section id="equipo">'+head('Equipo humano','Quién está detrás del estudio')+
      '<div class="person">'+img('assets/turian-boy.jpg')+'<div class="txt"><div><h3>turian boy</h3><p class="role">Alex Vidal · Fundador, productor, compositor y docente</p></div>'+T.bio+T.bioData+T.links+'</div></div></section>';
  };
  B[2]=function(){ return ''+
    '<section id="estudio-a">'+head('Estudio A','Grabación, producción y clases<br>Villaverde Alto · Madrid',1,bigTop)+reel()+
      '<div class="intro">'+T.estLede+'<div class="side">'+T.estData+'</div></div>'+
      '<div class="eqbox"><h3>Equipo disponible</h3>'+eq()+'</div></section>'+
    '<section id="trabajos">'+head('Trabajos','Música y sonido para artistas y marcas<br>'+T.hint)+
      '<div class="sub"><h3>Producción musical</h3><p>'+T.prodTxt.split(':')[0]+' · '+T.tidal+'</p></div><div class="wk" id="rs">'+songs()+'</div>'+rowCtl('rs')+
      '<div class="sub"><h3>Publicidad y audiovisual</h3><p>'+T.brands+' · Pulsa un spot para verlo entero</p></div><div class="wk" id="rp">'+spots()+'</div>'+rowCtl('rp')+'</section>'+
    '<section id="equipo">'+head('Equipo humano','Quién está detrás del estudio')+
      '<div class="tcard">'+img('assets/turian-boy.jpg')+'<div class="txt"><div><h3>turian boy</h3><p class="role">Alex Vidal · Fundador, productor, compositor y docente</p></div>'+T.bio+T.links+'</div></div></section>';
  };
  B[3]=function(){ return ''+
    '<section id="estudio-a" style="padding-top:var(--g)"><div class="hero"><img src="'+G[0]+'" alt="" fetchpriority="high"><span class="lab">Estudio A</span><div class="bot"><div><div class="tags glass"><i>Grabación</i><i>Producción</i><i>Mezcla</i><i>Clases</i></div><p>Estudio de grabación y producción musical en Villaverde Alto, Madrid.</p></div>'+bigTop+'</div></div>'+
      '<div class="idx"><div class="l">'+T.estLede+T.estData+'<div class="thumbs">'+G.slice(1,7).map(function(s,k){return '<button data-g="'+(k+1)+'"><img src="'+s+'" alt="" loading="lazy"></button>';}).join('')+'</div></div><div class="r">'+eqRows()+'</div></div></section>'+
    '<section id="trabajos">'+head('Trabajos','Música y sonido para artistas y marcas<br>'+T.hint)+
      '<div class="split"><div><h3>Producción musical</h3><p class="cap">'+T.prodTxt+'<br>'+T.tidal+'</p><div id="ls">'+D.SONGS.map(songRow).join('')+'</div></div>'+
      '<div><h3>Publicidad y audiovisual</h3><p class="cap">'+T.pubTxt+'</p><div class="pv" id="pv"><img src="'+COVERS[0]+'" alt=""><span id="pvT">'+esc(D.WORKS[0].t)+'</span></div><div id="lp">'+D.WORKS.map(spotRow).join('')+'</div></div></div></section>'+
    '<section id="equipo">'+head('Equipo humano','Quién está detrás del estudio')+
      '<div class="team">'+img('assets/turian-boy.jpg')+'<div class="txt"><p class="say">turian boy <em>— Alex Vidal.</em> Compositor, productor, docente y fundador de IRL Estudios. <em>Pop, indie y electrónica con lo orgánico en el centro.</em></p><div class="cols2">'+T.bio+'<div>'+T.bioData+'<div style="margin-top:18px">'+T.links+'</div></div></div></div></div></section>';
  };
  B[4]=function(){ return ''+
    '<section id="estudio-a">'+head('Estudio A','Grabación, producción y clases<br>Villaverde Alto · Madrid',1,bigTop)+
      '<div class="mos">'+img(G[0],0)+'<div class="tx">'+T.estLede.replace('<p>Mezcla','<p hidden>Mezcla')+T.estData+'</div>'+img(G[3],3)+img(G[8],8)+'<button class="eqb" id="eqBtn" aria-expanded="false"><b>Equipo disponible +</b><span>Microfonía, instrumentos, sintes, efectos y monitorización</span></button></div>'+
      '<div class="unfold" id="eqF"><div><div class="eqbox">'+eq()+'</div></div></div>'+
      '<div style="margin-top:var(--g)">'+reel()+'</div></section>'+
    '<section id="trabajos">'+head('Trabajos','Música y sonido para artistas y marcas<br>'+T.hint)+
      '<div class="tabs"><button class="on" data-t="musica">Producción musical<sup>'+D.SONGS.length+'</sup></button><button data-t="pub">Publicidad y audiovisual<sup>'+D.WORKS.length+'</sup></button></div>'+
      '<div class="tabcap" id="tcap"></div><div id="tbody"></div></section>'+
    '<section id="equipo">'+head('Equipo humano','Quién está detrás del estudio')+
      '<div class="pm">'+img('assets/turian-boy.jpg')+'<div class="tx"><h3>turian boy<small>Alex Vidal · Fundador, productor, compositor y docente</small></h3>'+T.bio+'<div>'+T.bioData+'<div style="margin-top:18px">'+T.links+'</div></div></div></div></section>';
  };
  B[5]=function(){ return ''+
    '<section id="estudio-a"><div class="stk"><div class="l"><h2>Estudio A</h2>'+T.estLede+T.estData+'<div class="acts"><button class="btn g" id="eqBtn" aria-expanded="false">Equipo disponible +</button></div>'+bigTop+'</div>'+
      '<div class="r">'+G.slice(0,6).map(function(s,k){return img(s,k);}).join('')+'</div></div>'+
      '<div class="unfold" id="eqF"><div><div class="eqbox">'+eq()+'</div></div></div></section>'+
    '<section id="trabajos">'+head('Trabajos','Música y sonido para artistas y marcas<br>'+T.hint)+
      '<div class="two"><div><div class="band"><img src="'+PROD_IMG+'" alt=""><span class="lab">Producción musical</span><p>'+T.prodTxt+'</p></div><div class="gr songs" id="gs">'+songs()+'</div><div class="foot"><span id="gsM"></span>'+T.tidal+'</div></div>'+
      '<div><div class="band" id="pubTile"><img src="'+COVERS[0]+'" alt=""><span class="lab">Publicidad y audiovisual</span><p>'+T.brands+'</p></div><div class="gr spots" id="gp">'+spots()+'</div><div class="foot"><span id="gpM"></span><span>Pulsa un spot para verlo entero</span></div></div></div></section>'+
    '<section id="equipo">'+head('Equipo humano','Quién está detrás del estudio')+
      '<div class="inv">'+img('assets/turian-boy.jpg')+'<div class="txt"><div><h3>turian boy</h3><p class="role">Alex Vidal · Fundador, productor, compositor y docente</p></div>'+T.bio+T.bioData+T.links+'</div></div></section>';
  };

  // ---------- montaje ----------
  var NAMES=['Desplegables','Scroll lateral','Índice','Mosaico','Columna fija'];
  document.title='Estudio · Propuesta '+N+' ('+NAMES[N-1]+') — IRL Estudios';
  var main=document.querySelector('main');
  main.innerHTML=B[N]()+
    '<div class="join"><p>Producción, composición, diseño sonoro o grabación en el Estudio A. Cuéntanos tu proyecto.</p><a data-mail></a></div>'+
    '<footer class="footer"><div class="row"><span>Calle Lenguas 14 · Villaverde Alto · Madrid</span><span><a href="https://instagram.com/irl_estudios/" target="_blank" rel="noopener">Instagram</a> · <a href="blog.html">Blog</a> · <a data-mail>Mail</a></span><span><a href="https://radiorelativa.eu/resident/a-7" target="_blank" rel="noopener">Podcast A-7</a></span></div><div class="word">IRL Estudios</div></footer>';
  document.getElementById('bigFloat').innerHTML=BIG; var bt=document.getElementById('bigTop'); if(bt) bt.innerHTML=BIG;
  var sw=document.createElement('nav'); sw.className='switch'; sw.innerHTML='<a class="all" href="estudio-propuestas.html">Estudio · '+NAMES[N-1]+'</a><a class="ant" href="estudio-antes.html">Antes</a>'+[1,2,3,4,5].map(function(k){return '<a href="estudio-p'+k+'.html"'+(k===N?' class="on"':'')+'>'+k+'</a>';}).join('');
  document.body.appendChild(sw);

  var eqBtn=document.getElementById('eqBtn'), eqF=document.getElementById('eqF');
  if(eqBtn&&eqF) P.fold(eqBtn,eqF,function(o){ var b=eqBtn.querySelector('b')||eqBtn; b.textContent='Equipo disponible '+(o?'−':'+'); eqBtn.classList.toggle('on',o); });

  if(N===1){
    var works=document.getElementById('works'), wF=document.getElementById('wF'), wP=document.getElementById('wP'), cur=null;
    works.addEventListener('click',function(e){ var t=e.target.closest('.wt'); if(!t) return; var w=t.dataset.w;
      works.querySelectorAll('.wt').forEach(function(x){ x.classList.toggle('on',x===t&&cur!==w); x.querySelector('.go').textContent=(x.dataset.w==='musica'?D.SONGS.length+' canciones ':D.WORKS.length+' trabajos ')+(x===t&&cur!==w?'−':'+'); });
      P.stop();
      if(cur===w){ cur=null; wF.classList.remove('shown'); works.classList.remove('open'); return; }
      cur=w; works.classList.add('open');
      wP.innerHTML= w==='musica'
        ? '<div class="top"><h3>Producción musical</h3><p>'+T.hint+' · '+T.tidal+'</p></div><div class="gr songs">'+songs()+'</div>'
        : '<div class="top"><h3>Publicidad y audiovisual</h3><p>'+T.hint.replace(/escuchar/g,'ver y escuchar')+' · pulsa para verlo entero</p></div><div class="gr spots">'+spots()+'</div>';
      wire(wP); wF.classList.add('shown');
      setTimeout(function(){ wF.scrollIntoView({behavior:'smooth',block:'start'}); },250); });
    cycle(document.getElementById('pubTile'));
  }
  if(N===2){ wire(main); row('rs'); row('rp'); }
  if(N===3){
    var pv=document.getElementById('pv'), pvI=pv.querySelector('img'), pvT=document.getElementById('pvT');
    wire(document.getElementById('ls'));
    wire(document.getElementById('lp'),function(){ return pv; });
    document.getElementById('lp').addEventListener('mouseover',function(e){ var r=e.target.closest('.spotr'); if(!r) return; var w=D.WORKS[+r.dataset.i]; if(w.p) pvI.src=w.p; pvT.textContent=w.t; });
    more(document.getElementById('ls'),12,'Ver las % canciones +'); more(document.getElementById('lp'),12,'Ver los % trabajos +');
  }
  if(N===4){
    var tb=document.getElementById('tbody'), tc=document.getElementById('tcap');
    function tab(t){ P.stop(); document.querySelectorAll('.tabs button').forEach(function(b){ b.classList.toggle('on',b.dataset.t===t); });
      if(t==='musica'){ tc.innerHTML='<span>'+T.prodTxt+'</span>'+T.tidal; tb.innerHTML='<div class="tg songs">'+songs()+'</div>'; }
      else { tc.innerHTML='<span>'+T.pubTxt+'</span><span>'+T.brands+'</span>'; tb.innerHTML='<div class="tg spots">'+spots()+'</div>'; }
      wire(tb); }
    document.querySelector('.tabs').addEventListener('click',function(e){ var b=e.target.closest('button'); if(b) tab(b.dataset.t); });
    tab('musica');
  }
  if(N===5){ wire(main); more(document.getElementById('gs'),9,'Ver las % canciones +'); more(document.getElementById('gp'),6,'Ver los % trabajos +'); cycle(document.getElementById('pubTile')); }

  // ---------- visor de fotos y galería en movimiento ----------
  var lb=document.createElement('div'); lb.className='lb'; lb.setAttribute('data-own-scroll',''); lb.innerHTML='<img alt=""><button class="lp" aria-label="Anterior">←</button><button class="ln" aria-label="Siguiente">→</button><button class="lx" aria-label="Cerrar">×</button><span class="lc"></span>';
  document.body.appendChild(lb);
  var im=lb.querySelector('img'), lc=lb.querySelector('.lc'), k=0;
  function show(i){ k=(i+G.length)%G.length; im.style.opacity=0; var n=new Image(); n.onload=function(){ im.src=G[k]; im.style.opacity=1; }; n.src=G[k]; lc.textContent=P.pad(k+1)+' / '+P.pad(G.length); }
  function openLb(i){ P.stop(); show(i); lb.classList.add('on'); document.documentElement.classList.add('irl-lock'); }
  function closeLb(){ lb.classList.remove('on'); document.documentElement.classList.remove('irl-lock'); }
  lb.addEventListener('click',function(e){ if(e.target.closest('.lp')) show(k-1); else if(e.target.closest('.ln')) show(k+1); else closeLb(); });
  addEventListener('keydown',function(e){ if(!lb.classList.contains('on')) return; if(e.key==='Escape') closeLb(); if(e.key==='ArrowLeft') show(k-1); if(e.key==='ArrowRight') show(k+1); });
  main.addEventListener('click',function(e){ var g=e.target.closest('[data-g]'); if(g&&!g.closest('.reel')) openLb(+g.dataset.g); });

  var box=document.getElementById('reelBox');
  if(box){ var tr=document.getElementById('reel');
    var one=G.map(function(s,i){return '<button data-i="'+i+'" aria-label="Ampliar foto '+(i+1)+'"><img src="'+s+'" alt="" loading="lazy"></button>';}).join('');
    tr.innerHTML=one+one;
    var pos=0,hover=false,held=false,idle=0,SPEED=38,last=performance.now();
    function half(){ return tr.scrollWidth/2; } function wrap(){ var h=half(); if(h<=0) return; if(pos>=h) pos-=h; if(pos<0) pos+=h; }
    (function tick(t){ var dt=Math.min(64,t-last); last=t; if(!hover&&!held&&!lb.classList.contains('on')&&t>idle){ pos+=SPEED*dt/1000; wrap(); box.scrollLeft=pos; } requestAnimationFrame(tick); })(last);
    box.addEventListener('mouseenter',function(){hover=true;}); box.addEventListener('mouseleave',function(){hover=false;});
    box.addEventListener('scroll',function(){ if(Math.abs(box.scrollLeft-pos)>2){ pos=box.scrollLeft; var h=half(); if(pos>=h||pos<=0){ wrap(); box.scrollLeft=pos; } idle=performance.now()+1500; } },{passive:true});
    var down=false,x0=0,p0=0,moved=false;
    box.addEventListener('pointerdown',function(e){ if(e.pointerType!=='mouse') return; down=true; held=true; moved=false; x0=e.clientX; p0=pos; });
    addEventListener('pointermove',function(e){ if(!down) return; var dx=e.clientX-x0; if(Math.abs(dx)>5){ moved=true; box.classList.add('drag'); } if(moved){ pos=p0-dx; wrap(); box.scrollLeft=pos; } });
    addEventListener('pointerup',function(){ if(!down) return; down=false; held=false; box.classList.remove('drag'); idle=performance.now()+1200; });
    tr.addEventListener('click',function(e){ if(moved){ moved=false; return; } var b=e.target.closest('[data-i]'); if(b) openLb(+b.dataset.i); });
  }

  P.float(); P.mail();
})();
