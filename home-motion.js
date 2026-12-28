/* Voice becomes picture: a gold sound wave opens into each piece of work.
   Progressive enhancement: without JS, or with reduced motion, the plain grid is shown. */
(function(){
  var root=document.documentElement;
  if(!root.classList.contains('motion'))return;
  try{
  var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var GOLD='#E7C97A',BARS=34;
  var clamp=function(v,a,b){return Math.min(b===undefined?1:b,Math.max(a||0,v))};
  var ease=function(t){return 1-Math.pow(1-t,3)};
  // Speech-like envelope, 0..1. Deterministic, so it looks the same each time.
  var env=function(i){return .22+.78*Math.abs(Math.sin(i*.55)*Math.sin(i*.21+1.3)*.7+Math.sin(i*1.37)*.3)};

  // Clip an element to a waveform. o: 0 = thin line, 1 = fully open.
  function clip(el,o){
    if(o>=1){el.style.clipPath='none';el.style.opacity=1;return}
    if(o<=0){el.style.clipPath='inset(50% 0)';el.style.opacity=0;return}
    var top=[],bot=[],w=100/BARS;
    for(var i=0;i<BARS;i++){
      var late=(1-env(i))*.5,h=ease(clamp((o-late)/(1-.5)))*50;
      var a=(i*w).toFixed(2),b=((i+(o>.85?1.02:.72))*w).toFixed(2);
      top.push(a+'% 50%',a+'% '+(50-h)+'%',b+'% '+(50-h)+'%',b+'% 50%');
      bot.unshift(b+'% 50%',b+'% '+(50+h)+'%',a+'% '+(50+h)+'%',a+'% 50%');
    }
    el.style.opacity=1;el.style.clipPath='polygon('+top.concat(bot).join(',')+')';
  }
  function canvas(host){
    var c=document.createElement('canvas');c.className='wave';c.setAttribute('aria-hidden','true');host.insertBefore(c,host.firstChild);
    return {draw:function(amp,phase,cy,span){
      var r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),W=Math.round(r.width*d),H=Math.round(r.height*d);
      if(c.width!==W||c.height!==H){c.width=W;c.height=H}
      var g=c.getContext('2d');g.clearRect(0,0,W,H);if(amp<=.004)return;
      g.fillStyle=GOLD;var step=11*d,bw=4*d,n=Math.ceil(W/step);
      for(var i=0;i<n;i++){
        var e=env(i+phase)*(.55+.45*Math.sin(i*.8+phase*2.1));
        var h=Math.max(2*d,Math.abs(e)*amp*span*H);
        g.globalAlpha=clamp(amp*3);g.fillRect(i*step,cy*H-h/2,bw,h);
      }
    }};
  }

  /* ---------- Opening ---------- */
  var about=$('.about'),h1=$('h1',about),fig=$('figure img',about);
  var n=0;
  (function split(node){
    [].slice.call(node.childNodes).forEach(function(c){
      if(c.nodeType===3){
        var f=document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function(t){
          if(!t.trim()){if(t)f.appendChild(document.createTextNode(' '));return}
          var w=document.createElement('span'),i=document.createElement('i');w.className='w';w.style.setProperty('--i',n++);i.textContent=t;w.appendChild(i);f.appendChild(w);
        });node.replaceChild(f,c);
      }else if(c.nodeType===1&&!c.classList.contains('kicker'))split(c);
    });
  })(h1);
  var deep=scrollY>innerHeight*.5||location.hash;
  if(deep){root.classList.remove('intro');clip(fig,1)}
  else{
    var hw=canvas(about),t0=null;clip(fig,0);
    var play=function(){requestAnimationFrame(function f(t){
      if(t0===null)t0=t;var s=(t-t0)/1000;
      var amp=s<.5?clamp(s/.35):clamp(1-(s-.5)/1.1);
      hw.draw(amp,s*5,.5,.5);
      clip(fig,clamp((s-.45)/1.15));
      if(s<1.7)requestAnimationFrame(f);else{hw.draw(0,0,.5,.5);clip(fig,1);root.classList.remove('intro')}
    })};
    // Never hold the portrait back for a slow connection.
    if(fig.decode)Promise.race([fig.decode().catch(function(){}),new Promise(function(r){setTimeout(r,1200)})]).then(play);else play();
  }

  /* ---------- Reel ---------- */
  var work=$('.work'),stage=$('.wrap',work),grid=$('.grid',work),items=$$('li',grid),N=items.length;
  work.style.setProperty('--n',N);
  var imgs=items.map(function(li){return $('img',li)}),lbls=items.map(function(li){return $('.lbl',li)});
  var sw=canvas(stage),bar=document.createElement('div');bar.className='reel-bar';
  var track=document.createElement('div');track.className='track';track.setAttribute('role','group');track.setAttribute('aria-label','Jump to a project');
  var btns=items.map(function(li,i){
    var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',$('.lbl b',li).textContent);b.title=$('.lbl b',li).textContent;
    for(var k=0;k<6;k++){var s=document.createElement('i');s.style.setProperty('--h',env(i*6+k).toFixed(2));b.appendChild(s)}
    b.addEventListener('click',function(){go(i)});track.appendChild(b);return b;
  });
  var mode=document.createElement('button');mode.type='button';mode.className='mode';
  bar.appendChild(track);bar.appendChild(mode);stage.insertBefore(bar,grid);
  var snaps=items.map(function(_,i){var s=document.createElement('span');s.className='snap';s.setAttribute('aria-hidden','true');work.appendChild(s);return s});

  var tall=matchMedia('(min-height:520px)'),want=true,on=false,pos=0,raf=0,cur=-1;
  var stepPx=function(){return (work.offsetHeight-stage.offsetHeight)/(N-1)};
  var topY=function(){return work.getBoundingClientRect().top+scrollY};
  var target=function(){return clamp((scrollY-topY())/stepPx(),0,N-1)};
  function go(i,instant){scrollTo({top:Math.round(topY()+i*stepPx()),behavior:instant?'auto':'smooth'})}
  function render(){
    var best=0;
    items.forEach(function(li,i){
      var d=Math.abs(pos-i),o=1-clamp((d-.16)/.34);
      best=Math.max(best,o);clip(imgs[i],o);
      var t=clamp((o-.35)/.65);lbls[i].style.opacity=t;lbls[i].style.transform='translateY('+((i-pos)*60*(1-t)).toFixed(1)+'px)';
    });
    var a=Math.round(pos);
    if(a!==cur){cur=a;items.forEach(function(li,i){li.classList.toggle('on',i===a);btns[i].classList.toggle('past',i<a);if(i===a)btns[i].setAttribute('aria-current','true');else btns[i].removeAttribute('aria-current')})}
    var im=imgs[a];sw.draw(1-best,pos*9,(im.offsetTop+im.offsetHeight/2)/stage.offsetHeight||.45,.42);
  }
  function tick(){
    raf=0;if(!on)return;var t=target(),d=t-pos;
    pos=Math.abs(d)<.002?t:pos+d*.2;render();
    if(pos!==t)raf=requestAnimationFrame(tick);
  }
  var wake=function(){if(on&&!raf)raf=requestAnimationFrame(tick)};
  function set(){
    var next=want&&tall.matches,was=on;on=next;root.classList.toggle('reel',on);
    mode.textContent=on?'View all':'Play the reel';mode.hidden=!tall.matches;
    if(on){snaps.forEach(function(s,i){s.style.top='calc('+i+'*72svh)'});pos=target();cur=-1;render();wake()}
    else if(was!==on||!was){imgs.concat(lbls).forEach(function(e){e.style.clipPath=e.style.opacity=e.style.transform=''});items.forEach(function(li){li.classList.remove('on')});sw.draw(0,0,.5,.5)}
  }
  mode.addEventListener('click',function(){want=!want;set();scrollTo({top:topY(),behavior:'auto'})});
  addEventListener('scroll',wake,{passive:true});
  addEventListener('resize',function(){if(on){cur=-1;wake();render()}});
  tall.addEventListener('change',set);
  // Keyboard: tabbing to a project brings it on screen; arrows step through.
  grid.addEventListener('focusin',function(e){if(!on)return;var i=items.indexOf(e.target.closest('li'));if(i>-1&&i!==cur)go(i,true)});
  addEventListener('keydown',function(e){
    if(!on||e.altKey||e.ctrlKey||e.metaKey||(e.key!=='ArrowRight'&&e.key!=='ArrowLeft'))return;
    var r=work.getBoundingClientRect();if(r.top>innerHeight*.5||r.bottom<innerHeight*.5)return;
    e.preventDefault();go(clamp(Math.round(target())+(e.key==='ArrowRight'?1:-1),0,N-1));
  });
  // Bring lazy images in before they are needed.
  if('IntersectionObserver' in window)new IntersectionObserver(function(es,o){if(es[0].isIntersecting){imgs.forEach(function(i){i.loading='eager'});o.disconnect()}},{rootMargin:'100% 0px'}).observe(work);
  set();
  if(location.hash==='#work')scrollTo(0,topY());
  }catch(err){
    root.classList.remove('motion','intro','reel');
    [].forEach.call(document.querySelectorAll('.about img,.grid img,.grid .lbl'),function(e){e.style.clipPath=e.style.opacity=e.style.transform=''});
    if(window.console)console.error(err);
  }
})();
