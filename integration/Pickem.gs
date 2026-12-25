// Deploy as a web app, execute as owner. Only the Pickem tab is used.
const ID = '1D2fZQoB9vXbG04bMsV-HltSqerW1HMhMZ9-tagm7hUY';
const teams = [['Spurs','Knicks'],['Heat','Celtics'],['76ers','Lakers'],['Thunder','Timberwolves'],['Nuggets','Warriors']];
const deadline = Date.parse('2026-12-25T17:00:00Z');
function reply(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
function identity(name,family) {
  return JSON.stringify([name.trim().toLowerCase(),family.trim().toLowerCase()]);
}
function table(){
  const tab=SpreadsheetApp.openById(ID).getSheetByName('Pickem');
  const rows=tab.getRange(1,1,tab.getLastRow(),10).getValues();
  if(rows.shift().join(',')!=='Entry_ID,Participant,Game_ID,Selection,Updated_At,Year,Family,Signed_Margin,Paid,Edit_Hash')throw Error('Schema');
  return {tab,rows};
}
function validGame(p,m,i){
  return Number.isInteger(m)&&m!==0&&Math.abs(m)<=40&&teams[i][m<0?0:1]===p;
}
function doGet(){
  const grouped=new Map();
  for(const row of table().rows){
    if(!row[0]||Number(row[5])!==2026)continue;
    if(!grouped.has(row[0]))grouped.set(row[0],[]);
    grouped.get(row[0]).push(row);
  }
  const entries=[];
  for(const [id,rows] of grouped){
    rows.sort((a,b)=>a[2]-b[2]);
    const [,name,,,at,,family]=rows[0];
    if(!name||!family||rows.length!==5||!rows.every((r,i)=>r[1]===name&&r[6]===family&&Number(r[2])===i+1&&validGame(r[3],r[7],i)))continue;
    const entry={id,name,family,at,paid:rows.some(r=>r[8]===true)};
    if(Date.now()>=deadline){
      entry.picks=rows.map(r=>r[3]);
      entry.margins=rows.map(r=>r[7]);
    }
    entries.push(entry);
  }
  return reply({entries});
}
function doPost(e){
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(10000))return reply({error:'Busy. Try again.'});
  try{
    const {name,family,picks,margins,token}=JSON.parse(e.postData.contents);
    if(![name,family].every(v=>typeof v==='string'&&v.trim()===v&&v.length<=100&&/^\p{L}[\p{L}\p{M} .’'-]*$/u.test(v))||
       !/^[a-f0-9-]{36}$/.test(token)||![picks,margins].every(a=>Array.isArray(a)&&a.length===5)||
       !teams.every((_,i)=>margins[i]%10===0&&validGame(picks[i],margins[i],i)))return reply({error:'Check names, teams and margins. Use letters for names.'});
    const hash=Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,token));
    const {rows,tab}=table();
    const matches=rows.map((r,i)=>({r,i})).filter(({r})=>Number(r[5])===2026&&identity(String(r[1]),String(r[6]))===identity(name,family));
    const first=matches[0];
    if(first&&(matches.length!==5||!matches.every(({r,i},j)=>r[9]===hash&&r[0]===first.r[0]&&i===first.i+j)))return reply({error:'Entry already exists. Use the original browser or contact the organizer.'});
    const id=first?first.r[0]:Utilities.getUuid();
    const paid=matches.some(({r})=>r[8]===true);
    const at=new Date().toISOString();
    if(Date.now()>=deadline)return reply({error:'Picks are locked.'});
    const block=tab.getRange(first?first.i+2:rows.length+2,1,5,10);
    block.setValues(picks.map((p,i)=>[id,name,i+1,p,at,2026,family,margins[i],paid,hash]));
    SpreadsheetApp.flush();
    if(!block.getValues().every((r,i)=>r[0]===id&&r[3]===picks[i]&&r[7]===margins[i]))throw Error('Verification');
    return reply({id});
  }catch(err){return reply({error:'Could not confirm picks. Refresh and try again.'})}
  finally{lock.releaseLock()}
}
