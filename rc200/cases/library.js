'use strict';
const $=id=>document.getElementById(id), aside=document.querySelector('aside'),modal=document.querySelector('dialog');
let all=[],rows=[],current;
const slug=()=>location.hash.slice(1).toUpperCase();
function openList(yes){
 aside.classList.toggle('opened',yes);
 $('browse').setAttribute('aria-expanded',yes);
 $('browse').textContent=(yes?'Hide list':'Browse tasks')+' ('+rows.length+') '+(yes?'−':'+');
}
function show(t,write=true){
 current=t;
 $('task').hidden=!t;$('empty').hidden=!!t;$('feedback').textContent='';
 document.title=(t?t.id+' · '+t.title:'Task library')+' | ScrutinyBench-200 · ScrutinyBench';
 const active=$('list').querySelector('[aria-current]');
 if(active)active.removeAttribute('aria-current');
 if(!t)return;
 if(write&&slug()!==t.id)history.replaceState(null,'','#'+t.id);
 const entry=$('list').querySelector('[href="#'+t.id+'"]');
 entry.setAttribute('aria-current','true');
 const pane=$('list'),r=entry.getBoundingClientRect(),v=pane.getBoundingClientRect();
 if(r.top<v.top||r.bottom>v.bottom)pane.scrollTop+=r.top-v.top-40;
 const i=rows.indexOf(t);
 $('prev').disabled=i===0;$('next').disabled=i===rows.length-1;
 $('id').textContent=t.id+'  ·  '+t.category;
 $('heading').textContent=t.title;$('prompt').textContent=t.prompt;
 $('gallery').replaceChildren();
 t.images.forEach((file,i)=>{
  const label='Image '+String.fromCharCode(65+i), fig=document.createElement('figure'),btn=document.createElement('button'),im=new Image(),cap=document.createElement('figcaption');
  im.src='inputs/'+file;im.alt=t.id+' · '+label;im.decoding='async';btn.setAttribute('aria-label','Expand '+label);
  cap.textContent=label+' · Select to enlarge';
  btn.onclick=()=>{$('large').className='';$('large').src=im.src;$('caption').textContent=im.alt;modal.showModal()};
  btn.append(im);fig.append(btn,cap);$('gallery').append(fig);
 });
}
function choose(t){
 if(!t)return;
 if(t.id!==slug())history.pushState(null,'','#'+t.id);
 openList(false);show(t);
 if($('task').getBoundingClientRect().top<0)$('task').scrollIntoView();
}
function filter(prefer=slug(),expand=false){
 const words=$('query').value.toLowerCase().trim().split(/\s+/);
 rows=all.filter(t=>(!$('category').value||t.category===$('category').value)&&(!$('media').value||Boolean(t.images.length)===($('media').value==='image'))&&words.every(w=>[t.title,t.id,t.prompt,t.category].join(' ').toLowerCase().includes(w)));
 $('total').textContent=rows.length+' of '+all.length;
 $('list').replaceChildren();
 for(const t of rows){
  const a=document.createElement('a'),span=document.createElement('span'),title=document.createElement('strong');
  a.href='#'+t.id;a.className='entry';span.textContent=t.id+' · '+t.category;title.textContent=t.title;
  if(t.images.length)span.insertAdjacentHTML('beforeend','<svg width="17" height="15" aria-label="Includes images" viewBox="0 0 18 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1" y="1" width="16" height="14" rx="2"/><circle cx="6" cy="5" r="1.3"/><path d="M2 13l5-5 3 3 3-4 4 5"/></svg>');
  a.append(span,title);
  a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();choose(t)};
  $('list').append(a);
 }
 openList(expand&&rows.length>1&&matchMedia('(max-width:760px)').matches);
 show(rows.find(t=>t.id===prefer)||rows[0]);
}
function reset(prefer=''){
 for(const id of ['query','category','media'])$(id).value='';
 filter(prefer);
}
async function copy(value){
 try{await navigator.clipboard.writeText(value);$('feedback').textContent='Copied';}
 catch{window.prompt('Copy this text',value)}
}
$('copy').onclick=()=>copy(current.prompt);
$('link').onclick=()=>copy(new URL('#'+current.id,location.href).href);
$('close').onclick=()=>modal.close();$('large').onclick=()=>$('large').classList.toggle('zoom');
$('prev').onclick=()=>choose(rows[rows.indexOf(current)-1]);$('next').onclick=()=>choose(rows[rows.indexOf(current)+1]);
$('browse').onclick=()=>openList(!aside.classList.contains('opened'));
$('reset').onclick=$('clear').onclick=()=>reset();
for(const id of ['query','category','media'])$(id).oninput=()=>filter('',true);
window.onhashchange=()=>{const t=rows.find(t=>t.id===slug());if(t)show(t,false);else reset(slug())};
fetch('tasks.json').then(r=>r.json()).then(data=>{
 all=data;
 for(const c of [...new Set(all.map(t=>t.category))].sort())$('category').add(new Option(c,c));
 reset(slug());
}).catch(()=>{$('task').hidden=true;$('empty').hidden=false;$('empty').textContent='The library could not load. Please refresh this page.'});
