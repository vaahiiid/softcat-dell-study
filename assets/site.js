(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var store={get:function(k,d){try{var v=localStorage.getItem('sdg.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem('sdg.'+k,JSON.stringify(v))}catch(e){}}};
var hdr=$('.hdr'),prog=$('.prog'),totop=$('.totop');
function onScroll(){var y=window.scrollY||0;if(hdr)hdr.classList.toggle('scrolled',y>8);
  if(prog){var h=document.documentElement.scrollHeight-innerHeight;prog.style.width=(h>0?Math.min(100,100*y/h):0)+'%'}
  if(totop)totop.classList.toggle('show',y>900)}
addEventListener('scroll',onScroll,{passive:true});onScroll();
if(totop)totop.onclick=function(){scrollTo({top:0,behavior:'smooth'})};

/* same-page anchors: scroll without navigating (works in previews too) */
function goTo(id,push){var el=document.getElementById(id);if(!el)return false;el.scrollIntoView({behavior:'smooth',block:'start'});
  try{history.replaceState(null,'','#'+id)}catch(e){}return true}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');
  if(h.charAt(0)==='#'&&h.length>1){if(goTo(h.slice(1))){e.preventDefault();closeAll()}}});
if(location.hash&&location.hash.length>1){setTimeout(function(){var el=document.getElementById(location.hash.slice(1));if(el)el.scrollIntoView({block:'start'});openExpFor(el)},80)}

/* overlays */
function openOv(id){var o=document.getElementById(id);if(!o)return;o.classList.add('open');document.body.style.overflow='hidden'}
function closeOv(id){var o=document.getElementById(id);if(!o)return;o.classList.remove('open');if(!$$('.ov.open').length)document.body.style.overflow=''}
function closeAll(){$$('.ov.open').forEach(function(o){closeOv(o.id)})}
$$('.ov').forEach(function(o){o.addEventListener('click',function(e){if(e.target.closest('[data-close]'))closeOv(o.id)})});
var mb=$('.mbtn');if(mb)mb.onclick=function(){openOv('sheet')};

/* explanations */
function setExp(el,open){el.classList.toggle('open',open);var b=el.querySelector('button');if(b)b.setAttribute('aria-expanded',open)}
function openExpFor(el){if(!el)return;var x=el.querySelector&&el.querySelector('.exp');if(x)setExp(x,true)}
var sw=$('.switch');
var expAll=store.get('expAll',true);
function applyAll(){$$('.exp').forEach(function(x){setExp(x,expAll)});if(sw){sw.classList.toggle('on',expAll);sw.setAttribute('aria-checked',expAll)}}
if($('.exp')){applyAll();
  $$('.exp>button').forEach(function(b){b.onclick=function(){var x=b.parentNode;setExp(x,!x.classList.contains('open'))}});
  if(sw)sw.onclick=function(){expAll=!expAll;store.set('expAll',expAll);applyAll()};}

/* scrollspy */
var toc=$$('.toc a[href^="#t-"]'),sel=$('.mtoc select');
if(toc.length&&'IntersectionObserver' in window){
  var map={};toc.forEach(function(a){map[a.getAttribute('href').slice(1)]=a});
  var cur=null;
  var io=new IntersectionObserver(function(ents){ents.forEach(function(en){if(en.isIntersecting){var id=en.target.id;if(cur!==id){cur=id;toc.forEach(function(a){a.classList.remove('on')});var a=map[id];if(a){a.classList.add('on');var ol=a.closest('ol');if(ol){var t=a.offsetTop-ol.clientHeight/2;ol.scrollTo({top:t,behavior:'smooth'})}}if(sel)sel.value=id}}})},{rootMargin:'-20% 0px -70% 0px'});
  $$('.topic,.intro').forEach(function(s){if(s.id)io.observe(s)});
}
if(sel)sel.onchange=function(){goTo(sel.value);openExpFor(document.getElementById(sel.value))};

/* search */
var S=window.SEARCH||[];
var q=$('#q'),res=$('#res'),hits=[],k0=0;
var COL={dell:'#0076CE',softcat:'#643466',role:'#D98A1E',people:'#2FA36B',cv:'#16111C'};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function hl(s,t){var r=esc(s);t.forEach(function(w){if(w.length<2)return;r=r.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>')});return r}
S.forEach(function(i){i._t=i.t.toLowerCase();i._l=i.l.toLowerCase();i._x=(i.x||'').toLowerCase()});
function doSearch(){var v=q.value.toLowerCase().trim(),t=v.split(/\s+/).filter(Boolean);
  if(!t.length){res.innerHTML='<div class="empty">Try “Titanium”, “QBR”, “PowerStore”, “rebate”, “GDT”…</div>';hits=[];return}
  var sc=[];S.forEach(function(i){var s=0;for(var j=0;j<t.length;j++){var w=t[j],a=i._t.indexOf(w)>=0,b=i._l.indexOf(w)>=0,c=i._x.indexOf(w)>=0;if(!a&&!b&&!c)return;s+=(a?10:0)+(b?4:0)+(c?1:0)}sc.push([s,i])});
  sc.sort(function(a,b){return b[0]-a[0]});hits=sc.slice(0,40).map(function(x){return x[1]});
  if(!hits.length){res.innerHTML='<div class="empty">Nothing found. Try a shorter word.</div>';return}
  k0=0;var h='';hits.forEach(function(i,k){var snip='';if(i.x){var p=i._x.indexOf(t[0]);var st=Math.max(0,p-60);snip=(st?'… ':'')+i.x.slice(st,st+180)+(i.x.length>st+180?' …':'')}
    h+='<a class="ri'+(k===0?' on':'')+'" href="'+i.h+'" data-k="'+k+'"><span class="rn" style="background:'+(COL[i.g]||'#16111C')+'">'+esc(i.n||'')+'</span><span><span class="rl">'+hl(i.l,t)+'</span><div class="rt">'+hl(i.t,t)+'</div>'+(snip?'<div class="rs">'+hl(snip,t)+'</div>':'')+'</span></a>'});
  res.innerHTML=h}
function openSearch(){openOv('search');q.value='';doSearch();q.focus();setTimeout(function(){q.focus()},40)}
if(q){q.addEventListener('input',doSearch);
  q.addEventListener('keydown',function(e){var rs=$$('#res .ri');if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();k0=Math.max(0,Math.min(rs.length-1,k0+(e.key==='ArrowDown'?1:-1)));rs.forEach(function(r,j){r.classList.toggle('on',j===k0)});if(rs[k0])rs[k0].scrollIntoView({block:'nearest'})}else if(e.key==='Enter'&&rs[k0]){rs[k0].click()}});
  res.addEventListener('click',function(e){var a=e.target.closest('a.ri');if(!a)return;var h=a.getAttribute('href'),i=h.indexOf('#'),page=h.slice(0,i<0?h.length:i),here=location.pathname.split('/').pop()||'index.html';
    if(i>=0&&(page===''||page===here)){e.preventDefault();closeOv('search');var id=h.slice(i+1);goTo(id);openExpFor(document.getElementById(id))}});}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-search]')){e.preventDefault();openSearch()}});
document.addEventListener('keydown',function(e){var typing=/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName);
  if(e.key==='Escape'){closeAll();return}
  if(typing)return;
  if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){if(q){e.preventDefault();openSearch()}}});

window.SD={openOv:openOv,closeOv:closeOv,store:store,goTo:goTo};
})();
