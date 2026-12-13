window.suiteTools={
 'Loan tools':[
 ['application-guide','Application guide','Branching questions and call notes'],
 ['bank-statements','Bank statement income','12 or 24 months · deposits & transfers'],
 ['batch-organizer','Batch organizer','Rename, split, combine & export PDF files'],
 ['document-review','Review & conditions','Review documents and track open items'],
 ['contractor-bid','203(k) bid builder','Contractor, costs, labor and materials'],
 ['ai-settings','AI connections','Providers, models and prompt templates'],
 ['mortgage-chat','Mortgage chat','Ask questions using your guidelines']],
 Income:[
 ['income-calculator','Income calculator','W-2, business, rental, assets & DTI'],
 ['quick-income','Quick income','Income worksheet'],
 ['ai-income','Income reader','Extract figures from documents'],
 ['income-calculator-standalone','Offline income','Single-file calculator']],
 Loans:[
 ['quick','Quick quote','Payments, amortization & comparisons'],
 ['loan-suite-quote','Loan quote','Scenario setup & payment breakdown'],
 ['loan-suite-qualify','Qualify','Debt ratios & qualification'],
 ['loan-suite-max-mortgage','Max mortgage','Explore borrowing limits'],
 ['loan-suite-credit','Credit','Liabilities & credit review'],
 ['loan-suite-scenarios','Scenarios','Compare saved loans and history'],
 ['loan-suite-summary','Summary','Review loan results'],
 ['loan-suite-mortgage-rates','Mortgage rates','Rate reference'],
 ['loan-suite-setup','Setup','Configure loan assumptions'],
 ['loan-suite-advanced','Advanced','Review rule tables']],
 Property:[
 ['property','Property lookup','Research an address'],
 ['loan-suite-property','Loan property','Subject property details'],
 ['loan-suite-rental','Rental','Rental property cash flow'],
 ['loan-suite-renovation','Renovation','Project costs and financing'],
 ['renovation-suite','Renovation suite','Dedicated renovation workspace']],
 Closing:[
 ['loan-suite-closing-costs','Closing costs','Fees & cash to close'],
 ['loan-suite-escrow','Escrow','Review escrow estimates'],
 ['loan-suite-taxes-proration','Taxes & proration','Tax adjustments'],
 ['loan-suite-draft-le','Draft loan estimate','Preview, print or save PDF']],
 Documents:[
 ['earnings','Earnings statement','TriNet paystub drafts, YTD & payroll review'],
 ['voe','Employment verification','Form 1005 · VOE & historical earnings'],
 ['doc-organizer','Document organizer','Split, combine & rename files'],
 ['loan-suite-contract-le','Contract reader','Purchase agreement, LE & disclosure'],
 ['loan-suite-documents-ocr','Document OCR','Read scanned files'],
 ['loan-suite-documents-worksheets','Worksheets','Generate loan documents'],
 ['handwriting','Handwriting','Handwriting tools']],
 Suite:[
 ['full-suite','Full suite','Loans and income together'],
 ['loan-suite-encompass','Encompass','Loan data transfer'],
 ['guidelines','Guidelines','Agency references'],
 ['pages','All pages','Classic directory & utilities']]
};
(()=>{
 const tools=window.suiteTools;
 const current=location.pathname.split('/').pop().replace(/\.html$/,'')||'index';
 const icons={
 home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
 cash:'M3 6h18v13H3zM3 10h18M7 15h3',
 file:'M3 5h7l2 3h9v12H3zM7 12h10m-10 4h7',
 calc:'M5 2h14v20H5zM8 6h8v3H8zM9 13h.4m5.6 0h.4M9 17h.4m5.6 0h.4',
 loan:'M3 6h18M4 6l8-4 8 4M6 10v8m6-8v8m6-8v8M3 21h18',
 guide:'M3 4q6-2 9 2 3-4 9-2v16q-6-2-9 1-3-3-9-1zM12 6v15',
 compare:'M3 6h17l-4-4m4 16H3l4 4M3 6v5m17 7v-5',
 next:'M6 18 18 6H7m11 0v11',
 menu:'M3 6h18M3 12h18M3 18h18'
 };
 const svg=id=>'<svg class="msIcon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>';
 const entries=Object.values(tools).flat();
 const link=(id,label,icon)=>'<a href="'+id+'.html"'+(current===id?' aria-current="page"':'')+'>'+svg(icon)+label+'</a>';
 const brand='<a class="msBrand" href="index.html"><b>'+svg('home')+'</b>MTG Calc <small>2.0</small></a>';
 const all='<button type="button" class="msAll" data-all-tools>'+svg('grid')+'All tools <kbd>Alt K</kbd></button>';
 function goSync(event){
  if(event.target.closest('a'))try{window.MtgcalcSync?.syncNow()}catch{}
 }
 function openMenu(worksheets=false){
   if(document.querySelector('#msMenu'))return;
   const d=document.createElement('dialog');
   d.id='msMenu';d.setAttribute('aria-label',worksheets?'Worksheets':'All tools');
   d.innerHTML='<div class="msMenuHead"><strong>'+(worksheets?'Worksheets':'All tools')+'</strong><button type="button" aria-label="Close">×</button></div><input type="search" aria-label="Search tools" placeholder="Find a calculator, document or tool" autofocus><div class="msChoices"></div>';
   const input=d.querySelector('input'),list=d.lastElementChild;
   d.querySelector('button').onclick=()=>d.close();
   d.onclose=()=>d.remove();
   d.addEventListener('click',goSync);
   function render(){
    list.replaceChildren();
    if(worksheets){
      input.hidden=true;
      for(const tab of document.querySelectorAll('#tabbar .tab')){
        if(getComputedStyle(tab).display==='none'||tab.hidden)continue;
        const b=document.createElement('button');b.textContent=tab.querySelector('span')?.textContent||tab.innerText;
        b.setAttribute('aria-pressed',String(tab.classList.contains('active')));
        b.onclick=()=>{d.close();tab.click()};list.append(b);
      }
      return;
    }
    const words=input.value.trim().toLowerCase().split(/\s+/);
    let pins=[];
    try{pins=JSON.parse(localStorage.getItem('mt60.pins'))||[]}catch{}
    const groups={'Workspace':[['index','Workspace','Home and pinned tools'],...entries.filter(v=>pins.includes(v[0]))],...tools};
    const seen=new Set();
    for(const [group,items] of Object.entries(groups)){
      const matches=items.filter(([id,title,detail])=>!seen.has(id)&&words.every(w=>(group+' '+id+' '+title+' '+detail).toLowerCase().includes(w)));
      if(!matches.length)continue;
      const h=document.createElement('h3');h.textContent=group;list.append(h);
      for(const [id,title,detail] of matches){
       seen.add(id);const a=document.createElement('a');a.href=id+'.html';a.textContent=title;
       if(id===current)a.setAttribute('aria-current','page');
       const s=document.createElement('small');s.textContent=detail;a.append(s);list.append(a);
      }
    }
    if(!seen.size)list.textContent='No matches. Try income, quote or documents.';
    list.scrollTop=0;
   }
   input.oninput=render;
   input.onkeydown=e=>{
     if(e.key==='Enter'){e.preventDefault();list.querySelector('a')?.click()}
     if(e.key==='ArrowDown'){e.preventDefault();list.querySelector('a')?.focus()}
   };
   d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}};
   document.body.append(d);render();d.showModal();
 }
 function mount(){
   const home=document.body.classList.contains('ms-home');
   const tabs=document.querySelector('body > nav.tabbar #tabbar');
   const dock=document.getElementById('mtgcalcPageNav');
   if(home){
    const side=document.querySelector('body>aside');
    side.querySelector('strong').outerHTML=brand;
    side.querySelector('nav').innerHTML=all+'<h3>Workspace</h3>'+link('index','Overview','home')+link('quick','Quick quote','calc')+link('income-calculator','Income','cash')+link('loan-suite-quote','Loan suite','loan')+link('doc-organizer','Documents','file')+'<h3>Review</h3>'+link('loan-suite-scenarios','Scenarios','compare')+link('guidelines','Guidelines','guide')+link('full-suite','Full suite','grid');
    const start=document.createElement('div');start.id='msStart';
    const paths=[['application-guide','Start application','Guided questions','guide'],['income-calculator','Calculate income','W-2, business & rental','cash'],['loan-suite-quote','Build a quote','Loan terms & payment','calc'],['document-review','Review conditions','Documents & follow-up','file']];
    start.innerHTML=paths.map(([id,name,hint,icon])=>'<a href="'+id+'.html"><b>'+svg(icon)+'</b>'+svg('next')+'<strong>'+name+'</strong><small>'+hint+'</small></a>').join('');
    document.querySelector('main header').after(start);
    document.querySelector('main header span').textContent='Loan origination';
    document.querySelector('main header').insertAdjacentHTML('beforeend',all);
    document.getElementById('find').onclick=()=>openMenu();
   }
   if(tabs){
     document.body.classList.add('msIncome');
     const nav=tabs.parentElement;
     nav.setAttribute('aria-label','Income worksheets');
     nav.insertAdjacentHTML('afterbegin','<div class="msRailTop">'+brand+all+'<button id="msFind" type="button">'+svg('search')+'Find a field<kbd>Ctrl K</kbd></button><h3>Worksheets</h3></div>');
     nav.insertAdjacentHTML('beforeend','<div class="msRailEnd"><h3>Loan file</h3>'+link('quick','Quick quote','calc')+link('loan-suite-quote','Loan suite','loan')+link('bank-statements','Bank statements','cash')+link('guidelines','Guidelines','guide')+'</div>');
     nav.addEventListener('click',goSync);
     document.getElementById('msFind').onclick=()=>window.MTSearch?window.MTSearch.open():openMenu();
     const mobile=document.createElement('div');mobile.id='msMobile';mobile.className='no-print';
     mobile.innerHTML=brand+'<button type="button" id="msSheets">'+svg('menu')+'Worksheets</button>'+all;
     document.body.prepend(mobile);
     document.getElementById('msSheets').onclick=()=>openMenu(true);
     const sync=()=>{for(const t of tabs.querySelectorAll('.tab'))t.classList.contains('active')?t.setAttribute('aria-current','page'):t.removeAttribute('aria-current')};
     sync();new MutationObserver(sync).observe(tabs,{attributes:true,subtree:true,attributeFilter:['class'],childList:true});
   }
   if(!home&&!tabs){
    const holder=dock||document.getElementById('deskNav')||document.getElementById('suiteNav');
    if(holder&&!holder.querySelector('.msAll'))holder.insertAdjacentHTML('afterbegin',all);
    if(!holder)window.addEventListener('load',()=>document.getElementById('mtgcalcPageNav')?.insertAdjacentHTML('afterbegin',all),{once:true});
   }
   document.addEventListener('click',e=>{if(e.target.closest('[data-all-tools]'))openMenu()});
   document.addEventListener('keydown',e=>{if(e.altKey&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){e.preventDefault();openMenu()}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
