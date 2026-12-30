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
  // Loudness of Jason's Promax Gold winning "What's Adam West Watching?" FOX spot, 0-9 per slice.
  // Every wave and every bar on this page is drawn from it.
  var SPOT='00328787767863223875277777766654987767997876228896978898397788989843478523215986784386694888786795754687876333299866586638734149';
  var env=function(x){var n=SPOT.length,a=Math.floor(x),f=x-a;a=((a%n)+n)%n;return .12+.88*((+SPOT[a])*(1-f)+(+SPOT[(a+1)%n])*f)/9};
  // Loudness of each clip, ten slices a second, for the moving bars in the timeline.
  var LEVEL={
    'fox-adam-west':'0248776775228737787666597769898529879798498998964685331987938696988788756888733398758739531531',
    'honestly-good':'000013211105999899778866875457475757665975766667476638964539868775769638877875643488564767668763677532003310',
    'share-the-magic':'38444333333469496686664466433333333377457433433343374853434344438578554344337997494384756566454444333444433397686886444444988655974443359597537977746538433332267745575321',
    'dunkin':'001577678745596634688847678566898798774576544335642283794186394671364244010287718518633479758567467598575367632649224579968946845666856759866656659476695469568654773545653445687425422413443333200000343211753778737677763864848535888766229985748778775542111000'
  };

  // Clip an element to a waveform. o: 0 = thin line, 1 = fully open.
  function clip(el,o){
    if(o>=1){el.style.clipPath='none';el.style.opacity=1;return}
    if(o<=0){el.style.clipPath='inset(50% 0)';el.style.opacity=0;return}
    var top=[],bot=[],w=100/BARS;
    for(var i=0;i<BARS;i++){
      var late=(1-env(i*3+4))*.5,h=ease(clamp((o-late)/(1-.5)))*50;
      var a=(i*w).toFixed(2),b=((i+(o>.85?1.02:.72))*w).toFixed(2);
      top.push(a+'% 50%',a+'% '+(50-h)+'%',b+'% '+(50-h)+'%',b+'% 50%');
      bot.unshift(b+'% 50%',b+'% '+(50+h)+'%',a+'% '+(50+h)+'%',a+'% 50%');
    }
    el.style.opacity=1;el.style.clipPath='polygon('+top.concat(bot).join(',')+')';
  }
  function canvas(host){
    var c=document.createElement('canvas');c.className='wave';c.setAttribute('aria-hidden','true');host.insertBefore(c,host.firstChild);
    return {draw:function(amp,cy,span,level,quiet){
      var r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),W=Math.round(r.width*d),H=Math.round(r.height*d);
      if(c.width!==W||c.height!==H){c.width=W;c.height=H}
      var g=c.getContext('2d');g.clearRect(0,0,W,H);if(amp<=.004)return;
      g.fillStyle=GOLD;var step=11*d,bw=4*d,n=Math.ceil(W/step);
      for(var i=0;i<n;i++){
        var e=level(i,n);if(!e)continue;
        var h=Math.max(2*d,e*amp*span*H);
        g.globalAlpha=clamp(amp*3)*(quiet?.32+.68*clamp((i/n-quiet)*6):1);g.fillRect(i*step,cy*H-h/2,bw,h);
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
    var intro=function(){requestAnimationFrame(function f(t){
      if(t0===null)t0=t;var s=(t-t0)/1000;
      // The whole spot, end to end: it plays in from the left, then gives way to the portrait.
      hw.draw(s<.7?1:clamp(1-(s-.7)/.95),.5,.5,function(i,n){return Math.pow(env(i/n*SPOT.length),1.9)*ease(clamp((s*2-i/n)*5))},innerWidth>820?.46:.3);
      clip(fig,clamp((s-.5)/1.15));
      if(s<1.7)requestAnimationFrame(f);else{hw.draw(0);clip(fig,1);root.classList.remove('intro')}
    })};
    // Never hold the portrait back for a slow connection.
    if(fig.decode)Promise.race([fig.decode().catch(function(){}),new Promise(function(r){setTimeout(r,1200)})]).then(intro);else intro();
  }

  /* ---------- Reel ---------- */
  var work=$('.work'),stage=$('.wrap',work),grid=$('.grid',work),items=$$('li',grid),N=items.length;
  work.style.setProperty('--n',N);
  var imgs=items.map(function(li){return $('img',li)}),lbls=items.map(function(li){return $('.lbl',li)});
  // Rolling numbers. The real text stays in place for the grid and for screen readers.
  items.forEach(function(li){
    var el=$('.n',li);if(!el)return;li.classList.add('num');
    var txt=el.textContent,from=el.getAttribute('data-from')||'',k=0,mk=function(c,t){var e=document.createElement('i');e.className=c;if(t)e.textContent=t;return e};
    var t=document.createElement('em');t.className='t';t.textContent=txt;
    var roll=document.createElement('em');roll.className='roll';roll.setAttribute('aria-hidden','true');
    txt.split('').forEach(function(ch,x){
      if(!/\d/.test(ch)){roll.appendChild(mk('c',ch));return}
      var d=mk('d'),strip=mk('s'),start=from?+from[x]:(+ch+4+k*3)%10,steps=((+ch-start+10)%10)+10*(from?k:k+1);
      if(from&&k===0&&!steps)steps=10;
      d.appendChild(mk('z',ch));
      for(var g=0;g<=steps;g++){var e=document.createElement('i');e.textContent=(start+g)%10;strip.appendChild(e)}
      strip.style.setProperty('--k',steps);strip.style.setProperty('--d',(1+k*.2)+'s');d.appendChild(strip);roll.appendChild(d);k++;
    });
    el.textContent='';el.appendChild(t);el.appendChild(roll);
  });

  var sw=canvas(stage),bar=document.createElement('div');bar.className='reel-bar';
  var track=document.createElement('div');track.className='track';track.setAttribute('role','group');track.setAttribute('aria-label','Jump to a project');
  var btns=items.map(function(li,i){
    var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',$('.lbl b',li).textContent);b.title=$('.lbl b',li).textContent;
    for(var k=0;k<6;k++){var s=document.createElement('i');s.style.setProperty('--h',env(i*6+k).toFixed(2));b.appendChild(s)}
    b.addEventListener('click',function(){go(i)});track.appendChild(b);return b;
  });
  var mode=document.createElement('button');mode.type='button';mode.className='mode';
  var snd=document.createElement('button');snd.type='button';snd.className='mode snd';
  bar.appendChild(track);bar.appendChild(snd);bar.appendChild(mode);stage.insertBefore(bar,grid);
  var snaps=items.map(function(_,i){var s=document.createElement('span');s.className='snap';s.setAttribute('aria-hidden','true');work.appendChild(s);return s});

  var tall=matchMedia('(min-height:520px)'),want=true,on=false,pos=0,raf=0,cur=-1;
  var stepPx=function(){return (work.offsetHeight-stage.offsetHeight)/(N-1)};
  var topY=function(){return work.getBoundingClientRect().top+scrollY};
  var target=function(){return clamp((scrollY-topY())/stepPx(),0,N-1)};
  function go(i,instant){scrollTo({top:Math.round(topY()+i*stepPx()),behavior:instant?'auto':'smooth'})}

  /* Clips. One shared player, loaded only once a project has settled on screen.
     The still folds back into the wave, the clip opens out of it, plays once, then the still returns. */
  var box=document.createElement('div'),v=document.createElement('video');box.className='clip';box.setAttribute('aria-hidden','true');
  v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='none';v.tabIndex=-1;box.appendChild(v);stage.appendChild(box);
  var saver=navigator.connection&&navigator.connection.saveData;
  var names=items.map(function(li){return li.getAttribute('data-clip')});
  var sound=false,act=null,done=-1,last=0;
  function inView(){var r=work.getBoundingClientRect();return r.top<innerHeight*.3&&r.bottom>innerHeight*.7}
  function place(){
    if(!act)return;var im=imgs[act.i],w=im.offsetWidth,h=im.offsetHeight,x=im.offsetLeft,y=im.offsetTop,full=items[act.i].classList.contains('wide');
    if(!full){var h2=w*9/16;y+=(h-h2)/2;h=h2}
    box.classList.toggle('full',full);box.style.cssText+=';left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';
  }
  function load(i){
    var u='img/reel/'+names[i]+'.mp4';if(v.getAttribute('src')!==u){v.src=u;v.load()}
    box.style.backgroundImage=items[i].classList.contains('wide')?'url(img/reel/'+names[i]+'-blur.jpg)':'none';
  }
  function play(){var p=v.play();if(p)p.catch(function(){if(!v.muted){v.muted=true;sound=false;label();v.play().catch(stop)}else stop()})}
  function start(i,now){
    act={i:i,k:0,on:false,out:false,at:now?0:performance.now()};load(i);place();
    v.muted=!sound;v.volume=1;if(v.readyState)v.currentTime=0;if(now){play();act.going=true}wake();
  }
  function stop(){if(!act)return;v.pause();btns[act.i].style.removeProperty('--b');act=null;box.style.opacity=0}
  v.addEventListener('ended',function(){if(act){act.out=true;wake()}});
  v.addEventListener('error',function(){if(act){done=act.i;stop();wake()}});
  document.addEventListener('visibilitychange',function(){if(!act||!act.going)return;if(document.hidden)v.pause();else if(!act.out)play()});
  function label(){snd.textContent=sound?'Sound off':'Sound on';snd.classList.toggle('lit',sound)}
  snd.addEventListener('click',function(){
    sound=!sound;label();
    if(act&&act.on&&!act.out){v.muted=!sound;if(sound)v.currentTime=0}
    else if(sound&&names[cur]){stop();done=-1;start(cur,true)}
    else v.muted=!sound;
  });
  label();
  var hear=document.createElement('button');hear.type='button';hear.className='hear';hear.textContent='Hear the FOX spot behind the opening sound wave';
  $('.ctas',about).insertAdjacentElement('afterend',hear);
  hear.addEventListener('click',function(){
    sound=true;label();done=-1;stop();
    // Touch the player during the tap so phones allow sound once we arrive.
    load(0);v.muted=true;var p=v.play();if(p)p.then(function(){if(!act)v.pause()}).catch(function(){});
    if(!on){want=true;set()}go(0);
  });
  // Moves clips along. Returns true while another frame is needed.
  function clips(now){
    var dt=Math.min(.05,(now-last)/1000||.016);last=now;
    var settled=Math.abs(pos-cur)<.12&&inView();
    if(act&&(Math.abs(pos-act.i)>.5||!inView()))stop();
    if(done>-1&&Math.abs(pos-done)>.5)done=-1;
    if(!act&&settled&&names[cur]&&done!==cur&&(!saver||sound)&&!document.hidden)start(cur);
    if(!act)return false;
    if(!act.on&&now-act.at>1300&&v.readyState>=3){act.on=true;if(!act.going){act.going=true;v.currentTime=0;play()}}
    if(act.on&&!act.out)act.k=clamp(act.k+dt/.9);
    if(act.out){act.k=clamp(act.k-dt/.9);if(!act.k){done=act.i;stop();return false}}
    if(act.on){var L=LEVEL[names[act.i]],lv=+(L[Math.floor(v.currentTime*10)]||0)/9;btns[act.i].style.setProperty('--b',(.35+lv*1.25).toFixed(2))}
    return true;
  }
  function render(){
    var best=0;
    items.forEach(function(li,i){
      var d=Math.abs(pos-i),o=1-clamp((d-.16)/.34);
      var still=o;
      if(act&&act.i===i){var vo=clamp(act.k*2-1);still=Math.min(o,clamp(1-act.k*2));clip(box,Math.min(o,vo));if(!v.muted)v.volume=o;best=Math.max(best,still,Math.min(o,vo))}
      best=Math.max(best,still);clip(imgs[i],still);
      if(o>.45)li.classList.add('rolled');else if(!o)li.classList.remove('rolled');
      var t=clamp((o-.35)/.65);lbls[i].style.opacity=t;lbls[i].style.transform='translateY('+((i-pos)*60*(1-t)).toFixed(1)+'px)';
    });
    var a=Math.round(pos);
    if(a!==cur){cur=a;items.forEach(function(li,i){li.classList.toggle('on',i===a);btns[i].classList.toggle('past',i<a);if(i===a)btns[i].setAttribute('aria-current','true');else btns[i].removeAttribute('aria-current')})}
    var im=imgs[a];var ph=pos*24+(act?act.k*10:0);sw.draw(1-best,(im.offsetTop+im.offsetHeight/2)/stage.offsetHeight||.45,.42,function(i){return env(i+ph)});snd.classList.toggle('off',!names[a]);
  }
  function tick(now){
    raf=0;if(!on)return;var t=target(),d=t-pos;
    pos=Math.abs(d)<.002?t:pos+d*.2;var more=clips(now);render();
    if(pos!==t||more)raf=requestAnimationFrame(tick);
  }
  var wake=function(){if(on&&!raf)raf=requestAnimationFrame(tick)};
  function set(){
    var next=want&&tall.matches,was=on;on=next;root.classList.toggle('reel',on);
    mode.textContent=on?'View all':'Play the reel';mode.hidden=!tall.matches;snd.hidden=!on;stop();done=-1;
    items.forEach(function(li){var w=li.getAttribute('data-wide'),s=$('source',li);if(!w||!s)return;if(!s._o)s._o=s.getAttribute('srcset');s.setAttribute('srcset',on?w:s._o)});
    if(on){snaps.forEach(function(s,i){s.style.top='calc('+i+'*72svh)'});pos=target();cur=-1;render();wake()}
    else if(was!==on||!was){imgs.concat(lbls).forEach(function(e){e.style.clipPath=e.style.opacity=e.style.transform=''});items.forEach(function(li){li.classList.remove('on','rolled')});sw.draw(0)}
  }
  mode.addEventListener('click',function(){want=!want;set();scrollTo({top:topY(),behavior:'auto'})});
  addEventListener('scroll',wake,{passive:true});
  addEventListener('resize',function(){if(on){place();cur=-1;wake();render()}});
  tall.addEventListener('change',set);
  // Keyboard: tabbing to a project brings it on screen; arrows step through.
  grid.addEventListener('focusin',function(e){if(!on)return;var i=items.indexOf(e.target.closest('li'));if(i>-1&&i!==cur)go(i,true)});
  // Up and down also step, because snapping would otherwise cancel the browser's small scroll. They leave the reel at either end.
  addEventListener('keydown',function(e){
    var side={ArrowRight:1,ArrowLeft:-1}[e.key],vert={ArrowDown:1,ArrowUp:-1}[e.key],d=side||vert;
    if(!on||!d||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    var r=work.getBoundingClientRect(),h=innerHeight;
    if(side?(r.top>h*.5||r.bottom<h*.5):(r.top>2||r.bottom<h-2))return;
    e.preventDefault();
    var i=Math.round(target())+d;
    if(vert&&i<0)scrollTo({top:Math.max(0,topY()-h),behavior:'smooth'});
    else if(vert&&i>N-1)scrollTo({top:topY()+work.offsetHeight,behavior:'smooth'});
    else go(clamp(i,0,N-1));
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
