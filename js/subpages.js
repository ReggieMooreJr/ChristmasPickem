/* Family subpage behaviors restored from the original implementation.
   Keep the original family-letters/deals/events keys for existing browser data. */
(() => {
  'use strict';
  function read(key) {
    const items=JSON.parse(localStorage.getItem('family-'+key)||'[]');
    if(!Array.isArray(items)||!items.every(x=>x&&typeof x==='object'&&!Array.isArray(x)))throw Error('Invalid local data');
    return items;
  }
  function show(key) {
    const target=document.querySelector(`[data-list="${key}"]`);if(!target)return;
    target.replaceChildren();
    try {
      const items=read(key);
      if(!items.length){target.textContent='No entries saved yet.';return;}
      for(const item of items){
        const p=document.createElement('p');
        p.textContent=Object.values(item).join(' — ');
        target.append(p);
      }
    } catch(e){target.textContent='Local data unavailable. Existing storage has not been overwritten.';}
  }
  document.querySelectorAll('form[data-save]').forEach(form=>{
    const key=form.dataset.save,status=form.parentElement.querySelector('.form-status');show(key);
    form.addEventListener('submit',e=>{
      e.preventDefault();
      try {
        const entries=read(key),entry=Object.fromEntries(new FormData(form));
        if(Object.values(entry).some(value=>!String(value).trim()))throw Error('Empty entry');
        entries.push(entry);
        localStorage.setItem('family-'+key,JSON.stringify(entries));
        form.reset();show(key);if(status)status.textContent='Saved on this device.';
      } catch(e){if(status)status.textContent='Unable to save locally. Check your browser storage and fields.';}
    });
  });
  const draw=document.getElementById('draw');
  if(draw)draw.addEventListener('click',()=>{
    const status=draw.parentElement.querySelector('.form-status'),names=[...new Set(document.getElementById('names').value.split(/\n/).map(x=>x.trim()).filter(Boolean))];
    if(names.length<2){if(status)status.textContent='Enter at least two unique names.';return;}
    for(let i=names.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[names[i],names[j]]=[names[j],names[i]];}
    document.getElementById('assignments').textContent=names.map((name,i)=>name+' → '+names[(i+1)%names.length]).join('\n');
    if(status)status.textContent='Names drawn. Keep assignments private.';
  });
})();
