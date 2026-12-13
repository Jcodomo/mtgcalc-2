(()=>{
 const key='mt60.conditions';
 let rows=[];
 try{rows=JSON.parse(sessionStorage.getItem(key)||'[]')}catch{}
 function save(){
   const count=rows.filter(row=>row.status!=='Cleared').length;
   $('openCount').textContent=count+' open · '+(rows.length-count)+' cleared';
   try{sessionStorage.setItem(key,JSON.stringify(rows))}catch{$('openCount').textContent+=' · Tab storage unavailable'}
 }
 function draw(){
   $('conditionRows').replaceChildren();
   for(const row of rows){
     const li=document.createElement('li'),label=document.createElement('span'),status=document.createElement('select'),remove=document.createElement('button');
     label.textContent=row.text+(row.due?' · Due '+row.due:'');
     status.setAttribute('aria-label','Status for '+row.text);
     for(const value of ['Open','Requested','Received','Cleared'])status.add(new Option(value,value));
     status.value=row.status;
     li.dataset.done=String(row.status==='Cleared');
     status.onchange=()=>{row.status=status.value;li.dataset.done=String(row.status==='Cleared');save()};
     remove.textContent='Remove';remove.className='btn ghost';
     remove.onclick=()=>{rows=rows.filter(r=>r!==row);draw()};
     li.append(label,status,remove);$('conditionRows').append(li);
   }
   save();
 }
 $('addCondition').onsubmit=e=>{
   e.preventDefault();
   const text=$('condition').value.trim();
   if(!text)return;
   rows.push({text,due:$('due').value,status:'Open'});
   draw();e.target.reset();$('condition').focus();
 };
 $('clearList').onclick=()=>{if(confirm('Remove all conditions for this tab?')){rows=[];draw()}};
 $('saveList').onclick=()=>download('conditions.json',JSON.stringify(rows,null,2),'application/json');
 draw();
})();
