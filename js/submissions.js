'use strict';
const sheetEndpoint = '';
let confirmed = [];
let sheetLoaded = false;
function missingPicksMessage(name,family){
  if(!sheetEndpoint)return 'You have not saved your picks';
  if(!sheetLoaded)return 'Unable to verify submitted picks. Refresh standings and try again.';
  if(!name.trim()||!family.trim()){
    return confirmed.length?'Enter your name and family to check your picks.':'You have not saved your picks';
  }
  const match=confirmed.some(e=>identity(e.name)===identity(name)&&identity(e.family)===identity(family));
  return match?'Picks were submitted. Use the original browser to update them or contact the organizer.':'You have not saved your picks';
}
let sending = false;
let version = 0;
const message = text => $('sheet-status').textContent=text;
function paintConfirmed(){
  const body=$('confirmed');
  body.replaceChildren();
  const totals=confirmed.every(e=>e.picks)?scores(confirmed):[];
  confirmed.map((entry,i)=>({entry,score:totals[i]}))
    .sort((a,b)=>(b.score?.total||0)-(a.score?.total||0)||a.entry.name.localeCompare(b.entry.name))
    .forEach(({entry,score})=>{
      const row=node('tr');
      for(const value of [entry.name,entry.family,entry.paid?'Yes':'No',score?.wins??'—',score?.bonus??'—',score?.total??'—'])row.append(node('td',value));
      body.append(row);
    });
}
async function refreshConfirmed(){
  const request=++version;
  if(!sheetEndpoint){message('Spreadsheet connection pending.');return}
  message('Checking submissions…');
  try{
    const response=await fetch(sheetEndpoint,{cache:'no-store',signal:AbortSignal.timeout(20000)});
    const {entries}=await response.json();
    if(request!==version)return;
    if(!response.ok||!Array.isArray(entries)||!entries.every(e=>e.id&&typeof e.name==='string'&&typeof e.family==='string'&&
       (!e.picks||(array5(e.picks)&&array5(e.margins)&&e.picks.every((p,i)=>predictedValid(e.margins[i],i,p))))))throw Error();
    sheetLoaded=true;confirmed=entries;
    paintConfirmed();
    message(confirmed.length+' confirmed • $'+confirmed.filter(e=>e.paid).length*5+' collected');
  }catch{
    if(request!==version)return;
    sheetLoaded=false;confirmed=[];paintConfirmed();message('Could not load confirmed picks. Refresh to retry.');
  }
}
async function submitFinal(entry){
  if(sending||locked())return;
  if(!sheetEndpoint){status('Spreadsheet connection pending. Save a local draft for now.');return}
  sending=true;
  form.inert=true;
  status('Submitting all five picks…');
  try{
    const tokenKey=key+'.submit.'+JSON.stringify([identity(entry.name),identity(entry.family)]);
    const token=localStorage.getItem(tokenKey)||crypto.randomUUID();
    localStorage.setItem(tokenKey,token);
    const response=await fetch(sheetEndpoint,{method:'POST',body:JSON.stringify({...entry,token}),signal:AbortSignal.timeout(30000)});
    const result=await response.json();
    if(result.error){status(result.error);return}
    if(!response.ok||!result.id)throw Error();
    status('All five picks were confirmed by Google Sheets.');
    form.reset();
    await refreshConfirmed();
  }catch{
    status('Submission unconfirmed. Check the dashboard or retry from this browser.');
  }finally{sending=false;form.inert=false;setLock()}
}
$('refresh').onclick=refreshConfirmed;
refreshConfirmed();
setInterval(()=>{if(!document.hidden&&!sending)refreshConfirmed()},60000);
