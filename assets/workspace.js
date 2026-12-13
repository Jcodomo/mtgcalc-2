'use strict';
const $ = id => document.getElementById(id);
const money = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
let baseline=null, current=null;
function calculate(){
  let annual=0;
  for(const row of $('jobs').children){
    const freq=row.querySelector('select').value;
    const [pay,hours]=row.querySelectorAll('input');
    hours.disabled=hours.parentElement.hidden=freq!=='52h';
    annual+=Number(pay.value)*(hours.disabled?Number(freq):52*Number(hours.value));
  }
  const valid=!document.querySelector('section input:invalid') && Number.isFinite(annual);
  current=valid && annual>0 ? annual/12 : null;
  $('total').textContent=current?money.format(current):'—';
  $('year').textContent=current?money.format(annual):'—';
  const costs=Number($('housing').value)+Number($('debt').value);
  $('ratio').textContent=current && ($('housing').value || $('debt').value)?(100*costs/current).toFixed(2)+'%':'—';
  $('change').textContent=!valid?'Check the highlighted amounts.':baseline!==null && current?
    money.format(current-baseline)+' / mo vs. '+money.format(baseline):'';
  $('copy').disabled=$('baseline').disabled=!current;
  $('copy').textContent='Copy figures';
}
function addJob(){
  const row=$('job').content.firstElementChild.cloneNode(true);
  $('jobs').append(row);
  row.querySelector('button').onclick=()=>{row.remove();refresh()};
  refresh();
  return row;
}
function refresh(){
  for(const row of $('jobs').children)row.querySelector('button').hidden=$('jobs').childElementCount===1;
  calculate();
}
$('add').onclick=()=>addJob().querySelector('select').focus();
$('reset').onclick=()=>{
  baseline=null;
  $('housing').value=$('debt').value='';
  $('jobs').replaceChildren();
  addJob().querySelector('input').focus();
};
$('baseline').onclick=()=>{baseline=current;calculate()};
$('copy').onclick=async()=>{
  try {
    await navigator.clipboard.writeText('Estimated gross monthly income '+$('total').textContent+' | Annual '+$('year').textContent+' | Total DTI '+$('ratio').textContent);
    $('copy').textContent='Copied';
  }catch{$('copy').textContent='Clipboard unavailable'}
};
document.querySelector('section').oninput=calculate;
addJob();

const groups=window.suiteTools;
let pins=[],category='All';
try{
 const saved=JSON.parse(localStorage.getItem('mt60.pins'));
 if(Array.isArray(saved))pins=saved;
}catch{}
function button(name,action,pressed){
 const b=document.createElement('button');
 b.textContent=name;b.onclick=action;b.setAttribute('aria-pressed',pressed);
 return b;
}
// Build each tool once. Search only swaps matching nodes and never rebuilds pins.
const toolsIndex=[];
const emptyResult=document.createTextNode('No matching tools. Try a different category or search.');
function updatePins(){
 const links=[];
 for(const {id,title,a,star} of toolsIndex){
   const pinned=pins.includes(id);
   if(pinned){const link=a.cloneNode(false);link.textContent=title;links.push(link)}
   star.textContent=pinned?'★':'☆';
   star.title=(pinned?'Unpin ':'Pin ')+title;
   star.setAttribute('aria-label',star.title);
   star.setAttribute('aria-pressed',String(pinned));
 }
 $('pins').replaceChildren(...links);
 if(!links.length)$('pins').innerHTML='<span>Star a tool to pin it here.</span>';
}
for(const [group,list] of Object.entries(groups))for(const [id,title,detail] of list){
 const a=document.createElement('a'), card=document.createElement('article'), sub=document.createElement('small');
 a.href=id+'.html';a.textContent=title;sub.textContent=detail;a.append(sub);
 const star=button('☆',()=>{
   pins=pins.includes(id)?pins.filter(x=>x!==id):[...pins,id];
   try{localStorage.setItem('mt60.pins',JSON.stringify(pins))}catch{}
   updatePins();
 },false);
 star.id=id;card.append(a,star);
 toolsIndex.push({group,id,title,card,a,star,text:[group,title,detail,id].join(' ').toLowerCase()});
}
for(const key of ['All',...Object.keys(groups)]){
 $('categories').append(button(key,()=>{category=key;draw()},key===category));
}
function draw(){
 const words=$('filter').value.trim().toLowerCase().split(/\s+/);
 for(const b of $('categories').children){
   const active=String(b.textContent===category);
   if(b.getAttribute('aria-pressed')!==active)b.setAttribute('aria-pressed',active);
 }
 const cards=[];
 for(const t of toolsIndex)if((category==='All'||category===t.group)&&words.every(w=>t.text.includes(w)))cards.push(t.card);
 if(!cards.length)cards.push(emptyResult);
 const list=$('tools');
 if(cards.length!==list.childNodes.length||cards.some((c,i)=>list.childNodes[i]!==c))list.replaceChildren(...cards);
}
updatePins();
$('filter').oninput=()=>{category='All';draw()};
$('find').onclick=()=>$('filter').select();
document.addEventListener('keydown',e=>{
 if((e.key==='/'&&!e.target.matches('input,select'))||((e.ctrlKey||e.metaKey)&&e.key==='k')){
   e.preventDefault();$('filter').focus();$('filter').select();
 }
});
draw();

