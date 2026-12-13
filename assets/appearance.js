(()=>{
 const html=document.documentElement;
 const key='mt60.palette', compactKey='mt60.compact';
 const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
 const put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
 function paint(tone){
   if(['blue','navy','oled'].includes(tone))html.dataset.msTone=tone;
   else delete html.dataset.msTone;
 }
 paint(read(key)??'oled');
 if(read(compactKey)==='on')html.classList.add('ms-compact');
 document.addEventListener('DOMContentLoaded',()=>{
   const launch=document.getElementById('msAppearance');
   const legacy=document.getElementById('statementLook');
   if(!launch)return;
   const classic=()=>document.body.classList.contains('statement-look');
   if(legacy){
     if(classic())html.classList.remove('ms-compact');
     legacy.addEventListener('click',()=>{
       html.classList.remove('ms-compact');
       put(compactKey,'off');
     });
   }
   launch.onclick=()=>{
     const old=html.dataset.msTone||'', wasCompact=html.classList.contains('ms-compact'), wasStatement=classic();
     const dialog=document.createElement('dialog');
     dialog.id='msPicker';
     dialog.setAttribute('aria-labelledby','msTitle');
     dialog.innerHTML='<h2 id="msTitle">Appearance</h2><p>Color theme</p><div id="msColors"></div>'+
       (legacy?'<p>W-2 layout · Compact uses desktop width</p><div id="msLayouts"></div>':'')+
       '<div class="actions"><button type="button">Cancel</button><button type="button">Apply</button></div>';
     document.body.append(dialog);
     function layout(id){
       html.classList.toggle('ms-compact',id==='compact');
       document.body.classList.toggle('statement-look',id==='statement');
       legacy?.setAttribute('aria-pressed',String(id==='statement'));
     }
     function options(target,list,active,action){
       const group=dialog.querySelector(target);
       for(const [id,name] of list){
         const b=document.createElement('button');
         b.type='button';b.textContent=name;
         if(target==='#msColors' && id){
           const swatch=document.createElement('i');swatch.className='sw-'+id;b.prepend(swatch);
         }
         b.setAttribute('aria-pressed',String(active===id));
         b.onclick=()=>{
           for(const other of group.children)other.setAttribute('aria-pressed',String(other===b));
           action(id);
         };
         group.append(b);
       }
     }
     options('#msColors',[['','Default'],['blue','Blue'],['navy','Dark Blue'],['oled','OLED']],old,paint);
     if(legacy)options('#msLayouts',[['classic','Classic'],['statement','Statement'],['compact','Compact']],wasCompact?'compact':wasStatement?'statement':'classic',layout);
     const [cancel,apply]=dialog.querySelectorAll('.actions button');
     cancel.onclick=()=>dialog.close();
     apply.onclick=()=>{
       put(key,html.dataset.msTone||'');
       if(legacy){
         put(compactKey,html.classList.contains('ms-compact')?'on':'off');
         put('mt60.statement.w2',classic()?'on':'off');
       }
       dialog.close('save');
     };
     dialog.onclose=()=>{
       if(dialog.returnValue!=='save'){
         paint(old);
         if(legacy)layout(wasCompact?'compact':wasStatement?'statement':'classic');
       }
       dialog.remove();
     };
     dialog.showModal();
   };
 });
})();
