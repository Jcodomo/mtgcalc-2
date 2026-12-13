(() => {
  const key='mt60.wageReview';
  const fields=['base','ot','comm','bonus'];
  const labels=['Base','Overtime','Commission','Bonus'];
  const number=v=>{
    const raw=String(v??'').trim();
    if(!raw)return 0;
    if(!/^[+]?\$?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)$/.test(raw))return NaN;
    return Number(raw.replace(/[$,]/g,''));
  };
  if(document.getElementById('sendWage')){
    window.reviewWages=state=>{
      const voe='g_base_ytd' in state;
      const rows=fields.map(()=>[0,0,0]);
      const skipped=[];
      if(voe){
        fields.forEach((f,i)=>['ytd','py1','py2'].forEach((y,j)=>{
          rows[i][j]=number(state['g_'+f+'_'+y]);
        }));
      }else{
        for(const item of state.ytd_earnings){
          const name=String(item.desc||'').trim();
          const i=[/^(regular|base|salary|straight time)( pay| hours| earnings)?$/i,/^(ot|overtime)( pay)?$/i,/^commissions?$/i,/^bonus(es)?$/i].findIndex(rx=>rx.test(name));
          if(i<0){if(number(item.amount))skipped.push(name);continue}
          rows[i][0]+=number(item.amount);
        }
      }
      if(rows.flat().some(v=>!Number.isFinite(v)||v<0)||!rows.flat().some(Boolean)){
        alert('Enter positive earnings first. Check for invalid or negative amounts. Supported categories are regular pay, overtime, commission and bonus.');
        return;
      }
      if(skipped.length&&!confirm('These rows will be omitted. Continue?\n'+skipped.join(', ')))return;
      try{
        sessionStorage.setItem(key,JSON.stringify({voe,rows,time:Date.now()}));
        location.assign('income-calculator.html#review-wages');
      }catch{alert('Browser storage unavailable. Use the suite on a local web server.')}
    };
    return;
  }
  if(location.hash!=='#review-wages')return;
  window.addEventListener('load',()=>{
    let data;
    try{
      data=JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
    }catch{}
    if(!data||Date.now()-data.time>300000||data.rows?.length!==4||
      !data.rows.every(r=>Array.isArray(r)&&r.length===3&&r.every(n=>Number.isFinite(n)&&n>=0))){
      alert('No current transfer found. Open both tools on the same web server and retry.');
      return;
    }
    const d=document.createElement('dialog');
    d.style.cssText='background:white;color:#15313a;border:none;border-radius:16px;padding:24px;width:min(94vw,530px);font:15px/1.5 system-ui';
    d.innerHTML='<h2 style="color:#15313a">Review '+(data.voe?'Form 1005':'statement')+' earnings</h2>'+
      '<p>Confirm year order and amounts. Only these figures transfer. Enter dates, employer, pay rate and hours separately. This job starts excluded from qualifying income.</p>'+
      '<table style="width:100%;text-align:right;color:inherit"><thead><tr><th>Pay</th><th>YTD</th><th>Prior</th><th>2 yrs ago</th></tr></thead><tbody></tbody></table>'+
      '<p><label>Assign to <select><option value="1">Borrower 1</option><option value="2">Borrower 2</option></select></label></p>'+
      '<button type="button">Cancel</button> <button type="button">Add excluded job</button>';
    data.rows.forEach((row,i)=>{
      const tr=d.querySelector('tbody').insertRow();
      for(const v of [labels[i],...row.map(n=>n.toFixed(2))])tr.insertCell().textContent=v;
    });
    for(const el of d.querySelectorAll('button,select,td,th'))el.style.cssText='color:#15313a!important;background:#edf6f4!important;padding:7px;border:1px solid #bed5d3;border-radius:5px';
    d.style.overflow='auto';
    document.body.append(d);
    const [cancel,accept]=d.querySelectorAll('button');
    cancel.onclick=()=>d.close();
    accept.onclick=()=>{
      const job=newW2();
      job.use=false;
      job.b=Number(d.querySelector('select').value);
      job.hireDate=job.ytdThru='';
      fields.forEach((field,i)=>data.rows[i].forEach((n,j)=>job['y'+(j+1)][field]=Number(n.toFixed(2))));
      S.w2.push(job);
      renderW2();RECALC();switchTab('w2');d.close();
      toast('Excluded job added. Check dates and pay before enabling.');
    };
    d.showModal();
  });
})();
