/* language pick is remembered once the visitor chooses it */
[].forEach.call(document.querySelectorAll('[data-lang]'),function(a){a.addEventListener('click',function(){try{localStorage.setItem('ax-lang',a.getAttribute('data-lang'))}catch(e){}})});
/* Onyx light / dark switch, remembered on this device (own block so nothing else can stop it) */
(function(){
var root=document.documentElement,thm=document.querySelector('.thm'),tc=document.querySelector('meta[name=theme-color]');
if(!thm)return;
function paint(){var dk=root.getAttribute('data-theme')==='dark';thm.setAttribute('aria-pressed',dk?'true':'false');if(tc)tc.setAttribute('content',dk?'#0a0b0d':'#e9e6e1')}
paint();
var mq=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)');
function saved(){try{return localStorage.getItem('ax-theme')}catch(e){return null}}
if(mq&&mq.addEventListener)mq.addEventListener('change',function(e){if(saved())return;root.classList.add('theming');if(e.matches)root.setAttribute('data-theme','dark');else root.removeAttribute('data-theme');paint();setTimeout(function(){root.classList.remove('theming')},500)});
thm.addEventListener('click',function(){
  root.classList.add('theming');
  if(root.getAttribute('data-theme')==='dark')root.removeAttribute('data-theme');else root.setAttribute('data-theme','dark');
  try{localStorage.setItem('ax-theme',root.getAttribute('data-theme')||'light')}catch(e){}
  paint();setTimeout(function(){root.classList.remove('theming')},500);
});
})();
/* install buttons follow the newest release on GitHub; the written links stay if the list cannot be read */
(function(){
var R=[['arvix-releases',/^Arvix-Setup-[\d.]+\.exe$/i,'arvix-win'],['arvix-releases',/^Arvix-[\d.]+-universal\.apk$/i,'arvix-apk'],['workdrop-releases',/^WorkDrop-Setup-[\d.]+\.exe$/i,'wd-win'],['workdrop-releases',/^WorkDrop-[\d.]+-universal\.apk$/i,'wd-apk']];
if(!window.fetch||!document.querySelector('[data-dl]'))return;
var lists={};
R.forEach(function(r){
  if(!document.querySelector('[data-dl="'+r[2]+'"]'))return;
  lists[r[0]]=lists[r[0]]||fetch('https://api.github.com/repos/2Sultan9/'+r[0]+'/releases?per_page=10').then(function(x){return x.ok?x.json():[]}).catch(function(){return []});
  lists[r[0]].then(function(list){
    for(var i=0;i<list.length;i++){var rel=list[i];if(rel.draft)continue;
      var as=rel.assets||[];for(var k=0;k<as.length;k++){if(r[1].test(as[k].name)){
        [].forEach.call(document.querySelectorAll('[data-dl="'+r[2]+'"]'),function(el){el.href=as[k].browser_download_url});
        var vm=as[k].name.match(/(\d+\.\d+\.\d+)/),mb=(as[k].size/1048576).toFixed(1);
        [].forEach.call(document.querySelectorAll('[data-meta="'+r[2]+'"] .s,[data-meta-s="'+r[2]+'"]'),function(el){el.textContent=mb});
        if(vm)[].forEach.call(document.querySelectorAll('[data-meta="'+r[2]+'"] .v,[data-meta-v="'+r[2]+'"]'),function(el){el.textContent=vm[1]});
        return}}}
  });
});
})();
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
var nav=$('.nav'),heroBg=$('.hero-bg'),ctaBg=$('.cta-bg');

/* reveal */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});
$$('[data-r],.bento figure').forEach(function(n){io.observe(n)});

/* leds light one after another */
$$('.leds li').forEach(function(li,i){
  new IntersectionObserver(function(es,o){if(es[0].isIntersecting){setTimeout(function(){li.classList.add('on')},reduce?0:(i%2)*160);o.disconnect()}},{threshold:.6}).observe(li);
});

/* nav and parallax on scroll */
function frame(){
  var y=scrollY;
  nav.classList.toggle('solid',y>40);
  if(heroBg&&!reduce&&y<innerHeight*1.2)heroBg.style.transform='translate3d(0,'+(y*.22)+'px,0)';
  if(ctaBg&&!reduce){var r=ctaBg.parentNode.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)ctaBg.style.transform='translate3d(0,'+((r.top)*-.12)+'px,0)'}
}
var tick=false;
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){tick=false;frame()})}},{passive:true});
addEventListener('resize',frame);frame();

/* plant log ticker */
var logEl=$('.log ul');
if(logEl){
  var items=JSON.parse(logEl.getAttribute('data-log')),k=0;
  var push=function(){
    var it=items[k++%items.length],li=document.createElement('li');
    li.innerHTML='<span></span><b></b>';li.firstChild.textContent=it[0];li.lastChild.textContent=it[1];
    logEl.insertBefore(li,logEl.firstChild);
    while(logEl.children.length>4)logEl.removeChild(logEl.lastChild);
  };
  for(var i=0;i<3;i++)push();
  if(!reduce)setInterval(push,2600);
}

/* batch calculator */
var rig=$('.rig');
if(rig){
  var rng=$('#qty'),out=$('#qtyo'),f=function(n,d){return n.toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d||0})};
  var mats=[{n:'conc',per:.18,price:2.4,stock:800},{n:'sug',per:.05,price:.9,stock:400},{n:'bot',per:1,price:.12,stock:4400},{n:'cap',per:1,price:.03,stock:8000},{n:'lab',per:1,price:.02,stock:7000}];
  var tw=function(el,to,d){var from=+(el.getAttribute('data-v')||to),t0=performance.now();el.setAttribute('data-v',to);if(reduce||from===to){el.textContent='$'+f(to,d);return}
    var k0=el._k=(el._k||0)+1;(function st(t){if(el._k!==k0)return;var p=Math.min(1,(t-t0)/420),e=1-Math.pow(1-p,3);el.textContent='$'+f(from+(to-from)*e,d);if(p<1)requestAnimationFrame(st)})(t0)};
  var over=.04,go=$('.go'),stamp=$('.stamp'),unit=rig.getAttribute('data-unit');
  var calc=function(){
    var q=+rng.value,mat=0,short=false;
    rng.style.setProperty('--p',((q-rng.min)/(rng.max-rng.min)*100)+'%');
    out.textContent=f(q)+' '+unit;
    mats.forEach(function(m){
      var need=m.per*q,row=$('.mat[data-m="'+m.n+'"]',rig),low=need>m.stock;
      mat+=need*m.price;if(low)short=true;
      row.classList.toggle('low',low);
      $('i',row).style.width=Math.min(100,need/m.stock*100)+'%';
      $('em',row).textContent=f(need,need<10?1:0)+' / '+f(m.stock);
    });
    var ov=over*q,tot=mat+ov;
    tw($('#r-cost'),tot,0);tw($('#r-unit'),tot/q,3);
    tw($('#j-fg'),tot,2);tw($('#j-rm'),mat,2);tw($('#j-ov'),ov,2);
    go.disabled=short;
    stamp.className='stamp'+(short?' warn':'');
    stamp.textContent=short?rig.getAttribute('data-short'):'';
  };
  rng.addEventListener('input',calc);
  go.addEventListener('click',function(){if(!go.disabled)stamp.textContent=rig.getAttribute('data-ok')+' '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})});
  calc();
}

/* drag to scroll */
var tr=$('.track');
if(tr){
  var down=false,sx=0,sl=0,moved=0;
  tr.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;moved=0;sx=e.clientX;sl=tr.scrollLeft;tr.classList.add('drag')});
  addEventListener('pointermove',function(e){if(!down)return;moved=e.clientX-sx;tr.scrollLeft=sl-moved});
  addEventListener('pointerup',function(){if(!down)return;down=false;tr.classList.remove('drag')});
}
})();
(function(){
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* counters */
var cs=[].slice.call(document.querySelectorAll('[data-count]'));
var co=new IntersectionObserver(function(es){es.forEach(function(e){
  if(!e.isIntersecting)return;co.unobserve(e.target);
  var el=e.target,to=+el.getAttribute('data-count');
  if(reduce){el.textContent=to;return}
  var t0=performance.now(),d=1400;
  (function step(t){var p=Math.min(1,(t-t0)/d),v=1-Math.pow(1-p,4);el.textContent=Math.round(to*v);if(p<1)requestAnimationFrame(step)})(t0);
})},{threshold:.6});
cs.forEach(function(el){if(!reduce)el.textContent='0';co.observe(el)});
/* wordmark: letters light up near the pointer */
var w=document.querySelector('.word');
if(w){
  var ls=[].slice.call(w.children);
  var hit=function(x,y){ls.forEach(function(l){
    var r=l.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,d=Math.hypot(x-cx,y-cy),n=Math.max(0,1-d/(r.width*1.6));
    l.classList.toggle('hot',n>.25);
    l.style.transform=n?'translateY('+(-n*r.height*.12)+'px) scale('+(1+n*.1)+')':'';
  })};
  var out=function(){ls.forEach(function(l){l.classList.remove('hot');l.style.transform=''})};
  w.addEventListener('pointermove',function(e){hit(e.clientX,e.clientY)});
  w.addEventListener('pointerleave',out);
  w.addEventListener('pointerdown',function(e){hit(e.clientX,e.clientY)});
  if(!reduce)new IntersectionObserver(function(es,o){if(es[0].isIntersecting){ls.forEach(function(l,i){setTimeout(function(){l.classList.add('hot');setTimeout(function(){l.classList.remove('hot')},500)},i*160)});o.disconnect()}},{threshold:.6}).observe(w);
}
})();
/* pricing: one plan card you steer; the price rolls, the skyline grows with the plan */
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,rtl=document.documentElement.dir==='rtl';
var tog=$('.tog'),card=$('.pk'),rail=$('.pick-rail');if(!card||!rail)return;
var plans=JSON.parse(card.getAttribute('data-plans')),sel=+card.getAttribute('data-sel')||0;
var mode=(tog&&$('button.on',tog))?$('button.on',tog).getAttribute('data-b'):'y',seen=false;
var amt=$('.amt',card),bill=$('.bill',card),nm=$('.pk-n',card),who=$('.pk-w',card),ul=$('.pk-f',card),thumb=$('.pick-thumb',rail),btns=$$('button',rail);
var CHK=ul.querySelector('svg')?ul.querySelector('svg').outerHTML:'';
var promo=rtl?['خصم 50% على الاشتراك الأول','لأول 25 مشتركا: خصم إضافي 25%']:['50% off your first subscription','First 25 subscribers: extra 25% off'];
function roll(el,str,instant){str=String(str);var cells=$$('.od',el);
  if(el.getAttribute('data-shape')!==str.replace(/\d/g,'0')){el.innerHTML='';el.setAttribute('data-shape',str.replace(/\d/g,'0'));
    for(var i=0;i<str.length;i++){var c=document.createElement('span');if(/\d/.test(str[i])){c.className='od';var col=document.createElement('span');col.className='od-col';for(var d=0;d<10;d++){var n=document.createElement('span');n.textContent=d;col.appendChild(n)}c.appendChild(col)}else{c.className='od-s';c.textContent=str[i]}el.appendChild(c)}
    cells=$$('.od',el);if(!instant&&!reduce){$$('.od-col',el).forEach(function(c){c.style.transitionDuration='0ms';c.style.transform='translateY(0)'});requestAnimationFrame(function(){requestAnimationFrame(function(){roll(el,str,false)})});return}instant=true}
  var k=0;$$('.od-col',el).reverse().forEach(function(col,idx){var digits=str.replace(/\D/g,'');var dg=+digits[digits.length-1-idx];col.style.transitionDuration=(instant||reduce)?'0ms':'';col.style.transitionDelay=(instant||reduce)?'0ms':(idx*70)+'ms';col.style.transform='translateY(-'+dg+'em)'})}
function billTxt(){var p=plans[sel],sv=tog.getAttribute('data-sv'),by=tog.getAttribute('data-by'),bm=tog.getAttribute('data-bm');
  bill.innerHTML=mode==='y'?by+' <b>$<bdi>'+p.yt+'</bdi></b> <s>$<bdi>'+p.l+'</bdi></s><i>'+sv+' '+p.s+'%</i>':bm+' <b>$<bdi>'+p.m+'</bdi></b>';
  var pr=$('.pk-promo',card);if(pr)pr.remove();
  if(sel===0){pr=document.createElement('div');pr.className='pk-promo';pr.innerHTML='<i>'+promo[0]+'</i><i>'+promo[1]+'</i>';bill.parentNode.insertBefore(pr,bill.nextSibling)}}
function thumbTo(){var b=btns[sel];thumb.style.width=b.offsetWidth+'px';thumb.style.left=b.offsetLeft+'px';btns.forEach(function(x,i){x.classList.toggle('on',i===sel);x.setAttribute('aria-selected',i===sel?'true':'false')});
  if(rail.scrollWidth>rail.clientWidth)b.scrollIntoView({block:'nearest',inline:'center',behavior:reduce?'auto':'smooth'})}
function render(first){var p=plans[sel];
  card.classList.toggle('is-inf',sel===plans.length-1);card.setAttribute('data-sel',sel);
  $$('.sky .lvl',card).forEach(function(g,i){g.classList.toggle('on',i<=sel);g.style.transitionDelay=(i*90)+'ms'});
  nm.textContent=p.n;who.textContent=p.w;
  amt.setAttribute('data-m',p.m);amt.setAttribute('data-y',p.y);
  if(seen)roll(amt,mode==='y'?p.y:p.m);
  billTxt();
  ul.innerHTML=p.f.map(function(x,i){return '<li style="--i:'+i+'">'+CHK+'<span></span></li>'}).join('');
  $$('li span',ul).forEach(function(sp,i){sp.textContent=p.f[i]});
  if(!first){card.classList.remove('swap');void card.offsetWidth;card.classList.add('swap')}
  thumbTo();
}
function go(i){i=Math.max(0,Math.min(plans.length-1,i));if(i===sel)return;sel=i;render()}
btns.forEach(function(b,i){b.addEventListener('click',function(){go(i)})});
rail.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){go(sel+(rtl?1:-1));e.preventDefault()}if(e.key==='ArrowRight'){go(sel+(rtl?-1:1));e.preventDefault()}});
/* swipe the card to move between plans */
var sx=null,sy=0;
card.addEventListener('pointerdown',function(e){if(e.target.closest('a,button'))return;sx=e.clientX;sy=e.clientY});
card.addEventListener('pointerup',function(e){if(sx===null)return;var dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){var dir=dx<0?1:-1;go(sel+(rtl?-dir:dir))}});
card.addEventListener('pointercancel',function(){sx=null});
if(tog)tog.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var m=b.getAttribute('data-b');if(m===mode)return;mode=m;
  $$('button',tog).forEach(function(x){var on=x.getAttribute('data-b')===m;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false')});
  var p=plans[sel];roll(amt,m==='y'?p.y:p.m);billTxt()});
roll(amt,(mode==='y'?plans[sel].y:plans[sel].m).replace(/\d/g,'0'),true);
render(true);
addEventListener('resize',thumbTo);
new IntersectionObserver(function(es,o){if(!es[0].isIntersecting)return;o.disconnect();seen=true;card.classList.add('live');var p=plans[sel];setTimeout(function(){roll(amt,mode==='y'?p.y:p.m)},reduce?0:300)},{threshold:.3}).observe(card);
})();
/* hero: the app's screens sit behind the headline and slowly take turns in the same place */
(function(){
var hc=document.querySelector('.hc');if(!hc)return;
var sl=[].slice.call(hc.querySelectorAll('.hc-s')),n=sl.length,cur=0;
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function show(i){cur=(i+n)%n;sl.forEach(function(s,k){s.classList.toggle('on',k===cur);s.setAttribute('aria-hidden',k===cur?'false':'true')})}
show(1);
var vis=true;new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(hc);
if(!reduce&&n>1)setInterval(function(){if(vis&&!document.hidden)show(cur+1)},5200);
})();
/* the screens lie like a pile of scattered sheets: drag the top one and it flies to the other side */
(function(){
var deck=document.querySelector('.deck');if(!deck)return;
var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var cards=$$('.dk',deck),tabs=$$('.deck-tabs button',deck),stage=deck.querySelector('.deck-stage'),cap=deck.querySelector('.deck-cap'),num=deck.querySelector('.dk-n');
var caps=JSON.parse(deck.getAttribute('data-caps')),n=cards.length,cur=0,busy=false,touched=false,rtl=document.documentElement.dir==='rtl';
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* each sheet keeps its own resting angle and offset, like real paper */
var seed=function(i,m){var x=Math.sin((i+1)*12.9898+m*78.233)*43758.5453;return x-Math.floor(x)};
var rest=cards.map(function(c,i){return {r:(seed(i,1)-.5)*9,x:(seed(i,2)-.5)*.05,y:(seed(i,3)-.5)*.05}});
function W(){return stage.clientWidth}
function pile(c,i,k){var w=W(),p=rest[i],d=Math.min(k,8);
  c.style.transform='translate('+(p.x*w*(1+d*.25)).toFixed(1)+'px,'+(p.y*w*.6*(1+d*.25)-d*3).toFixed(1)+'px) rotate('+p.r.toFixed(2)+'deg) scale('+(1-d*.012).toFixed(3)+')';
  c.style.filter='brightness('+(1-d*.035).toFixed(3)+')';c.style.zIndex=n-k;c.setAttribute('data-k',k===0?'0':'b')}
function top(c,dx,dy){var r=(dx||0)*.045;c.style.transform='translate('+(dx||0)+'px,'+(dy||0)+'px) rotate('+r.toFixed(2)+'deg)';c.style.filter='none';c.style.zIndex=n+1;c.setAttribute('data-k','0')}
function lay(){cards.forEach(function(c,i){var k=(i-cur+n)%n;if(k===0)top(c);else pile(c,i,k)});
  tabs.forEach(function(t,i){t.classList.toggle('on',i===cur);t.setAttribute('aria-selected',i===cur?'true':'false')});
  if(tabs[cur]&&tabs[cur].parentNode.scrollWidth>tabs[cur].parentNode.clientWidth)tabs[cur].parentNode.scrollTo({left:tabs[cur].offsetLeft-tabs[cur].parentNode.clientWidth/2+tabs[cur].offsetWidth/2,behavior:'smooth'});
  cap.classList.remove('in');void cap.offsetWidth;cap.querySelector('b').textContent=caps[cur][0];cap.querySelector('span').textContent=caps[cur][1];cap.classList.add('in');
  num.textContent=(cur+1)+' / '+n}
/* fly the top sheet away, then it slides back in under the pile */
function fling(dir,to){if(busy)return;busy=true;var c=cards[cur],w=W();c.classList.add('fly');c.style.zIndex=n+2;
  c.style.transform='translate('+(dir*w*1.15)+'px,'+(-w*.04)+'px) rotate('+(dir*22)+'deg)';
  setTimeout(function(){c.classList.remove('fly');cur=to===undefined?(cur+1)%n:to;lay();setTimeout(function(){busy=false},reduce?0:120)},reduce?0:340)}
/* bring the bottom sheet back on top from the side */
function back(dir){if(busy)return;busy=true;var to=(cur-1+n)%n,c=cards[to],w=W();c.classList.add('hold');c.style.zIndex=n+2;
  c.style.transform='translate('+(dir*w*1.15)+'px,'+(-w*.04)+'px) rotate('+(dir*22)+'deg)';void c.offsetWidth;c.classList.remove('hold');
  cur=to;lay();setTimeout(function(){busy=false},reduce?0:380)}
var out=rtl?1:-1;
tabs.forEach(function(t,i){t.addEventListener('click',function(){touched=true;if(i!==cur)fling(out,i)})});
deck.querySelector('.dk-next').addEventListener('click',function(){touched=true;fling(out)});
deck.querySelector('.dk-prev').addEventListener('click',function(){touched=true;back(-out)});
/* drag: the sheet follows the hand, a short flick is enough */
var sx=null,sy=0,dx=0,dy=0,t0=0;
stage.addEventListener('dragstart',function(e){e.preventDefault()});
stage.addEventListener('pointerdown',function(e){if(e.button>0)return;if(e.pointerType==='mouse')e.preventDefault();if(busy)return;sx=e.clientX;sy=e.clientY;dx=dy=0;t0=performance.now();touched=true;cards[cur].classList.add('hold');stage.classList.add('grab');stage.setPointerCapture&&stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',function(e){if(sx===null)return;dx=e.clientX-sx;dy=(e.clientY-sy)*.35;top(cards[cur],dx,dy)});
function end(){if(sx===null)return;var c=cards[cur],v=Math.abs(dx)/Math.max(1,performance.now()-t0);c.classList.remove('hold');stage.classList.remove('grab');sx=null;
  if(Math.abs(dx)>40||(v>.5&&Math.abs(dx)>12))fling(dx>0?1:-1);else top(c)}
stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
stage.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){touched=true;var d=e.key==='ArrowLeft'?-1:1;if(d===out)fling(out);else back(d);e.preventDefault()}});
window.addEventListener('resize',lay);
lay();
var vis=false;new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(deck);
if(!reduce)setInterval(function(){if(!touched&&vis&&!document.hidden)fling(out)},5200);
})();

/* visit counter: one anonymous row per device per page per day (supabase/24-site-analytics.sql) */
(function(){
var h=location.hostname;
if(h==='localhost'||h==='127.0.0.1'||h==='[::1]'||location.protocol==='file:')return;
var id='';
try{id=localStorage.getItem('arvix_vid')||''}catch(e){}
if(id.length<8){
  id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Math.random()).slice(2)+String(Date.now());
  try{localStorage.setItem('arvix_vid',id)}catch(e){}
}
var ref='';
try{if(document.referrer)ref=new URL(document.referrer).hostname.replace(/^www\./,'');if(ref===h)ref=''}catch(e){}
var K='sb_publishable_RxYXx9v8OxSCBIA01H02ew_of8aCPm7';
try{
  fetch('https://ksqscfvmptfxxjnstxeh.supabase.co/rest/v1/rpc/track_site_visit',{
    method:'POST',keepalive:true,
    headers:{'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K},
    body:JSON.stringify({p_visitor:id,p_path:location.pathname||'/',p_lang:(document.documentElement.lang||'').slice(0,12)||null,p_referrer:ref||null})
  }).catch(function(){});
}catch(e){}

})();
/* the site answers every move: scroll, pointer, touch (no scroll locking anywhere) */
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
var rtl=document.documentElement.dir==='rtl';
/* headings rise word by word when they come into view */
$$('h2.h2,.cta h2,.soc-h h2').forEach(function(h){
  if(!h.textContent.trim())return;
  var parts=[];[].forEach.call(h.childNodes,function(nd){var c=nd.nodeType===1?nd.className:'';(nd.textContent||'').trim().split(/\s+/).forEach(function(w){if(w)parts.push([w,c])})});
  h.textContent='';
  parts.forEach(function(pw,k){var o=document.createElement('span'),i=document.createElement('span');o.className='w';i.textContent=pw[0];if(pw[1])i.className=pw[1];i.style.setProperty('--k',k);o.appendChild(i);h.appendChild(o);if(k<parts.length-1)h.appendChild(document.createTextNode(' '))});
  h.classList.add('split');
  if(!h.hasAttribute('data-r'))new IntersectionObserver(function(es,o){if(es[0].isIntersecting){h.classList.add('in');o.disconnect()}},{threshold:.3}).observe(h);
});
if(reduce)return;
/* top bar: a reading line, hides while you scroll down and comes back when you scroll up */
var nav=$('.nav'),line=document.createElement('i');line.className='sprog';if(nav)nav.appendChild(line);
var lastY=scrollY,ticking=false;
function onScroll(){
  var y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
  line.style.transform='scaleX('+(max>0?y/max:0)+')';
  if(nav){if(y>lastY+6&&y>420)nav.classList.add('hide');else if(y<lastY-6)nav.classList.remove('hide');}
  lastY=y;
  /* pictures drift inside their frames */
  $$('.bento figure').forEach(function(f){var r=f.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;var p=(r.top+r.height/2-innerHeight/2)/innerHeight;var im=f.querySelector('img');if(im&&f.classList.contains('in'))im.style.transform='translateY('+(p*-18).toFixed(1)+'px) scale(1.06)'});
  ticking=false;
}
addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
/* screens gallery: the one in the middle comes forward as you swipe */
var tr=$('.track');
if(tr){var figs=$$('figure',tr);
  var flow=function(){var c=tr.getBoundingClientRect(),mid=c.left+c.width/2;figs.forEach(function(f){var r=f.getBoundingClientRect(),d=Math.min(1,Math.abs(r.left+r.width/2-mid)/(c.width*.6));f.style.setProperty('--d',d.toFixed(3))})};
  tr.addEventListener('scroll',function(){requestAnimationFrame(flow)},{passive:true});addEventListener('resize',flow);flow();}
if(!fine)return;
/* hero screens lean toward the pointer */
var hero=null,himg=null;
if(hero&&himg)hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;himg.style.transform='translate3d('+(x*-22).toFixed(1)+'px,'+(y*-14).toFixed(1)+'px,0) scale(1.04)'});
if(hero&&himg)hero.addEventListener('pointerleave',function(){himg.style.transform=''});
/* cards tilt under the pointer, with a soft light that follows it */
$$('.ver,.track figure').forEach(function(c){
  c.classList.add('tilt');
  c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    c.style.setProperty('--mx',(x*100).toFixed(1)+'%');c.style.setProperty('--my',(y*100).toFixed(1)+'%');
    c.style.setProperty('--rx',((.5-y)*6).toFixed(2)+'deg');c.style.setProperty('--ry',((x-.5)*8).toFixed(2)+'deg');c.classList.add('hov')});
  c.addEventListener('pointerleave',function(){c.classList.remove('hov');c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')});
});
})();

/* calculator presets, features that open with a real screen, download cards that know your device */
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var ar=document.documentElement.lang==='ar';
/* quick batch sizes under the slider */
var rng=$('#qty');
if(rng){var box=document.createElement('div');box.className='qpre';[500,2000,5000].forEach(function(v){var b=document.createElement('button');b.type='button';b.textContent=v.toLocaleString('en-US');
  b.addEventListener('click',function(){rng.value=v;rng.dispatchEvent(new Event('input'));$$('button',box).forEach(function(x){x.classList.toggle('on',x===b)})});box.appendChild(b)});
  rng.parentNode.insertBefore(box,rng.nextSibling);
  rng.addEventListener('input',function(){$$('button',box).forEach(function(x){x.classList.toggle('on',+x.textContent.replace(/,/g,'')===+rng.value)})});
  var go=$('.rig .go');if(go)go.addEventListener('click',function(){if(go.disabled)return;go.classList.remove('done');void go.offsetWidth;go.classList.add('done')});}
/* features: one row open at a time, with the matching screen */
var shots=['s-stores','s-mfg','s-accounts','s-statement','s-items','s-invoice','four','phone','s-profit','s-cash','s-home'];
var slot={'s-stores':'arvix/windows/warehouses','s-mfg':'arvix/windows/manufacturing','s-accounts':'arvix/windows/chart-of-accounts','s-statement':'arvix/windows/customer-statement','s-items':'arvix/windows/items-inventory','s-invoice':'arvix/windows/sales-invoice','s-profit':'arvix/windows/profit-report','s-cash':'arvix/windows/cash-boxes-banks','s-home':'arvix/windows/home','phone':'arvix/android/home','four':'arvix/windows/four-pages'};
var haveShot=function(k){var L=window.AX_SHOTS||[];return L.some(function(x){var p=k.split('/');return x.indexOf(p[0]+'/'+p[1]+'/')===0&&x.slice(-p[2].length-1)==='/'+p[2]})};
var rows=$$('.leds li');
rows.forEach(function(li,i){var sh=shots[i];if(sh==='four'&&!haveShot(slot.four))sh=null;if(sh){var im=document.createElement('img');im.alt='';im.loading='lazy';if(sh==='phone'){im.className='lthumb tall';im.src='assets/img/phone/home.webp';im.width=600;im.height=1333}else{im.className='lthumb';im.src='assets/img/app/'+sh+'.webp';im.width=1600;im.height=900;if(/^s-(home|invoice|mfg)$/.test(sh))im.setAttribute('data-dk','assets/img/app/'+sh+'-d.webp');else if(sh==='s-invoice-d')im.setAttribute('data-dk','assets/img/app/s-invoice.webp')}im.setAttribute('data-shot',slot[sh]);if(sh==='four')im.src='assets/img/app/s-home.webp';li.appendChild(im)}
  li.setAttribute('tabindex','0');li.setAttribute('role','button');
  var open=function(){var was=li.classList.contains('open');if(was&&window.axLbx){var im=li.querySelector('.lthumb');if(im){axLbx(im,(li.querySelector('b')||{}).textContent||'');return}}rows.forEach(function(r){r.classList.remove('open');r.setAttribute('aria-expanded','false')});if(!was){li.classList.add('open');li.setAttribute('aria-expanded','true')}};
  li.addEventListener('click',open);if(matchMedia('(hover:hover) and (pointer:fine)').matches)li.addEventListener('pointerenter',function(){if(!li.classList.contains('open')){rows.forEach(function(r){r.classList.remove('open');r.setAttribute('aria-expanded','false')});li.classList.add('open');li.setAttribute('aria-expanded','true')}});li.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){open();e.preventDefault()}})});
if(rows[0]){rows[0].classList.add('open');rows[0].setAttribute('aria-expanded','true')}
/* download cards: point at the right one and show how to install */
var ua=navigator.userAgent,dev=/Android/i.test(ua)?'android':(/Windows/i.test(ua)?'win':'web');
var steps={
  win:ar?['احصل على ملف التثبيت','افتحه واتبع الخطوات','سجل الدخول بحسابك']:['Download the installer','Open it and follow the steps','Sign in to your account'],
  android:ar?['احصل على ملف APK','اسمح بالتثبيت من هذا المصدر إن طلب الجوال','افتح التطبيق وسجل الدخول']:['Download the APK','Allow installs from this source if asked','Open the app and sign in']};
$$('.ver').forEach(function(v){var ic=$('.ic',v),k=ic?(ic.classList.contains('ic-win')?'win':ic.classList.contains('ic-android')?'android':'web'):'web';
  if(k===dev){v.classList.add('rec');var bd=document.createElement('span');bd.className='rec-b';bd.textContent=ar?'مناسب لجهازك':'Best for this device';v.insertBefore(bd,v.firstChild)}
  var hb=document.createElement('button');hb.type='button';hb.className='how';hb.textContent=ar?'كيف أثبته؟':'How to install';
  var pane=document.createElement('div');pane.className='how-p';pane.innerHTML='<ol>'+steps[k].map(function(t){return '<li></li>'}).join('')+'</ol>';
  $$('li',pane).forEach(function(li,i){li.textContent=steps[k][i]});
  var cl=document.createElement('button');cl.type='button';cl.className='how-x';cl.textContent=ar?'رجوع':'Back';pane.appendChild(cl);
  hb.addEventListener('click',function(){v.classList.add('flip')});cl.addEventListener('click',function(){v.classList.remove('flip')});
  v.appendChild(hb);v.appendChild(pane)});
})();
/* phone carousels: three phones in a row, swipe, drag, tap or use the arrows */
[].forEach.call(document.querySelectorAll('.pcar'),function(car){
var st=car.querySelector('.pc-stage'),ss=[].slice.call(st.querySelectorAll('.pc-s')),cap=car.querySelector('.pc-cap'),dots=car.querySelector('.pc-dots');
var n=ss.length,cur=0,auto=null,touched=false,rtl=document.documentElement.dir==='rtl',sg=rtl?-1:1,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
dots.innerHTML=ss.map(function(){return '<i></i>'}).join('');
function rel(i){var k=i-cur;if(k>n/2)k-=n;if(k<-n/2)k+=n;return k}
function lay(dx){var w=ss[0].offsetWidth,gap=w*.86;
  ss.forEach(function(s,i){var k=rel(i)+(dx||0),a=Math.abs(k),sc=Math.max(.7,1-a*.18),x=-w/2+k*gap*sg,ry=Math.max(-1,Math.min(1,k))*-18*sg;
    s.style.transform='translateX('+x.toFixed(1)+'px) translateY('+(a*18).toFixed(1)+'px) rotateY('+ry.toFixed(1)+'deg) scale('+sc.toFixed(3)+')';
    s.style.opacity=a>1.6?0:(1-Math.min(a,1)*.4).toFixed(2);s.style.zIndex=10-Math.round(a);
    s.classList.toggle('side',Math.round(a)===1);s.classList.toggle('hide',a>1.6)});
  [].forEach.call(dots.children,function(d,i){d.classList.toggle('on',i===cur)})}
function caption(){var s=ss[cur];cap.querySelector('b').textContent=s.getAttribute('data-t');cap.querySelector('span').textContent=s.getAttribute('data-c');cap.classList.remove('in');void cap.offsetWidth;cap.classList.add('in')}
function go(i){cur=(i+n)%n;lay();caption()}
function stop(){touched=true;if(auto){clearInterval(auto);auto=null}}
car.querySelector('.pc-next').addEventListener('click',function(){stop();go(cur+1)});
car.querySelector('.pc-prev').addEventListener('click',function(){stop();go(cur-1)});
ss.forEach(function(s,i){s.addEventListener('click',function(){if(moved)return;stop();if(i!==cur)go(i)})});
var x0=null,moved=false;
st.addEventListener('dragstart',function(e){e.preventDefault()});st.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')e.preventDefault();x0=e.clientX;moved=false;stop()});
window.addEventListener('pointermove',function(e){if(x0===null)return;var d=e.clientX-x0;if(Math.abs(d)>6){moved=true;st.classList.add('drag')}if(moved)lay(-d*sg/(ss[0].offsetWidth*.86))});
window.addEventListener('pointerup',function(e){if(x0===null)return;var d=e.clientX-x0;x0=null;st.classList.remove('drag');if(moved&&Math.abs(d)>40)go(cur+(d*sg<0?1:-1));else lay();setTimeout(function(){moved=false},0)});
car.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){stop();go(cur+(rtl?1:-1))}if(e.key==='ArrowRight'){stop();go(cur+(rtl?-1:1))}});
window.addEventListener('resize',function(){lay()});
lay();
new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!auto&&!touched&&!reduce)auto=setInterval(function(){go(cur+1)},4000);else if(!e.isIntersecting&&auto){clearInterval(auto);auto=null}})},{threshold:.3}).observe(st);
});
/* WorkDrop on the computer: tabs swap the screen, the screen leans toward the pointer */
(function(){
var d=document.querySelector('.wd-desk');if(!d)return;
var bs=[].slice.call(d.querySelectorAll('.wd-dt button')),ims=[].slice.call(d.querySelectorAll('.wd-ds img')),st=d.querySelector('.wd-ds'),i0=0,auto=null;
function go(i){i0=i;bs.forEach(function(b,k){b.classList.toggle('on',k===i)});ims.forEach(function(m,k){m.classList.toggle('on',k===i)})}
bs.forEach(function(b,i){b.addEventListener('click',function(){if(auto){clearInterval(auto);auto=null}go(i)})});
st.addEventListener('click',function(){if(auto){clearInterval(auto);auto=null}go((i0+1)%ims.length)});
if(matchMedia('(hover:hover) and (pointer:fine)').matches){st.addEventListener('pointermove',function(e){var r=st.getBoundingClientRect();st.style.setProperty('--rx',((.5-(e.clientY-r.top)/r.height)*5).toFixed(2)+'deg');st.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*7).toFixed(2)+'deg')});
  st.addEventListener('pointerleave',function(){st.style.setProperty('--rx','0deg');st.style.setProperty('--ry','0deg')})}
new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!auto)auto=setInterval(function(){go((i0+1)%ims.length)},5000)})},{threshold:.5}).observe(st);
})();
/* flow and capability pills appear once */
(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.3});
[].forEach.call(document.querySelectorAll('.wd-flow,.wd-more'),function(el){io.observe(el)})})();
/* every screenshot picks the capture that matches the page language and the theme; falls back to the built-in image */
(function(){var root=document.documentElement,lang=root.lang==='ar'?'arabic':'english',have={};
(window.AX_SHOTS||[]).forEach(function(k){have[k]=1});
window.axShotSync=function(){var dark=root.getAttribute('data-theme')==='dark',th=dark?'dark':'light',other=lang==='arabic'?'english':'arabic';
  [].forEach.call(document.querySelectorAll('img[data-shot],img[data-dk]'),function(i){
    if(!i.hasAttribute('data-lt'))i.setAttribute('data-lt',i.getAttribute('src'));
    var w=null,sh=i.getAttribute('data-shot');
    if(sh){var p=sh.split('/'),k=function(l,t){return p[0]+'/'+p[1]+'/'+l+'/'+t+'/'+p[2]};
      if(have[k(lang,th)])w=k(lang,th);else if(have[k(other,th)])w=k(other,th);
      if(w)w='assets/shots/'+w+'.webp'}
    if(!w)w=dark&&i.getAttribute('data-dk')?i.getAttribute('data-dk'):i.getAttribute('data-lt');
    if(i.getAttribute('src')!==w)i.setAttribute('src',w)})};
window.axHasShot=function(sh){var p=sh.split('/');return ['arabic','english'].some(function(l){return have[p[0]+'/'+p[1]+'/'+l+'/light/'+p[2]]||have[p[0]+'/'+p[1]+'/'+l+'/dark/'+p[2]]})};
axShotSync();new MutationObserver(axShotSync).observe(root,{attributes:true,attributeFilter:['data-theme']});})();

/* no ghost copies of screenshots anywhere */
document.addEventListener('dragstart',function(e){if(e.target&&e.target.tagName==='IMG')e.preventDefault()});

/* hero facts rise in; the comparison table follows the chosen plan and ticks in once */
(function(){
var f=document.querySelector('.facts');
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.25});
if(f)io.observe(f);
var cmp=document.querySelector('.cmp');if(!cmp)return;io.observe(cmp);
[].forEach.call(cmp.querySelectorAll('tbody tr'),function(tr,i){[].forEach.call(tr.querySelectorAll('td.y'),function(td,j){td.querySelector('svg').style.transitionDelay=(i*25+j*40)+'ms'})});
function sel(c){[].forEach.call(cmp.querySelectorAll('[data-c]'),function(x){x.classList.toggle('sel',x.getAttribute('data-c')===String(c))})}
[].forEach.call(cmp.querySelectorAll('thead th[data-c]'),function(th){th.addEventListener('click',function(){var c=th.getAttribute('data-c');sel(c);var b=document.querySelector('.pick-rail button[data-i="'+c+'"]');if(b)b.click()})});
[].forEach.call(document.querySelectorAll('.pick-rail button'),function(b){b.addEventListener('click',function(){sel(b.getAttribute('data-i'))})});
var on=document.querySelector('.pick-rail button.on');sel(on?on.getAttribute('data-i'):3);
})();

/* FAQ answers glide open and shut */
[].forEach.call(document.querySelectorAll('#faq details'),function(d){
  var sm=d.querySelector('summary'),p=d.querySelector('p');if(!sm||!p)return;
  sm.addEventListener('click',function(e){e.preventDefault();
    if(d.open){var h=p.scrollHeight;p.style.height=h+'px';p.style.opacity='1';requestAnimationFrame(function(){p.style.height='0px';p.style.opacity='0'});setTimeout(function(){d.open=false;p.style.height='';p.style.opacity=''},380)}
    else{[].forEach.call(document.querySelectorAll('#faq details[open]'),function(o){if(o!==d)o.querySelector('summary').click()});
      d.open=true;var h2=p.scrollHeight;p.style.height='0px';p.style.opacity='0';requestAnimationFrame(function(){p.style.height=h2+'px';p.style.opacity='1'});setTimeout(function(){p.style.height='';p.style.opacity=''},400)}
  })});
/* the last call drifts gently with the pointer */
(function(){var c=document.querySelector('.cta'),bg=c&&c.querySelector('.cta-bg img');if(!bg||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;bg.style.transform='scale(1.06) translate('+(-x*18).toFixed(1)+'px,'+(-y*12).toFixed(1)+'px)'});
c.addEventListener('pointerleave',function(){bg.style.transform=''})})();

/* nav marks the section you are reading; a quiet way back to the top */
(function(){
var nav=document.querySelector('.nav-l');if(!nav)return;
var links=[].slice.call(nav.querySelectorAll('a[href^="#"]')),bar=document.createElement('i');bar.className='nav-bar';nav.appendChild(bar);
function mark(a){links.forEach(function(l){l.classList.toggle('cur',l===a)});if(!a){bar.style.opacity='0';return}
  bar.style.opacity='1';bar.style.width=a.offsetWidth+'px';bar.style.transform='translateX('+a.offsetLeft+'px)'}
var secs=links.map(function(l){return document.querySelector(l.getAttribute('href'))}).filter(Boolean);
var vis={};var io=new IntersectionObserver(function(es){es.forEach(function(e){vis[e.target.id]=e.isIntersecting?e.intersectionRatio:0});
  var best=null,b=0;secs.forEach(function(s){if((vis[s.id]||0)>b){b=vis[s.id];best=s}});
  mark(best?links.filter(function(l){return l.getAttribute('href')==='#'+best.id})[0]:null)},{threshold:[0,.15,.3,.5]});
secs.forEach(function(s){io.observe(s)});
window.addEventListener('resize',function(){var c=nav.querySelector('a.cur');if(c)mark(c)});
var up=document.createElement('button');up.type='button';up.className='to-top';up.setAttribute('aria-label',document.documentElement.lang==='ar'?'إلى الأعلى':'Back to top');
up.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="tr" cx="24" cy="24" r="21"/><circle class="pg" cx="24" cy="24" r="21"/><path d="M24 31V17M17.5 23.5 24 17l6.5 6.5"/></svg>';
document.body.appendChild(up);var pg=up.querySelector('.pg'),L=2*Math.PI*21;pg.style.strokeDasharray=L;
function tick(){var h=document.documentElement,p=h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight);pg.style.strokeDashoffset=(L*(1-p)).toFixed(1);up.classList.toggle('on',h.scrollTop>window.innerHeight*.9)}
window.addEventListener('scroll',tick,{passive:true});tick();
up.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
})();

/* ===== press layer (Dec 28) ===== */
/* top menus: open from their button like a file tab; moving between them blurs the content across */
(function(){
var nav=document.querySelector('.nav'),panel=document.getElementById('mm-p');if(!nav||!panel)return;
var btns=[].slice.call(nav.querySelectorAll('.mm-b')),cs=[].slice.call(panel.querySelectorAll('.mm-c')),burger=nav.querySelector('.mm-burger');
var rtl=document.documentElement.dir==='rtl',cur=-1,tOpen=0,tClose=0,fine=matchMedia('(hover:hover) and (pointer:fine)').matches,wide=function(){return innerWidth>1000};
function place(i){var b=btns[i],nr=nav.getBoundingClientRect(),br=b.getBoundingClientRect(),c=cs[i];
  c.style.position='relative';var w=c.offsetWidth,h=c.offsetHeight;c.style.position='';
  var x=rtl?br.right-nr.left-w:br.left-nr.left;x=Math.max(12,Math.min(x,nr.width-w-12));
  panel.style.left=x+'px';panel.style.top=(br.bottom-nr.top-2)+'px';panel.style.width=w+'px';panel.style.height=h+'px';
  var flat=rtl?Math.abs(br.right-nr.left-(x+w))<3:Math.abs(br.left-nr.left-x)<3;panel.style.borderStartStartRadius=flat?'0':'18px'}
function open(i){clearTimeout(tClose);
  if(!wide()){return}
  btns.forEach(function(b,k){b.setAttribute('aria-expanded',k===i?'true':'false')});
  cs.forEach(function(c,k){c.classList.toggle('on',k===i)});
  place(i);panel.classList.add('open');panel.setAttribute('aria-hidden','false');cur=i}
function close(){btns.forEach(function(b){b.setAttribute('aria-expanded','false')});panel.classList.remove('open');panel.setAttribute('aria-hidden','true');cur=-1;
  if(burger){burger.setAttribute('aria-expanded','false')}}
btns.forEach(function(b,i){
  b.addEventListener('click',function(e){e.stopPropagation();if(cur===i&&!fine)close();else open(i)});
  b.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();open(i);var a=cs[i].querySelector('a');if(a)a.focus()}});
  if(fine){b.addEventListener('pointerenter',function(){clearTimeout(tOpen);clearTimeout(tClose);tOpen=setTimeout(function(){open(i)},cur<0?90:0)});
    b.addEventListener('pointerleave',function(){clearTimeout(tOpen);tClose=setTimeout(close,220)})}});
if(fine){panel.addEventListener('pointerenter',function(){clearTimeout(tClose)});panel.addEventListener('pointerleave',function(){if(wide())tClose=setTimeout(close,220)})}
if(burger)burger.addEventListener('click',function(e){e.stopPropagation();var on=burger.getAttribute('aria-expanded')==='true';
  if(on){close();return}
  cs.forEach(function(c){c.classList.add('on')});panel.style.cssText='';panel.classList.add('open');panel.setAttribute('aria-hidden','false');burger.setAttribute('aria-expanded','true')});
panel.addEventListener('click',function(e){if(e.target.closest('a'))setTimeout(close,60)});
document.addEventListener('click',function(e){if(!panel.contains(e.target))close()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&panel.classList.contains('open')){var b=btns[cur]||burger;close();if(b)b.focus()}});
addEventListener('resize',function(){if(panel.classList.contains('open')){if(cur>=0&&wide())place(cur);else if(cur>=0)close()}});
new MutationObserver(function(){if(nav.classList.contains('hide'))close()}).observe(nav,{attributes:true,attributeFilter:['class']});
})();

/* word band: the big words move with the screens; it runs by itself, and by drag, tap, arrows or dots (never by scroll) */
(function(){
var bn=document.querySelector('.bn');if(!bn)return;
var items=JSON.parse(bn.getAttribute('data-items')),n=items.length,rtl=document.documentElement.dir==='rtl',dir=rtl?-1:1;
var wt=bn.querySelector('.bn-wt'),wrap=bn.querySelector('.bn-words'),stage=bn.querySelector('.bn-stage'),slides=[].slice.call(bn.querySelectorAll('.bn-s'));
var cap=bn.querySelector('.bn-cap'),capH=cap.querySelector('h3'),capP=cap.querySelector('p'),dotsEl=bn.querySelector('.bn-dots'),coin=bn.querySelector('.coin');
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* three copies of the words so the strip can run on in both directions */
var words=[];for(var c=0;c<3;c++)items.forEach(function(it,i){var s=document.createElement('span');s.className='bn-w';s.textContent=it[0];s.setAttribute('data-i',i);wt.appendChild(s);words.push(s)});
var dots=items.map(function(it,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',it[1]);dotsEl.appendChild(b);return b});
var cur=0,wpos=n,timer=0,vis=false,hover=false;
function mod(a){return((a%n)+n)%n}
function centerWord(k,anim){var w=words[k];if(!w)return;
  wt.classList.toggle('anim',!!anim&&!reduce);
  var x=wrap.clientWidth/2-(w.offsetLeft+w.offsetWidth/2);wt.style.transform='translateX('+x+'px)';
  words.forEach(function(el,j){el.classList.toggle('on',j===k)})}
function layout(drag){var W=stage.clientWidth,sw=slides[0].offsetWidth,narrow=innerWidth<=760,gap=narrow?sw*.92:sw*.86;
  slides.forEach(function(s,i){var d=i-cur;if(d>n/2)d-=n;if(d<-n/2)d+=n;var dd=d+(drag||0);
    var ad=Math.abs(dd),x=dd*gap*dir,sc=1-Math.min(ad,1.4)*.2,rot=Math.max(-1.6,Math.min(1.6,dd))*(narrow?4:6)*dir,op=ad>2.2?0:1-Math.min(ad,1)*.45;
    s.style.transform='translate(-50%,-50%) translateX('+x+'px) scale('+sc+') rotate('+rot+'deg)';
    s.style.opacity=op;s.style.zIndex=10-Math.round(ad*2);s.style.filter=ad>.5?'saturate(.75)':'';
    s.classList.toggle('side',Math.round(ad)>=1);s.setAttribute('aria-hidden',Math.round(ad)===0?'false':'true');s.style.visibility=ad>2.4?'hidden':''})}
function caption(){var it=items[cur];capH.textContent=it[1];capP.textContent=it[2];cap.classList.remove('sw');void cap.offsetWidth;cap.classList.add('sw');
  dots.forEach(function(d,i){d.setAttribute('aria-current',i===cur?'true':'false')})}
function peek(){if(!coin)return;coin.classList.remove('up');clearTimeout(coin._t);coin._t=setTimeout(function(){coin.classList.add('up')},380)}
function go(to,step){var prev=cur;cur=mod(to);
  if(step===undefined){step=cur-prev;if(step>n/2)step-=n;if(step<-n/2)step+=n}
  wpos+=step;centerWord(wpos,true);layout();caption();peek();restart()}
wt.addEventListener('transitionend',function(e){if(e.target!==wt)return;var k=wpos;if(k<n||k>=2*n){wpos=n+mod(k);centerWord(wpos,false)}});
function next(){go(cur+1,1)}function prev(){go(cur-1,-1)}
function restart(){clearInterval(timer);if(reduce)return;timer=setInterval(function(){if(vis&&!hover&&!document.hidden)next()},4600)}
bn.querySelector('.bn-next').addEventListener('click',next);bn.querySelector('.bn-prev').addEventListener('click',prev);
dots.forEach(function(d,i){d.addEventListener('click',function(){go(i)})});
words.forEach(function(w){w.addEventListener('click',function(){go(+w.getAttribute('data-i'))})});
slides.forEach(function(s,i){s.addEventListener('click',function(){if(moved)return;if(i!==cur)go(i)})});
/* drag or swipe the screens */
var sx=0,sy=0,dx=0,down=false,moved=false,horiz=null;
stage.addEventListener('pointerdown',function(e){if(e.target.closest('.bn-nav'))return;down=true;moved=false;horiz=null;sx=e.clientX;sy=e.clientY;dx=0});
addEventListener('pointermove',function(e){if(!down)return;var mx=e.clientX-sx,my=e.clientY-sy;
  if(horiz===null&&(Math.abs(mx)>8||Math.abs(my)>8))horiz=Math.abs(mx)>Math.abs(my);
  if(!horiz)return;moved=true;dx=mx;stage.classList.add('drag');slides.forEach(function(s){s.classList.add('drag')});
  var gap=slides[0].offsetWidth*.86;layout(dx/gap*dir)},{passive:true});
function up(){if(!down)return;down=false;stage.classList.remove('drag');slides.forEach(function(s){s.classList.remove('drag')});
  if(moved&&Math.abs(dx)>50){if(dx*dir<0)next();else prev()}else layout();setTimeout(function(){moved=false},0)}
addEventListener('pointerup',up);addEventListener('pointercancel',up);
bn.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')hover=true});bn.addEventListener('pointerleave',function(){hover=false});
bn.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){rtl?prev():next()}else if(e.key==='ArrowLeft'){rtl?next():prev()}});
/* the coin leans toward the pointer a little */
if(coin&&matchMedia('(pointer:fine)').matches)stage.addEventListener('pointermove',function(e){var r=stage.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
  coin.style.setProperty('--cy',(py*-14)+'px');coin.style.setProperty('--cr',(9+px*14)+'deg')});
new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis&&coin)peek()},{threshold:.35}).observe(bn);
function init(){centerWord(wpos,false);layout();caption()}
init();restart();
addEventListener('resize',function(){centerWord(wpos,false);layout()});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){centerWord(wpos,false)});
})();

/* copy and download buttons turn into a green circle with a tick */
(function(){
var TICK='<span class="tick" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
function done(el){if(el.classList.contains('ok'))return;var w=el.offsetWidth,h=el.offsetHeight;
  if(!el.querySelector('.tick'))el.insertAdjacentHTML('beforeend',TICK);
  el.classList.add('okc');el.style.width=w+'px';void el.offsetWidth;el.style.width=h+'px';el.classList.add('ok');
  setTimeout(function(){el.style.width=w+'px';el.classList.remove('ok');setTimeout(function(){el.style.width=''},380)},1900)}
document.addEventListener('click',function(e){
  var c=e.target.closest('.cp');
  if(c){var t=c.getAttribute('data-copy');var ok=function(){done(c)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,function(){fallback(t);ok()});else{fallback(t);ok()}return}
  var d=e.target.closest('.btn[data-dl]');if(d)setTimeout(function(){done(d)},60)});
function fallback(t){var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(x){}a.remove()}
})();

/* ===== showcase layer (Dec 28) ===== */
var axRTL=document.documentElement.dir==='rtl',axReduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function axOnView(el,fn,m){if(!el)return;var io=new IntersectionObserver(function(es){es.forEach(function(e){fn(e.isIntersecting)})},{rootMargin:m||'0px'});io.observe(el)}
function axMoney(n){return '<span dir="ltr">$'+n.toFixed(2)+'</span>'}
var AX_TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/* 1. a small working Arvix: the invoice moves the stock, posts the double entry and updates the profit */
(function(){
var root=document.querySelector('.lv');if(!root)return;
var t=JSON.parse(root.getAttribute('data-t')),P=t.prods,stock=P.map(function(p){return p[3]}),lines={},no=1,order=[];
root.innerHTML='<div class="lv-bar"><img src="assets/img/icon.png" alt="">'+t.title+'<span class="lv-no"></span></div>'+
 '<div class="lv-main"><div class="lv-prods" role="group" aria-label="'+t.items+'"></div><div class="lv-inv"><p class="lv-h">'+t.invoice+'</p><ul class="lv-lines"></ul>'+
 '<div class="lv-tot"><span>'+t.total+'</span><span class="n"></span></div><div class="lv-act"><button class="btn btn-g lv-pay" type="button">'+t.pay+'</button><button class="btn btn-o lv-clr" type="button">'+t.clear+'</button></div></div></div>'+
 '<div class="lv-low"><div class="lv-box"><p class="lv-h">'+t.stock+'</p><div class="lv-st"></div></div><div class="lv-box"><p class="lv-h">'+t.entry+'</p><table class="lv-je"><thead><tr><th>'+t.acc+'</th><th>'+t.dr+'</th><th>'+t.cr+'</th></tr></thead><tbody></tbody></table></div>'+
 '<div class="lv-box"><p class="lv-h">'+t.profit+'</p><div class="lv-pf"></div></div></div><div class="lv-done" aria-hidden="true"><i>'+AX_TICK+'</i><span>'+t.done+'</span></div>';
var $=function(s){return root.querySelector(s)},prods=$('.lv-prods'),ul=$('.lv-lines'),tot=$('.lv-tot .n'),st=$('.lv-st'),je=$('.lv-je tbody'),pf=$('.lv-pf'),noEl=$('.lv-no'),done=$('.lv-done');
P.forEach(function(p,i){var b=document.createElement('button');b.type='button';b.className='lv-p';b.setAttribute('data-i',i);
  b.innerHTML='<span class="ic">'+(i+1)+'</span><b>'+p[0]+'</b><span class="pr">'+axMoney(p[1])+'</span><span class="st"></span>';prods.appendChild(b)});
var pbtn=[].slice.call(prods.children);
function sums(){var r=0,c=0;Object.keys(lines).forEach(function(i){r+=lines[i]*P[i][1];c+=lines[i]*P[i][2]});return {r:r,c:c}}
function left(i){return stock[i]-(lines[i]||0)}
var prevS={r:0,c:0};
function render(flash){
  noEl.innerHTML=t.inv+' <span dir="ltr">261228-A-'+('00'+no).slice(-3)+'</span>';
  var ks=order.filter(function(i){return lines[i]});
  ul.innerHTML=ks.length?'':'<li class="lv-empty">'+t.empty+'</li>';
  ks.forEach(function(i){var li=document.createElement('li');li.className='lv-ln';
    li.innerHTML='<b>'+P[i][0]+'</b><span class="q"><button type="button" data-d="-1" data-i="'+i+'" aria-label="-">−</button><span>'+lines[i]+'</span><button type="button" data-d="1" data-i="'+i+'" aria-label="+">+</button></span><span class="am">'+axMoney(lines[i]*P[i][1])+'</span>';
    if(i!==flash)li.style.animation='none';ul.appendChild(li)});
  var s=sums();tot.innerHTML=axMoney(s.r);
  pbtn.forEach(function(b,i){var l=left(i);b.querySelector('.st').textContent=l+' '+t.left;b.classList.toggle('low',l<=5);b.disabled=l<=0;b.style.opacity=l<=0?.45:''});
  st.innerHTML=P.map(function(p,i){var l=left(i),pc=Math.max(0,l/p[3]*100);return '<div class="'+(l<=5?'low':'')+'"><span style="text-align:start;font-weight:700">'+p[0]+'</span><span>'+l+'</span><i><b style="width:'+pc+'%"></b></i></div>'}).join('');
  var rows=[[t.cash,s.r,0],[t.sales,0,s.r],[t.cogs,s.c,0],[t.inv_acc,0,s.c]],ch=s.r!==prevS.r;
  je.innerHTML=rows.map(function(r){return '<tr class="'+(ch&&s.r?'lvfl':'')+'"><td>'+r[0]+'</td><td>'+(r[1]?axMoney(r[1]):'')+'</td><td>'+(r[2]?axMoney(r[2]):'')+'</td></tr>'}).join('');
  pf.innerHTML='<div>'+t.rev+'<span>'+axMoney(s.r)+'</span></div><div>'+t.cost+'<span>'+axMoney(s.c)+'</span></div><div class="net">'+t.net+'<span>'+axMoney(s.r-s.c)+'</span></div>';
  prevS=s}
function add(i,d){i=+i;var q=(lines[i]||0)+d;if(q<0)q=0;if(d>0&&left(i)<=0)return;lines[i]=q;if(q&&order.indexOf(i)<0)order.push(i);if(!q)order=order.filter(function(x){return x!==i});render(d>0&&q===1?i:-1)}
prods.addEventListener('click',function(e){var b=e.target.closest('.lv-p');if(b)add(b.getAttribute('data-i'),1)});
ul.addEventListener('click',function(e){var b=e.target.closest('button[data-d]');if(b)add(b.getAttribute('data-i'),+b.getAttribute('data-d'))});
$('.lv-clr').addEventListener('click',function(){lines={};order=[];render()});
$('.lv-pay').addEventListener('click',function(){if(!order.length)return;Object.keys(lines).forEach(function(i){stock[i]-=lines[i]});
  done.classList.add('on');setTimeout(function(){done.classList.remove('on');lines={};order=[];no++;
    stock=stock.map(function(s,i){return s<=2?P[i][3]:s});render()},1500)});
/* start with a first line so the page shows numbers at once */
lines[0]=2;lines[2]=3;order=[0,2];render();
})();

/* 2. a keyboard that answers: keys light with your typing, and Arvix shortcuts run */
(function(){
var root=document.querySelector('.ky');if(!root)return;
var t=JSON.parse(root.getAttribute('data-t')),vis=false;
var R=[[['Escape','Esc',1],['F1','F1'],['F2','F2'],['F3','F3'],['F4','F4'],['F5','F5'],['F6','F6'],['F7','F7'],['F8','F8'],['F9','F9'],['F10','F10'],['F11','F11'],['F12','F12']],
 [['Backquote','`'],['Digit1','1'],['Digit2','2'],['Digit3','3'],['Digit4','4'],['Digit5','5'],['Digit6','6'],['Digit7','7'],['Digit8','8'],['Digit9','9'],['Digit0','0'],['Minus','-'],['Equal','='],['Backspace','⌫',1.8]],
 [['Tab','Tab',1.5],['KeyQ','Q'],['KeyW','W'],['KeyE','E'],['KeyR','R'],['KeyT','T'],['KeyY','Y'],['KeyU','U'],['KeyI','I'],['KeyO','O'],['KeyP','P'],['BracketLeft','['],['BracketRight',']'],['Backslash','\\',1.3]],
 [['CapsLock','Caps',1.8],['KeyA','A'],['KeyS','S'],['KeyD','D'],['KeyF','F'],['KeyG','G'],['KeyH','H'],['KeyJ','J'],['KeyK','K'],['KeyL','L'],['Semicolon',';'],['Quote',"'"],['Enter','Enter',2]],
 [['ShiftLeft','Shift',2.3],['KeyZ','Z'],['KeyX','X'],['KeyC','C'],['KeyV','V'],['KeyB','B'],['KeyN','N'],['KeyM','M'],['Comma',','],['Period','.'],['Slash','/'],['ShiftRight','Shift',2.5]],
 [['ControlLeft','Ctrl',1.5],['MetaLeft','Win',1.2],['AltLeft','Alt',1.2],['Space','',6.5],['AltRight','Alt',1.2],['ControlRight','Ctrl',1.5]]];
var SC={F2:1,F3:1,F4:1,F8:1,KeyK:1};
root.innerHTML='<div class="ky-scr"><div class="ky-res"><span class="ky-idle">'+t.idle+'</span></div><div class="ky-pal"><input type="text" aria-label="'+t.search+'" placeholder="'+t.search+'"><ul></ul></div>'+
 '<div class="ky-hints">'+[['k','Ctrl + K'],['F2','F2'],['F3','F3'],['F4','F4'],['F8','F8']].map(function(h){return '<button type="button" data-a="'+h[0]+'"><kbd>'+h[1]+'</kbd>'+t.acts[h[0]]+'</button>'}).join('')+'</div></div>'+
 '<div class="ky-board">'+R.map(function(r,ri){return '<div class="ky-row">'+r.map(function(k){return '<button type="button" class="ky-k'+(ri===0?' f':'')+(SC[k[0]]?' sc':'')+'" data-c="'+k[0]+'" style="flex-grow:'+(k[2]||1)+'" tabindex="-1">'+k[1]+'</button>'}).join('')+'</div>'}).join('')+'</div><p class="ky-note">'+t.note+'</p>';
var res=root.querySelector('.ky-res'),pal=root.querySelector('.ky-pal'),inp=pal.querySelector('input'),list=pal.querySelector('ul'),keys={};
[].forEach.call(root.querySelectorAll('.ky-k'),function(k){(keys[k.getAttribute('data-c')]=keys[k.getAttribute('data-c')]||[]).push(k)});
function press(c,on){(keys[c]||[]).forEach(function(k){k.classList.toggle('dn',on)})}
function flash(c){press(c,true);setTimeout(function(){press(c,false)},180)}
function show(a){pal.classList.remove('on');var cb=a==='k'?'<kbd>Ctrl</kbd><kbd>K</kbd>':'<kbd>'+a+'</kbd>';
  res.innerHTML='<span class="cb">'+cb+'</span><span>'+t.acts[a]+'</span>';res.classList.remove('sw');void res.offsetWidth;res.classList.add('sw');
  if(a==='k'){res.innerHTML='';pal.classList.add('on');inp.value='';filter();if(matchMedia('(pointer:fine)').matches)inp.focus({preventScroll:true})}}
var sel=0;
function filter(){var q=inp.value.trim().toLowerCase(),m=t.pages.filter(function(p){return !q||p.toLowerCase().indexOf(q)>=0});sel=Math.min(sel,Math.max(0,m.length-1));
  list.innerHTML=m.length?m.map(function(p,i){return '<li class="'+(i===sel?'on':'')+'">'+p+'</li>'}).join(''):'<li>'+t.nores+'</li>'}
inp.addEventListener('input',function(){sel=0;filter()});
inp.addEventListener('keydown',function(e){var n=list.children.length;if(e.key==='ArrowDown'){sel=(sel+1)%n;filter();e.preventDefault()}else if(e.key==='ArrowUp'){sel=(sel-1+n)%n;filter();e.preventDefault()}
  else if(e.key==='Enter'){var li=list.children[sel];if(li){pick(li.textContent)}}else if(e.key==='Escape'){pal.classList.remove('on');res.innerHTML='<span class="ky-idle">'+t.idle+'</span>'}e.stopPropagation()});
function pick(p){pal.classList.remove('on');res.innerHTML='<span class="cb"><kbd>Enter</kbd></span><span>'+p+'</span>';res.classList.remove('sw');void res.offsetWidth;res.classList.add('sw')}
list.addEventListener('click',function(e){var li=e.target.closest('li');if(li)pick(li.textContent)});
root.querySelector('.ky-hints').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=b.getAttribute('data-a');if(a==='k'){flash('ControlLeft');flash('KeyK')}else flash(a);show(a)});
var ctrl=false;
root.querySelector('.ky-board').addEventListener('pointerdown',function(e){var k=e.target.closest('.ky-k');if(!k)return;e.preventDefault();var c=k.getAttribute('data-c');
  if(c==='ControlLeft'||c==='ControlRight'){ctrl=!ctrl;press('ControlLeft',ctrl);press('ControlRight',ctrl);return}
  flash(c);if(c==='KeyK'&&ctrl){show('k')}else if(SC[c]&&c!=='KeyK'){show(c)}if(ctrl){ctrl=false;press('ControlLeft',false);press('ControlRight',false)}});
axOnView(root,function(v){vis=v});
document.addEventListener('keydown',function(e){if(!vis)return;var tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA')&&tg!==inp)return;
  press(e.code,true);
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'){e.preventDefault();show('k');return}
  if(SC[e.code]&&e.code!=='KeyK'&&!e.ctrlKey&&!e.altKey){e.preventDefault();show(e.code)}});
document.addEventListener('keyup',function(e){press(e.code,false);if(e.key==='Control'){press('ControlLeft',false);press('ControlRight',false)}});
addEventListener('blur',function(){[].forEach.call(root.querySelectorAll('.ky-k.dn'),function(k){k.classList.remove('dn')})});
})();

/* 3. a globe with the company's sites and shipments moving between them */
(function(){
var root=document.querySelector('.gm');if(!root)return;
var t=JSON.parse(root.getAttribute('data-t')),cv=root.querySelector('.gm-c'),ctx=cv.getContext('2d'),card=root.querySelector('.gm-card'),leg=root.querySelector('.gm-leg');
var raw=atob(root.getAttribute('data-land')),W=240,H=120,pts=[];
for(var j=0;j<H;j++)for(var i=0;i<W;i++){var bit=j*W+i;if(raw.charCodeAt(bit>>3)&(128>>(bit&7))){pts.push([(90-(j+.5)*180/H)*Math.PI/180,(-180+(i+.5)*360/W)*Math.PI/180])}}
var D=Math.PI/180,sites=t.sites.map(function(s){return {n:s[0],ty:s[1],la:s[2]*D,lo:s[3]*D}});
var routes=t.routes.map(function(r,k){return {a:r[0],b:r[1],m:r[2],off:k*.17,dur:r[2]==='air'?4200:r[2]==='sea'?7600:6200}});
leg.innerHTML=['h','c','f','w','b'].map(function(k){return '<li>'+axMk(k)+t.types[k]+'</li>'}).join('')+
  ['land','sea','air'].map(function(k){return '<li><i class="ln '+k+'"></i>'+t.modes[k]+'</li>'}).join('');
var lo0=42*D,la0=24*D,drag=null,vx=0,vis=false,raf=0,cur=1,hover=-1,col={};
function colors(){var cs=getComputedStyle(document.documentElement);col.txt=cs.getPropertyValue('--txt').trim()||'#111';col.rgb=cs.getPropertyValue('--txt-rgb').trim()||'17,18,21';col.acc=cs.getPropertyValue('--green-hi').trim()||'#4f6d0c';col.panel=cs.getPropertyValue('--panel').trim()||'#fff'}
colors();new MutationObserver(colors).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
var dpr=Math.min(2,devicePixelRatio||1),S=0,R=0,cx=0,cy=0;
function size(){var w=cv.clientWidth;S=w;cv.width=w*dpr;cv.height=w*dpr;R=w*.44;cx=w/2;cy=w/2}
function proj(la,lo,h){h=h||1;var cl=Math.cos(la),c=Math.sin(la0)*Math.sin(la)+Math.cos(la0)*cl*Math.cos(lo-lo0);
  return {x:cx+R*h*cl*Math.sin(lo-lo0),y:cy-R*h*(Math.cos(la0)*Math.sin(la)-Math.sin(la0)*cl*Math.cos(lo-lo0)),z:c}}
function vec(la,lo){return [Math.cos(la)*Math.cos(lo),Math.cos(la)*Math.sin(lo),Math.sin(la)]}
function slerp(a,b,f){var d=Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2]))),s=Math.sin(d)||1e-6,k1=Math.sin((1-f)*d)/s,k2=Math.sin(f*d)/s;
  var v=[a[0]*k1+b[0]*k2,a[1]*k1+b[1]*k2,a[2]*k1+b[2]*k2];return [Math.asin(v[2]),Math.atan2(v[1],v[0])]}
function lift(m){return m==='air'?.22:m==='sea'?.07:.035}
function arcPt(r,f){var A=sites[r.a],B=sites[r.b],p=slerp(vec(A.la,A.lo),vec(B.la,B.lo),f);return proj(p[0],p[1],1+lift(r.m)*Math.sin(Math.PI*f))}
var t0=performance.now();
function draw(now){raf=0;var T=now-t0;
  if(!drag&&!axReduce){lo0+=vx;vx*=.94;if(Math.abs(vx)<.0002)lo0+=(42*D+Math.sin(T/9000)*.42-lo0)*.004}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,S,S);
  /* sphere */
  ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fillStyle='rgba('+col.rgb+',.035)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba('+col.rgb+',.22)';ctx.stroke();
  var ds=Math.max(1.1,R/170);
  for(var i=0;i<pts.length;i++){var p=proj(pts[i][0],pts[i][1]);if(p.z<=0)continue;ctx.fillStyle='rgba('+col.rgb+','+(0.12+p.z*.32).toFixed(3)+')';ctx.fillRect(p.x-ds/2,p.y-ds/2,ds,ds)}
  /* routes */
  routes.forEach(function(r){ctx.beginPath();var started=false;for(var k=0;k<=40;k++){var q=arcPt(r,k/40);if(q.z<-.05){started=false;continue}if(!started){ctx.moveTo(q.x,q.y);started=true}else ctx.lineTo(q.x,q.y)}
    ctx.setLineDash(r.m==='sea'?[6,5]:r.m==='air'?[1.5,5]:[]);ctx.lineWidth=r.m==='air'?2:2.2;ctx.lineCap='round';ctx.strokeStyle='rgba('+col.rgb+',.55)';ctx.stroke();ctx.setLineDash([]);
    var f=((T/r.dur)+r.off)%1,q=arcPt(r,f);if(q.z>-.02){ctx.beginPath();ctx.arc(q.x,q.y,r.m==='air'?4:4.6,0,7);ctx.fillStyle=col.acc;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=col.txt;ctx.stroke()}});
  /* sites */
  sites.forEach(function(s,k){var p=proj(s.la,s.lo);s.p=p;if(p.z<=0)return;var on=k===cur||k===hover,r=on?8:6;
    ctx.lineWidth=2;ctx.strokeStyle=col.txt;
    if(s.ty==='h')r+=2;ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fillStyle=(s.ty==='w'||s.ty==='f')?col.panel:col.acc;ctx.fill();ctx.stroke();
    if(s.ty==='f'||s.ty==='c'||s.ty==='h'){ctx.beginPath();ctx.arc(p.x,p.y,r*.42,0,7);ctx.fillStyle=s.ty==='f'?col.acc:col.txt;ctx.fill()}
    if(s.ty==='h'){ctx.beginPath();ctx.arc(p.x,p.y,r+3.5,0,7);ctx.lineWidth=2;ctx.strokeStyle=col.txt;ctx.stroke()}
    if(on){ctx.beginPath();ctx.arc(p.x,p.y,r+6+Math.sin(T/300)*1.5,0,7);ctx.lineWidth=1.5;ctx.strokeStyle='rgba('+col.rgb+',.5)';ctx.stroke()}
    if(S<520&&!on)return;ctx.font='700 '+Math.max(12,Math.round(R/24))+'px '+(document.documentElement.lang==='ar'?"'Markazi Text',serif":"'Courier Prime',monospace");ctx.fillStyle=col.txt;ctx.textAlign='center';ctx.fillText(s.n,p.x,p.y-r-8)});
  if(vis)raf=requestAnimationFrame(draw)}
function showCard(k){cur=k;var s=sites[k],n=routes.filter(function(r){return r.a===k||r.b===k}).length;
  card.innerHTML='<b>'+s.n+'</b><span class="ty">'+t.types[s.ty]+'</span><div class="sh">'+n+' '+t.ships+'</div>';card.classList.remove('sw');void card.offsetWidth;card.classList.add('sw')}
function near(x,y){var b=-1,bd=22;sites.forEach(function(s,k){if(!s.p||s.p.z<=0)return;var d=Math.hypot(s.p.x-x,s.p.y-y);if(d<bd){bd=d;b=k}});return b}
var sx=0,sy=0,moved=false;
cv.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,lo:lo0,la:la0,t:e.timeStamp};moved=false;sx=e.clientX;sy=e.clientY});
addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();
  if(!drag){if(e.target===cv){var h=near(e.clientX-r.left,e.clientY-r.top);if(h!==hover){hover=h;cv.style.cursor=h>=0?'pointer':''}}return}
  var dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.hypot(dx,dy)>5){moved=true;cv.classList.add('drag')}if(!moved)return;
  var nl=drag.lo-dx/R;vx=(nl-lo0)*.6;lo0=nl;la0=Math.max(-.2,Math.min(1.05,drag.la+dy/R))},{passive:true});
addEventListener('pointerup',function(e){if(!drag)return;var r=cv.getBoundingClientRect();if(!moved){var k=near(e.clientX-r.left,e.clientY-r.top);if(k>=0)showCard(k)}drag=null;cv.classList.remove('drag')});
size();showCard(0);
axOnView(root,function(v){vis=v;if(v&&!raf)raf=requestAnimationFrame(draw)},'120px');
addEventListener('resize',function(){size();if(!raf)raf=requestAnimationFrame(draw)});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(!raf)raf=requestAnimationFrame(draw)});
})();

/* 4. a laptop and a Samsung phone you turn by hand */
(function(){
var root=document.querySelector('.dv');if(!root)return;
var stage=root.querySelector('.dv-stage'),world=root.querySelector('.dv-world'),seg=[].slice.call(root.querySelectorAll('.dv-seg button'));
var ry=axRTL?14:-14,rx=14,d=null,vis=false,raf=0,idle=0,t0=performance.now();
function apply(){world.style.transform='rotateX('+rx+'deg) rotateY('+ry+'deg)'}
apply();
seg.forEach(function(b){b.addEventListener('click',function(){root.setAttribute('data-v',b.getAttribute('data-v'));seg.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')})})});
stage.addEventListener('pointerdown',function(e){d={x:e.clientX,y:e.clientY,ry:ry,rx:rx,h:false};idle=e.timeStamp});
addEventListener('pointermove',function(e){if(!d)return;var dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.h){if(Math.abs(dx)<6&&Math.abs(dy)<6)return;d.h=Math.abs(dx)>Math.abs(dy);if(!d.h){d=null;return}stage.classList.add('drag')}
  ry=Math.max(-70,Math.min(70,d.ry+dx*.35));rx=Math.max(-10,Math.min(24,d.rx-dy*.12));apply()},{passive:true});
addEventListener('pointerup',function(e){if(!d)return;d=null;stage.classList.remove('drag');idle=e.timeStamp});
stage.addEventListener('dblclick',function(){ry=axRTL?14:-14;rx=14;apply()});
function sway(now){raf=0;if(!d&&!axReduce&&now-idle>2500){var a=Math.sin((now-t0)/2400)*.06;ry+=a;apply()}if(vis)raf=requestAnimationFrame(sway)}
axOnView(root,function(v){vis=v;if(v&&!raf)raf=requestAnimationFrame(sway)});
})();


/* ===== paper layer (Dec 28 evening) ===== */
/* globe legend marks, drawn the same way as on the globe */
function axMk(k){var a='var(--green-hi)',p='var(--panel)',x='var(--txt)',o='<svg class="mk" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">';
  if(k==='h')o+='<circle cx="12" cy="12" r="10" fill="none" stroke="'+x+'" stroke-width="2"/><circle cx="12" cy="12" r="6.5" fill="'+a+'" stroke="'+x+'" stroke-width="2"/><circle cx="12" cy="12" r="2.6" fill="'+x+'"/>';
  else o+='<circle cx="12" cy="12" r="7" fill="'+((k==='w'||k==='f')?p:a)+'" stroke="'+x+'" stroke-width="2"/>'+(k==='f'?'<circle cx="12" cy="12" r="3" fill="'+a+'"/>':k==='c'?'<circle cx="12" cy="12" r="3" fill="'+x+'"/>':'');
  return o+'</svg>'}

/* one picture view for the whole page: it grows out of what you pressed and goes back into it */
(function(){
var close=document.documentElement.lang==='ar'?'إغلاق':'Close',open=null;
function rect(el){var r=el.getBoundingClientRect();return {top:r.top,left:r.left,width:Math.max(40,r.width),height:Math.max(40,r.height)}}
function put(el,r){el.style.top=r.top+'px';el.style.left=r.left+'px';el.style.width=r.width+'px';el.style.height=r.height+'px'}
function target(tall){var h=Math.min(innerHeight*.86,tall?760:620),w=tall?Math.min(innerWidth*.92,h*.5):Math.min(1120,innerWidth*.94);if(!tall)h=Math.min(h,w*.62+50);return {top:(innerHeight-h)/2,left:(innerWidth-w)/2,width:w,height:h}}
window.axLbx=function(from,cap,shot){if(open)return;var src=from.currentSrc||from.src,tall=false;
  var bg=document.createElement('div');bg.className='lbx-bg';var x=document.createElement('div');x.className='lbx';x.setAttribute('role','dialog');x.setAttribute('aria-modal','true');x.setAttribute('aria-label',cap||'');
  x.innerHTML='<img alt="" '+(shot?'data-shot="'+shot+'" ':'')+'src="'+(src||'')+'">'+(cap?'<div class="lbx-cap">'+cap+'</div>':'')+'<button class="xp-x cl" type="button" aria-label="'+close+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  document.body.appendChild(bg);document.body.appendChild(x);if(shot&&window.axShotSync)axShotSync();
  var im=x.querySelector('img');tall=/android|phone/.test(shot||src||'');
  put(x,rect(from));document.documentElement.style.overflow='hidden';
  requestAnimationFrame(function(){requestAnimationFrame(function(){bg.classList.add('on');put(x,target(tall))})});
  open={from:from,x:x,bg:bg,tall:tall};var b=x.querySelector('.xp-x');b.focus({preventScroll:true});b.addEventListener('click',hide);bg.addEventListener('click',hide)};
function hide(){if(!open)return;var o=open;open=null;o.bg.classList.remove('on');put(o.x,rect(o.from));
  setTimeout(function(){o.x.remove();o.bg.remove();document.documentElement.style.overflow=''},470)}
document.addEventListener('keydown',function(e){if(e.key==='Escape')hide()});
addEventListener('resize',function(){if(open)put(open.x,target(open.tall))});
/* WorkDrop: each capability opens its own screen */
document.addEventListener('click',function(e){var b=e.target.closest('.wdp');if(!b)return;var sh=b.getAttribute('data-shot-open'),p=sh.split('/');
  var img=new Image();img.src='assets/img/'+(p[1]==='android'?'phone':'app')+'/home.webp';
  axLbx(b,b.textContent,p[0]+'/'+p[1]+'/'+(document.documentElement.lang==='ar'?'arabic':'english')+'/'+(document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light')+'/'+p[2])});
})();

/* classic buttons: the base stays, the face follows the pointer and presses into it */
(function(){
var sel='.btn,.cl',fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
[].forEach.call(document.querySelectorAll('.lng,.thm,.to-top,.tog,.pick-rail,.dv-seg,.bn-nav button,.ver .how,.wdp,.ky-hints button,.qpre button,.faq-more'),function(b){b.classList.add('cl')});
if(!fine)return;
document.addEventListener('pointermove',function(e){var b=e.target.closest&&e.target.closest(sel);if(!b)return;var r=b.getBoundingClientRect(),
  x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,lim=Math.min(4,r.height/10);
  b.style.setProperty('--tx',(x*lim*1.6).toFixed(1)+'px');b.style.setProperty('--ty',(y*lim*1.2).toFixed(1)+'px')},{passive:true});
document.addEventListener('pointerout',function(e){var b=e.target.closest&&e.target.closest(sel);if(b&&!b.contains(e.relatedTarget)){b.style.setProperty('--tx','0px');b.style.setProperty('--ty','0px')}});
})();

/* a key click, made in the page (no recording), only when a key is pressed */
var axClick=(function(){var ac=null,buf=null;
  return function(soft){try{if(!ac){var C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();var n=Math.floor(ac.sampleRate*.04);buf=ac.createBuffer(1,n,ac.sampleRate);var d=buf.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,5)}
    if(ac.state==='suspended')ac.resume();var t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=buf;s.playbackRate.value=.85+Math.random()*.3;
    f.type='bandpass';f.frequency.value=soft?1800:2600+Math.random()*700;f.Q.value=1.1;g.gain.setValueAtTime(soft?.22:.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);
    s.connect(f);f.connect(g);g.connect(ac.destination);s.start(t);
    var o=ac.createOscillator(),og=ac.createGain();o.frequency.value=soft?140:170;og.gain.setValueAtTime(soft?.06:.12,t);og.gain.exponentialRampToValueAtTime(.001,t+.035);o.connect(og);og.connect(ac.destination);o.start(t);o.stop(t+.04)}catch(x){}}})();
(function(){var root=document.querySelector('.ky');if(!root)return;var vis=false;axOnView(root,function(v){vis=v});
  root.addEventListener('pointerdown',function(e){if(e.target.closest('.ky-k,.ky-hints button'))axClick()});
  document.addEventListener('keydown',function(e){if(vis&&!e.repeat)axClick()})})();

/* devices: the laptop keys press, the phone buttons press and change the volume */
(function(){
var root=document.querySelector('.dv');if(!root)return;
var kb=root.querySelector('.lap-keys');if(kb){var h='';for(var i=0;i<56;i++)h+='<button type="button" tabindex="-1"></button>';h+='<button type="button" tabindex="-1"></button><button type="button" tabindex="-1"></button><button type="button" class="sp" tabindex="-1"></button><button type="button" tabindex="-1"></button><button type="button" tabindex="-1"></button>';kb.innerHTML=h;
  kb.addEventListener('pointerdown',function(e){var b=e.target.closest('button');if(!b)return;e.stopPropagation();b.classList.add('dn');axClick(true);setTimeout(function(){b.classList.remove('dn')},140)})}
var vol=root.querySelector('.phn-vol'),bar=vol&&vol.querySelector('i'),off=root.querySelector('.phn-off'),lv=40,tm=0;
[].forEach.call(root.querySelectorAll('.phn-btn'),function(b){b.addEventListener('pointerdown',function(e){e.stopPropagation();b.classList.add('prs');
    if(b.classList.contains('pw')){if(off)off.classList.toggle('on')}else if(vol){lv=Math.max(0,Math.min(100,lv+(b.classList.contains('up')?10:-10)));bar.style.height=lv+'%';vol.classList.add('on');clearTimeout(tm);tm=setTimeout(function(){vol.classList.remove('on')},1400)}});
  ['pointerup','pointerleave','pointercancel'].forEach(function(ev){b.addEventListener(ev,function(){b.classList.remove('prs')})})});
})();

/* everything connected: tiles around the core, a line from each tile, light runs along the line you pick */
(function(){
var bt=document.querySelector('.bt');if(!bt)return;
var svg=bt.querySelector('.bt-svg'),core=bt.querySelector('.bt-c'),line=bt.querySelector('.bt-line'),tiles=[].slice.call(bt.querySelectorAll('.bt-t')),idle=line.textContent,paths=[],cur=-1,NS='http://www.w3.org/2000/svg';
function draw(){svg.innerHTML='';paths=[];if(getComputedStyle(svg).display==='none')return;var b=bt.getBoundingClientRect(),c=core.getBoundingClientRect(),cx=c.left+c.width/2-b.left,cy=c.top+c.height/2-b.top;
  tiles.forEach(function(t,i){var r=t.getBoundingClientRect(),x=r.left+r.width/2-b.left,y=r.top+r.height/2-b.top,mx=(x+cx)/2;
    var p=document.createElementNS(NS,'path');p.setAttribute('d','M'+x+' '+y+' C'+mx+' '+y+' '+mx+' '+cy+' '+cx+' '+cy);svg.appendChild(p);paths.push(p);
    if(!axReduce){var d=document.createElementNS(NS,'circle');d.setAttribute('r','4');var m=document.createElementNS(NS,'animateMotion');m.setAttribute('dur',(3.2+i*.3).toFixed(1)+'s');m.setAttribute('repeatCount','indefinite');m.setAttribute('path',p.getAttribute('d'));d.appendChild(m);svg.appendChild(d)}});
  if(cur>=0&&paths[cur])paths[cur].classList.add('on')}
function pick(i,stay){cur=i;tiles.forEach(function(t,k){t.classList.toggle('on',k===i)});paths.forEach(function(p,k){p.classList.toggle('on',k===i)});
  line.textContent=i<0?idle:tiles[i].getAttribute('data-line');line.classList.remove('sw');void line.offsetWidth;line.classList.add('sw')}
tiles.forEach(function(t,i){t.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')pick(i)});t.addEventListener('focus',function(){pick(i)});t.addEventListener('click',function(){pick(cur===i&&!matchMedia('(hover:hover)').matches?-1:i)});
  t.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(i)}})});
bt.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')pick(-1)});
draw();addEventListener('resize',draw);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(draw);setTimeout(draw,800);
})();

/* production: after the batch is released it is packed, shipped and sold at a branch */
(function(){
var rig=document.querySelector('.rig'),go=rig&&rig.querySelector('.go');if(!go)return;var ar=document.documentElement.lang==='ar';
var BR=ar?['فرع القاهرة','فرع الدار البيضاء','فرع دبي']:['Cairo branch','Casablanca branch','Dubai branch'],k=0;
var L=ar?{pack:'تعبئة في طرد',road:'في الطريق',sold:'بيعت',out:function(q,u,b,s,p){return 'بيعت <b>'+q+'</b> '+u+' في '+b+' بمبلغ <b dir="ltr">$'+s+'</b>، والربح <b dir="ltr">$'+p+'</b>. كل ذلك رحل إلى حساباتك وحده.'}}
 :{pack:'Packed',road:'On the way',sold:'Sold',out:function(q,u,b,s,p){return 'Sold <b>'+q+'</b> '+u+' at the '+b+' for <b>$'+s+'</b>, with <b>$'+p+'</b> profit. All of it posted to your accounts by itself.'}};
var I={box:'<path d="M3 8 12 3.5 21 8v8.5L12 21 3 16.5z"/><path d="M3 8l9 4.5L21 8M12 12.5V21M7.5 5.7l9 4.6"/>',truck:'<path d="M2 6h11v10H2zM13 9h4.5L21 12.5V16h-8"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',shop:'<path d="M3 9.5 4.5 4h15L21 9.5"/><path d="M4 9.5V20h16V9.5"/><path d="M3 9.5c0 1.5 1.3 2.5 3 2.5s3-1 3-2.5c0 1.5 1.3 2.5 3 2.5s3-1 3-2.5c0 1.5 1.3 2.5 3 2.5s3-1 3-2.5"/><path d="M10 20v-5h4v5"/>'};
function ic(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+I[n]+'</svg>'}
var box=document.createElement('div');box.className='ship';box.setAttribute('aria-live','polite');
box.innerHTML='<div class="ship-track"><span class="ship-box" aria-hidden="true">'+ic('box').replace('stroke="currentColor"','stroke="currentColor" style="color:var(--txt);background:rgba(var(--mk),.9);border:2px solid var(--txt);border-radius:9px;padding:5px;box-sizing:border-box;width:38px;height:38px"')+'</span>'+
 '<div class="ship-st"><i>'+ic('box')+'</i><span>'+L.pack+'</span></div><div class="ship-st"><i>'+ic('truck')+'</i><span>'+L.road+'</span></div><div class="ship-st"><i>'+ic('shop')+'</i><span class="ship-b"></span></div></div><p class="ship-out"></p>';
var stamp=rig.querySelector('.stamp');stamp.parentNode.insertBefore(box,stamp.nextSibling);
var st=[].slice.call(box.querySelectorAll('.ship-st')),pk=box.querySelector('.ship-box'),out=box.querySelector('.ship-out'),bn=box.querySelector('.ship-b'),tm=[];
var side=document.documentElement.dir==='rtl'?'right':'left';
go.addEventListener('click',function(){if(go.disabled)return;tm.forEach(clearTimeout);tm=[];var b=BR[k++%BR.length];bn.textContent=b;
  var q=+document.getElementById('qty').value,cost=parseFloat((document.getElementById('r-cost').getAttribute('data-v'))||0),sale=Math.round(cost*1.42),fmt=function(n){return n.toLocaleString('en-US')};
  out.innerHTML='';st.forEach(function(s){s.classList.remove('on')});pk.style.transition='none';pk.style[side]='12%';void pk.offsetWidth;pk.style.transition='';box.classList.add('on');
  var step=function(i,at){tm.push(setTimeout(function(){st[i].classList.add('on');if(i>0)pk.style[side]=(12+i*38)+'%';if(i===2)tm.push(setTimeout(function(){out.innerHTML=L.out(fmt(q),rig.getAttribute('data-unit'),b,fmt(sale),fmt(sale-Math.round(cost)))},900))},at))};
  step(0,250);step(1,1100);step(2,2300)});
})();
